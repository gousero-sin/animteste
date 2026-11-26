// Efeitos do rito do Monge Exorcista: a alma arrancada (a silhueta do próprio oponente, violeta, com contorno de tinta e
// presa ao corpo por um cordão), o momento em que ela é presa e arrastada para o bastão, a volta para o corpo, a argola
// gasta e o aviso do especial selado. No fim, os golpes do Kairos nos combos fluidos e no Grande Selamento. Tudo é opaco
// com contorno: efeito só de luz some nos cenários claros, e nenhuma informação depende do pós-processamento.
'use strict';

const EX_INK = [34, 12, 60], EX_PAPER = [255, 232, 170];  // quadro de impacto: tinta violeta e papel dourado
const EX_SOUL_FILL = '#5a1fb0', EX_SOUL_EDGE = '#efe0ff', EX_SOUL_INK = '#1c0838';
const EX_PAPER_COLORS = [0xf2e8cc, 0xe8dcb8, 0xf6efd8];

Object.assign(ELEMENT_SFX, { exSoul: 'exCaught' });
Object.assign(MVFX_SFX, { exWallRise: ['sealBell', 0.45], sealStampUp: ['paper', 1], caneTap: ['jingle', 0.5] });

// o talismã voando em 3D
Kairos.defineKind('ofuda', T => new T.BoxGeometry(0.62, 1.5, 0.05));

function exPaperBurst(x, y, n, o = {}) {
  Kairos.debris('ofuda', x, y, n, Object.assign({ colors: EX_PAPER_COLORS, size: 13, speed: 520, spread: 300, grav: 620, life: 1.6, vz: 260 }, o));
}

// a alma do corpo S levada para (x, y): tronco e braços na pose do dono, mas o corpo acaba numa cauda de fumaça. Contorno
// de tinta e contorno claro por fora, enchimento violeta, rosto de quem foi arrancado
function exSoulSpine(S, x, y, k, t) {
  const ox = x - S.hip[0], oy = y - S.hip[1], spine = [[S.neck[0] + ox, S.neck[1] + oy], [x, y]];
  for (let i = 1; i <= 7; i++) {
    const u = i / 7;
    spine.push([x + Math.sin(t * 5.5 + u * 5) * 15 * u * k, y + u * 104 * k]);
  }
  return spine;
}
function exSoulBody(spine, R, k) {
  const left = [], right = [], n = spine.length - 1;
  spine.forEach((p, i) => {
    const q = spine[Math.min(n, i + 1)], o = spine[Math.max(0, i - 1)];
    const dx = q[0] - o[0], dy = q[1] - o[1], L = Math.hypot(dx, dy) || 1, u = i / n;
    const w = R.tw * k * (u < 0.3 ? lerp(1.15, 1.3, u / 0.3) : 1.3 * Math.pow(1 - (u - 0.3) / 0.7, 1.15));
    left.push([p[0] - dy / L * w, p[1] + dx / L * w]);
    right.unshift([p[0] + dy / L * w, p[1] - dx / L * w]);
  });
  return catmullPts(left.concat(right), 2);
}
function drawExSoulFigure(ctx, S, x, y, k, t, a = 1) {
  const R = S.R, ox = x - S.hip[0], oy = y - S.hip[1], f = Math.sign(S.face) || 1;
  const wob = (p, i) => [p[0] + ox + Math.sin(t * 5 + i) * 2.2 * k, p[1] + oy + Math.cos(t * 4 + i * 1.7) * 1.8 * k];
  const sh = wob(S.sh, 1), head = wob(S.head, 3), hr = R.hr * 1.14 * k;
  const arms = [[sh, wob(S.eB, 4), wob(S.hB, 5)], [sh, wob(S.eF, 6), wob(S.hF, 7)]];
  const body = exSoulBody(exSoulSpine(S, x, y, k, t), R, k);
  ctx.save();
  ctx.globalAlpha *= a;
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  // braços, corpo e cabeça em três passadas: tinta, contorno claro, enchimento
  for (const [col, extra] of [[EX_SOUL_INK, 9], [EX_SOUL_EDGE, 5], [EX_SOUL_FILL, 0]]) {
    ctx.strokeStyle = col; ctx.fillStyle = col;
    for (const A of arms) strokeLine(ctx, A, R.lw * 0.8 * k + extra);
    poly(ctx, body); ctx.closePath();
    if (extra) { ctx.lineWidth = extra; ctx.stroke(); }
    ctx.fill();
    circle(ctx, head[0], head[1], hr + extra / 2); ctx.fill();
  }
  // miolo mais claro subindo pelo corpo
  ctx.fillStyle = 'rgba(190,140,255,0.42)';
  ctx.beginPath(); ctx.ellipse(x, y - 22 * k, R.tw * 0.55 * k, 36 * k, 0, 0, TAU); ctx.fill();
  // o rosto: dois olhos grandes e a boca aberta
  ctx.fillStyle = '#fff7d8';
  for (const dx of [0.08, 0.6]) { ctx.beginPath(); ctx.ellipse(head[0] + f * hr * dx, head[1] - hr * 0.16, hr * 0.17, hr * 0.27, 0, 0, TAU); ctx.fill(); }
  ctx.fillStyle = EX_SOUL_INK;
  ctx.beginPath(); ctx.ellipse(head[0] + f * hr * 0.36, head[1] + hr * 0.42, hr * 0.2, hr * 0.27, 0, 0, TAU); ctx.fill();
  ctx.restore();
}

