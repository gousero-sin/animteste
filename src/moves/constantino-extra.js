// Constantino — as 13 FRASES (4 matérias × 3 ordens + VADE › RETRO), trocadas no quadro 1 da ordem; visíveis na lista
// (`cmd`, `frase`). Tiros: trqCorre, trqAnel, trqOnda (apaga tiro do rival) e o risco de sal. POSTOS sob ou atrás do rival,
// com aviso de 12 a 24 quadros (o rival só é lido no projStep; seguem 10 quadros e fixam; noReflect e noClash). MARCAS DE
// SAL (trqLinha, trqAtras): sólidas em x = 1e6, dono = o rival. Apagar tiro do rival só com o filtro (trqTiroDoRival).
'use strict';

const TRQ_POSTO_FOLLOW = 10, TRQ_MARCA_LIFE = 300, TRQ_LINHA_H = 220, TRQ_ATRAS_DX = 110, TRQ_ATRAS_W = 90;
const TRQ_SAL = { IGNIS: 'S', SAL: '↓ S', FUMUS: 'no ar: S', AQUA: 'no ar: ↓ S', VADE: '→ S', SURGE: '↑ S', RETRO: '← S' };
const trqCmd = (a, b) => `${TRQ_SAL[a]} › ${TRQ_SAL[b]}`;

// o tiro do rival que pode morrer (gerentes, marcas, muros e o que ainda não está ativo, não)
function trqTiroDoRival(M, Q, slot) {
  const d = PROJ[Q.type];
  return Q.owner === slot && !Q.dead && !Q.hold && !d.solid && !d.noClash && (!d.active || d.active(Q));
}

// ---------- postos: com aviso, sob ou atrás do rival ----------
// lado do rival em relação a ele; o posto segue o rival 10 quadros (alcance máximo `reach`) e fixa
function trqPostoPlace(M, P) {
  const d = PROJ[P.type], F = M.fighters[P.owner], O = M.fighters[1 - P.owner];
  P.side = trqLado(O.x, F.x, P.side);
  const reach = d.reach || 620;
  const x = clamp(O.x + P.side * (d.off || 0), F.x - reach, F.x + reach);
  P.x = clamp(x, -trqLim(), trqLim());
}
function trqPostoInit(M, P, F) {
  P.x = F.x + F.face * 200; P.y = 0; P.vx = 0; P.vy = 0; P.side = F.face; P.k = 0; P.placed = 0; P.trqCast = F.trqCast;
}
// o golpe da vez (sequência de acertos) com a direção pelo lado: para longe dele, ou para ele (toward)
function trqPostoHit(P) {
  const d = PROJ[P.type], h = d.seq[Math.min(P.k, d.seq.length - 1)];
  return Object.assign({}, h, { dir: d.toward ? -P.side : P.side });
}
function trqPostoStep(M, P) {
  const d = PROJ[P.type];
  if (P.t <= TRQ_POSTO_FOLLOW) { trqPostoPlace(M, P); P.placed = 1; }
  if (P.t >= d.warn - 1) P.hitOverride = trqPostoHit(P);
}
function trqPostoContact(M, P) { P.k++; }
function trqPostoBox(P) { const d = PROJ[P.type]; return [P.x - d.w / 2, (d.top || -d.h), d.w, d.h]; }
// define um posto (aviso `warn`, ativo por `dur`, acertos em `seq`)
function trqPosto(o) {
  const seq = o.seq.map(trqHitDef);
  return Object.assign({
    life: o.warn + o.dur + 2, hits: seq.length, rehit: o.rehit || 14, noReflect: true, noClash: true, pierce: true, worldOut: true,
    hit: seq[0], seq,
    active(P) { return P.t >= this.warn && P.t < this.warn + this.dur; },
    init: trqPostoInit, step: trqPostoStep, onContact: trqPostoContact, box: trqPostoBox,
  }, o, { seq, hit: seq[0] });
}
const trqHf = (fid, o) => Object.assign({ trqFrase: fid }, o);

