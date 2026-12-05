// Golpes dos Punhos de Lava (dados) — a base: toque de pedra, direto de brasa, soco de pedreira, ombro de encosta,
// gancho de poço, joelho de laje, pisão de sumô e os aéreos. Os outros ficam em lava-special.js (especiais, ↓ e ←
// pesado, supremo e IA), lava-plus.js (direções, aéreos de ↓ e o combo neutro) e lava-combos.js (sequências).
//
// MECÂNICA DE ASSINATURA — CROSTA E BRASA. Tudo é estado da simulação (determinístico), com o prefixo `brs`.
//  - CROSTA (F.brsCr = [frente, trás], camadas inteiras de 0 a 3; o round começa em [1, 1]). Braço com 0 = EM BRASA.
//  - ESFRIAR (onTick): cada braço com F.brsWait = 0 e menos de 3 camadas soma em F.brsGrow +2 parado (idle, block), +1
//    andando, correndo, freando ou pousando; nada no ar, em golpe, apanhando ou com os pés numa poça dele. Aos 80, +1
//    camada (evento brsCrust). Esfriar é ganho: da brasa às três camadas, 2 s imóvel.
//  - ESQUENTAR (onContact): braço que encosta no rival (acerto, bloqueio ou armadura) fica com F.brsWait = 100 e
//    F.brsGrow = 0. Quebra no vazio: 40.
//  - TODO ACERTO DE PUNHO DECLARA O BRAÇO (`brsArm`: 0 frente, 1 trás, 2 os dois). Chute, joelho, ombro e cabeça não têm.
//  - QUEBRA (brsCommit, no afterState do primeiro quadro ativo, com o modHit de garantia): o braço do acerto com n ≥ 1
//    camadas vai a 0, acerte ou não, uma vez por golpe e por braço (com os dois braços, n é a soma, teto 4). O acerto sai
//    com dano +7n, guarda +10n, atordoamento +2n e empurrão × (1 + 0,15n); com n ≥ 3, `big`. Em acerto ou bloqueio
//    derrama uma POÇA sob o rival (largura 70 + 25n, vida 120 + 40n); no vazio, sob o próprio punho e com metade da vida.
//  - ARMADURA DE CROSTA (afterState, o único que escreve F.armorT): golpes com `brsArmor: [a, b]` só têm armadura nos
//    quadros da janela em que o braço do golpe (nos de corpo e nos de dois braços, o da frente) tem 2 ou mais camadas.
//    Cada golpe aguentado lasca 1 camada (onDefend); fora do golpe, F.armorT = 0 sempre.
//  - EM BRASA: o acerto GRUDA (empurrão × 0,6 nos acertos de chão que não lançam e não têm `wb`, dano × 1,08); a GUARDA
//    MOLE tira 4 de vida a mais em cada golpe bloqueado com o braço da frente em brasa (nunca nocauteia).
//  - PESO DA CROSTA (afterState): cada camada das seis tira 4% do TETO de andar e correr (limita, não multiplica).
//  - POÇA (PROJ.brsPool): queima o rival 3 a cada 12 quadros com ele no chão dentro dela; até 2 por dono. O JORRO: golpe
//    de chão com `brsQuake: [quadro, x0, x1]` que alcança uma poça dele a faz estourar (PROJ.brsGush), uma por golpe.
//  - ENTIDADE SEM CORPO: a poça não acerta como golpe e não pode enganar a IA nem os kits que varrem `projectiles`. Fica
//    como as do Mestre do Relógio: sólida (o motor e as buscas pulam), em x = 1e6 e y = −9000, com o rival como dono; o
//    lugar de verdade está em P.px e o dono em P.brs. Por isso o startCine não a apaga (e as cenas ainda a guardam).
'use strict';

const BRS_TETO = 3, BRS_GROW = 80, BRS_WAIT_HIT = 100, BRS_WAIT_VAZIO = 40, BRS_Q_TETO = 4;
const BRS_RATE = { idle: 2, block: 2, walk: 1, run: 1, brake: 1, land: 1 };
const BRS_Q_DMG = 7, BRS_Q_G = 10, BRS_Q_STUN = 2, BRS_Q_KB = 0.15, BRS_Q_BIG = 3;
const BRS_POCA_W = 70, BRS_POCA_WK = 25, BRS_POCA_L = 120, BRS_POCA_LK = 40, BRS_POCA_MAX = 2;
const BRS_GRUDA_KB = 0.6, BRS_GRUDA_DMG = 1.08, BRS_MOLE = 4, BRS_ARMOR_MIN = 2, BRS_PESO = 0.04;
const BRS_QUEIMA = 3, BRS_QUEIMA_T = 12, BRS_SCORCH_T = 10;
const BRS_OFF = 1e6, BRS_FAR = -9000;
const BRS_ROTULO_T = 50;                                  // quadros dos rótulos QUEBRA ×n e GUARDA MOLE

const BRS_PUNHO_F = ['sh', 'eF', 'hF'];                   // do ombro ao punho da frente (pega colado)
const BRS_PUNHO_T = ['sh', 'eB', 'hB'];
const BRS_ANTE_F = ['eF', 'hF'];                          // só o antebraço (golpes que chegam esticados)
const BRS_ANTE_T = ['eB', 'hB'];
const BRS_PERNA_F = ['hip', 'kF', 'fF'];
const BRS_PERNA_T = ['hip', 'kB', 'fB'];
const BRS_OMBRO = [['neck', 'sh', 'eF'], ['neck', 'head']];

const brsLim = () => ARENA.half - ARENA.wallPad;
// ganhos, gastos e regras só valem na luta (nada na entrada, no fim de round nem na cinemática)
const brsLive = M => M.phase === 'fight' && !M.cine;