// o cordão que liga a alma ao corpo: contas de papel numa linha clara
function drawExCord(ctx, rope, a) {
  if (!rope || !rope.ready) return;
  const P = catmullPts(rope.pts, 2);
  ctx.save();
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  ctx.globalAlpha *= a;
  ctx.strokeStyle = EX_SOUL_INK; ctx.lineWidth = 4.6;
  poly(ctx, P); ctx.stroke();
  ctx.strokeStyle = '#d8b8ff'; ctx.lineWidth = 2.2;
  poly(ctx, P); ctx.stroke();
  ctx.restore();
}

// a alma solta. Enquanto ela ainda sai do corpo, é translúcida (ninguém a pega); depois fica sólida e pisca quando volta
PROJ.exSpirit.draw = (ctx, P, x, y, G, env) => {
  const dv = G.views[1 - P.owner], av = G.views[P.owner];
  if (!dv || !dv.S) return;
  const t = env ? env.time : P.t / 60, armed = P.t >= EX_SPIRIT_ARM;
  const late = P.t > EX_SPIRIT_LATE ? 0.75 + 0.25 * Math.sin(P.t * 0.5) : 1;
  const a = armed ? late : 0.45 + 0.4 * P.t / EX_SPIRIT_ARM;
  if (av && av.extra) drawExCord(ctx, av.extra.cord, a);
  drawExSoulFigure(ctx, dv.S, x, y, 0.92, t, a);
  // quatro tiras de papel girando em volta: quando está armada, é o sinal de que pode ser presa
  if (armed) {
    for (let i = 0; i < 4; i++) {
      const th = t * 2.6 + i * TAU / 4, d = Math.sin(th);
      esTalisman(ctx, x + Math.cos(th) * 66, y - 30 + d * 20, Math.cos(th) * 0.5, 0.56 + 0.1 * d, 0.55 + 0.4 * (d + 1) / 2);
    }
  }
};
PROJ.exSoulStrike.draw = () => {};

