// Ninja da Sombra (motor 4.5): a parte da sombra nos dez combos fluidos (os golpes e as caixas estão em
// moves/ninja-combos.js; aqui ela é cena). A imagem de cada um: o corte de breu que chega um tempo antes e o X final
// (Dois Cortes); a sombra que fica do lado de cá e corre por baixo do rival (Atravessar); a mão plana no tornozelo; a
// lombada que desaba embaixo do rival (Degrau); o vulto chapado de pé onde ele estava; o pé de breu um tempo depois e,
// no quarto, alto e baixo juntos; a costura por baixo das pernas (Rasante); o poço que abre e cospe; as três estacas
// planas; a sombra-trampolim lá longe. Peças em fx/ninja.js.
'use strict';

Object.assign(MVFX_SFX, {
  kgeLCSombraFx: ['kgeLamina', 0.35], kgeXisFx: ['kgeFio', 0.6], kgeAtravessaFx: ['kgePano', 0.4], kgeSombraFicaFx: ['kgeFerve', 0.4], kgeSombraCorreFx: ['kgeAfunda', 0.6],
  kgeMaoFx: ['kgeMaos', 0.7], kgeJoelhoFx: ['kgeReves', 0.5], kgeDegrauFx: ['kgeAfunda', 0.7], kgeVultoFx: ['kgeSai', 0.6], kgeNucaFx: ['kgeFio', 0.6],
  kgePassoSombraFx: ['kgePano', 0.3], kgeDoisPesFx: ['kgeLamina', 0.6], kgeRasanteFx: ['kgeAfunda', 0.6], kgeCoiceFx: ['kgeSola', 0.4], kgePocoFx: ['kgeAfunda', 0.9],
  kgeCospeFx: ['kgeMaos', 0.8], kgeEstacaFx: ['kgeLamina', 0.5], kgeMortalFx: ['kgePano', 0.4], kgeParedeFx: ['kgeSola', 0.5], kgeTrampolimFx: ['kgeAfunda', 0.5], kgeArcoFx: ['kgePano', 0.4],
});

const kgeRivalDe = F => (typeof G !== 'undefined' && G.M ? G.M.fighters[1 - F.slot] : null);
const kgeRivalVista = F => (typeof G !== 'undefined' && G.views ? G.views[1 - F.slot] : null);
// um ponto do corpo do rival (desenhado, se houver vista; senão, aproximado)
function kgeNoRival(F, j, dy = -100) {
  const v = kgeRivalVista(F), O = kgeRivalDe(F);
  if (v && v.S && v.S[j]) return v.S[j].slice();
  return O ? [O.x, O.y + dy] : [F.x + F.face * 120, F.y + dy];
}