// ---------- estado ----------
function brsInit(M, F) {
  if (F.brsRound === M.round) return;
  F.brsRound = M.round;
  F.brsCr = [1, 1]; F.brsGrow = [0, 0]; F.brsWait = [0, 0];
  F.brsQN = 0; F.brsQT = 0; F.brsQMask = 0; F.brsQPend = {}; F.brsMoleT = 0; F.brsChipT = 0;
  F.brsArmorArm = 0; F.brsSetT = 0; F.brsSetN = 0; F.brsWeak = 0; F.brsQuakeAt = -1; F.brsBurnF = -1;
  F.brsXN = 0; F.brsKeep = null; F.brsHugN = 0;
}
// muda as camadas de um braço; toda virada sai como evento (o desenho fecha ou quebra as placas)
function brsSetCr(M, F, i, n, why) {
  const v = clamp(n | 0, 0, BRS_TETO), was = F.brsCr[i];
  if (v === was) return;
  F.brsCr[i] = v;
  if (v > was) emit(M, 'brsCrust', F, { arm: i, n: v, why: why || '' });
  else emit(M, 'brsLoss', F, { arm: i, n: v, was, why: why || '' });
}
// quantas camadas no total (o peso e a HUD)
const brsTotal = F => (F.brsCr ? F.brsCr[0] + F.brsCr[1] : 2);
// o braço que vai de escudo num golpe com armadura: o de trás se o golpe é dele; senão o da frente
const brsArmorArmOf = mv => (mv.hits.length && mv.hits[0].brsArm === 1 ? 1 : 0);

// ---------- poças (entidades sem corpo) ----------
function brsPools(M, slot) {
  const out = [];
  for (const P of M.projectiles) if (!P.dead && P.type === 'brsPool' && P.brs === slot) out.push(P);
  return out;
}
function brsKillPool(M, P, why) {
  if (P.dead) return;
  P.dead = true;
  emit(M, 'brsPoolEnd', M.fighters[P.brs], { px: P.px, w: P.w, why: why || '' });
}
// derrama uma poça no chão (até 2 por dono: a mais velha seca)
function brsPour(M, F, x, w, life, why) {
  const old = brsPools(M, F.slot);
  if (old.length >= BRS_POCA_MAX) brsKillPool(M, old[0], 'troca');
  const lim = brsLim();
  const P = spawnProjectile(M, F, M.fighters[1 - F.slot], 'brsPool', { x: clamp(x, -lim, lim), w, life });
  emit(M, 'brsPool', F, { px: P.px, w: P.w, life: P.life, why: why || '', pid: P.id });
  return P;
}
// os pés dele dentro de uma poça dele: ali o braço não encrosta
function brsNaPoca(M, F) {
  if (F.y < -2) return false;
  for (const P of M.projectiles) if (!P.dead && P.type === 'brsPool' && P.brs === F.slot && Math.abs(F.x - P.px) < P.w / 2) return true;
  return false;
}
// o jorro: o golpe de chão alcança uma poça dele e ela estoura (uma por golpe). Sem poça, `abre` derrama uma nova
function brsQuake(M, F, O, x0, x1, abre) {
  const a = F.x + F.face * x0, b = F.x + F.face * x1, lo = Math.min(a, b), hi = Math.max(a, b);
  let best = null, bd = 1e9;
  for (const P of brsPools(M, F.slot)) {
    const near = clamp(P.px, lo, hi);
    if (Math.abs(P.px - near) > P.w / 2) continue;
    const d = Math.abs(P.px - F.x);
    if (d < bd) { bd = d; best = P; }
  }
  if (best) {
    brsKillPool(M, best, 'jorro');
    spawnProjectile(M, F, O, 'brsGush', { x: best.px });
    emit(M, 'brsGush', F, { px: best.px, w: best.w });
    return true;
  }
  if (abre) brsPour(M, F, F.x + F.face * abre[0], abre[1], abre[2], 'abre');
  return false;
}
// cinemática não apaga poça: as cenas guardam as vivas e devolvem as que faltarem no quadro 1, com a vida que tinham
function brsKeepPools(M, F) {
  F.brsKeep = brsPools(M, F.slot).map(P => Object.assign({}, P));
}
function brsRestorePools(M, F) {
  const keep = F.brsKeep;
  F.brsKeep = null;
  if (!keep) return;
  for (const K of keep) if (!M.projectiles.some(P => P.id === K.id && !P.dead)) M.projectiles.push(Object.assign({}, K, { dead: false }));
}