// IGNIS SURGE: o anel de giz se fecha sob o rival e o fogo sobe (três acertos, o último lança)
PROJ.trqBaixo = trqPosto({
  warn: 24, dur: 17, w: 70, h: 220, rehit: 6,
  seq: [trqHf('SIS', { dmg: 16, stun: 26, bstun: 10, kb: [0, -300], akb: [0, -320], stop: 3, h: 'mid', fx: 'trqChama', sfx: 'trqMacarico' }),
    trqHf('SIS', { dmg: 16, stun: 26, bstun: 10, kb: [0, -300], akb: [0, -320], stop: 3, h: 'mid', fx: 'trqChama', sfx: 'trqMacarico' }),
    trqHf('SIS', { dmg: 28, stun: 34, bstun: 14, kb: [60, -820], akb: [60, -820], stop: 8, h: 'mid', fx: 'trqFogoSobe', sfx: 'trqMacarico', big: 1 })],
});
// SAL SURGE: cristais de sal sobem até o joelho e prendem o rival no chão (no ar, lançam)
PROJ.trqSalJoelho = trqPosto({
  warn: 18, dur: 9, w: 100, h: 110,
  seq: [trqHf('SSS', { dmg: 34, stun: 46, bstun: 14, kb: [0, 0], akb: [40, -700], stop: 8, h: 'low', fx: 'trqSalCristal', sfx: 'trqCristal', trqAnim: 'trqSalgado', big: 1 })],
});
// FUMUS SURGE: o anel desce pela cabeça do rival e aperta na gola, erguendo-o
PROJ.trqGola = trqPosto({
  warn: 16, dur: 9, w: 84, h: 110, top: -225,
  seq: [trqHf('SFS', { dmg: 24, stun: 34, bstun: 12, kb: [0, -520], akb: [0, -560], floaty: 0.35, stop: 6, h: 'high', fx: 'trqFumo', sfx: 'trqAperta', trqAnim: 'trqGola', big: 1 })],
});
// AQUA SURGE: o gêiser de água benta
PROJ.trqGeiser = trqPosto({
  warn: 18, dur: 11, w: 92, h: 280,
  seq: [trqHf('SAS', { dmg: 40, stun: 36, bstun: 14, kb: [0, -1250], akb: [0, -1250], stop: 9, h: 'mid', fx: 'trqGeiserHit', sfx: 'trqJato', big: 1 })],
});
// FUMUS RETRO: o laço de anéis encadeados pega o rival pelas costas e o traz
PROJ.trqLaco = trqPosto({
  warn: 12, dur: 9, w: 100, h: 110, top: -160, off: 60, reach: 560,
  seq: [trqHf('SFR', { dmg: 22, stun: 30, bstun: 12, kb: [0, 0], pullTo: 64, stop: 6, h: 'mid', fx: 'trqFumo', sfx: 'trqSoproVolta' })],
});
// AQUA RETRO: água benta na nuca; o rival cambaleia dois passos para o lado dele
PROJ.trqRespingo = trqPosto({
  warn: 12, dur: 7, w: 100, h: 120, top: -235, off: 46, reach: 560, toward: true,
  seq: [trqHf('SAR', { dmg: 28, stun: 60, bstun: 14, kb: [600, 0], akb: [300, -300], stop: 7, h: 'high', fx: 'trqBento', sfx: 'trqRespingo', trqAnim: 'trqTonto' })],
});
// IGNIS RETRO: a roda de fogo nasce 150 u atrás do rival e rola até ele, trazendo-o (forma em 6 quadros e rola a 700 u/s)
PROJ.trqRoda = trqPosto({
  warn: 6, dur: 40, w: 84, h: 84, top: -86, off: 150, reach: 560, rehit: 8,
  seq: [trqHf('SIR', { dmg: 20, stun: 28, bstun: 10, kb: [0, 0], pullTo: 90, stop: 5, h: 'mid', fx: 'trqChama', sfx: 'trqPedra' }),
    trqHf('SIR', { dmg: 30, stun: 32, bstun: 12, kb: [0, 0], pullTo: 90, stop: 7, h: 'mid', fx: 'trqChama', sfx: 'trqPedra', big: 1 })],
});
PROJ.trqRoda.step = function trqRodaStep(M, P) {
  if (P.t <= this.warn) { trqPostoPlace(M, P); P.placed = 1; }
  else { P.vx = -P.side * 700; P.x += P.vx * DT; }
  P.hitOverride = trqPostoHit(P);
  if (Math.abs(P.x) >= trqLim() + 30) killProj(M, P, 'parede');
};

