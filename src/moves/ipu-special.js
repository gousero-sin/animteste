// Ipupiara, o Afogador da Costa — especiais, agarrões, aéreos com especial, o supremo e a IA.
//   especial        Golfada            cospe um globo d'água lento: 20, e se acerta vira bolha de 150 quadros
//   → especial      Abraço             agarrão de corrida: dois passos e pega; três apertos de 18 e solta com bolha de 240
//   ↓ especial      Puxar para o Raso  agarrão baixo: pega pelos tornozelos, derruba, bolha de 240
//   ↑ especial      Arrancar do Ar     anti-aéreo das duas mãos (acerto normal: o motor não agarra no ar); se pega, leva
//                                      o rival para o chão pelo roteiro e põe bolha de 150
//   ← especial      Fôlego Fundo       inspira 50 quadros, aberto; completo, a próxima bolha drena o dobro até estourar
//   no ar           Mergulho de Foca   desliza em diagonal, de barriga
//   no ar ↓         Peso Morto         cai sentado; a onda do baque acerta dos dois lados
//   supremo         Fundo do Mar       CINE.ipuDeep
// O agarrão é um acerto `grab` + `unblock` que abre uma cinemática curta (como o Agarrão Vulcânico): não pega quem está
// no ar, em hitstun, juggle ou blockstun. Nenhum combo depende de agarrar quem já apanha.
'use strict';

Object.assign(CHAR_DEFS.ipu.poses, ipuPoses({
  // golfada: enche o papo, a cabeça vai para trás e cospe para a frente
  ipuGulpW: { hip: [-8, -68], ln: -12, hd: -24, hF: [30, 30], hB: [-24, 34], fF: [30, 0], fB: [-36, 0], glow: 0.3 },
  ipuSpit: { hip: [10, -64], ln: 30, hd: 4, hF: [40, 36], hB: [-20, 44], fF: [42, 0], fB: [-34, 0], glow: 0.6 },
  // o abraço em corrida: os braços abertos na frente, o peito na dianteira
  ipuReach: { hip: [14, -62], ln: 30, hd: -16, hF: [56, -10], hB: [50, 0], fF: [44, 0], fB: [-36, -6] },
  // puxar para o raso: abaixa até quase deitar, as mãos rente ao chão nos tornozelos
  ipuLowReachW: { hip: [-6, -50], ln: 34, hd: -12, hF: [40, 40], hB: [10, 44], fF: [34, 0], fB: [-40, 0] },
  ipuLowReach: { hip: [10, -36], ln: 66, hd: -26, hF: [56, 30], hB: [44, 36], fF: [44, 0], fB: [-50, 0] },
  // arrancar do ar: os dois braços sobem abertos, depois descem trazendo tudo
  ipuSkyW: { hip: [-2, -52], ln: 20, hd: -10, hF: [34, 30], hB: [-26, 30], fF: [34, 0], fB: [-36, 0] },
  ipuSky: { hip: [6, -84], ln: -14, hd: -34, hF: [36, -56], hB: [18, -60], fF: [34, -4], fB: [-30, -6], glow: 0.4 },
  ipuSkyDown: { hip: [10, -56], ln: 46, hd: -6, hF: [52, 34], hB: [44, 38], fF: [44, 0], fB: [-36, 0], glow: 0.5 },
  // mergulho de foca: deitado de barriga, a cabeça na frente, as mãos coladas ao corpo
  ipuBellyDive: { hip: [0, -78], ln: 78, hd: -40, hF: [-16, 30], hB: [-30, 24], fF: [-50, -40], fB: [-62, -30], glow: 0.3 },
  // peso morto: sentado no ar, os braços para cima
  ipuSitW: { hip: [0, -88], ln: -10, hd: 6, hF: [30, -50], hB: [-26, -48], fF: [30, -40], fB: [18, -34] },
  ipuSit: { hip: [0, -70], ln: -22, hd: -10, hF: [40, -30], hB: [-36, -26], fF: [44, -46], fB: [34, -40], glow: 0.5 },
  // supremo: o abraço fundo e o olhar de baixo
  ipuXHold: { hip: [4, -74], ln: 6, hd: -10, hF: [36, 10], hB: [28, 14], fF: [28, 0], fB: [-34, 0], glow: 0.3 },
  ipuXSink: { hip: [0, -66], ln: 30, hd: 20, hF: [34, 20], hB: [26, 26], fF: [24, 0], fB: [-30, 0], glow: 0.8 },
  ipuXLook: { hip: [0, -70], ln: -20, hd: -40, hF: [30, 40], hB: [-20, 44], fF: [26, 0], fB: [-30, 0], glow: 1 },
}));