// ---------- Quebra ----------
// commit de um acerto de punho: no primeiro quadro ativo, acerte ou não, uma vez por golpe e por braço
function brsCommit(M, F, h) {
  if (h.brsArm === undefined || h.brsNoBreak || F.brsQPend[h.idx] !== undefined) return;
  const bits = h.brsArm === 2 ? 3 : 1 << h.brsArm;
  let n = 0;
  if (!(F.brsQMask & 1) && (bits & 1)) n += F.brsCr[0];
  if (!(F.brsQMask & 2) && (bits & 2)) n += F.brsCr[1];
  n = brsLive(M) ? Math.min(BRS_Q_TETO, n) : 0;
  F.brsQMask |= bits;
  F.brsQPend[h.idx] = n;
  if (n < 1) return;
  for (let i = 0; i < 2; i++) if (bits & (1 << i)) brsSetCr(M, F, i, 0, 'quebra');
  F.brsQN = n; F.brsQT = BRS_ROTULO_T;
  emit(M, 'brsBreak', F, { arm: h.brsArm, n, mv: F.mv });
}
// a quebra que não encostou em nada: a poça cai sob o próprio punho, com metade da vida, e o braço espera 40
function brsVazio(M, F, h) {
  const n = F.brsQPend[h.idx];
  if (!(n >= 1) || (F.hitMask & (1 << h.idx)) || !brsLive(M)) return;
  F.brsQPend[h.idx] = -1;
  const bits = h.brsArm === 2 ? 3 : 1 << h.brsArm;
  for (let i = 0; i < 2; i++) if (bits & (1 << i)) { F.brsWait[i] = BRS_WAIT_VAZIO; F.brsGrow[i] = 0; }
  brsPour(M, F, F.x + F.face * 60, BRS_POCA_W + BRS_POCA_WK * n, Math.round((BRS_POCA_L + BRS_POCA_LK * n) / 2), 'vazio');
  emit(M, 'brsWhiff', F, { n, arm: h.brsArm });
}
// a pancada (crosta), o abraço (escolhe o roteiro) e o gruda (brasa). Projéteis passam direto
function brsModHit(M, A, D, h, p, P) {
  if (P || h.freeze || A.brsRound !== M.round) return h;
  if (h.brsArm === undefined || h.brsNoBreak) return h;
  let n = A.brsQPend[h.idx];
  if (n === undefined) { brsCommit(M, A, h); n = A.brsQPend[h.idx]; }
  // o Abraço de Magma (os dois braços): com crosta, o roteiro que racha no corpo dele; em brasa, o que queima
  if (h.cine === 'brsHug') {
    A.brsHugN = Math.max(0, n);
    return n >= 1 ? h : Object.assign({}, h, { cine: 'brsHugHot' });
  }
  if (n >= 1) {
    const k = 1 + BRS_Q_KB * n, akb = h.akb || h.kb;
    return Object.assign({}, h, {
      dmg: h.dmg + BRS_Q_DMG * n, g: h.g + BRS_Q_G * n, stun: h.stun + BRS_Q_STUN * n, bstun: h.bstun + BRS_Q_STUN * n,
      kb: [h.kb[0] * k, h.kb[1]], akb: [akb[0] * k, akb[1]], big: n >= BRS_Q_BIG ? Math.max(h.big || 0, 1) : h.big, brsQn: n,
    });
  }
  // em brasa (o braço já estava a 0, ou quebrou num acerto anterior deste golpe)
  if (FIN_IDS.has(A.mv)) return h;
  const out = Object.assign({}, h, { dmg: Math.round(h.dmg * BRS_GRUDA_DMG), brsHot: 1 });
  const chao = D.y >= -2 && D.st !== 'juggle' && D.st !== 'air';
  if (chao && h.kb[1] >= 0 && !h.kd && !h.wb) { out.kb = [h.kb[0] * BRS_GRUDA_KB, h.kb[1]]; out.brsGruda = 1; }
  return out;
}
function brsOnContact(M, A, D, r, h, p, P) {
  if (P) return;
  brsInit(M, A);
  // reação própria do rival a este golpe, posta já no quadro do acerto (antes da pausa de impacto): o suplex do
  // Bate-Estaca o deixa de cabeça para baixo até pousar. Só a animação; a caixa de quem voa é a fixa do motor
  if (r === 'hit' && h.brsRea && D.hp > 0 && D.st === 'juggle') { playAnim(D, h.brsRea[0]); D.af = h.brsRea[1]; }
  if (h.brsArm === undefined) return;
  // o braço que encostou esquenta
  if (r === 'hit' || r === 'block' || r === 'armor') {
    const bits = h.brsArm === 2 ? 3 : 1 << h.brsArm;
    for (let i = 0; i < 2; i++) if (bits & (1 << i)) { A.brsWait[i] = BRS_WAIT_HIT; A.brsGrow[i] = 0; }
  }
  if (!brsLive(M)) return;
  // a poça da Quebra: no acerto e no bloqueio, sob o rival
  if ((r === 'hit' || r === 'block') && h.brsQn >= 1) {
    const n = h.brsQn;
    brsPour(M, A, D.x, BRS_POCA_W + BRS_POCA_WK * n, BRS_POCA_L + BRS_POCA_LK * n, r);
  }
  if (r === 'hit' && h.brsGruda) emit(M, 'brsGruda', A, { target: D.slot, px: p[0], py: p[1] });
}
// apanhar (ou ser agarrado) tira a armadura na hora; golpe aguentado lasca uma camada; guarda mole em brasa
function brsOnDefend(M, D, A, r) {
  brsInit(M, D);
  if (r === 'hit') { D.armorT = 0; return; }
  if (r === 'armor') {
    const i = D.brsArmorArm;
    brsSetCr(M, D, i, D.brsCr[i] - 1, 'lasca');
    D.brsChipT = 20;
    emit(M, 'brsChip', D, { arm: i, n: D.brsCr[i] });
    if (D.brsCr[i] < BRS_ARMOR_MIN) D.armorT = 0;
    return;
  }
  if (r === 'block' && D.brsCr[0] === 0 && brsLive(M) && D.hp > 1) {
    D.hp = Math.max(1, D.hp - BRS_MOLE);
    D.brsMoleT = BRS_ROTULO_T;
    emit(M, 'brsSoft', D, { attacker: A.slot, dmg: BRS_MOLE });
  }
}

