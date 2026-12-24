// Micélia — os especiais, o supremo (a entrada) e a IA. Semear encosta a palma e deixa um foco; o fio subterrâneo corre
// sob o chão e brota longe; o Estouro colhe o foco mais perto do rival; a Estipe cresce sob a mão dela (sobre a colônia,
// mais alta); Alimentar recua e apressa o campo; a rede de hifas varre baixo e puxa quem tem Marca; o chapéu aberto gira
// e afasta; a chuva cai devagar; a raiz-mestra mergulha e semeia no pouso. O gerente, os projéteis e a cinemática estão em
// micelia-extra.js.
'use strict';

const MCL_X_OPEN = 30;
const MCL_SN_N = 7, MCL_SF_N = 5, MCL_JSD_N = 7;

Object.assign(MCL_DEF.poses, mclPoses({
  // semear: colhe um esporo da aba com dois dedos e o pousa adiante, rente à terra
  mclSowW: { hip: [-8, -76], ln: -4, hd: 6, hF: [20, -46], hB: [-20, 26], fF: [28, 0], fB: [-36, 0], pl: 0.4 },
  mclSow: { hip: [8, -62], ln: 32, hd: -6, hF: [60, 16], hB: [-26, 18], fF: [52, 0], fB: [-36, -2], aux: 0.8 },
  mclSowEnd: { hip: [4, -68], ln: 20, hd: -2, hF: [46, 26], hB: [-24, 24], fF: [46, 0], fB: [-34, 0] },
  // fio subterrâneo: um joelho no chão, os dedos da frente entram na terra
  mclThreadW: { hip: [-4, -54], ln: 28, hd: -8, hF: [34, -12], hB: [-22, 22], fF: [36, 0], fB: [-34, 0] },
  mclThread: { hip: [2, -36], ln: 60, hd: -34, hF: [30, 50], hB: [-30, 22], fF: [38, 0], fB: [-36, -4], aux: 0, pl: 0.8 },
  // estouro: fecha a mão devagar no alto, como quem colhe, e abre os dedos
  mclReapUpW: { hip: [-6, -74], ln: -6, hd: 4, hF: [30, -10], hB: [-18, 28], fF: [30, 0], fB: [-36, 0], aux: 0 },
  mclReapUp: { hip: [-2, -80], ln: -8, hd: -10, hF: [44, -44], hB: [-28, 20], fF: [32, 0], fB: [-34, 0], aux: 1, pl: -0.4 },
  // estipe: a palma sobe e a haste cresce debaixo dela
  mclStipeW: { hip: [-2, -48], ln: 26, hd: 4, hF: [40, 34], hB: [-20, 26], fF: [34, 0], fB: [-36, 0], aux: 0, pl: 0.8 },
  mclStipe: { hip: [2, -86], ln: -2, hd: -18, hF: [48, -40], hB: [-28, 22], fF: [30, 0], fB: [-28, -2], aux: 1, pl: -0.7 },
  // alimentar: recua, abre os braços e deixa cair os esporos do véu
  mclFeedW: { hip: [-10, -72], ln: 10, hd: 12, hF: [14, 8], hB: [8, 12], fF: [28, 0], fB: [-38, 0], aux: 0, pl: 0.6 },
  mclFeed: { hip: [-8, -80], ln: -10, hd: -14, hF: [46, 12], hB: [-46, 14], fF: [26, 0], fB: [-38, 0], aux: 1, pl: -0.6 },
  // rede de hifas: os dez dedos lançam a rede rente e a recolhem
  mclNetW: { hip: [-8, -52], ln: 30, hd: -10, hF: [-14, 14], hB: [-30, 18], fF: [34, 0], fB: [-42, 0] },
  mclNet: { hip: [8, -40], ln: 56, hd: -30, hF: [46, 38], hB: [22, 50], fF: [52, 0], fB: [-40, 0], aux: 0.6 },
  mclNetPull: { hip: [-6, -52], ln: 12, hd: 0, hF: [30, 24], hB: [18, 30], fF: [40, 0], fB: [-42, 0] },
  // chapéu aberto: tira o chapéu pela aba e o gira à volta do corpo
  mclHatW: { hip: [-6, -72], ln: -10, hd: 0, hF: [20, -48], hB: [-10, -40], fF: [30, 0], fB: [-36, 0], nk: 0.4 },
  mclHat: { hip: [4, -74], ln: 12, hd: -8, hF: [62, -8], hB: [-40, 2], fF: [44, 0], fB: [-36, 0], nk: 1, aux: 1 },
  mclHatEnd: { hip: [0, -78], ln: -4, hd: -4, hF: [22, -48], hB: [-26, 18], fF: [38, 0], fB: [-34, 0], nk: 0.3 },
  // chuva de esporos: no ar, sacode a aba para a frente
  mclRainW: { hip: [0, -94], ln: -14, hd: -14, hF: [16, -52], hB: [-24, -20], fF: [14, -34], fB: [-14, -20], pl: -1, aux: 0.4 },
  mclRain: { hip: [0, -90], ln: 22, hd: 16, hF: [48, -26], hB: [-38, -6], fF: [10, -38], fB: [-22, -28], pl: 1, aux: 1 },
  // raiz-mestra: as pernas se torcem numa só raiz e ela desce de ponta
  mclTapW: { hip: [0, -98], ln: -4, hd: -8, hF: [40, -30], hB: [-38, -30], fF: [8, -52], fB: [-6, -48], aux: 1 },
  mclTap: { hip: [0, -98], ln: 4, hd: 10, hF: [20, -54], hB: [-18, -54], fF: [8, -10], fB: [2, -12], aux: 0, pl: 0.4 },
  // supremo: os dois braços entram na terra
  mclXW: { hip: [-6, -82], ln: -16, hd: -10, hF: [24, -56], hB: [-6, -58], fF: [30, 0], fB: [-38, 0], aux: 1, pl: -0.6 },
  mclXPlunge: { hip: [6, -38], ln: 44, hd: 0, hF: [56, 32], hB: [34, 38], fF: [44, 0], fB: [-38, 0], aux: 0, pl: 0.8 },
}));

