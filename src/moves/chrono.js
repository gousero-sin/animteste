// Golpes do Mestre das Horas (dados) — base: os cortes do Ponteiro de Bronze seguem as horas do
// mostrador (Três Horas, Seis Horas, Meio-Dia, que se carrega), a estocada, a subida do ponteiro e os
// chutes de sobretudo aberto. Os outros golpes ficam em chrono-special.js (especiais, aéreos, supremo),
// chrono-plus.js (direções e combo parado) e chrono-combos.js (sequências).
//
// MECÂNICA DE ASSINATURA — PASSADO GUARDADO. O motor grava a posição de cada lutador a cada quadro
// (F.hist). O Retrocesso corre esse caminho em marcha à ré até onde o Mestre estava 72 quadros antes; o
// Rebobina faz o mesmo com o oponente. Golpes-eco: alguns acertos (campo `eco` do golpe, por índice do
// acerto) deixam a silhueta do Mestre parada no lugar e, ~18 quadros depois, ela repete o corte. Tudo é
// estado da simulação (determinístico): os caminhos e os ecos são dados simples, clonáveis no replay.
'use strict';

const CH_BACK = 72;           // quadros de passado do Retrocesso e do Rebobina (1,2 s)
const CH_REWIND_N = 10;       // quadros que o corpo leva para correr o caminho de volta
const CH_LINE = ['sh', 'eF', 'hF', 'tip'];   // do ombro à ponta (acerta mesmo colado)
const CH_BLADE = ['hF', 'tip'];              // só o ponteiro
const CH_COUNTER = ['hF', 'butt'];           // o contrapeso
const CH_LEG = ['kF', 'fF'];
const CH_HEEL = ['kB', 'fB'];
const CH_FEET = [CH_LEG, CH_HEEL];
// estados em que o golpe entrou de verdade (não foi bloqueado, aparado nem respondido)
const CH_HURT = new Set(['hitstun', 'juggle', 'ko', 'frozen']);

const chLim = () => ARENA.half - ARENA.wallPad;

// caminho de volta: as posições gravadas, da mais nova até `back` quadros atrás, em n passos
function chPathBack(F, back, n) {
  if (!histAt(F, back)) return null;
  const lim = chLim(), path = [];
  for (let i = 1; i <= n; i++) {
    const p = histAt(F, Math.round(back * i / n));
    path.push([clamp(p.x, -lim, lim), Math.min(p.y, 0)]);
  }
  return path;
}

// Retrocesso: no quadro f0 guarda o caminho; nos seguintes o corpo corre por ele em marcha à ré
function chSelfRewind(M, F, f, f0) {
  if (f === f0) {
    F.chPath = chPathBack(F, CH_BACK, CH_REWIND_N);
    if (!F.chPath) { emit(M, 'chronoNoPast', F, {}); return; }
    const q = F.chPath[F.chPath.length - 1];
    F.chFaceTo = histAt(F, CH_BACK).face;
    emit(M, 'chronoRewind', F, { x0: F.x, y0: F.y, x1: q[0], y1: q[1], n: CH_REWIND_N });
  }
  const path = F.chPath, i = f - f0;
  if (!path || i < 0 || i >= path.length) return;
  F.x = path[i][0]; F.y = path[i][1]; F.vx = 0; F.vy = 0;
  if (i === path.length - 1) { F.face = F.chFaceTo; F.chPath = null; }
}