// ---------- passo por quadro ----------
function brsOnTick(M, F) {
  brsInit(M, F);
  if (F.brsQT > 0) F.brsQT--;
  if (F.brsMoleT > 0) F.brsMoleT--;
  if (F.brsChipT > 0) F.brsChipT--;
  if (!brsLive(M)) return;
  let rate = F.y < -1 ? 0 : BRS_RATE[F.st] || 0;
  if (rate && brsNaPoca(M, F)) rate = 0;
  for (let i = 0; i < 2; i++) {
    if (F.brsWait[i] > 0) { F.brsWait[i]--; continue; }
    if (F.brsCr[i] >= BRS_TETO) { F.brsGrow[i] = 0; continue; }
    if (!rate) continue;
    F.brsGrow[i] += rate;
    if (F.brsGrow[i] >= BRS_GROW) { F.brsGrow[i] = 0; brsSetCr(M, F, i, F.brsCr[i] + 1, 'esfria'); }
  }
}
// a armadura de crosta: lida a cada quadro (o motor zera F.armorT no começo do golpe e em todo quadro de golpe)
function brsArmorStep(F, mv, f) {
  const a = mv.brsArmor;
  if (!a) return;
  const i = brsArmorArmOf(mv);
  F.brsArmorArm = i;
  F.armorT = f >= a[0] && f <= a[1] && F.brsCr[i] >= BRS_ARMOR_MIN ? 1 : 0;
}
// o peso da crosta: limita o teto de andar e correr (o motor acelera a partir do vx já reduzido)
function brsPesoStep(F) {
  if (F.st !== 'walk' && F.st !== 'run') return;
  const s = statsOf(F), n = brsTotal(F);
  if (!n || !F.vx) return;
  const teto = F.st === 'run' ? s.run : F.vx * F.face > 0 ? s.walkF : s.walkB;
  F.vx = sgn(F.vx) * Math.min(Math.abs(F.vx), teto * (1 - BRS_PESO * n));
}
// Assentar (SD): o tempo assentado conta os quadros do golpe até a carga e os da carga; +1 camada nos dois braços a
// cada 16 (ignora as esperas), teto de 3
function brsSettleStep(M, F, mv, f) {
  const t = Math.min(f, mv.charge.at) + F.chargeT, n = Math.min(BRS_TETO, Math.floor(t / mv.brsSettle));
  if (!brsLive(M)) return;
  while (F.brsSetN < n) {
    F.brsSetN++;
    for (let i = 0; i < 2; i++) { F.brsWait[i] = 0; F.brsGrow[i] = 0; brsSetCr(M, F, i, F.brsCr[i] + 1, 'assenta'); }
    emit(M, 'brsSettle', F, { n: F.brsSetN });
  }
}
// depois do estado (aqui o F.mf já é o do quadro): Assentar, a Quebra, a quebra no vazio, a armadura, o jorro e o peso
function brsAfterState(M, F, O) {
  brsInit(M, F);
  if (F.st !== 'attack') { F.armorT = 0; brsPesoStep(F); return; }
  const mv = moveOf(F);
  if (!mv) return;
  const f = F.mf;
  if (mv.brsSettle) brsSettleStep(M, F, mv, f);
  if (brsLive(M)) for (const h of mv.hits) {
    if (h.brsArm === undefined || h.brsNoBreak) continue;
    if (f === h.f) brsCommit(M, F, h);
    else if (f === h.f + h.n) brsVazio(M, F, h);
  }
  brsArmorStep(F, mv, f);
  if (mv.brsQuake && f === mv.brsQuake[0] && F.brsQuakeAt !== F.mvAt && brsLive(M)) {
    F.brsQuakeAt = F.mvAt;
    brsQuake(M, F, O, mv.brsQuake[1], mv.brsQuake[2], mv.brsOpen);
  }
}
function brsOnStart(M, F, O, id) {
  brsInit(M, F);
  F.brsQMask = 0; F.brsQPend = {}; F.brsSetN = 0;
  // a Bomba de Placa sem camada na frente vira cuspe de brasa (o roteiro do golpe escolhe o projétil)
  if (id === 'JS') F.brsWeak = F.brsCr[0] < 1 ? 1 : 0;
  // o supremo soma 4 por camada que ele tinha ao apertar
  if (id === 'X') F.brsXN = brsTotal(F);
}
// pouso dos aéreos de chão (Malho do Céu, Pisão de Cratera, Queda de Bigorna): o jorro em volta dos pés
function brsLandQuake(M, F, O, x0, x1) {
  if (!brsLive(M)) return false;
  return brsQuake(M, F, O, x0, x1, null);
}

Object.assign(BRS_DEF, {
  onTick: brsOnTick, afterState: brsAfterState, onStart: brsOnStart,
  modHit: brsModHit, onContact: brsOnContact, onDefend: brsOnDefend,
});