// ---------- tiros das frases ----------
// IGNIS VADE: o fogo corre rente ao chão até a parede (14 + 14 + 22, o último derruba); não deixa fogo no chão
const TRQ_CORRE_SEQ = [{ dmg: 14, stun: 26, bstun: 10, kb: [60, 0], stop: 3 }, { dmg: 14, stun: 26, bstun: 10, kb: [60, 0], stop: 3 }, { dmg: 22, stun: 30, bstun: 12, kb: [260, -360], kd: true, stop: 7, big: 1 }]
  .map(o => trqHitDef(Object.assign({ h: 'low', fx: 'trqChama', sfx: 'trqEstalo', trqFrase: 'SIV' }, o)));
PROJ.trqCorre = {
  life: 34, hits: 3, rehit: 3, w: 90, h: 44, noReflect: true, pierce: true, seq: TRQ_CORRE_SEQ, hit: TRQ_CORRE_SEQ[0],
  active(P) { return !P.dead; },
  init(M, P, F) { P.x = F.x + F.face * 60; P.y = -22; P.vx = F.face * 860; P.vy = 0; P.k = 0; P.trqCast = F.trqCast; },
  step(M, P) { P.x += P.vx * DT; P.hitOverride = TRQ_CORRE_SEQ[Math.min(P.k, 2)]; if (Math.abs(P.x) >= trqLim() + 20) killProj(M, P, 'parede'); },
  onContact(M, P) { P.k++; },
};
// FUMUS VADE: o anel de tabaco rola de pé, rente ao chão, e derruba
PROJ.trqAnel = {
  life: 34, hits: 1, w: 60, h: 64, noReflect: true,
  hit: { dmg: 26, stun: 26, bstun: 12, kb: [300, -380], kd: true, stop: 6, h: 'low', fx: 'trqFumo', sfx: 'trqAnel', trqFrase: 'SFV' },
  active(P) { return !P.dead; },
  init(M, P, F) { P.x = F.x + F.face * 56; P.y = -34; P.vx = F.face * 640; P.vy = 0; P.trqCast = F.trqCast; },
};
// AQUA VADE: a onda de água benta empurra e lava os tiros do rival que tocar (noClash: o choque genérico não a mata)
const TRQ_ONDA_SEQ = [trqHitDef({ dmg: 18, stun: 24, bstun: 10, kb: [300, 0], stop: 4, h: 'mid', fx: 'trqBento', sfx: 'trqMarulho', trqFrase: 'SAV' }),
  trqHitDef({ dmg: 24, stun: 26, bstun: 12, kb: [520, 0], stop: 6, h: 'mid', fx: 'trqBento', sfx: 'trqMarulho', trqFrase: 'SAV', big: 1 })];