// o corte de breu: meia-lua chapada que passa pelo rival (do lado de onde a sombra veio)
FXD.kgeCorteSombra = {
  life: 0.14, layer: 'front',
  draw(ctx, e, age, env) {
    const k = age / e.life, [x, y] = fxPos(e, env), d = e.d || 1, R = e.r || 80, u = Ease.o(Math.min(1, k * 2.2));
    const a0 = (e.a0 !== undefined ? e.a0 : 200) * DEG, a1 = (e.a1 !== undefined ? e.a1 : 340) * DEG, end = lerp(a0, a1, u), start = lerp(a0, a1, Math.max(0, u - 0.6));
    const inner = [], outer = [];
    for (let i = 0; i <= 10; i++) { const v = i / 10, a = lerp(start, end, v), w = 12 * Math.sin(Math.PI * v); inner.push([x + Math.cos(a) * (R - w) * d, y + Math.sin(a) * (R - w)]); outer.push([x + Math.cos(a) * (R + w) * d, y + Math.sin(a) * (R + w)]); }
    kgeRecorte(ctx, inner.concat(outer.reverse()), 1 - k * k);
  },
};
// a marca em X: dois riscos que ficam um instante
FXD.kgeXis = {
  life: KGE_SEIS + 0.02, layer: 'front',
  draw(ctx, e, age, env) {
    const k = age / e.life, [x, y] = fxPos(e, env), a = 1 - k * k, L = 70;
    ctx.lineCap = 'round';
    for (const s of [1, -1]) {
      const A = [x - L, y - L * 0.8 * s], B = [x + L, y + L * 0.8 * s];
      ctx.strokeStyle = `rgba(5,9,8,${a})`; ctx.lineWidth = 10; poly(ctx, [A, B]); ctx.stroke();
      ctx.strokeStyle = s > 0 ? `rgba(240,255,250,${a})` : `rgba(22,199,154,${a})`; ctx.lineWidth = 4; poly(ctx, [A, B]); ctx.stroke();
    }
  },
};
// a sombra solta no piso (ficou do lado de cá; o trampolim lá longe): mancha com os olhos
FXD.kgeSombraSolta = {
  life: KGE_SEIS, layer: 'back',
  draw(ctx, e, age) {
    const k = age / e.life, sobe = e.salta ? Math.sin(Math.PI * k) * 14 : 0;
    kgeMancha(ctx, e.x, (e.r || 56) * (1 + sobe / 40), 1, 4 - sobe * 0.2);
    kgeOlhosEm(ctx, e.x + (e.olha || 0) * 10, 2 - sobe * 0.2, 1, 1, e.salta ? 0 : 0.3);
  },
};
// a sombra que corre pelo piso de um ponto a outro (a rasteira dela)
FXD.kgeSombraCorre = {
  life: KGE_SEIS, layer: 'back',
  draw(ctx, e, age) {
    const k = clamp(age / e.life, 0, 1), x = lerp(e.x0, e.x1, Ease.o(k)), d = Math.sign(e.x1 - e.x0) || 1;
    ctx.lineCap = 'round';
    ctx.strokeStyle = 'rgba(5,9,8,0.85)'; ctx.lineWidth = 10; poly(ctx, [[lerp(e.x0, x, 0.4), 4], [x, 4]]); ctx.stroke();
    ctx.strokeStyle = 'rgba(22,199,154,0.9)'; ctx.lineWidth = 2; poly(ctx, [[lerp(e.x0, x, 0.4), 0], [x, 0]]); ctx.stroke();
    kgeMancha(ctx, x, 40, 1, 3);
    kgeOlhosEm(ctx, x + d * 14, 1, 1, 1);
  },
};
// a mão plana que segura o tornozelo do rival (segue o pé dele)
FXD.kgeMaoTornozelo = {
  life: 12 / 60, layer: 'front',
  draw(ctx, e, age) {
    const F = e.F, p = kgeNoRival(F, F.face > 0 ? 'fB' : 'fB', 0), k = age / e.life, sobe = Math.min(1, age / (3 / 60));
    kgeMancha(ctx, p[0], 34, 1 - k * 0.5);
    kgeMaoBreu(ctx, p[0] - F.face * 6, 2, 1.2 * sobe + 0.1, -F.face, 1, 0.55);
  },
};
// o vulto: a sombra se levanta chapada onde ele estava, da altura dele, e se desmancha em tiras
FXD.kgeVulto = {
  life: 8 / 60, layer: 'mid0',
  draw(ctx, e, age) {
    const k = age / e.life, h = 140 * Math.min(1, age / (2 / 60)) * (k > 0.75 ? 1 - (k - 0.75) / 0.25 : 1), x = e.x, d = e.d || 1;
    const pts = [[x - 16 * d, 0], [x - 20 * d, -h * 0.45], [x - 10 * d, -h * 0.72], [x - 14 * d, -h * 0.86], [x + 2 * d, -h], [x + 16 * d, -h * 0.86], [x + 10 * d, -h * 0.72], [x + 22 * d, -h * 0.5], [x + 14 * d, 0]];
    kgeRecorte(ctx, pts, 1);
    kgeOlhosEm(ctx, x + 6 * d, -h * 0.9, 0.9, 1);
  },
};
// o pé de breu que chuta rente ao chão, um tempo depois dele
FXD.kgePeSombra = {
  life: KGE_SEIS, layer: 'front',
  draw(ctx, e, age, env) {
    const k = age / e.life, [x, y] = fxPos(e, env), d = e.d || 1, L = 60 * Ease.o(Math.min(1, k * 2));
    const pts = [[x - d * 50, -2], [x - d * 40 + d * L * 0.4, -16], [x + d * (L - 30), -20], [x + d * (L - 18), -10], [x + d * (L - 24), -2]];
    kgeRecorte(ctx, pts, 1 - k * k);
    void y;
  },
};
// o poço: um círculo de breu abre sob o rival (até ele ser cuspido)
FXD.kgePoco = {
  life: 30 / 60, layer: 'back',
  draw(ctx, e, age) {
    const F = e.F, O = kgeRivalDe(F), x = O ? O.x : e.x, k = age / e.life, r = 70 * Math.min(1, age / (5 / 60)) * (k > 0.85 ? 1 - (k - 0.85) / 0.15 : 1);
    ctx.fillStyle = 'rgba(5,9,8,0.95)'; ctx.beginPath(); ctx.ellipse(x, 6, r + 5, r * 0.22 + 3, 0, 0, TAU); ctx.fill();
    ctx.fillStyle = KGE_BREU; ctx.beginPath(); ctx.ellipse(x, 6, r, r * 0.2, 0, 0, TAU); ctx.fill();
    ctx.strokeStyle = 'rgba(22,199,154,0.9)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.ellipse(x, 6, r, r * 0.2, 0, 0, TAU); ctx.stroke();
    for (let i = 0; i < 3; i++) { const rr = r * (0.3 + i * 0.22) * (0.8 + 0.2 * Math.sin(age * 12 + i)); ctx.strokeStyle = 'rgba(22,199,154,0.35)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.ellipse(x, 6, rr, rr * 0.2, 0, 0, TAU); ctx.stroke(); }
  },
};
// a boca do poço por cima das pernas do rival (ele afundado até os joelhos): o próprio buraco, chato e rente ao piso,
// desenhado na frente dele — o breu cobre as canelas, a borda de cá brilha e três dedos de breu sobem nas pernas.
// Nada fica acima do piso além dos dedos (a meia-elipse de antes, em pé, lia como casco)
FXD.kgePocoBoca = {
  life: 30 / 60, layer: 'front',
  draw(ctx, e, age) {
    const F = e.F, O = kgeRivalDe(F), x = O ? O.x : e.x, k = age / e.life, r = 70 * Math.min(1, age / (5 / 60)) * (k > 0.85 ? 1 - (k - 0.85) / 0.15 : 1);
    if (r < 2) return;
    const rx = r * 0.78, ry = Math.max(3, r * 0.24);
    ctx.fillStyle = KGE_BREU; ctx.beginPath(); ctx.ellipse(x, 3, rx, ry, 0, 0, TAU); ctx.fill();
    ctx.strokeStyle = 'rgba(22,199,154,0.85)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.ellipse(x, 3, rx, ry, 0, 0.08 * Math.PI, 0.92 * Math.PI); ctx.stroke();
    ctx.strokeStyle = KGE_BREU; ctx.lineCap = 'round';
    for (let i = 0; i < 3; i++) {
      const bx = x + (i - 1) * rx * 0.45, h = ry * (1.1 + 0.3 * Math.sin(age * 9 + i * 2)), sw = Math.sin(age * 7 + i) * 5;
      ctx.lineWidth = 5 - i; ctx.beginPath(); ctx.moveTo(bx, 2); ctx.quadraticCurveTo(bx + sw, 2 - h * 0.6, bx + sw * 1.6, 2 - h); ctx.stroke();
    }
  },
};
// a estaca: uma lâmina plana sobe do chão até o rival no ar
FXD.kgeEstaca = {
  life: 8 / 60, layer: 'front',
  draw(ctx, e, age) {
    const F = e.F, O = kgeRivalDe(F), x = (O ? O.x : e.x) + (e.n - 1) * 26 * F.face, alvo = O ? -O.y + 60 : 220, k = age / e.life;
    const sobe = k < 0.3 ? Ease.o(k / 0.3) : 1 - Ease.i2((k - 0.3) / 0.7) * 0.8;
    kgeMancha(ctx, x, 30, 1 - k * 0.6);
    kgeLaminaBreu(ctx, x, alvo * sobe, 26, (e.n - 1) * 0.06 * F.face, 1);
  },
};

Object.assign(FXP.moves, {
  // Dois Cortes, Um Homem: a sombra corta um tempo antes, do outro lado (o rival encolhe para o lado errado)
  kgeLCSombraFx(F, view, o) {
    const n = (o && o.n) || 0, p = kgeNoRival(F, 'neck', -110), alto = n % 2 === 0;
    Effects.spawn('kgeCorteSombra', { p: [p[0] + F.face * 10, p[1] + (alto ? -10 : 50)], d: -F.face, r: 70, a0: alto ? 200 : 140, a1: alto ? 330 : 20 });
  },
  kgeXisFx(F) { const p = kgeNoRival(F, 'neck', -110); Effects.spawn('kgeXis', { p: [p[0], p[1] + 20] }); Effects.spawn('kgeCorteSombra', { p: [p[0], p[1] + 20], d: -F.face, r: 80, a0: 220, a1: 320 }); },
  // Atravessar: corre por dentro; a sombra fica do lado de cá, perdida, e depois corre por baixo do rival
  kgeAtravessaFx(F, view) { Effects.spawn('speedlines', { dir: F.face, life: 0.24, n: 10, alpha: 0.35 }); if (view) view.kgeFxX = F.x - F.face * 30; },
  kgeSombraFicaFx(F, view) { const x = view && view.kgeFxX !== undefined ? view.kgeFxX : F.x - F.face * 200; Effects.spawn('kgeSombraSolta', { x, r: 50, olha: F.face, life: 6 / 60 }); },
  kgeSombraCorreFx(F, view) { const x0 = view && view.kgeFxX !== undefined ? view.kgeFxX : F.x - F.face * 200; Effects.spawn('kgeSombraCorre', { x0, x1: F.x - F.face * 10, life: 6 / 60 }); },
  // Mão no Tornozelo
  kgeMaoFx(F) { Effects.spawn('kgeMaoTornozelo', { F }); const p = kgeNoRival(F, 'fB', 0); Effects.spawn('kgeRipple', { x: p[0], w: 0.8 }); },
  kgeJoelhoFx(F) { const p = kgeNoRival(F, 'kB', -40); Effects.spawn('kgeRisco', { a: [p[0] - F.face * 40, p[1] + 20], b: [p[0] + F.face * 60, p[1] - 10], w: 1.6, life: 0.12 }); },
  // Degrau: ele desaba na sombra que escorregou até embaixo do rival
  kgeDegrauFx(F) { const O = kgeRivalDe(F), x = O ? O.x : F.x; Effects.spawn('kgeRipple', { x, w: 1.2 }); Effects.spawn('kgeSeam', { x0: F.x, x1: x }); },
  // Vulto em Pé: a sombra se levanta chapada onde ele estava
  kgeVultoFx(F) { Effects.spawn('kgeVulto', { x: F.x, d: F.face, layer: 'mid' + F.slot }); Effects.spawn('kgeRipple', { x: F.x, w: 1 }); },
  kgeNucaFx(F) { const p = kgeNoRival(F, 'neck', -120); Effects.spawn('kgeXis', { p }); },
  // Passos sem Som: o pé de breu chuta rente ao chão um tempo depois
  kgePassoSombraFx(F) { const O = kgeRivalDe(F), x = O ? O.x - F.face * 60 : F.x + F.face * 60; Effects.spawn('kgePeSombra', { p: [x, 0], d: F.face }); },
  kgeDoisPesFx(F) { const O = kgeRivalDe(F), x = O ? O.x - F.face * 60 : F.x + F.face * 60; Effects.spawn('kgePeSombra', { p: [x, 0], d: F.face, life: 0.14 }); Effects.spawn('kgeRipple', { x: x + F.face * 40, w: 1 }); },
  // Rasante: deitado dentro da sombra, por baixo das pernas
  kgeRasanteFx(F) { const O = kgeRivalDe(F), x1 = O ? O.x + F.face * 110 : F.x + F.face * 160; Effects.spawn('kgeRipple', { x: F.x, w: 1 }); Effects.spawn('kgeSeam', { x0: F.x, x1 }); },
  kgeCoiceFx(F) { Effects.spawn('speedlines', { dir: -F.face, life: 0.2, n: 8, alpha: 0.35 }); },
  // Poço: a sombra abre em círculo sob o rival
  kgePocoFx(F) { Effects.spawn('kgePoco', { F, x: F.x }); Effects.spawn('kgePocoBoca', { F, x: F.x }); },
  kgeCospeFx(F) { const O = kgeRivalDe(F), x = O ? O.x : F.x; kgeTiras(x, -20, 10, -90); kgeFiapos(x, -10, 12); Effects.spawn('kgeRipple', { x, w: 1.6 }); },
  // Estacas: uma de cada vez
  kgeEstacaFx(F, view, o) { Effects.spawn('kgeEstaca', { F, n: (o && o.n) || 0, x: F.x }); },
  kgeMortalFx(F) { Effects.spawn('ring', { p: [F.x, F.y - 90], r0: 20, r1: 90, w: 3, color: '22,199,154', life: 0.18 }); },
  // Parede de Gente: o peito é parede, a sombra lá longe é trampolim
  kgeParedeFx(F) { const p = kgeNoRival(F, 'neck', -100); Effects.spawn('ring', { p, r0: 6, r1: 50, w: 3, color: '230,240,236', life: 0.14 }); },
  kgeTrampolimFx(F) { Effects.spawn('kgeSombraSolta', { x: F.x, r: 64, salta: 1, life: 6 / 60 }); Effects.spawn('kgeRipple', { x: F.x, w: 1.3 }); },
  kgeArcoFx(F, view) { if (view && view.extra && view.extra.cachecol && view.extra.cachecol.ready) view.extra.cachecol.kick(F.x, F.y - 100, -F.face * 900, 300, 300); },
});