// ---------- projéteis ----------
// a poça: mancha viscosa no chão. Entidade sem corpo (sólida, longe de tudo, com o rival como dono); queima só o rival
// do dono, 3 a cada 12 quadros com ele no chão dentro dela (mínimo 1 de vida, sem atordoar), uma poça por vez
PROJ.brsPool = {
  life: 1e9, hits: 1, solid: true, noClash: true, noReflect: true, worldOut: true,
  init(M, P, F, O, o) {
    P.brs = F.slot; P.owner = 1 - F.slot;
    P.px = o.x; P.w = o.w; P.life = o.life; P.bt = 0;
    P.x = BRS_OFF; P.y = BRS_FAR; P.vx = 0; P.vy = 0;
  },
  step(M, P) {
    const F = M.fighters[P.brs], D = M.fighters[1 - P.brs];
    // o pulinho da queimadura volta ao parado depois de 10 quadros
    if (D.anim === 'brsScorch' && D.af >= BRS_SCORCH_T && (D.st === 'idle' || D.st === 'walk')) playAnim(D, D.st);
    if (!brsLive(M)) return;
    const dentro = D.y >= -2 && Math.abs(D.x - P.px) < P.w / 2 && !isInvulnerable(D);
    if (!dentro) { P.bt = 0; return; }
    if (F.brsBurnF === M.frame) return;
    F.brsBurnF = M.frame;
    if (++P.bt % BRS_QUEIMA_T !== 0 || D.hp <= 1) return;
    D.hp = Math.max(1, D.hp - BRS_QUEIMA);
    emit(M, 'brsBurn', F, { target: D.slot, px: D.x, dmg: BRS_QUEIMA });
    if (D.st === 'idle' || D.st === 'walk') playAnim(D, 'brsScorch');
  },
  box() { return [BRS_OFF, BRS_FAR, 1, 1]; },
  active() { return false; },
};
// o jorro: a poça estoura numa coluna curta de magma (70 × 170), baixa
PROJ.brsGush = {
  life: 16, hits: 1, noClash: true, noReflect: true, worldOut: true,
  hit: { dmg: 34, stun: 22, bstun: 12, kb: [60, -880], akb: [60, -880], stop: 7, h: 'low', fx: 'brsGushHit', sfx: 'brsGush', chip: 6, big: 1 },
  init(M, P, F, O, o) { P.x = o.x; P.y = 0; P.vx = 0; P.vy = 0; P.face = F.face; },
  step() {},
  box(P) { return [P.x - 35, -170, 70, 170]; },
  active(P) { return P.t >= 2 && P.t <= 9; },
};
// a Bomba de Placa: a placa arrancada do braço da frente cai a 45°; no chão vira poça. Sem camada: cuspe de brasa
PROJ.brsBlob = {
  life: 90, hits: 1, noReflect: false, worldOut: true,
  hit: { dmg: 30, stun: 18, bstun: 10, kb: [220, -160], akb: [200, 300], stop: 5, h: 'high', fx: 'brsBlobHit', sfx: 'brsBlob', chip: 5 },
  init(M, P, F, O, o) {
    const v = 900 * Math.SQRT1_2;
    P.x = F.x + F.face * 46; P.y = F.y - 96; P.vx = F.face * v; P.vy = v; P.face = F.face; P.weak = o.weak ? 1 : 0;
    if (P.weak) P.hitOverride = Object.assign({}, projHit(P), { dmg: 14, chip: 2, fx: 'brsCuspeHit' });
  },
  step(M, P) {
    P.x += P.vx * DT; P.y += P.vy * DT;
    if (P.y < 0) return;
    if (!P.weak && brsLive(M)) brsPour(M, M.fighters[P.owner], P.x, 90, 150, 'placa');
    emit(M, 'brsSplash', M.fighters[P.owner], { px: P.x, weak: P.weak });
    killProj(M, P, 'chao');
  },
  box(P) { return [P.x - 18, P.y - 18, 36, 36]; },
};

// ---------- ajudas dos roteiros ----------
// SIMETRIA: o motor anda o slot 0 e depois o slot 1. Os roteiros nunca leem o rival ao vivo: leem o fim do quadro
// anterior (O.hist, igual nos dois slots) e escrevem a posição dele em absoluto; a gravidade e os relógios que o passo
// dele ainda vai somar neste quadro (só quando ele anda depois, no slot 0 do lavador) são descontados na escrita.
const brsOAnt = O => (O.hist.length ? O.hist[O.hist.length - 1] : O);
const brsDepois = F => F.slot === 0;                     // o rival ainda vai andar neste quadro
// gravidade que o passo do rival soma neste quadro (a mesma conta de integrate)
function brsGravDe(O) {
  let g = statsOf(O).gravity * O.grav;
  if (O.st === 'juggle') g *= 0.92 + O.juggle * 0.045;
  return g;
}
// corre até ficar a `gap` do rival (o chaseTo comum, lendo o rival do quadro anterior)
function brsChase(F, O, gap, maxV) {
  const d = (brsOAnt(O).x - F.x) * F.face - gap;
  F.vx = F.face * clamp(d * 14, -maxV * 0.3, maxV);
}
// salta atrás do rival lançado (o leapAfter comum, com o rival do quadro anterior)
function brsLeap(F, O, vy, maxVx) {
  F.vy = vy;
  F.vx = clamp((brsOAnt(O).x - F.x) * 3, -maxVx, maxVx);
}
// passa para o outro lado do rival e vira para ele (o crossUp comum, com o rival do quadro anterior)
function brsCross(M, F, O, gap, ev) {
  const lim = brsLim(), ox = brsOAnt(O).x, side = ox >= F.x ? 1 : -1, x0 = F.x;
  let x = ox + side * gap;
  if (Math.abs(x) > lim) x = ox - side * gap;
  F.x = clamp(x, -lim, lim);
  F.face = sgn(ox - F.x) || -F.face;
  if (ev) emit(M, ev, F, { x0, x1: F.x });
}
// troca o estado e a animação do rival como se ele já tivesse andado este quadro (igual nos dois slots)
function brsSetO(F, O, st, anim) {
  if (st) { setState(O, st); if (!brsDepois(F)) O.sf = 1; }
  if (anim && O.anim !== anim) { playAnim(O, anim); if (!brsDepois(F)) O.af = 1; }
}
const brsSfFim = (F, O) => O.sf + (brsDepois(F) ? 1 : 0);
// leva o lutador até (tx, ty) neste quadro, compensando a gravidade (caminho desenhado à mão)
function brsGoTo(F, tx, ty) {
  const lim = brsLim();
  F.vx = (clamp(tx, -lim, lim) - F.x) / DT;
  F.vy = (Math.min(0, ty) - F.y) / DT - statsOf(F).gravity * F.grav * DT;
}
// segura o rival num ponto do mundo (atordoado, sem deslizar)
function brsHoldAt(F, O, x, y, k, anim) {
  if (O.st === 'hitstun') { brsSetO(F, O, 'juggle'); O.stunT = 12; }
  const h = brsOAnt(O);
  O.x = lerp(h.x, clamp(x, -brsLim(), brsLim()), k); O.y = Math.min(-2, lerp(h.y, y, k));
  O.vx = 0; O.grav = 1; O.noPush = 1;
  O.vy = brsDepois(F) ? -brsGravDe(O) * DT : 0;
  O.stunT = Math.max(O.stunT, brsSfFim(F, O) + 8);
  if (anim) brsSetO(F, O, null, anim);
}
// o primeiro acerto do combo entrou e o rival ainda está atordoado
const BRS_PRESO = new Set(['hitstun', 'juggle']);
const brsCanHold = (F, O) => (F.hitMask & 1) && BRS_PRESO.has(O.st) && O.hp > 0 && F.connected && F.confirmed;
// segura o rival de pé onde estava enquanto os punhos trabalham
function brsPin(M, F, O, f, f0, f1, anim) {
  if (f < f0 || f > f1 || !brsCanHold(F, O)) return false;
  const h = brsOAnt(O);
  if (h.y < -2) { brsHoldAt(F, O, h.x, h.y, 0.4, 'airHit'); return true; }
  O.x = h.x; O.vx = 0; O.noPush = 1;
  O.stunT = Math.max(O.stunT, brsSfFim(F, O) + 8);
  if (anim) brsSetO(F, O, null, anim);
  if (f === f1) O.noPush = 0;
  return true;
}
const brsFaceO = (F, O) => { F.face = sgn(brsOAnt(O).x - F.x) || F.face; };
const brsGap = (F, O) => (brsOAnt(O).x - F.x) * F.face;