// arrancar do ar: segurou? leva o rival até o chão na frente dele
function ipuSkyScript(M, F, O, f) {
  if (f <= 1) F.ipuSkyY = null;
  if (f <= 4 || f > 20 || !ipuCanHold(F, O)) return;
  const u = Ease.i2((f - 4) / 16), lim = ipuLim();
  const x = clamp(F.x + F.face * lerp(40, 82, u), -lim, lim);
  if (F.ipuSkyY === null || F.ipuSkyY === undefined) F.ipuSkyY = O.y;
  ipuHoldAt(O, x, lerp(F.ipuSkyY, -24, u), 0.6, 'airHit');
}
// fôlego fundo: só vale completo (apanhar no meio corta o golpe e o roteiro não chega ao quadro 50)
function ipuInhaleScript(M, F, O, f) {
  if (f !== IPU_INHALE_F) return;
  F.ipuDeep = 1;
  emit(M, 'ipuDeepReady', F, {});
}

// supremo: o passo do abraço para colado no rival. O super flash congela o mundo por 24 quadros e só ele anda; sem
// isso, de perto (cancelado de um golpe) ele atravessaria o rival congelado antes de o mundo voltar e o abraço pegar
const IPU_X_STOP = 72;
function ipuXScript(M, F, O) {
  const gap = (O.x - F.x) * F.face, v = F.vx * F.face;
  if (gap > 0 && v > 0 && gap - v * DT < IPU_X_STOP) F.vx = F.face * Math.max(0, (gap - IPU_X_STOP) / DT);
}