// arrasta o alvo por um caminho (um quadro por ponto): é assim que o oponente é rebobinado
PROJ.chDrag = {
  life: 30, hits: 1, noClash: true, noReflect: true,
  hit: { dmg: 1, stun: 1, kb: [0, 0] },
  init(M, P, F, O, o) { P.x = O.x; P.y = O.y; P.face = F.face; P.life = o.path.length + 1; },
  active() { return false; },
  box(P) { return [P.x, P.y, 1, 1]; },
  step(M, P) {
    const D = M.fighters[1 - P.owner], path = P.o.path;
    if (['ko', 'koDown', 'cineVictim', 'down', 'getup'].includes(D.st)) { P.t = P.life; return; }
    const q = path[Math.min(P.t - 1, path.length - 1)];
    const air = D.st === 'juggle';
    D.x = q[0]; D.y = air ? Math.min(q[1], -2) : q[1]; D.vx = 0; D.vy = 0;
    P.x = D.x; P.y = D.y;
    // o atordoamento não acaba no meio do caminho
    if (D.st === 'hitstun' || air) D.stunT = Math.max(D.stunT, D.sf + (path.length - P.t) + 10);
  },
};
// rebobina o alvo: leva-o de volta a onde ele estava 72 quadros antes; devolve se havia passado
function chRewindTarget(M, A, D) {
  const path = chPathBack(D, CH_BACK, CH_REWIND_N);
  if (!path) return false;
  const q = path[path.length - 1];
  spawnProjectile(M, A, D, 'chDrag', { path });
  emit(M, 'chronoRewound', A, { target: D.slot, x0: D.x, y0: D.y, x1: q[0], y1: q[1], n: CH_REWIND_N });
  return true;
}
// arrasta o alvo em linha reta até (x, y) em n quadros (o meio dos combos que rebobinam)
function chDragTo(M, A, D, x, y, n) {
  const lim = chLim(), path = [], x1 = clamp(x, -lim, lim);
  for (let i = 1; i <= n; i++) {
    const u = Ease.sine(i / n);
    path.push([lerp(D.x, x1, u), lerp(D.y, y, u)]);
  }
  spawnProjectile(M, A, D, 'chDrag', { path });
  emit(M, 'chronoRewound', A, { target: D.slot, x0: D.x, y0: D.y, x1, y1: y, n, short: true });
}

// golpe-eco: a silhueta fica onde o Mestre estava e, depois do atraso, repete o corte. A caixa é o
// próprio alvo (até CH_ECHO_R de distância): o ponteiro do eco alcança quem o empurrão afastou
const CH_ECHO_R = 340;
PROJ.chEchoCut = {
  life: 40, hits: 1, rehit: 1, noClash: true, noReflect: true,
  hit: { dmg: 14, stun: 20, kb: [100, 0] },
  init(M, P, F, O, o) {
    P.x = F.x; P.y = F.y; P.face = F.face; P.tx = 1e6; P.ty = 0; P.life = o.delay + 6;
    const h = Object.assign({}, HIT_DEFAULTS, { idx: 0, g: 0, fx: 'chEcho', sfx: 'chEcho', h: 'mid', stop: 3, bstun: 8 }, o.hit);
    if (!h.akb) h.akb = [h.kb[0], Math.min(h.kb[1], -380)];
    P.hitOverride = h;
  },
  active(P) { return P.t >= P.o.delay; },
  step(M, P) {
    const D = M.fighters[1 - P.owner];
    P.tx = Math.abs(D.x - P.x) <= CH_ECHO_R ? D.x : 1e6;
    P.ty = D.y;
    if (D.x !== P.x) P.face = sgn(D.x - P.x);
    if (P.t === P.o.delay) emit(M, 'chEchoStrike', M.fighters[P.owner], { id: P.id, px: P.x, py: P.y, tx: D.x, ty: D.y });
  },
  box(P) { return [P.tx - 44, P.ty - 170, 88, 170]; },
};
function chSpawnEcho(M, F, O, e) {
  const P = spawnProjectile(M, F, O, 'chEchoCut', { delay: e.delay || 18, hit: e });
  emit(M, 'chEchoSpawn', F, { id: P.id, delay: P.o.delay, px: F.x, py: F.y });
}