// ---------- poses de base ----------
Object.assign(BRS_DEF.poses, brsPoses({
  // toque de pedra: o punho da frente reto na altura do queixo
  brsJabW: { hip: [-10, -66], ln: 6, hd: 12, hF: [28, 4], hB: [18, 40], fF: [48, 0], fB: [-56, 0] },
  brsJab: { hip: [14, -66], ln: 26, hd: 10, hF: [61, -6], hB: [20, 36], fF: [62, 0], fB: [-42, 0], glow: 0.5 },
  // direto de brasa: o de trás atravessa reto, o ombro vai junto
  brsDiretoW: { hip: [-12, -66], ln: 4, hd: 10, hF: [34, 10], hB: [6, 30], fF: [48, 0], fB: [-56, 0] },
  brsDireto: { hip: [12, -64], ln: 28, hd: 8, hF: [24, 30], hB: [60, 4], fF: [60, 0], fB: [-46, 0], glow: 0.6 },
  // soco de pedreira: enrola o corpo inteiro, o punho de trás lá atrás e no alto; e solta tudo com o tronco junto
  brsPedreiraW: { hip: [-22, -62], ln: -12, hd: 14, hF: [40, 6], hB: [-40, -10], fF: [50, 0], fB: [-56, 0], glow: 0.8 },
  brsPedreira: { hip: [24, -60], ln: 36, hd: 8, hF: [-4, 32], hB: [62, -2], fF: [70, 0], fB: [-40, 0], glow: 1 },
  // ombro de encosta: linha de ação do pé de trás ao ombro, cabeça enterrada, antebraço da frente de escudo
  brsOmbroW: { hip: [-14, -62], ln: 8, hd: 16, hF: [30, 20], hB: [14, 36], fF: [46, 0], fB: [-56, 0] },
  brsOmbro: { hip: [22, -60], ln: 52, hd: 22, hF: [24, 20], hB: [-10, 40], fF: [66, 0], fB: [-40, 0], glow: 0.5 },
  // gancho de poço: afunda com o punho no joelho e sobe esticando o corpo todo
  brsGanchoW: { hip: [-10, -50], ln: 34, hd: 14, hF: [16, 50], hB: [26, 20], fF: [48, 0], fB: [-54, 0], glow: 0.6 },
  brsGanchoM: { hip: [8, -70], ln: 10, hd: -4, hF: [52, -26], hB: [20, 24], fF: [52, 0], fB: [-46, 0], glow: 1 },
  brsGancho: { hip: [10, -80], ln: -10, hd: -18, hF: [34, -53], hB: [10, 26], fF: [44, 0], fB: [-30, 0], glow: 1 },
  // joelho de laje: as duas mãos puxam a nuca e o joelho sobe
  brsJoelhoW: { hip: [-6, -72], ln: 0, hd: 10, hF: [40, 4], hB: [30, 14], fF: [40, 0], fB: [-46, 0] },
  brsJoelho: { hip: [14, -86], ln: -6, hd: 8, hF: [46, 10], hB: [36, 18], fF: [54, -56], fB: [-12, 0] },
  // pisão de sumô (shiko): a perna sobe de lado até o alto, os braços abrem de contrapeso; e o pé afunda o chão
  brsShikoUp: { hip: [-12, -86], ln: -16, hd: 10, hF: [44, -18], hB: [-34, -8], fF: [44, -96], fB: [-14, 0] },
  brsShiko: { hip: [6, -52], ln: 24, hd: 14, hF: [46, 14], hB: [-26, 20], fF: [62, 0], fB: [-52, 0], glow: 0.4 },
  // no ar
  brsArSoco: { hip: [0, -88], ln: 20, hd: 8, hF: [56, 14], hB: [20, 36], fF: [24, -40], fB: [-16, -18], glow: 0.5 },
  brsArJoelho: { hip: [0, -88], ln: -8, hd: 10, hF: [40, 8], hB: [30, 16], fF: [40, -60], fB: [-14, -14] },
  brsArBigornaW: { hip: [0, -90], ln: -20, hd: -10, hF: [30, -20], hB: [10, -54], fF: [20, -40], fB: [-12, -24], glow: 0.7 },
  brsArBigorna: { hip: [0, -88], ln: 40, hd: 18, hF: [20, 40], hB: [44, 44], fF: [-20, -46], fB: [-40, -26], glow: 1 },
}));