PROJ.trqOnda = {
  life: 40, hits: 2, rehit: 8, w: 70, h: 130, noReflect: true, noClash: true, pierce: true, seq: TRQ_ONDA_SEQ, hit: TRQ_ONDA_SEQ[0],
  active(P) { return !P.dead; },
  init(M, P, F) { P.x = F.x + F.face * 70; P.y = -65; P.vx = F.face * 700; P.vy = 0; P.k = 0; P.trqCast = F.trqCast; },
  step(M, P) {
    P.x += P.vx * DT;
    P.hitOverride = TRQ_ONDA_SEQ[Math.min(P.k, 1)];
    const box = projBox(P);
    for (const Q of M.projectiles) {
      if (Q === P || !trqTiroDoRival(M, Q, 1 - P.owner) || !overlapBox(box, projBox(Q))) continue;
      emit(M, 'trqLava', M.fighters[P.owner], { px: Q.x, py: Q.y, ptype: Q.type });
      killProj(M, Q, 'agua');
    }
    if (Math.abs(P.x) >= trqLim() + 30) killProj(M, P, 'parede');
  },
  onContact(M, P) { P.k++; },
};
// SAL VADE: o risco de sal corre 360 u em 12 quadros (20, baixo, uma vez) e vira a linha (marca) que fica 300 quadros
PROJ.trqRisco = {
  life: 14, hits: 99, w: 60, h: 40, noReflect: true, noClash: true, pierce: true,
  hit: { dmg: 20, stun: 22, bstun: 10, kb: [120, 0], stop: 4, h: 'low', fx: 'trqSal', sfx: 'trqSalGraos', trqFrase: 'SSV' },
  active(P) { return !P.dead && !P.didHit && P.t <= 12; },
  init(M, P, F) { P.x0 = P.x = F.x + F.face * 30; P.y = -20; P.vx = F.face * 1800; P.vy = 0; P.didHit = 0; P.trqCast = F.trqCast; },
  step(M, P) {
    const lim = trqLim();
    P.x = clamp(P.x + P.vx * DT, -lim, lim);
    if (P.t < 12 && Math.abs(P.x) < lim) return;
    const F = M.fighters[P.owner];
    spawnProjectile(M, F, M.fighters[1 - P.owner], 'trqLinha', { x0: Math.min(P.x0, P.x), x1: Math.max(P.x0, P.x) });
    killProj(M, P, 'linha');
  },
  onContact(M, P) { P.didHit = 1; },
};
// marca sem corpo (sólida, em x = 1e6, dono = o rival; o Constantino em P.trq)
function trqMarcaInit(P, F) { P.trq = F.slot; P.owner = 1 - F.slot; P.x = TRQ_OFF; P.y = TRQ_FAR; P.vx = 0; P.vy = 0; P.age = 0; P.face0 = F.face; P.trqCast = F.trqCast; }
// a linha de sal: tiro do rival que entra na faixa (até 220 u de altura) morre; não barra corpo
PROJ.trqLinha = {
  life: 1e9, hits: 1, solid: true, noClash: true, noReflect: true, worldOut: true,
  hit: { dmg: 0, stun: 0, kb: [0, 0] },
  active() { return false; },
  init(M, P, F, O, o) { trqMarcaInit(P, F); P.x0 = o.x0; P.x1 = o.x1; emit(M, 'trqLinhaNasce', F, { x0: P.x0, x1: P.x1 }); },
  step(M, P) {
    const F = M.fighters[P.trq];
    if (F.trqRound !== M.round || ++P.age >= TRQ_MARCA_LIFE) { emit(M, 'trqSalSome', F, { x0: P.x0, x1: P.x1 }); killProj(M, P, 'tempo'); return; }
    for (const Q of M.projectiles) {
      if (!trqTiroDoRival(M, Q, 1 - P.trq) || Q.x < P.x0 - 20 || Q.x > P.x1 + 20 || Q.y < -TRQ_LINHA_H) continue;
      emit(M, 'trqSalMata', F, { px: Q.x, py: Q.y, ptype: Q.type });
      killProj(M, Q, 'sal');
    }
  },
  box: trqGhostBox,
};
// SAL RETRO: o sal cai 110 u atrás do rival; quem recua a pé por cima dele se queima (uma vez; pular é livre). O empurrão vai
// para o lado do Constantino (o `face` da marca empurraria para longe)
const TRQ_ATRAS_H = trqHitDef({ dmg: 26, stun: 24, bstun: 10, kb: [160, 0], akb: [160, -300], stop: 6, h: 'low', fx: 'trqSalQueima', sfx: 'trqSalChia', trqFrase: 'SSR' });
const TRQ_RECUA = new Set(['walk', 'run', 'backdash', 'brake', 'block', 'idle']);
PROJ.trqAtras = {
  life: 1e9, hits: 1, solid: true, noClash: true, noReflect: true, worldOut: true,
  hit: { dmg: 0, stun: 0, kb: [0, 0] },
  active() { return false; },
  init(M, P, F) { trqMarcaInit(P, F); P.px = null; },
  step(M, P) {
    const F = M.fighters[P.trq], O = M.fighters[1 - P.trq];
    if (F.trqRound !== M.round || ++P.age >= TRQ_MARCA_LIFE) { emit(M, 'trqSalSome', F, { x0: P.px - 45, x1: P.px + 45 }); killProj(M, P, 'tempo'); return; }
    if (P.px === null) {
      P.side = trqLado(O.x, F.x, P.face0);
      P.px = clamp(O.x + P.side * TRQ_ATRAS_DX, -trqLim(), trqLim());
      emit(M, 'trqAtrasNasce', F, { px: P.px, side: P.side });
      return;
    }
    const side = trqLado(O.x, F.x, P.side);
    if (O.y < -1 || !TRQ_RECUA.has(O.st) || Math.abs(O.x - P.px) > TRQ_ATRAS_W / 2 || O.vx * side < 30 || O.hp <= 0 || M.cine) return;
    emit(M, 'trqQueimaSal', F, { px: P.px, target: O.slot });
    applyContact(M, F, O, Object.assign({}, TRQ_ATRAS_H, { dir: -side }), [O.x, -40], P);
    killProj(M, P, 'queimou');
  },
  box: trqGhostBox,
};