Object.assign(MOVES.micelia, {
  SN: {
    name: 'Semear', special: true, s: 9, a: 3, r: 10,
    desc: 'Pousa um esporo adiante: um toque curto e um foco de 7 células a 110 u. O foco cresce sozinho: chega a 14 em poucos segundos e se divide em dois.',
    anim: [[0, 'ready'], [5, { p: 'mclSowW', gh: 0.1 }, 'o'], [9, { p: 'mclSow', gh: 0.5 }, 'snap'], [12, 'mclSow'], [16, 'mclSowEnd', 'o'], [22, 'ready', 'sine']],
    vel: [[0, 0], [5, 0], [8, 160], [11, 0]],
    hits: [{ f: 9, n: 3, box: [14, -120, 106, 120], dmg: 34, stun: 20, bstun: 14, kb: [280, 0], stop: 5, h: 'mid', fx: 'mclSpore', sfx: 'mclPuff', chip: 3 }],
    ev: [[5, 'mclPluckFx'], [9, 'mclSowFx']],
    script(M, F, O, f) { void O; if (f === 11) mclPlant(M, F, F.x + F.face * 110, MCL_SN_N, 'sow'); },
    cancel: ['X'], cw: [9, 20], whiffCancel: false,
  },
  SF: {
    name: 'Fio Subterrâneo', special: true, mclRoot: true, s: 12, a: 2, r: 14,
    desc: 'Enfia os dedos na terra: um fio corre sob o chão e brota a 340 u, golpe baixo que planta um foco debaixo do rival. O sulco avisa o caminho; um pulo passa por cima.',
    anim: [[0, 'ready'], [6, { p: 'mclThreadW', gh: 0.1 }, 'o'], [12, { p: 'mclThread', gh: 0.4, sq: 0.95 }, 'snap'], [19, { p: 'mclThread', hd: -30, sq: 1 }, 'sine'], [28, 'ready', 'sine']],
    vel: [[0, 0], [28, 0]],
    proj: [[12, 'mclFio']],
    ev: [[6, 'mclPluckFx'], [12, 'mclDigFx']],
    cancel: ['X'], cw: [12, 26], whiffCancel: false,
  },
  SD: {
    name: 'Estouro de Esporos', special: true, s: 8, a: 2, r: 12,
    desc: 'O foco mais perto do rival incha por 20 quadros e explode: 34 de dano mais 5 por célula viva (até 14) e 6% por Marca. Bloqueável. Gasta o foco inteiro e as Marcas; sem colônia, sai só um sopro.',
    anim: [[0, 'ready'], [5, { p: 'mclReapUpW', gh: 0.1 }, 'o'], [8, { p: 'mclReapUp', gh: 0.4 }, 'snap'], [13, { p: 'mclReapUp', hF: [42, -48] }, 'sine'], [22, 'ready', 'sine']],
    vel: [[0, 0], [22, 0]],
    proj: [[8, 'mclEstouro']],
    ev: [[5, 'mclCloseHandFx'], [8, 'mclSnapFx']],
    cancel: ['X'], cw: [8, 20], whiffCancel: false,
  },
  SU: {
    name: 'Estipe', special: true, s: 7, a: 6, r: 24,
    desc: 'Um cogumelo cresce sob a mão dela e arremessa quem está em cima: intercepta saltos e lança. Se brotar sobre a colônia, sobe bem mais alto.',
    anim: [[0, 'ready'], [3, { p: 'mclStipeW', gh: 0.2 }, 'o'], [7, { p: 'mclStipe', gh: 0.8 }, 'snap'], [14, 'mclStipe'], [24, { p: 'mclStipe', hF: [42, -20], aux: 0.5 }, 'sine'], [37, 'ready', 'sine']],
    vel: [[0, 0], [3, 120], [7, 0]],
    hits: [{ f: 7, n: 6, box: [4, -236, 108, 236], dmg: 70, stun: 30, bstun: 15, kb: [90, -980], akb: [90, -940], stop: 9, h: 'mid', fx: 'mclCap', sfx: 'mclSprout', big: 1, chip: 5 }],
    ev: [[3, 'mclPushFx'], [7, 'mclStipeFx']],
    cancel: ['X'], cw: [7, 26],
  },
  'SU~C': {
    name: 'Estipe — alta', special: true, hidden: true, tier: 4, s: 7, a: 8, r: 22,
    anim: [[0, 'ready'], [3, { p: 'mclStipeW', gh: 0.2 }, 'o'], [7, { p: 'mclStipe', gh: 1 }, 'snap'], [16, 'mclStipe'], [25, { p: 'mclStipe', hF: [42, -20], aux: 0.5 }, 'sine'], [37, 'ready', 'sine']],
    vel: [[0, 0], [3, 120], [7, 0]],
    hits: [{ f: 7, n: 8, box: [-6, -324, 128, 324], dmg: 78, stun: 32, bstun: 16, kb: [90, -1080], akb: [90, -1000], stop: 10, h: 'mid', fx: 'mclCap', sfx: 'mclSprout', big: 2, chip: 6 }],
    ev: [[3, 'mclPushFx'], [7, 'mclStipeTallFx']],
    cancel: ['X'], cw: [7, 26],
  },
  SB: {
    name: 'Alimentar', special: true, s: 10, a: 2, r: 18, cd: 150,
    desc: 'Recua um passo e sacode o véu: por 90 quadros as células vivas comem em dobro e o campo anda quatro vezes mais depressa. O tapete brilha enquanto come; dá para ver e para podar.',
    anim: [[0, 'ready'], [5, { p: 'mclFeedW', gh: 0.2 }, 'o'], [10, { p: 'mclFeed', gh: 0.4 }, 'o'], [18, { p: 'mclFeed', hd: -8 }, 'sine'], [30, 'ready', 'sine']],
    vel: [[0, 0], [1, -420], [9, -260], [13, 0]],
    ev: [[2, 'mclPushFx'], [10, 'mclFeedFx']],
    script(M, F, O, f) {
      void O;
      if (f !== 10) return;
      F.mclFeed = MCL_FEED_T; F.mclCnt.feed++;
      emit(M, 'mclFeedOn', F, { n: F.mclN });
    },
    cancel: ['X'], cw: [10, 24], whiffCancel: false,
  },
  HD: {
    name: 'Rede de Hifas', special: true, mclRoot: true, s: 11, a: 4, r: 20,
    desc: 'Lança uma rede de fios rente ao chão e a recolhe: varredura baixa e longa. Se o rival tem Marca, os fios agarram os cogumelos dele e o puxam 20 u para a colônia.',
    anim: [[0, 'ready'], [6, { p: 'mclNetW', gh: 0.2 }, 'o'], [11, { p: 'mclNet', gh: 0.8 }, 'snap'], [15, 'mclNet'], [23, 'mclNetPull', 'o'], [35, 'ready', 'sine']],
    vel: [[0, 0], [6, 180], [11, 60], [13, 0]],
    hits: [{ f: 11, n: 4, box: [10, -54, 172, 54], dmg: 66, stun: 28, bstun: 14, kb: [140, 0], stop: 8, h: 'low', fx: 'mclNet', sfx: 'mclNetHit', big: 1, chip: 4 }],
    ev: [[6, 'mclPushFx'], [11, 'mclNetFx']],
    cancel: ['X'], cw: [11, 27],
  },
  HB: {
    name: 'Chapéu Aberto', special: true, s: 9, a: 8, r: 20,
    desc: 'Tira o chapéu pela aba e o gira em volta do corpo com as lamelas abertas: afasta quem está perto, dos dois lados, e sopra esporos à curta distância.',
    anim: [[0, 'ready'], [5, { p: 'mclHatW', gh: 0.2 }, 'o'], [9, { p: 'mclHat', gh: 0.8 }, 'snap'], [17, { p: 'mclHat', hF: [58, -14] }], [25, 'mclHatEnd', 'o'], [37, 'ready', 'sine']],
    vel: [[0, 0], [5, -60], [10, 40], [14, 0]],
    hits: [{ f: 9, n: 8, box: [-110, -172, 262, 138], dmg: 72, stun: 26, bstun: 16, kb: [820, -180], akb: [780, -320], stop: 9, h: 'mid', fx: 'mclCap', sfx: 'mclCapHeavy', big: 1, chip: 5 }],
    ev: [[5, 'mclHatOffFx'], [9, 'mclHatFx']],
    cancel: ['X'], cw: [9, 28],
  },
  JS: {
    name: 'Chuva de Esporos', special: true, s: 8, a: 2, r: 14, air: true, landLag: 7, cancel: [], tierCancel: false,
    desc: 'No ar, sacode a aba: uma nuvem de esporos desce devagar à frente dela e acerta uma vez quem ficar embaixo. Uma nuvem por vez.',
    anim: [[0, 'mclFall'], [4, { p: 'mclRainW', gh: 0.2 }, 'o'], [8, { p: 'mclRain', gh: 0.6 }, 'snap'], [13, { p: 'mclRain', gh: 0.2 }], [24, { p: 'mclFall', gh: 0 }, 'sine']],
    proj: [[8, 'mclChuva']],
    ev: [[8, 'mclRainFx']],
  },
  JSD: {
    name: 'Raiz-Mestra', special: true, s: 7, a: 20, r: 4, air: true, landLag: 13, cancel: [], tierCancel: false,
    desc: 'Torce as pernas numa raiz só e desce de ponta. Onde ela pousa nasce um foco de 7 células. O pouso é lento: na guarda, o rival responde.',
    anim: [[0, 'mclFall'], [4, { p: 'mclTapW', gh: 0.3 }, 'o'], [7, { p: 'mclTap', gh: 1 }, 'snap'], [27, { p: 'mclTap', gh: 0.6 }], [31, 'mclTap']],
    hits: [{ f: 7, n: 20, seg: [MCL_LEG_HIP_F, MCL_LEG_HIP_B], pad: 24, dmg: 64, stun: 24, kb: [260, -220], akb: [240, -340], stop: 8, h: 'high', fx: 'mclRootHit', sfx: 'mclKick', big: 1 }],
    ev: [[4, 'mclTwistFx'], [7, 'mclDiveFx']],
    script(M, F, O, f) {
      void M; void O;
      const k = f < 7 ? 0.15 : 1;
      F.vx = F.face * 250 * k;
      F.vy = 1180 * k - statsOf(F).gravity * F.grav * DT;
    },
    onLand(M, F) { mclPlant(M, F, F.x, MCL_JSD_N, 'tap'); },
  },
  X: {
    name: 'Primavera Debaixo da Terra', super: true, special: true, freeze: 6, mclRoot: true,
    desc: 'Enterra os dois braços e as raízes agarram o rival pelos pés. A câmera desce para dentro da terra e segue os fios que se ramificam até desenhar o rival por baixo; tudo brota em quatro pulsos e um cogumelo do tamanho do palco abre o chapéu.',
    s: 10, a: 4, r: 36,
    anim: [[0, 'ready'], [5, { p: 'mclXW', gh: 0.4 }, 'o'], [10, { p: 'mclXPlunge', gh: 1, sq: 0.94 }, 'snap'], [16, { p: 'mclXPlunge', sq: 1 }], [32, { p: 'mclXPlunge', hip: [2, -44] }, 'sine'], [50, 'ready', 'sine']],
    vel: [[0, 0], [4, 500], [10, 200], [13, 0]],
    hits: [{ f: 10, n: 4, box: [6, -110, 196, 110], dmg: MCL_X_OPEN, stun: 40, bstun: 24, kb: [40, 0], stop: 10, h: 'mid', fx: 'mclGrab', sfx: 'mclGrab', chip: 20, g: 60, big: 2, cine: 'mclPrimavera' }],
    ev: [[1, 'mclXCall'], [10, 'mclXPlungeFx']],
  },
});