MOVES.lava = {
  L1: {
    name: 'Toque de Pedra', s: 6, a: 3, r: 12,
    anim: [[0, 'ready'], [4, 'brsJabW', 'o'], [6, { p: 'brsJab', gh: 0.3 }, 'snap'], [9, 'brsJab'], [13, { p: 'brsJab', hip: [2, -66], ln: 16, hF: [44, 6], gh: 0, glow: 0.2 }, 'o'], [21, 'ready', 'sine']],
    vel: [[0, 0], [2, 300], [7, 0]],
    hits: [{ f: 6, n: 3, seg: BRS_PUNHO_F, pad: 24, dmg: 30, stun: 17, bstun: 10, kb: [180, 0], stop: 4, h: 'high', fx: 'brsSoco', sfx: 'brsKnuckle', brsArm: 0 }],
    cancel: ['L2', 'K', 'HF', 'HU', 'S', 'X'], cw: [6, 16],
  },
  L2: {
    name: 'Direto de Brasa', s: 8, a: 3, r: 14,
    anim: [[0, 'brsJab'], [4, 'brsDiretoW', 'o'], [8, { p: 'brsDireto', gh: 0.4 }, 'snap'], [11, 'brsDireto'], [16, { p: 'brsDireto', hip: [4, -66], ln: 18, hB: [40, 20], gh: 0, glow: 0.2 }, 'o'], [25, 'ready', 'sine']],
    vel: [[0, 0], [4, 220], [9, 0]],
    hits: [{ f: 8, n: 3, seg: BRS_PUNHO_T, pad: 24, dmg: 36, stun: 20, bstun: 12, kb: [220, 0], stop: 5, h: 'mid', fx: 'brsSoco', sfx: 'brsKnuckle', brsArm: 1 }],
    cancel: ['H', 'HF', 'HU', 'K', 'S', 'X'], cw: [8, 19],
  },
  // o soco que mais quebra: o punho de trás, com armadura de crosta no preparo (2 ou mais camadas atrás) e carga
  H: {
    name: 'Soco de Pedreira', s: 17, a: 4, r: 24,
    anim: [[0, 'ready'], [6, 'brsPedreiraW', 'o'], [10, { p: 'brsPedreiraW', hip: [-24, -60], ln: -14 }], [15, { p: 'brsPedreiraW', hip: [-20, -60], ln: -10, hB: [-42, -4] }],
      [17, { p: 'brsPedreira', gh: 0.6 }, 'snap'], [21, { p: 'brsPedreira', hip: [26, -58], ln: 40, gh: 0.3 }], [30, { p: 'brsPedreira', hip: [16, -62], ln: 28, hB: [46, 10], gh: 0, glow: 0.4 }, 'o'], [45, 'ready', 'sine']],
    vel: [[0, 0], [14, 0], [17, 520], [21, 0]],
    charge: { at: 10, min: 16, max: 40, btn: IN.HEAVY },
    brsArmor: [3, 17],
    hits: [{
      f: 17, n: 4, seg: BRS_PUNHO_T, pad: 28, dmg: 86, stun: 26, bstun: 18, kb: [520, 0], stop: 9, h: 'mid', fx: 'brsSocoGrande', sfx: 'brsKnuckle', g: 30, big: 1, brsArm: 1,
      ch: { dmg: 112, g: 60, kb: [700, -180], akb: [700, -220], wb: true, stop: 11, big: 2 },
    }],
    ev: [[6, 'brsArmaFx'], [17, 'brsSocoFx']],
    cancel: ['S', 'X'], cw: [17, 30],
  },
  // o ombro: não tem braço (não quebra); a armadura é a da crosta da frente, que vai de escudo
  HF: {
    name: 'Ombro de Encosta', s: 15, a: 6, r: 24,
    anim: [[0, 'ready'], [8, 'brsOmbroW', 'o'], [12, { p: 'brsOmbroW', hip: [-16, -60], ln: 12 }], [15, { p: 'brsOmbro', gh: 0.6 }, 'snap'], [21, { p: 'brsOmbro', gh: 0.4 }],
      [30, { p: 'brsOmbro', hip: [14, -62], ln: 34, gh: 0, glow: 0.1 }, 'o'], [45, 'ready', 'sine']],
    vel: [[0, 0], [11, 0], [12, 1300], [19, 1100], [22, 0]],
    brsArmor: [3, 20],
    hits: [{ f: 15, n: 6, seg: BRS_OMBRO, pad: 30, dmg: 78, stun: 26, bstun: 16, kb: [760, -120], wb: true, stop: 9, h: 'mid', fx: 'brsOmbroHit', sfx: 'brsTranco', big: 1, chip: 3 }],
    ev: [[12, 'brsArrancaFx']],
    cancel: ['S', 'X'], cw: [15, 30],
  },
  HU: {
    name: 'Gancho de Poço', s: 11, a: 5, r: 24,
    anim: [[0, 'ready'], [7, 'brsGanchoW', 'o'], [11, { p: 'brsGanchoM', gh: 0.6 }, 'snap'], [13, { p: 'brsGancho', gh: 0.5 }, 'o'], [20, 'brsGancho'],
      [30, { p: 'brsGancho', hip: [6, -74], ln: 0, hF: [40, -30], gh: 0, glow: 0.3 }, 'o'], [40, 'ready', 'sine']],
    vel: [[0, 0], [7, 160], [12, 0]],
    hits: [{ f: 11, n: 5, seg: BRS_PUNHO_F, pad: 28, dmg: 64, stun: 30, bstun: 14, kb: [60, -1080], stop: 7, h: 'mid', fx: 'brsGanchoHit', sfx: 'brsKnuckle', big: 1, jp: 0, brsArm: 0 }],
    ev: [[11, 'brsSobeFx']],
    jc: true, cancel: ['SU', 'S', 'X'], cw: [11, 30],
  },
  K: {
    name: 'Joelho de Laje', s: 7, a: 4, r: 15,
    anim: [[0, 'ready'], [4, 'brsJoelhoW', 'o'], [7, { p: 'brsJoelho', gh: 0.4 }, 'snap'], [11, 'brsJoelho'], [16, { p: 'brsJoelhoW', gh: 0 }, 'o'], [26, 'ready', 'sine']],
    vel: [[0, 0], [2, 360], [8, 0]],
    hits: [{ f: 7, n: 4, seg: BRS_PERNA_F, pad: 28, dmg: 44, stun: 18, bstun: 13, kb: [380, 0], stop: 6, h: 'mid', fx: 'brsPedraHit', sfx: 'brsStep' }],
    cancel: ['H', 'HF', 'HU', 'S', 'X'], cw: [7, 19],
  },
  // o pisão: derruba e faz tremer o chão até 200 à frente (jorro numa poça dele)
  KD: {
    name: 'Pisão de Sumô', s: 14, a: 4, r: 20,
    anim: [[0, 'ready'], [9, 'brsShikoUp', 'o'], [12, { p: 'brsShikoUp', hip: [-10, -84] }], [14, { p: 'brsShiko', gh: 0.5 }, 'snap'], [18, 'brsShiko'], [26, { p: 'brsShiko', hip: [0, -58], gh: 0, glow: 0 }, 'o'], [38, 'ready', 'sine']],
    vel: [[0, 0], [9, 120], [14, 0]],
    hits: [{ f: 14, n: 4, box: [10, -60, 170, 60], dmg: 52, stun: 22, bstun: 12, kb: [220, 0], kd: true, stop: 7, h: 'low', fx: 'brsPisaoHit', sfx: 'brsStomp', big: 1 }],
    brsQuake: [14, 10, 200],
    ev: [[14, 'brsPisaoFx']],
    cancel: ['S', 'X'], cw: [14, 26],
  },
  JL: {
    name: 'Soco de Cima', s: 6, a: 4, r: 12, air: true, landLag: 6,
    anim: [[0, 'brsFall'], [3, { p: 'brsArSoco', hF: [22, 0], ln: 6 }, 'o'], [6, { p: 'brsArSoco', gh: 0.4 }, 'snap'], [10, 'brsArSoco'], [22, { p: 'brsFall', gh: 0 }, 'sine']],
    hits: [{ f: 6, n: 4, seg: BRS_ANTE_F, pad: 24, dmg: 34, stun: 18, kb: [220, -180], akb: [200, -340], stop: 5, h: 'high', fx: 'brsSoco', sfx: 'brsKnuckle', brsArm: 0 }],
    cancel: ['JK', 'JH', 'JS'], cw: [6, 17],
  },
  JK: {
    name: 'Joelho Caído', s: 6, a: 6, r: 12, air: true, landLag: 7,
    anim: [[0, 'brsFall'], [4, { p: 'brsArJoelho', fF: [24, -40] }, 'o'], [6, { p: 'brsArJoelho', gh: 0.4 }, 'snap'], [12, 'brsArJoelho'], [24, { p: 'brsFall', gh: 0 }, 'sine']],
    hits: [{ f: 6, n: 6, seg: BRS_PERNA_F, pad: 24, dmg: 40, stun: 20, kb: [300, -140], akb: [260, -320], stop: 5, h: 'high', fx: 'brsPedraHit', sfx: 'brsStep' }],
    cancel: ['JH', 'JS'], cw: [6, 18],
  },
  JH: {
    name: 'Bigorna', s: 12, a: 10, r: 16, air: true, landLag: 14,
    anim: [[0, 'brsFall'], [8, 'brsArBigornaW', 'o'], [12, { p: 'brsArBigorna', gh: 0.5 }, 'snap'], [22, 'brsArBigorna'], [38, { p: 'brsFall', gh: 0 }, 'sine']],
    hits: [{ f: 12, n: 10, seg: BRS_PUNHO_T, pad: 28, dmg: 66, stun: 22, kb: [240, -260], akb: [160, 1000], gb: true, stop: 9, h: 'high', fx: 'brsSocoGrande', sfx: 'brsKnuckle', big: 1, brsArm: 1 }],
    cancel: ['JS'], cw: [12, 23],
  },
};