// a alma arrastada para o bastão: encolhe no caminho e deixa um rastro de papel
FXD.exSoulDrag = {
  layer: 'front', life: 0.32,
  draw(ctx, e, age, env) {
    const v = e.view, S = v && v.S, tipV = e.toView && e.toView.S;
    if (!S || !tipV || !tipV.tip) return;
    const u = Ease.i2(Math.min(1, age / e.life));
    const to = tipV.tip, cx = (e.p[0] + to[0]) / 2, cy = Math.min(e.p[1], to[1]) - 130;
    const x = (1 - u) * (1 - u) * e.p[0] + 2 * u * (1 - u) * cx + u * u * to[0];
    const y = (1 - u) * (1 - u) * e.p[1] + 2 * u * (1 - u) * cy + u * u * to[1];
    drawExSoulFigure(ctx, S, x, y, lerp(0.92, 0.12, u), env ? env.time : age, 1);
    esTalisman(ctx, x + Math.sin(age * 30) * 26, y - 18, age * 16, 0.7, 1 - u * 0.5);
    esTalisman(ctx, x - Math.sin(age * 26) * 22, y + 16, -age * 14, 0.6, 1 - u * 0.5);
  },
};

// a muralha de luz do combo: um biombo de papel em pé diante do monge, que vai junto com ele
FXD.exWall = {
  layer: 'front', life: 0.5,
  draw(ctx, e, age) {
    const S = e.view && e.view.S;
    if (!S) return;
    const f = Math.sign(S.face) || 1, x = S.hip[0] + f * 96, k = Ease.back(Math.min(1, age / 0.12)), fade = Math.min(1, (e.life - age) / 0.14);
    const H = 250 * k, w = 26;
    ctx.save();
    ctx.globalAlpha = Math.max(0, fade);
    for (let i = 0; i < 4; i++) {
      const x0 = x + f * i * 13, top = -H + i * 26;
      ctx.fillStyle = i % 2 ? '#efe4c4' : '#f6efd8'; ctx.strokeStyle = '#8a6a24'; ctx.lineWidth = 2;
      ctx.fillRect(x0 - w / 2, top, w, -top); ctx.strokeRect(x0 - w / 2, top, w, -top);
      ctx.fillStyle = '#b3202a';
      ctx.fillRect(x0 - 2.4, top + 14, 4.8, -top - 40);
      for (let m = 1; m <= 3; m++) ctx.fillRect(x0 - 7, top + m * 44, 14, 3);
    }
    ctx.restore();
  },
};

// anel dourado opaco, com tinta por fora, para os momentos do rito
function exInkRing(x, y, r, life = 0.32) {
  Effects.spawn('ring', { p: [x, y], r0: r * 0.2, r1: r + 6, w: 9, color: '28,10,52', life, alpha: 0.85 });
  Effects.spawn('ring', { p: [x, y], r0: r * 0.2, r1: r, w: 5, color: HOLY_RGB, life });
}

Object.assign(FXP.moves, {
  exWallRise(F, view) { Effects.spawn('exWall', { view, life: 0.62 }); Kairos.gust(F.x, 500); },
  // o talismã colado para o alto: círculo de pé acima da mão e papel subindo
  sealStampUp(F, view) {
    const h = view.S.hB || view.S.hF;
    Effects.spawn('sealCircle', { p: [h[0], h[1] - 10], r: 64, squash: 1, life: 0.4, spin: F.face });
    paperScraps(h[0], h[1], 6, -90, 90, 540);
  },
  // o cajado bate no chão
  caneTap(F, view) {
    const b = view.S.butt || view.S.hF;
    Effects.spawn('ring', { p: [b[0], -3], r0: 6, r1: 56, squash: 0.2, w: 3, color: HOLY_RGB, life: 0.22 });
    Particles.burst(PT.DUST, b[0], -3, 4, { dir: -90, spread: 130, speed: 170, size: 8, life: 0.36, alpha: 0.26, grow: 1.4, drag: 3.4, rgb: DUST_RGB });
  },
});