Object.assign(MOVES.ipu, {
  SN: {
    name: 'Golfada', s: 14, a: 3, r: 20, special: true,
    desc: 'Enche o papo e cospe um globo d\'água lento para a frente. Se acerta, o globo vira bolha na cabeça do rival por 150 quadros.',
    anim: [[0, 'ready'], [6, { p: 'ipuGulpW', gh: 0.1 }, 'o'], [12, { p: 'ipuGulpW', hd: -30 }, 'sine'], [14, { p: 'ipuSpit', gh: 0.5 }, 'snap'], [18, 'ipuSpit'], [26, { p: 'ipuSlapEnd', gh: 0 }, 'o'], [37, 'ready', 'sine']],
    proj: [[14, 'ipuGlob']],
    ev: [[6, 'ipuGulpFx'], [14, 'ipuSpitFx']],
    cancel: ['X'], cw: [14, 26],
  },
  // dois passos com os braços abertos (o aviso) e pega
  SF: {
    name: 'Abraço', s: 16, a: 8, r: 22, special: true, armor: [6, 17],
    desc: 'Abre os braços, dá dois passos pesados e pega. Três apertos e solta, com a bolha na cabeça do rival por 240 quadros. Não se defende; se esquiva pulando.',
    anim: [[0, 'ready'], [6, { p: 'ipuOpen', gh: 0.1 }, 'o'], [11, { p: 'ipuOpen', hip: [6, -66], ln: 18 }, 'sine'], [16, { p: 'ipuReach', gh: 0.6 }, 'snap'], [24, 'ipuReach'], [32, { p: 'ipuHug', hF: [50, 30], hB: [36, 36] }, 'o'], [46, 'ready', 'sine']],
    vel: [[0, 0], [5, 0], [7, 360], [12, 420], [16, 520], [22, 300], [26, 0]],
    hits: [{ f: 16, n: 8, seg: IPU_ARMS, pad: 30, grab: true, unblock: true, dmg: 30, stun: 40, kb: [0, 0], stop: 6, h: 'mid', fx: 'ipuGrab', sfx: 'ipuGrab', cine: 'ipuHug' }],
    ev: [[6, 'ipuArmsOpen'], [8, 'ipuWaddle'], [13, 'ipuWaddle']],
  },
  SD: {
    name: 'Puxar para o Raso', s: 12, a: 5, r: 28, special: true,
    desc: 'Abaixa até quase deitar e pega o rival pelos tornozelos: derruba, arrasta e solta com a bolha por 240 quadros. Não se defende.',
    anim: [[0, 'ready'], [6, { p: 'ipuLowReachW', gh: 0.1 }, 'o'], [12, { p: 'ipuLowReach', gh: 0.6 }, 'snap'], [17, 'ipuLowReach'], [30, { p: 'ipuLowReachW', gh: 0 }, 'o'], [45, 'ready', 'sine']],
    vel: [[0, 0], [6, 120], [12, 300], [16, 0]],
    hits: [{ f: 12, n: 5, seg: [IPU_PALM, ['hB', 'eB']], pad: 32, grab: true, unblock: true, dmg: 24, stun: 40, kb: [0, 0], stop: 6, h: 'low', fx: 'ipuGrab', sfx: 'ipuGrab', cine: 'ipuAnkle' }],
    ev: [[6, 'ipuHandFloor'], [12, 'ipuSlideFx']],
  },
  SU: {
    name: 'Arrancar do Ar', s: 5, a: 8, r: 24, special: true, multi: true,
    desc: 'As duas mãos sobem abertas e arrancam quem vem pelo ar: se pegam, trazem o rival até o chão na frente dele e deixam a bolha por 150 quadros.',
    anim: [[0, 'ready'], [3, { p: 'ipuSkyW', gh: 0.2 }, 'o'], [5, { p: 'ipuSky', gh: 0.9 }, 'snap'], [12, 'ipuSky'], [18, { p: 'ipuSkyDown', gh: 0.6 }, 'i2'], [22, { p: 'ipuSkyDown', gh: 0.3 }], [30, 'ipuReady', 'o'], [37, 'ready', 'sine']],
    inv: [1, 5],
    hits: [
      { f: 5, n: 8, seg: [IPU_HAND, IPU_BACKHAND, IPU_CHEST], pad: 34, dmg: 34, stun: 40, bstun: 13, kb: [30, -200], akb: [20, -160], stop: 6, h: 'mid', fx: 'ipuGrab', sfx: 'ipuGrab', bub: IPU_BUB_GLOB },
      { f: 20, n: 3, box: [20, -110, 150, 110], dmg: 50, stun: 30, bstun: 12, kb: [140, -300], akb: [80, 700], gb: true, stop: 8, h: 'low', fx: 'ipuWater', sfx: 'ipuDunk', big: 1 },
    ],
    script: ipuSkyScript,
    ev: [[3, 'ipuHandFloor'], [5, 'ipuArmsOpen'], [20, 'ipuSplashHand']],
    cancel: ['X'], cw: [20, 28],
  },
  SB: {
    name: 'Fôlego Fundo', s: IPU_INHALE_F + 2, a: 1, r: 12, special: true,
    desc: 'Inspira fundo por quase um segundo, aberto. Se completa, a próxima bolha que ele puser drena o Ar do rival em dobro até estourar.',
    anim: [[0, 'ready'], [8, { p: 'ipuInhale', hip: [-4, -68] }, 'o'], [30, { p: 'ipuInhale', glow: 0.7 }, 'sine'], [48, { p: 'ipuInhale', hd: -32, glow: 1 }, 'sine'], [52, { p: 'ipuReady', glow: 0.3 }, 'o'], [65, 'ready', 'sine']],
    script: ipuInhaleScript,
    ev: [[2, 'ipuInhaleFx'], [26, 'ipuInhaleFx']],
  },
  // ---------- no ar ----------
  JS: {
    name: 'Mergulho de Foca', s: 6, a: 16, r: 12, air: true, special: true, landEnds: true, landLag: 12,
    desc: 'No ar, deita de barriga e desliza em diagonal até o chão, a cabeça na frente: bate em quem está embaixo e na frente.',
    anim: [[0, 'ipuFall'], [3, { p: 'ipuTuck', gh: 0.2 }, 'o'], [6, { p: 'ipuBellyDive', gh: 1 }, 'snap'], [22, { p: 'ipuBellyDive', gh: 0.5 }], [34, { p: 'ipuFall', gh: 0 }, 'sine']],
    impulse: [[6, 720, 720]],
    hits: [{ f: 6, n: 16, seg: [IPU_BODY, IPU_CHEST], pad: 32, dmg: 62, stun: 24, bstun: 14, kb: [420, -120], akb: [380, -300], stop: 7, h: 'high', fx: 'ipuBelly', sfx: 'ipuBelly', big: 1, chip: 4 }],
    ev: [[6, 'ipuDiveFx']],
    onLand(M, F) { emit(M, 'mvfx', F, { name: 'ipuSlideFx', o: {}, mv: 'JS' }); },
  },
  JSD: {
    name: 'Peso Morto', s: 8, a: 18, r: 10, air: true, special: true, landEnds: true, landLag: 14,
    desc: 'No ar, encolhe e cai sentado com todo o peso: bate em quem está embaixo, e a onda do baque acerta dos dois lados.',
    anim: [[0, 'ipuFall'], [4, { p: 'ipuSitW', gh: 0.2 }, 'o'], [8, { p: 'ipuSit', gh: 0.7 }, 'snap'], [26, { p: 'ipuSit', gh: 0.3 }], [36, { p: 'ipuFall', gh: 0 }, 'sine']],
    impulse: [[8, 1500, 0]],
    hits: [{ f: 8, n: 18, box: [-50, -90, 120, 100], dmg: 46, stun: 22, bstun: 13, kb: [160, -260], akb: [80, 800], gb: true, stop: 7, h: 'high', fx: 'ipuHeavy', sfx: 'ipuHeavy', big: 1 }],
    ev: [[4, 'ipuArmBack']],
    onLand(M, F, O) {
      for (const side of [-1, 1]) spawnProjectile(M, F, O, 'ipuSeatWave', { side });
      emit(M, 'mvfx', F, { name: 'ipuSeatFx', o: {}, mv: 'JSD' });
    },
  },
  // ---------- supremo ----------
  X: {
    name: 'Fundo do Mar', super: true, special: true, freeze: 24,
    desc: 'Abraça e leva o rival para o fundo: a noite fecha, a lua se afasta lá em cima, o ar sai dele em quatro golfadas e, no escuro, só os olhos do Ipupiara. Depois solta, e o rival sobe sozinho até cair no palco. Quanto menos Ar, mais dói.',
    s: 18, a: 14, r: 26,
    anim: [[0, 'ready'], [6, { p: 'ipuOpen', gh: 0.2 }, 'o'], [14, { p: 'ipuOpen', hip: [-8, -70], ln: 2 }, 'sine'], [18, { p: 'ipuReach', gh: 1, glow: 1 }, 'snap'], [28, 'ipuReach'], [40, { p: 'ipuHug', gh: 0 }, 'o'], [58, 'ready', 'sine']],
    vel: [[0, 0], [14, 0], [16, 720], [26, 520], [30, 0]],
    // de longe é um agarrão (não se defende); cancelado de um golpe que acertou, o rival está apanhando e o motor não
    // agarra quem apanha: então o segundo acerto, normal (defensável), abre a mesma cinemática — nenhum combo depende
    // de agarrar quem já apanha, e a barra não se perde à toa
    hits: [
      { f: 18, n: 14, seg: IPU_ARMS, pad: 34, grab: true, unblock: true, dmg: 10, stun: 40, kb: [0, 0], stop: 10, h: 'mid', fx: 'ipuGrab', sfx: 'ipuXHug', big: 2, cine: 'ipuDeep' },
      { f: 18, n: 14, seg: IPU_ARMS, pad: 34, dmg: 10, stun: 40, bstun: 18, kb: [0, 0], stop: 10, h: 'mid', fx: 'ipuGrab', sfx: 'ipuXHug', big: 2, cine: 'ipuDeep' },
    ],
    script: ipuXScript,
    ev: [[2, 'ipuXCall'], [6, 'ipuArmsOpen']],
  },
});