// ---------- IA ----------
// medida no equilíbrio (out/fenomenos/micelia/eq-*.json)
const MCL_AI = { every: 8, sow: 0.5, fio: 0.45, feed: 0.6, ripe: 7, burst: 1, hurry: 0.8, su: 0.45, hb: 0.4, hd: 0.3, js: 0.25, near: 150, far: 640 };
// o que há na colônia para o Estouro: o foco que ele vai colher e a distância do rival a ele
function mclAiCrop(F, O) {
  const run = mclNearRun(F.mclV, O.x, -F.face);
  return run ? { n: mclRunN(run), d: mclRunDist(run, O.x), x: mclRunX(run) } : { n: 0, d: 1e9, x: F.x };
}
// colher: o foco maduro com o rival em cima, ou já, se ele vai podar (no ar, caindo sobre a colônia) ou cair com o dano
function mclAiBurst(AI, F, O, crop, R) {
  if (crop.n < 3 || mclWarned(F)) return false;
  const air = O.y < -30, fall = air && O.vy > 0 && Math.abs(O.x + O.vx * 0.3 - crop.x) < crop.n * MCL_DX / 2 + 40;
  if (crop.d > 46 && !fall) return false;
  const dmg = mclBurstDmg(crop.n, mclMarks(F));
  if (dmg >= O.hp) return true;
  if (crop.n >= MCL_AI.ripe) return R() < MCL_AI.burst;
  return fall && crop.n >= 5 && R() < MCL_AI.hurry;
}
// já há um Estouro dela a caminho
function mclWarned(F) { return (F.mclWarnT || 0) > 0; }
function mclAiHook(AI, M, F, O, dist) {
  if (!F.mclV || !aiFree(F) || F.st === 'land' || mclStale(F, M)) return undefined;
  const R = () => aiRand(AI);
  if (O.st === 'attack' && !oppRecovering(O) && dist < 230) return undefined;
  if ((AI.mclNext || 0) > M.frame) return undefined;
  AI.mclNext = M.frame + MCL_AI.every;
  const crop = mclAiCrop(F, O);
  if (F.y < -2) return O.y >= -2 && dist < 240 && dist > 40 && F.vy > 0 && R() < MCL_AI.js ? aiPress(AI, F, dist < 120 ? 'JSD' : 'JS') : undefined;
  if (dist > 90 && mclAiBurst(AI, F, O, crop, R)) return aiPress(AI, F, 'SD');
  if (O.y < -70 && O.vy < 500 && dist > 30 && dist < 170 && R() < MCL_AI.su) return aiPress(AI, F, 'SU');
  if (dist < 150 && oppRecovering(O) && R() < MCL_AI.hb) return aiPress(AI, F, 'HB');
  if (dist > 110 && dist < 175 && O.y >= -2 && mclMarks(F) && R() < MCL_AI.hd) return aiPress(AI, F, 'HD');
  // planta debaixo dele (o fio) ou no caminho (a semente); alimenta com espaço
  if (dist > 290 && dist < 400 && O.y >= -2 && crop.d > 60 && R() < MCL_AI.fio) return aiPress(AI, F, 'SF');
  if (dist > 330 && F.mclN >= 5 && F.mclN < 26 && !(F.cd.SB > 0) && !F.mclFeed && R() < MCL_AI.feed) return aiPress(AI, F, 'SB');
  if (dist > MCL_AI.near && dist < MCL_AI.far && F.mclN < 30 && !mclOnLive(F.mclV, F.x + F.face * 110, F.face) && R() < MCL_AI.sow) return aiPress(AI, F, 'SN');
  return undefined;
}