Object.assign(FXP.events, {
  // a alma é arrancada: o corpo sofre um estalo, a cor desce e a onda sai do lugar da pancada
  exExpel(e, G) {
    Effects.spawn('popText', { p: [e.px, Math.min(e.py - 190, -250)], text: 'ALMA EXPULSA!', color: '216,184,255', size: 42, life: 1.1 });
    exInkRing(e.px, e.py, 150, 0.4);
    exPaperBurst(e.px, e.py, 14, { speed: 620 });
    Particles.burst(PT.GLOW, e.px, e.py, 12, { spread: 360, speed: 320, size: 14, life: 0.5, drag: 2.4, alpha: 0.85, rgb: [120, 60, 220] });
    Kairos.wave(e.px, e.py, { amp: 28, r: 520, life: 0.6 });
    Kairos.grade('void', 0.6, 0.55);
    Kairos.blur(e.px, e.py, 0.5, 0.25);
    Sound.sfx('exExpel', 1);
  },
  // a alma foi presa: arrastada até as argolas, com a cor do ouro
  exCapture(e, G) {
    const dv = G.views[e.target], av = G.views[e.slot];
    Effects.spawn('exSoulDrag', { p: [e.px, e.py], view: dv, toView: av, life: 0.3 });
    Effects.spawn('popText', { p: [e.px, e.py - 110], text: `ALMA PRESA! ${e.rings}/${EX_RING_MAX}`, color: '255,225,130', size: 38, life: 1 });
    exInkRing(e.px, e.py, 120);
    exPaperBurst(e.px, e.py, 12);
    Kairos.impactFrame(2, { ink: EX_INK, paper: EX_PAPER });
    Kairos.wave(e.px, e.py, { amp: 22, r: 420, life: 0.45 });
    Kairos.grade('gold', 0.8, 0.9);
    Kairos.shot('bump');
  },
  // a alma voltou para o corpo: o selo se desfaz em papel
  exBack(e, G) {
    const F = G.M.fighters[e.slot];
    if (e.why === 'touch') Effects.spawn('popText', { p: [F.x, F.y - 250], text: 'ALMA DE VOLTA!', color: '255,255,255', size: 32, life: 0.8 });
    exInkRing(e.px, e.py, 90, 0.26);
    paperScraps(F.x, F.y - 120, 8, -90, 300, 420);
    Sound.sfx('exBack', 0.9);
  },
  // o monge gastou uma argola: ela estala no bastão e a alma some em fagulhas violeta
  exRingSpend(e, G) {
    const v = G.views[e.slot], tip = v.S && v.S.tip;
    if (tip) {
      exInkRing(tip[0], tip[1], 64, 0.26);
      Particles.burst(PT.GLOW, tip[0], tip[1], 8, { spread: 360, speed: 280, size: 10, life: 0.35, drag: 2.6, alpha: 0.9, rgb: [150, 90, 240] });
    }
    Sound.sfx('exRing', 0.9);
  },
  // o especial foi recusado pelo selo
  exDeny(e) {
    Effects.spawn('popText', { p: [e.x, e.y - 240], text: 'SELADO', color: '255,215,110', size: 24, life: 0.45 });
    paperScraps(e.x, e.y - 130, 3, -90, 130, 240);
    Sound.sfx('exDeny', 0.8);
  },
  // o supremo queima as argolas: cada uma vira um anel saindo do bastão
  exBurn(e, G) {
    if (!e.n) return;
    const v = G.views[e.slot], tip = v.S && v.S.tip;
    if (tip) for (let i = 0; i < e.n; i++) Effects.spawn('ring', { p: tip.slice(), r0: 10 + i * 20, r1: 150 + i * 60, w: 5, color: '150,90,240', life: 0.4 + i * 0.1 });
    Sound.sfx('exRing', 1);
  },
});