// ---------- poses das frases ----------
Object.assign(TRQ_DEF.poses, trqPoses({
  // IGNIS VADE / SURGE / RETRO: a chama do isqueiro empurrada, jogada no chão, mandada para trás do rival
  trqFogoVai: { hip: [12, -78], ln: 22, hd: 6, hF: [60, -10], hB: [-6, 40], fF: [36, 0], fB: [-24, 0], aux: 3, nk: 7, glow: 1 },
  trqFogoChao: { hip: [2, -58], ln: 34, hd: 26, hF: [48, 42], hB: [10, 30], fF: [30, 0], fB: [-28, 0], aux: 3, nk: 6, glow: 1 },
  trqFogoRoda: { hip: [8, -80], ln: 16, hd: 4, hF: [50, -30], hB: [-20, 10], fF: [30, 0], fB: [-24, 0], aux: 3, nk: 6, glow: 1 },
  // SAL VADE / SURGE / RETRO: o risco no chão, o punhado jogado aos pés, o arco por cima do rival
  trqSalRisco: { hip: [6, -54], ln: 36, hd: 26, hF: [20, -6], hB: [52, 40], fF: [36, 0], fB: [-30, 0], aux: 2, nk: 4, pl: 10, pa: -30 },
  trqSalSobe: { hip: [4, -80], ln: 14, hd: 12, hF: [18, -20], hB: [50, 10], fF: [30, 0], fB: [-24, 0], aux: 2, nk: 6, pl: 10, pa: -60, glow: 0.6 },
  trqSalArco: { hip: [6, -84], ln: 2, hd: -12, hF: [16, -24], hB: [44, -52], fF: [28, 0], fB: [-24, 0], aux: 2, nk: 6, pl: 10, pa: -70 },
  // FUMUS VADE / SURGE / RETRO: sopra baixo, sopra para cima, sopra de lado com o laço
  trqSoproBaixo: { hip: [4, -70], ln: 30, hd: 26, hF: [24, -2], hB: [10, 30], fF: [30, 0], fB: [-26, 0], aux: 2, nk: 6, pl: 10, pa: -20 },
  trqSoproCima: { hip: [0, -86], ln: -6, hd: -22, hF: [20, -32], hB: [16, 10], fF: [24, 0], fB: [-22, 0], aux: 2, nk: 6, pl: 10, pa: -110 },
  trqSoproLado: { hip: [6, -82], ln: 10, hd: 0, hF: [16, -24], hB: [54, -20], fF: [28, 0], fB: [-22, 0], aux: 2, nk: 6, pl: 10, pa: -70, glow: 0.5 },
  // AQUA VADE / SURGE / RETRO: o frasco atirado em leque, despejado no chão, sacudido por cima
  trqAguaVai: { hip: [12, -80], ln: 20, hd: 6, hF: [58, -14], hB: [-6, 36], fF: [36, 0], fB: [-24, 0], aux: 5, nk: 7, glow: 0.6 },
  trqAguaChao: { hip: [2, -62], ln: 30, hd: 26, hF: [44, 36], hB: [10, 30], fF: [30, 0], fB: [-28, 0], aux: 5, nk: 6, glow: 0.6 },
  trqAguaArco: { hip: [6, -84], ln: 0, hd: -10, hF: [40, -52], hB: [-10, 10], fF: [28, 0], fB: [-24, 0], aux: 5, nk: 6, glow: 0.6 },
  // VADE RETRO: agarra pela gola, a palma na testa; o grito
  trqAgarraGola: { hip: [12, -80], ln: 16, hd: 6, hF: [18, -22], hB: [56, -24], fF: [34, 0], fB: [-24, 0], aux: 2, nk: 1, pl: 10, pa: -70 },
  trqPalmaTesta: { hip: [10, -82], ln: 10, hd: -4, hF: [56, -38], hB: [50, -14], fF: [34, 0], fB: [-26, 0], aux: 6, nk: 1, glow: 0.8 },
  trqGrito: { hip: [16, -78], ln: 22, hd: -10, hF: [60, -36], hB: [40, -6], fF: [44, 0], fB: [-30, 0], aux: 6, nk: 6, glow: 1 },
}));