// ---------- IA: base (as chaves de AI_PLUS.lava, em lava-special.js, completam e mandam) ----------
AI_DATA.lava = {
  plan: 'grappler', grab: 'SN', range: 140,
  poke: ['L1', 'LF', 'K', 'KD'], antiAir: ['SU', 'HU'], far: ['SF'], mid: ['SF', 'HF', 'HD'], approach: ['SF', 'HF'],
  combos: [['L1', 'L2', 'LC'], ['K', 'K2', 'KC'], ['L1', 'L2', 'K', 'HU']], punish: [['L1', 'L2', 'LC'], ['H']],
};

// ====================================================================================================================
// LEGADO EM USO (kit antigo): PROJ.emberPatch continua sendo usado por tests/crab.test.mjs (a casca do Caranguejo
// absorve dano direto de mecânica alheia: o teste solta as brasas antigas do lava). Fica com o corpo antigo até a
// integração trocar o teste; nada do kit novo usa este projétil.
// ====================================================================================================================
PROJ.emberPatch = {
  life: 210, hits: 0, noClash: true, noReflect: true, limit: 6,
  init(M, P, F, O, o) {
    const lim = ARENA.half - ARENA.wallPad;
    P.x = clamp(o.x !== undefined ? o.x : F.x + F.face * (o.dx || 90), -lim, lim);
    P.y = 0; P.w = o.w || 140;
  },
  step(M, P) {
    const D = M.fighters[1 - P.owner];
    if (P.t % 15 === 0 && D.y > -6 && Math.abs(D.x - P.x) < P.w / 2 && !isInvulnerable(D) && D.hp > 1) {
      D.hp = Math.max(1, D.hp - 6);
      M.fighters[P.owner].meter = Math.min(100, M.fighters[P.owner].meter + 0.6);
      M.events.push({ type: 'burn', slot: P.owner, target: D.slot, x: D.x, y: D.y });
    }
  },
  box(P) { return [P.x - P.w / 2, -20, P.w, 20]; },
  active() { return false; },
};