// roteiro de todo golpe do Mestre (posto por chrono-combos.js em volta do roteiro próprio): os acertos
// novos que têm `eco` soltam a silhueta (o roteiro roda no quadro seguinte ao acerto)
function chTrack(M, F, O, d) {
  if (F.chSeenAt !== F.mvAt) { F.chSeenAt = F.mvAt; F.chSeen = 0; }
  const nb = F.hitMask & ~F.chSeen;
  if (!nb) return;
  F.chSeen |= nb;
  if (!d.eco || !CH_HURT.has(O.st)) return;
  for (const i in d.eco) if (nb & (1 << i)) chSpawnEcho(M, F, O, d.eco[i]);
}

MOVES.chrono = {
  // três horas: o ponteiro desce do meio-dia e corta reto à frente
  L1: {
    name: 'Três Horas', s: 5, a: 3, r: 12,
    anim: [[0, 'ready'], [3, 'chC12', 'o'], [5, { p: 'chC3', gh: 0.5 }, 'snap'], [8, 'chC3'], [13, { p: 'chC45', glow: 0 }, 'o'], [20, 'ready', 'sine']],
    vel: [[0, 0], [3, 170], [6, 0]],
    hits: [{ f: 5, n: 3, seg: CH_LINE, pad: 14, dmg: 34, stun: 18, bstun: 11, kb: [200, 0], stop: 4, h: 'mid', fx: 'chCut', sfx: 'chCut' }],
    ev: [[3, 'chWhoosh']],
    cancel: ['L2', 'K', 'HF', 'HU', 'S', 'X'], cw: [5, 15],
  },
  // seis horas: o ponteiro volta ao alto e desce baixo, quase raspando o chão
  L2: {
    name: 'Seis Horas', s: 6, a: 3, r: 13,
    anim: [[0, 'chC3'], [3, { p: 'chC6W', gh: 0.2 }, 'o'], [6, { p: 'chC6', gh: 0.7 }, 'snap'], [9, 'chC6'], [15, { p: 'chC6', hip: [8, -68], sa: 66, glow: 0 }, 'o'], [22, 'ready', 'sine']],
    vel: [[0, 0], [3, 200], [7, 0]],
    hits: [{ f: 6, n: 3, seg: CH_LINE, pad: 15, dmg: 38, stun: 22, bstun: 12, kb: [240, 0], stop: 5, h: 'mid', fx: 'chCut', sfx: 'chCut' }],
    ev: [[3, 'chWhoosh']],
    cancel: ['H', 'HF', 'HU', 'K', 'S', 'X'], cw: [6, 17],
  },
  // meio-dia: as duas mãos erguem o ponteiro e ele desce com o corpo inteiro (segure para carregar:
  // carregado quebra a guarda)
  H: {
    name: 'Meio-Dia', s: 16, a: 4, r: 24,
    anim: [
      [0, 'ready'], [6, { p: 'chNoonW', gh: 0.2 }, 'o'], [11, { p: 'chNoonTop', glow: 1 }], [16, { p: 'chNoon', gh: 1 }, 'snap'],
      [20, 'chNoon'], [30, { p: 'chNoon', hip: [10, -64], sa: 46, glow: 0.3 }], [44, 'ready', 'sine'],
    ],
    vel: [[0, 0], [12, 0], [16, 240], [19, 0]],
    charge: { at: 11, min: 18, max: 45, btn: IN.HEAVY },
    hits: [{
      f: 16, n: 4, seg: CH_LINE, pad: 20, dmg: 96, stun: 26, bstun: 18, kb: [380, 0], stop: 8, h: 'high', fx: 'chCutBig', sfx: 'chCutBig', g: 40, big: 1, chip: 4,
      ch: { dmg: 128, gbreak: true, kb: [640, -520], stop: 12, g: 100, big: 2, fx: 'chCutHuge' },
    }],
    ev: [[6, 'chWhoosh'], [16, 'chNoonDrop']],
    cancel: ['S', 'X'], cw: [16, 32],
  },
  // estocada: a mão desce ao contrapeso, um passo longo e o ponteiro entra reto (quica na parede)
  HF: {
    name: 'Estocada do Ponteiro', s: 14, a: 5, r: 23,
    anim: [[0, 'ready'], [7, { p: 'chThrustW', gh: 0.2 }, 'o'], [11, { p: 'chThrustW', hip: [-20, -70], glow: 1 }], [14, { p: 'chThrust', gh: 1 }, 'snap'], [19, 'chThrust'], [26, { p: 'chC3', gh: 0.3 }, 'o'], [42, 'ready', 'sine']],
    vel: [[0, 0], [10, 0], [12, 700], [18, 360], [22, 0]],
    hits: [{ f: 14, n: 5, seg: CH_LINE, pad: 18, dmg: 90, stun: 28, bstun: 17, kb: [840, -160], stop: 9, wb: true, h: 'mid', fx: 'chCutBig', sfx: 'chCutBig', big: 1, chip: 4 }],
    ev: [[7, 'chWhoosh'], [13, 'chStep']],
    cancel: ['S', 'X'], cw: [14, 30],
  },
  // subida do ponteiro: a ponta sai rente ao chão e sobe até o meio-dia, levando o oponente (pule para perseguir)
  HU: {
    name: 'Ponteiro Ascendente', s: 10, a: 6, r: 22,
    anim: [[0, 'ready'], [5, { p: 'chRiseW', gh: 0.2 }, 'o'], [10, { p: 'chRiseHit', gh: 0.9 }, 'snap'], [13, { p: 'chRiseTop', gh: 0.8 }], [16, { p: 'chRiseTop', sa: -150, gh: 0.4 }], [27, { p: 'chFall', gh: 0 }, 'o'], [38, 'ready', 'sine']],
    hits: [{ f: 10, n: 6, seg: CH_LINE, pad: 18, dmg: 68, stun: 30, bstun: 15, kb: [70, -1180], stop: 8, h: 'mid', fx: 'chCutBig', sfx: 'chCutBig', big: 1, jp: 0, chip: 3 }],
    ev: [[5, 'chWhoosh'], [10, 'chRiseUp']],
    jc: true, cancel: ['S', 'X'], cw: [10, 27],
  },
  // chute assentado: o sobretudo abre e a bota sai reta, com o ponteiro de pé na mão
  K: {
    name: 'Chute Assentado', s: 7, a: 4, r: 14,
    anim: [[0, 'ready'], [4, 'chKickW', 'o'], [7, { p: 'chKick', gh: 0.5 }, 'snap'], [11, 'chKick'], [25, 'ready', 'sine']],
    vel: [[0, 0], [5, 110], [8, 0]],
    hits: [{ f: 7, n: 4, seg: CH_LEG, pad: 22, dmg: 52, stun: 18, bstun: 13, kb: [340, 0], stop: 6, h: 'mid', fx: 'chKick', sfx: 'K' }],
    cancel: ['H', 'HF', 'HU', 'S', 'X'], cw: [7, 19],
  },
  // rasteira do pêndulo: o ponteiro cravado de ponta serve de apoio e a perna varre rente ao chão
  KD: {
    name: 'Rasteira do Pêndulo', s: 9, a: 5, r: 18,
    anim: [[0, 'ready'], [5, 'chSweepLowW', 'o'], [9, { p: 'chSweepLow', gh: 0.6 }, 'snap'], [14, 'chSweepLow'], [23, 'chSweepLowW', 'o'], [32, 'ready', 'sine']],
    hits: [{ f: 9, n: 5, seg: CH_LEG, pad: 20, dmg: 54, stun: 20, bstun: 12, kb: [200, 0], kd: true, stop: 6, h: 'low', fx: 'chKick', sfx: 'K' }],
    ev: [[5, 'chPlantFx']],
    cancel: ['S', 'X'], cw: [9, 22],
  },
};