// uma frase: s/a/r da troca no quadro 1, o tiro/posto no primeiro ativo, recarga própria, lista de golpes
function trqFrase(id, a, b, o) {
  return Object.assign({ special: true, frase: true, cmd: trqCmd(a, b), hits: [], cancel: ['X'] }, o);
}
Object.assign(MOVES.constantino, {
  SIV: trqFrase('SIV', 'IGNIS', 'VADE', {
    name: 'Fogo que Corre', s: 12, a: 4, r: 22, cd: 60,
    desc: 'IGNIS, VADE: o fogo corre rente ao chão até a parede.',
    anim: [[0, 'trqIgnisW'], [6, { p: 'trqIgnis', gh: 0.2 }, 'o'], [12, { p: 'trqFogoVai', gh: 0.7 }, 'snap'], [16, 'trqFogoVai'], [26, { p: 'trqIgnisW', glow: 0 }, 'o'], [38, 'ready', 'sine']],
    proj: [[12, 'trqCorre']], ev: [[6, 'trqFraseRisca'], [12, 'trqFogoCorreFx']], cw: [12, 28],
  }),
  SIS: trqFrase('SIS', 'IGNIS', 'SURGE', {
    name: 'Fogo por Baixo', s: 14, a: 2, r: 24, cd: 120,
    desc: 'IGNIS, SURGE: o anel de giz se fecha sob o rival e o fogo sobe.',
    anim: [[0, 'trqIgnisW'], [6, { p: 'trqSurgeW', aux: 3 }, 'o'], [14, { p: 'trqFogoChao', gh: 0.6 }, 'snap'], [18, 'trqFogoChao'], [28, { p: 'trqSurgeW', aux: 3, glow: 0 }, 'o'], [40, 'ready', 'sine']],
    proj: [[14, 'trqBaixo']], ev: [[6, 'trqFraseRisca'], [14, 'trqPalmaChao']], cw: [14, 30],
  }),
  SIR: trqFrase('SIR', 'IGNIS', 'RETRO', {
    name: 'Roda do Isqueiro', s: 12, a: 2, r: 22, cd: 150,
    desc: 'IGNIS, RETRO: uma roda de fogo nasce atrás do rival e rola até ele, trazendo-o.',
    anim: [[0, 'trqIgnisW'], [6, { p: 'trqRetroW', aux: 3 }, 'o'], [12, { p: 'trqFogoRoda', gh: 0.6 }, 'snap'], [16, 'trqFogoRoda'], [26, { p: 'trqRetroW', aux: 3, glow: 0 }, 'o'], [36, 'ready', 'sine']],
    proj: [[12, 'trqRoda']], ev: [[6, 'trqFraseRisca'], [12, 'trqPederneira']], cw: [12, 28],
  }),
  SSV: trqFrase('SSV', 'SAL', 'VADE', {
    name: 'Risco de Sal', s: 10, a: 6, r: 18, cd: 300,
    desc: 'SAL, VADE: uma linha de sal no chão; tiro do rival que a cruza morre.',
    anim: [[0, 'trqSalW'], [5, { p: 'trqSweepW', nk: 4 }, 'o'], [10, { p: 'trqSalRisco', gh: 0.5 }, 'snap'], [16, { p: 'trqSalRisco', hB: [60, 40] }, 'sine'], [24, 'trqSweepW', 'o'], [34, 'ready', 'sine']],
    proj: [[10, 'trqRisco']], ev: [[5, 'trqFraseRisca'], [10, 'trqSalCorreFx']], cw: [10, 26],
  }),
  SSS: trqFrase('SSS', 'SAL', 'SURGE', {
    name: 'Sal até os Joelhos', s: 14, a: 2, r: 22, cd: 150,
    desc: 'SAL, SURGE: cristais de sal sobem sob o rival e o prendem no chão.',
    anim: [[0, 'trqSalW'], [6, { p: 'trqSurgeW', nk: 4 }, 'o'], [14, { p: 'trqSalSobe', gh: 0.6 }, 'snap'], [18, 'trqSalSobe'], [28, { p: 'trqSalW', glow: 0 }, 'o'], [38, 'ready', 'sine']],
    proj: [[14, 'trqSalJoelho']], ev: [[6, 'trqFraseRisca'], [14, 'trqPalmaChao']], cw: [14, 30],
  }),
  SSR: trqFrase('SSR', 'SAL', 'RETRO', {
    name: 'Sem Volta', s: 12, a: 2, r: 20, cd: 300,
    desc: 'SAL, RETRO: o sal cai atrás do rival; quem recua a pé por cima dele se queima.',
    anim: [[0, 'trqSalW'], [6, { p: 'trqSalW', hB: [10, 30] }, 'o'], [12, { p: 'trqSalArco', gh: 0.5 }, 'snap'], [16, 'trqSalArco'], [24, { p: 'trqSalW', nk: 6 }, 'o'], [34, 'ready', 'sine']],
    proj: [[12, 'trqAtras']], ev: [[6, 'trqFraseRisca'], [12, 'trqSalArcoFx']], cw: [12, 28],
  }),
  SFV: trqFrase('SFV', 'FUMUS', 'VADE', {
    name: 'Anel Rasteiro', s: 10, a: 4, r: 20, cd: 60,
    desc: 'FUMUS, VADE: um anel de fumaça rola rente ao chão e derruba.',
    anim: [[0, 'trqTragaFundo'], [6, { p: 'trqTragaFundo', hd: -18 }, 'sine'], [10, { p: 'trqSoproBaixo', gh: 0.4 }, 'snap'], [14, 'trqSoproBaixo'], [24, 'trqCrouch', 'o'], [34, 'ready', 'sine']],
    proj: [[10, 'trqAnel']], ev: [[4, 'trqFraseRisca'], [10, 'trqSoproFx']], cw: [10, 26],
  }),
  SFS: trqFrase('SFS', 'FUMUS', 'SURGE', {
    name: 'Anel na Gola', s: 14, a: 2, r: 22, cd: 180,
    desc: 'FUMUS, SURGE: um anel desce pela cabeça do rival e aperta na gola.',
    anim: [[0, 'trqTragaFundo'], [8, { p: 'trqTragaFundo', hd: -18 }, 'sine'], [14, { p: 'trqSoproCima', gh: 0.4 }, 'snap'], [18, 'trqSoproCima'], [28, 'trqTraga', 'o'], [38, 'ready', 'sine']],
    proj: [[14, 'trqGola']], ev: [[6, 'trqFraseRisca'], [14, 'trqSoproFx']], cw: [14, 30],
  }),
  SFR: trqFrase('SFR', 'FUMUS', 'RETRO', {
    name: 'Laço de Fumaça', s: 12, a: 2, r: 20, cd: 150,
    desc: 'FUMUS, RETRO: um laço de fumaça pega o rival pelas costas e o traz.',
    anim: [[0, 'trqTragaFundo'], [6, { p: 'trqRetroW', hd: -10 }, 'o'], [12, { p: 'trqSoproLado', gh: 0.5 }, 'snap'], [16, 'trqSoproLado'], [24, { p: 'trqGravataPuxa', aux: 2 }, 'o'], [34, 'ready', 'sine']],
    proj: [[12, 'trqLaco']], ev: [[6, 'trqFraseRisca'], [12, 'trqSoproFx'], [20, 'trqPuxaFx']], cw: [12, 28],
  }),
  SAV: trqFrase('SAV', 'AQUA', 'VADE', {
    name: 'Onda Benta', s: 12, a: 4, r: 22, cd: 90,
    desc: 'AQUA, VADE: uma onda de água benta empurra e lava os tiros do rival.',
    anim: [[0, 'trqAquaW'], [6, { p: 'trqRiscaW', aux: 5 }, 'o'], [12, { p: 'trqAguaVai', gh: 0.6 }, 'snap'], [16, 'trqAguaVai'], [26, { p: 'trqRiscaW', aux: 5, glow: 0 }, 'o'], [38, 'ready', 'sine']],
    proj: [[12, 'trqOnda']], ev: [[6, 'trqFraseRisca'], [12, 'trqOndaFx']], cw: [12, 28],
  }),
  SAS: trqFrase('SAS', 'AQUA', 'SURGE', {
    name: 'Gêiser Bento', s: 14, a: 2, r: 24, cd: 150,
    desc: 'AQUA, SURGE: um gêiser de água benta joga o rival para o alto.',
    anim: [[0, 'trqAquaW'], [6, { p: 'trqSurgeW', aux: 5 }, 'o'], [14, { p: 'trqAguaChao', gh: 0.6 }, 'snap'], [18, 'trqAguaChao'], [28, { p: 'trqSurgeW', aux: 5, glow: 0 }, 'o'], [40, 'ready', 'sine']],
    proj: [[14, 'trqGeiser']], ev: [[6, 'trqFraseRisca'], [14, 'trqDespejaFx']], cw: [14, 30],
  }),
  SAR: trqFrase('SAR', 'AQUA', 'RETRO', {
    name: 'Respingo na Nuca', s: 12, a: 2, r: 22, cd: 300,
    desc: 'AQUA, RETRO: água benta na nuca; o rival cambaleia para a frente.',
    anim: [[0, 'trqAquaW'], [6, { p: 'trqRetroW', aux: 5 }, 'o'], [12, { p: 'trqAguaArco', gh: 0.5 }, 'snap'], [16, 'trqAguaArco'], [26, { p: 'trqRetroW', aux: 5, glow: 0 }, 'o'], [36, 'ready', 'sine']],
    proj: [[12, 'trqRespingo']], ev: [[6, 'trqFraseRisca'], [12, 'trqSacodeFx']], cw: [12, 28],
  }),
  SVR: trqFrase('SVR', 'VADE', 'RETRO', {
    name: 'Vade Retro na Testa', s: 8, a: 3, r: 26, cd: 180, multi: true,
    desc: 'VADE, RETRO: agarra, põe a palma na testa e grita o latim na cara dele.',
    anim: [[0, 'trqRiscaW'], [4, { p: 'trqGravataW', gh: 0.3 }, 'o'], [8, { p: 'trqAgarraGola', gh: 0.6 }, 'snap'], [12, 'trqAgarraGola'], [18, { p: 'trqPalmaTesta', gh: 0.4 }, 'o'], [30, { p: 'trqPalmaTesta', hd: -10 }, 'sine'],
      [34, { p: 'trqGrito', gh: 1 }, 'snap'], [37, 'trqGrito']],
    hits: [
      { f: 8, n: 3, box: [20, -170, 92, 120], dmg: 20, stun: 44, bstun: 10, kb: [0, 0], grab: true, unblock: true, stop: 6, h: 'mid', fx: 'trqGiz', sfx: 'trqAgarra', trqFrase: 'SVR' },
      { f: 34, n: 2, box: [0, -210, 150, 210], dmg: 80, stun: 40, bstun: 16, kb: [900, -300], akb: [900, -320], wb: true, unblock: true, stop: 12, h: 'high', fx: 'trqVadeRetro', sfx: 'trqGrito', big: 2, trqFrase: 'SVR' },
    ],
    noPush: [8, 34],
    ev: [[4, 'trqFraseRisca'], [18, 'trqTestaFx'], [34, 'trqGritoFx']],
    script(M, F, O, f) {
      if (f <= 7 && !F.connected) chaseTo(F, trqPast(O), 70, 520);
      if (f >= 11 && f <= 33 && trqPin(M, F, f, 11, 33, 'hitHigh')) trqClose(F, trqPast(O), 70, 0.3);
    },
    cw: [34, 40],
  }),
});