// ---------- projéteis ----------
// golfada: globo d'água lento que balança no ar
PROJ.ipuGlob = {
  life: 80, hits: 1, w: 56, h: 56, limit: 1,
  hit: { dmg: 20, stun: 22, bstun: 12, kb: [160, 0], akb: [140, -260], stop: 6, h: 'mid', fx: 'ipuWater', sfx: 'ipuGlob', chip: 2, bub: IPU_BUB_GLOB },
  init(M, P, F) { P.x = F.x + F.face * 70; P.y = F.y - 150; P.vx = F.face * 420; P.y0 = P.y; P.seed = 3 + (P.id % 7); },
  step(M, P) {
    P.x += P.vx * DT;
    P.y = P.y0 + Math.sin(P.t * 0.16) * 8 + P.t * 0.4;
  },
};
// a onda do Peso Morto: uma de cada lado, curta
PROJ.ipuSeatWave = {
  life: 12, hits: 1, noReflect: true, noClash: true,
  hit: { dmg: 34, stun: 20, bstun: 11, kb: [380, -260], akb: [300, -380], stop: 6, h: 'low', fx: 'ipuWater', sfx: 'ipuDunk', chip: 3 },
  init(M, P, F, O, o) { P.side = o.side || 1; P.face = P.side; P.vx = P.side; P.x = F.x; P.y = 0; },
  step(M, P) { void M; void P; },
  box(P) { const r = 60 + P.t * 10; return P.side > 0 ? [P.x, -80, r, 80] : [P.x - r, -80, r, 80]; },
};