AI_PLUS.micelia = {
  plan: 'poke', range: 190, keep: 200,
  poke: ['K', 'LF', 'KF', 'L1'], far: ['SN', 'SF', 'SB'], mid: ['SF', 'HD', 'KF', 'HF'], approach: ['HF', 'KF', 'LF', 'SN'],
  antiAir: ['SU', 'HU', 'LU', 'KU'],
  combos: [['L1', 'L2', 'LC'], ['LF', 'LF2', 'LCF'], ['LD', 'LD2', 'LCD'], ['LU', 'LU2', 'LCU'], ['LB', 'LB2', 'LCB'], ['K', 'K2', 'KC'], ['KF', 'KF2', 'KCF'], ['KD', 'KD2', 'KCD'], ['KU', 'KU2', 'KCU'], ['KB', 'KB2', 'KCB'], ['L1', 'L2', 'H'], ['L1', 'L2', 'HD'], ['L1', 'L2', 'HU', 'J', 'JL', 'JK'], ['K', 'HF'], ['HB']],
  punish: [['L1', 'L2', 'LC'], ['K', 'K2', 'KC'], ['KB', 'KB2', 'KCB'], ['HF'], ['L1', 'L2', 'H'], ['LF', 'LF2', 'LCF']],
  aiHook: mclAiHook,
};