// ---------- cinemática do Grande Selamento: o Kairos ----------
// a alma sai e fica no ar, presa ao cordão, até o 封 cair sobre ela
FXD.exCineSoul = {
  layer: 'front', life: 2,
  draw(ctx, e, age, env) {
    if (e.alive && !e.alive() && !e.done) { e.done = true; e.life = Math.min(e.life, age + 0.06); }
    const S = e.view && e.view.S;
    if (!S) return;
    const u = Ease.o(Math.min(1, age / 0.22)), [cx, cy] = [S.hip[0], S.hip[1]];
    const y = lerp(cy, cy - 118, u);
    ctx.save();
    ctx.strokeStyle = EX_SOUL_INK; ctx.lineWidth = 4.6; ctx.lineCap = 'round';
    poly(ctx, [[lerp(cx, S.neck[0], 0.6), lerp(cy, S.neck[1], 0.6)], [cx + Math.sin(age * 16) * 8, (cy + y) / 2], [cx, y]]); ctx.stroke();
    ctx.strokeStyle = '#d8b8ff'; ctx.lineWidth = 2.2;
    poly(ctx, [[lerp(cx, S.neck[0], 0.6), lerp(cy, S.neck[1], 0.6)], [cx + Math.sin(age * 16) * 8, (cy + y) / 2], [cx, y]]); ctx.stroke();
    ctx.restore();
    drawExSoulFigure(ctx, S, cx, y, 0.86, env ? env.time : age, 1);
  },
};
const EX_CINE_SHOT_PULL = { dur: 0.5, zoom: [[0, 0], [0.32, -0.09], [0.5, -0.06]], dutch: [[0, 0], [0.32, -1.4], [0.5, -1]] };
const EX_CINE_SHOT_RIP = { dur: 0.42, zoom: [[0, 0], [0.06, 0.1], [0.42, 0.02]], dutch: [[0, 0], [0.06, 2.2], [0.42, 0]] };

Object.assign(Supreme.extra, {
  exCineRip(e, G, A, D, av, dv) {
    const M = G.M;
    Effects.spawn('exCineSoul', { view: dv, alive: () => !!(M.cine && M.cine.f < 128), life: 2 });
    Kairos.wave(D.x, D.y - 130, { amp: 30, r: 560, life: 0.5 });
    Kairos.grade('void', 0.7, 1);
    Kairos.shot(EX_CINE_SHOT_RIP, { dir: A.face });
    Sound.sfx('exExpel', 1);
  },
});

// os outros momentos da cinemática ganham câmera, onda e cor por cima do que já desenham
const EX_CINE_BASE = { esCircle: Supreme.extra.esCircle, esWrap: Supreme.extra.esWrap, esChant: Supreme.extra.esChant, esGlyph: Supreme.extra.esGlyph, esSealBurst: Supreme.extra.esSealBurst };
Object.assign(Supreme.extra, {
  esCircle(e, G, A, D, av, dv) {
    EX_CINE_BASE.esCircle(e, G, A, D, av, dv);
    Kairos.grade('void', 2.6, 0.55);
    Kairos.wave(D.x, D.y - 100, { amp: 16, r: 360, life: 0.5 });
    Kairos.gust(D.x, 500);
  },
  esWrap(e, G, A, D, av, dv) {
    EX_CINE_BASE.esWrap(e, G, A, D, av, dv);
    exPaperBurst(D.x, D.y - 90, 12, { speed: 340, spread: 360, life: 1.2 });
  },
  esChant(e, G, A, D, av) {
    EX_CINE_BASE.esChant(e, G, A, D, av);
    Kairos.shot('push', { dir: A.face });
    Kairos.light(A.x, A.y - 150, [255, 214, 120], 360, 1, 0.6);
  },
  esGlyph(e, G, A, D, av, dv) {
    EX_CINE_BASE.esGlyph(e, G, A, D, av, dv);
    Kairos.shot(EX_CINE_SHOT_PULL, { dir: A.face });
    Kairos.ramp(0.55, 0.22);
    Kairos.bloom(0.6, 0.3);
  },
  esSealBurst(e, G, A, D, av, dv) {
    EX_CINE_BASE.esSealBurst(e, G, A, D, av, dv);
    const [x, y] = esChest(dv.S);
    Kairos.impactFrame(4, { ink: EX_INK, paper: EX_PAPER });
    Kairos.wave(x, y, { amp: 45, r: 780, life: 0.9 });
    Kairos.grade('gold', 1.1, 0.9);
    Kairos.chroma(0.9, 0.5);
    Kairos.blur(x, y, 1, 0.5);
    Kairos.shot('final', { dir: A.face });
    Kairos.gust(x, 1100);
    exPaperBurst(x, y, 46, { speed: 980, spread: 360, size: 16, life: 2.2 });
    Kairos.debris('plank', x, -6, 10, { speed: 700, spread: 120, size: 16, color: 0x6b4423 });
  },
});