// ---------- agarrões (cinemáticas curtas) ----------
CHAR_DEFS.ipu.anims['cine.ipuHug'] = {
  k: [[0, 'ipuReach'], [8, 'ipuHug', 'o'], [20, { p: 'ipuHug', hip: [4, -74] }, 'sine'], [24, 'ipuSqueeze', 'snap'], [32, 'ipuHug', 'sine'], [44, 'ipuSqueeze', 'snap'],
    [52, 'ipuHug', 'sine'], [64, { p: 'ipuSqueeze', glow: 1 }, 'snap'], [70, { p: 'ipuOpen', hip: [0, -70] }, 'o'], [92, 'ready', 'sine']],
  blend: 2,
};
// o abraço de urso: tira o rival do chão peito com peito, colado na barriga, e os dois braços fecham nas costas dele
// (na tela, o rival fica na frente do barril e o braço da frente do Ipupiara por cima do rival: fx/ipu-combo.js);
// três apertos de 18 e solta com a bolha, empurrado longe o bastante para não sumir atrás do barril enquanto ela dura.
// Altura: o rival sai do chão só um palmo (os pés pendurados, na reação ipuHugged) e cada aperto o levanta mais um
// pouco; assim a cabeça dele fica abaixo da cabeça de foca, e não flutuando acima dela.
const IPU_HUG_X = 48, IPU_HUG_Y = -2;
CINE.ipuHug = {
  len: 92, aAnim: 'cine.ipuHug',
  vAnim: [[0, 'ipuHugged'], [64, 'airHit']],
  setup(M, A, D) {
    const f = A.face, x = A.x;
    return {
      a: [[0, x, 0], [64, x, 0], [72, x - f * 14, 0, 'o'], [92, x - f * 14, 0]],
      v: [[0, D.x, D.y], [8, x + f * (IPU_HUG_X + 8), -6, 'o'], [20, x + f * IPU_HUG_X, IPU_HUG_Y, 'sine'], [24, x + f * (IPU_HUG_X - 5), IPU_HUG_Y - 8, 'snap'], [30, x + f * IPU_HUG_X, IPU_HUG_Y],
        [44, x + f * (IPU_HUG_X - 5), IPU_HUG_Y - 8, 'snap'], [50, x + f * IPU_HUG_X, IPU_HUG_Y], [64, x + f * (IPU_HUG_X - 4), IPU_HUG_Y - 12, 'snap']],
    };
  },
  events: [[24, 'dmg', { dmg: 18, fx: 'ipuGrab', sfx: 'ipuSqueeze' }], [44, 'dmg', { dmg: 18, fx: 'ipuGrab', sfx: 'ipuSqueeze' }], [6, 'ipuHugWet'], [64, 'ipuHugLet']],
  // o golpe final da cinemática não empurra de lado (o motor não passa a direção): o empurrão sai do roteiro, no
  // quadro seguinte, com a vítima já solta
  step(M, A, D, f) {
    if (f === 64) ipuBubble(M, A, D, IPU_BUB_GRAB, 'grab');
    if (f === 65 && D.st === 'juggle') D.vx = A.face * 260;
  },
  final: { f: 64, hit: { dmg: 18, stun: 34, kb: [560, -460], stop: 9, h: 'mid', fx: 'ipuWater', sfx: 'ipuSqueeze', big: 1 } },
  cam: [[0, 'mid', 1.2], [24, 'mid', 1.3], [64, 'victim', 1.15], [80, 'mid', 1.0]],
};
CHAR_DEFS.ipu.anims['cine.ipuAnkle'] = {
  k: [[0, 'ipuLowReach'], [10, { p: 'ipuLowReachW', hip: [-10, -54] }, 'o'], [18, { p: 'ipuSkyDown', hip: [-6, -60] }, 'snap'], [26, 'ipuLowReachW', 'o'],
    [36, { p: 'ipuLowReachW', hip: [-24, -52] }, 'sine'], [48, { p: 'ipuLowReachW', hip: [-36, -50] }, 'sine'], [58, { p: 'ipuSkyDown', hip: [-30, -56], glow: 1 }, 'snap'], [70, 'ipuReady', 'o'], [86, 'ready', 'sine']],
  blend: 2,
};
// puxar para o raso: derruba pelos tornozelos, arrasta e bate o rival no chão
CINE.ipuAnkle = {
  len: 86, aAnim: 'cine.ipuAnkle',
  vAnim: [[0, 'cineHit'], [8, 'ipuSeated'], [18, 'cineHeld']],
  setup(M, A, D) {
    const f = A.face, x = A.x;
    return {
      a: [[0, x, 0], [26, x, 0], [50, x - f * 46, 0, 'sine'], [86, x - f * 46, 0]],
      v: [[0, D.x, D.y], [8, x + f * 80, -30, 'o'], [18, x + f * 84, -8, 'i2'], [26, x + f * 84, -10], [50, x + f * 34, -10, 'sine'], [58, x + f * 40, -40, 'o']],
    };
  },
  events: [[18, 'dmg', { dmg: 22, fx: 'ipuWater', sfx: 'ipuDunk', big: 1 }], [40, 'dmg', { dmg: 14, fx: 'ipuSlap', sfx: 'ipuSlap' }], [26, 'ipuDragFx'], [58, 'ipuHugLet']],
  step(M, A, D, f) { if (f === 58) ipuBubble(M, A, D, IPU_BUB_GRAB, 'grab'); },
  final: { f: 58, hit: { dmg: 30, stun: 30, kb: [200, -360], stop: 9, h: 'low', fx: 'ipuWater', sfx: 'ipuDunk', big: 1 } },
  cam: [[0, 'mid', 1.2], [18, 'victim', 1.3], [50, 'mid', 1.15], [70, 'mid', 1.0]],
};

// ---------- supremo: Fundo do Mar ----------
const IPU_X_LEN = 340, IPU_X_FINAL = 300;
const IPU_X_GULPS = [[84, 22], [118, 24], [152, 26], [186, 28]];
CHAR_DEFS.ipu.anims['cine.ipuDeep'] = {
  k: [
    // abraça e fecha os braços
    [0, { p: 'ipuReach', glow: 1 }], [10, 'ipuXHold', 'o'], [24, { p: 'ipuSqueeze', glow: 0.6 }, 'sine'],
    // afundam: o corpo pesa, a cabeça sobe para a lua que se afasta
    [60, { p: 'ipuXSink', hd: -20 }, 'sine'], [84, { p: 'ipuSqueeze', glow: 1 }, 'snap'], [100, 'ipuXSink', 'sine'], [118, { p: 'ipuSqueeze', glow: 1 }, 'snap'],
    [134, 'ipuXSink', 'sine'], [152, { p: 'ipuSqueeze', glow: 1 }, 'snap'], [168, 'ipuXSink', 'sine'], [186, { p: 'ipuSqueeze', glow: 1 }, 'snap'],
    // o escuro e os vinte quadros de silêncio: só os olhos
    [200, { p: 'ipuXSink', glow: 1 }, 'sine'], [240, { p: 'ipuXSink', glow: 1 }],
    // solta: abre os braços devagar e olha o rival subir
    [252, { p: 'ipuOpen', glow: 0.8 }, 'o'], [290, { p: 'ipuXLook', glow: 1 }, 'sine'], [IPU_X_FINAL, { p: 'ipuXLook', glow: 0.6 }],
    [318, { p: 'ipuReady', glow: 0 }, 'o'], [IPU_X_LEN, 'ready', 'sine'],
  ],
  blend: 2,
};
CINE.ipuDeep = {
  len: IPU_X_LEN, aAnim: 'cine.ipuDeep',
  vAnim: [[0, 'ipuHeld'], [200, 'ipuDrowned'], [244, 'airHit'], [IPU_X_FINAL - 2, 'airHit']],
  setup(M, A, D) {
    ipuInit(M, A);
    A.ipuXMiss = IPU_AIR_MAX - A.ipuAir;
    const f = A.face, lim = ipuLim() - 80, x = clamp(A.x, -lim, lim);
    emit(M, 'ipuXSetup', A, { target: D.slot, side: f, miss: Math.round(A.ipuXMiss) });
    return {
      // debaixo d'água os dois saem do chão: flutuam afundando (o chão some atrás da água do fundo)
      a: [[0, A.x, 0], [12, x, 0], [60, x, -70, 'sine'], [200, x, -96, 'sine'], [244, x, -90], [IPU_X_FINAL, x, -40, 'sine'], [316, x, 0, 'i2'], [IPU_X_LEN, x, 0]],
      v: [[0, D.x, D.y], [10, x + f * 52, -56, 'o'], [60, x + f * 52, -126, 'sine'], [200, x + f * 52, -156, 'sine'], [244, x + f * 60, -166, 'sine'], [IPU_X_FINAL - 1, x + f * 70, -640, 'i2']],
    };
  },
  events: [
    [2, 'ipuXHug'], [20, 'ipuXNight'], [40, 'ipuXSink'], [70, 'ipuXMoon'],
    ...IPU_X_GULPS.map(([f]) => [f - 2, 'ipuXGulp']),
    ...IPU_X_GULPS.map(([f, dmg]) => [f, 'dmg', { dmg, fx: 'ipuWater', sfx: 'ipuXGulp' }]),
    [200, 'ipuXDark'], [220, 'ipuXSilence'], [240, 'ipuXLet'], [270, 'ipuXRise'], [IPU_X_FINAL, 'ipuXSurface'], [316, 'ipuXDawn'],
  ],
  // a dívida de ar: 0,5 por ponto que faltava no rival (até 50), cobrada antes do golpe final; depois, Ar em 30, sem bolha
  step(M, A, D, f) {
    if (f !== IPU_X_FINAL) return;
    const bonus = Math.min(50, Math.round(0.5 * (A.ipuXMiss || 0)));
    if (bonus > 0 && D.hp > 1) {
      const dmg = Math.min(bonus, D.hp - 1);
      D.hp -= dmg; D.comboHits++; D.comboDmg += dmg;
      emit(M, 'cineHit', A, { target: D.slot, px: D.x, py: D.y - 110, dmg, fx: 'ipuWater', sfx: 'ipuXGulp', big: 1, combo: D.comboHits, dir: M.cine.face, ls: 0 });
    }
    A.ipuAir = 30; A.ipuBubT = 0; A.ipuBubDeep = 0; A.ipuDryT = 0; A.ipuDrownP = 0; A.ipuPend = null;
  },
  final: { f: IPU_X_FINAL, hit: { dmg: 160, stun: 44, kb: [0, -200], akb: [60, 1100], gb: true, stop: 18, h: 'high', fx: 'ipuXHit', sfx: 'ipuXSurface', big: 2 }, impact: { ink: [4, 18, 28], paper: [214, 241, 247] } },
  cam: [[0, 'mid', 1.2], [20, 'mid', 1.05], [60, 'mid', 1.25], [84, 'victim', 1.35], [190, 'mid', 1.45], [204, 'attacker', 1.7], [240, 'attacker', 1.6],
    [250, 'mid', 1.0], [290, 'victim', 0.72], [IPU_X_FINAL, 'victim', 0.85], [320, 'mid', 1.0]],
};