// o martelo, o pilar e a revoada do supremo também mexem no ar
const EX_MOVE_BASE = { esThrowX: FXP.moves.esThrowX, esExorcism: FXP.moves.esExorcism, esPillar: FXP.moves.esPillar };
Object.assign(FXP.moves, {
  esThrowX(F, view) { EX_MOVE_BASE.esThrowX(F, view); Kairos.wave(view.S.hB[0], view.S.hB[1], { amp: 20, r: 420 }); Kairos.gust(F.x, 700); exPaperBurst(view.S.hB[0], view.S.hB[1], 14, { dir: F.face > 0 ? 0 : 180, spread: 60, speed: 800 }); },
  esExorcism(F, view) { EX_MOVE_BASE.esExorcism(F, view); Kairos.wave(F.x, -40, { amp: 18, r: 420, life: 0.4 }); Kairos.gust(F.x, 650); exPaperBurst(F.x, -30, 10, { speed: 560, spread: 150 }); },
  esPillar(F, view) { EX_MOVE_BASE.esPillar(F, view); Kairos.debris('ofuda', F.x + F.face * 84, -20, 8, { colors: EX_PAPER_COLORS, speed: 820, spread: 30, size: 12, grav: 500, life: 1 }); },
});

// o segundo pilar (especial ↑ reforçado): aviso rente ao chão e a coluna subindo
PROJ.exFarPillar.draw = (ctx, P, x) => {
  if (P.t < EX_FAR_PILLAR_WARN) {
    const k = P.t / EX_FAR_PILLAR_WARN;
    ctx.save();
    ctx.strokeStyle = '#1c0838'; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.ellipse(x, -3, 74 * k, 74 * k * 0.2, 0, 0, TAU); ctx.stroke();
    ctx.strokeStyle = `rgb(${HOLY_RGB})`; ctx.lineWidth = 2.6;
    ctx.beginPath(); ctx.ellipse(x, -3, 74 * k, 74 * k * 0.2, 0, 0, TAU); ctx.stroke();
    ctx.restore();
    return;
  }
  if (P.t === EX_FAR_PILLAR_WARN) Effects.spawn('sutraPillar', { p: [x, 0], life: 0.34, h: 430, w: 58 });
};

// a variação do talismã
PROJ.ofudaSide.draw = (ctx, P, x, y) => {
  esTrail(ctx, x, y, P.vx, P.vy, 70, 9);
  esTalisman(ctx, x, y, (sgn(P.vx) || 1) * 0.15 + Math.sin(P.t * 0.6) * 0.25, 0.9);
};

// o impacto de quem prendeu a alma: anel violeta com o papel voando
FXP.hitTypes.exSoul = (x, y, dir) => {
  exInkRing(x, y, 110, 0.32);
  paperScraps(x, y, 8, dir > 0 ? -30 : 210, 200, 460);
  Particles.burst(PT.GLOW, x, y, 10, { spread: 360, speed: 300, size: 12, life: 0.4, drag: 2.4, alpha: 0.9, rgb: [150, 90, 240] });
};