// ---------- IA ----------
// o plano: chegar perto sem pressa e abraçar. O rival tonto (afogado) leva o Abraço na hora (se está longe, ele vai
// buscar); quem só defende de perto leva o Puxar para o Raso; quem pula perto, o Arrancar do Ar; de longe, a Golfada;
// com o rival sem bolha e longe, o Fôlego Fundo para a próxima.
// A BOLHA DECIDE O RITMO: se a bolha de agora basta para zerar o Ar, ele RECUA E DEFENDE (apanhar estoura a bolha) e
// espera o rival afogar; se não basta, ele pressiona para pôr outra antes que acabe.
function ipuDrains(F) {
  if (!(F.ipuBubT > 0)) return false;
  const perF = (F.ipuBubDeep ? IPU_DRAIN_DEEP : IPU_DRAIN) * DT;
  return F.ipuAir / perF <= F.ipuBubT - 4;
}
function ipuAiHook(AI, M, F, O, dist) {
  if (F.ipuRound !== M.round || !aiFree(F)) return undefined;
  const R = () => aiRand(AI);
  const drowned = O.st === 'gbreak' && O.anim === 'ipuDrowned';
  if (drowned || O.st === 'gbreak') {
    if (dist < 150 && R() < 0.6) return aiPress(AI, F, dist < 105 ? 'SD' : 'SF');
    if (dist >= 150) return fwdBit(F);
  }
  if (F.meter >= 100 && dist < 240 && O.y > -2 && (O.st === 'block' || O.st === 'idle') && R() < 0.05) return IN.SUPER;
  if (O.y < -80 && O.vy < 200 && dist < 210 && R() < 0.16) return aiPress(AI, F, 'SU');
  // a bolha de agora afoga sozinha: não arriscar levar um golpe (que estoura a bolha); recua e defende
  if (ipuDrains(F) && R() < 0.92) {
    if (O.st === 'attack' || dist < 170) return IN.BLOCK | (dist < 230 ? backBit(F) : 0);
    return dist < 300 ? backBit(F) : 0;
  }
  if ((O.st === 'block' || (O.st === 'idle' && held(O, IN.BLOCK))) && dist < 140 && R() < 0.12) return aiPress(AI, F, R() < 0.5 ? 'SD' : 'SF');
  if (dist < 230 && dist > 120 && O.st === 'idle' && R() < 0.025) return aiPress(AI, F, 'SF');
  // o Ar dele está descendo mas esta bolha não basta: mais uma bolha antes que a de agora estoure
  const hungry = F.ipuAir < 70 && F.ipuLock === 0 && !ipuDrains(F);
  if (hungry && dist < 150 && O.y > -2 && O.st !== 'hitstun' && R() < 0.12) return aiPress(AI, F, R() < 0.4 ? 'SD' : R() < 0.6 ? 'SF' : 'HB');
  if (hungry && dist >= 150 && dist < 300 && R() < 0.08) return fwdBit(F);
  if (hungry && dist > 300 && R() < 0.06) return aiPress(AI, F, 'SN');
  if (F.ipuBubT > 0 && F.ipuAir < 50 && dist < 150 && R() < 0.05) return aiPress(AI, F, R() < 0.5 ? 'H' : 'HD');
  if (dist > 360 && !(F.ipuDeep || F.ipuBubDeep) && F.ipuBubT === 0 && R() < 0.012) return aiPress(AI, F, 'SB');
  if (dist > 280 && R() < 0.03) return aiPress(AI, F, 'SN');
  return undefined;
}

AI_PLUS.ipu = {
  plan: 'grappler', range: 130, keep: 170, grab: 'SF',
  poke: ['L1', 'LF', 'LD', 'K', 'KD', 'KF'], far: ['SN'], mid: ['SN', 'HF', 'SF'], approach: ['HF', 'LF', 'KF'],
  antiAir: ['SU', 'HU', 'LU', 'KU'], armor: [],
  combos: [['L1', 'L2', 'LC'], ['LF', 'LF2', 'LCF'], ['LD', 'LD2', 'LCD'], ['LU', 'LU2', 'LCU'], ['LB', 'LB2', 'LCB'], ['K', 'K2', 'KC'], ['KF', 'KF2', 'KCF'], ['KD', 'KD2', 'KCD'], ['KU', 'KU2', 'KCU'], ['KB', 'KB2', 'KCB'], ['L1', 'L2', 'H'], ['L1', 'L2', 'HU', 'J', 'JL', 'JK', 'JH'], ['K', 'HF'], ['HD'], ['HB']],
  punish: [['L1', 'L2', 'LC'], ['K', 'K2', 'KC'], ['SF'], ['L1', 'L2', 'H'], ['HD']],
  aiHook: ipuAiHook,
};
