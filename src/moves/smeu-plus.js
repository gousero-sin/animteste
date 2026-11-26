// Smeu — golpes por direção, o combo fluido neutro e a IA. O espírito estica o que tem de comprido: o deslize que chega com
// os dedos, a garra que sobe pelo queixo, a mão no lodo das canelas, o tapa e o recuo flutuando. ↓ pesado (Mão que Oferece)
// varre rente com a mão cheia de pó de ouro; ← pesado (Pescoço de Lanterna) estica o pescoço de fumaça e a lanterna morde
// longe, puxando de volta. O combo neutro são as Três Mordidas: a lanterna morde três vezes com um estalo de ouro e a quarta,
// de pescoço esticado, arremessa.
'use strict';

// onde a lanterna do pescoço esticado morde (no tamanho do rig, 1,12): a caixa é a lanterna desenhada. Cheio, o tamanho
// 1,22 levaria a mordida por cima da cabeça de quem é mais baixo; por isso o cheio usa o HBc (escondido), o mesmo golpe com o
// pescoço em arco para baixo e a caixa na lanterna baixa
const SMU_NECK_BOX = [118, -230, 104, 92];
const SMU_NECK_BOX_LOW = [112, -206, 104, 92];

Object.assign(CHAR_DEFS.smeu.poses, smuPoses({
  // deslize faminto: o corpo baixa e desliza, a mão chega na frente com os dedos abertos
  smuGlideW: { hip: [-12, -76], ln: 4, hd: 10, hF: [6, 4], hB: [-30, -16], fF: [24, 0], fB: [-40, 0], aux: 2, pl: 12, pa: -30 },
  smuGlideHit: { hip: [24, -68], ln: 28, hd: 2, hF: [62, -8], hB: [-36, -6], fF: [60, 0], fB: [-36, 0], aux: 2, pl: 22, pa: 0 },
  // dedos que sobem: recolhe junto ao quadril e risca o queixo de baixo para cima
  smuRiseClawW: { hip: [-4, -62], ln: 22, hd: 6, hF: [18, 30], hB: [-20, 10], fF: [30, 0], fB: [-34, 0], aux: 2, pl: 12, pa: 60 },
  smuRiseClaw: { hip: [10, -84], ln: 0, hd: -12, hF: [52, -32], hB: [-22, 6], fF: [40, 0], fB: [-32, 0], aux: 2, pl: 22, pa: -70 },
  smuRiseClawTop: { hip: [10, -88], ln: -8, hd: -18, hF: [30, -56], hB: [-22, 8], fF: [38, 0], fB: [-30, 0], aux: 2, pl: 20, pa: -96 },
  // mão no lodo: abaixa o corpo inteiro e agarra a canela
  smuLowW: { hip: [-8, -58], ln: 26, hd: 4, hF: [4, 28], hB: [-26, 6], fF: [34, 0], fB: [-44, 0], aux: 2, pl: 12, pa: 40 },
  smuLow: { hip: [14, -48], ln: 36, hd: -6, hF: [62, 30], hB: [-34, 16], fF: [56, 0], fB: [-50, 0], aux: 2, pl: 20, pa: 20 },
  // recuo de fumaça: um tapa e flutua para trás
  smuPatW: { hip: [-4, -84], ln: 0, hd: 6, hF: [22, -26], hB: [-24, 2], fF: [24, 0], fB: [-30, 0], aux: 3 },
  smuPat: { hip: [-4, -80], ln: 16, hd: 2, hF: [62, -16], hB: [-30, 8], fF: [36, 0], fB: [-44, 0], aux: 3, pl: 16, pa: 10 },
  smuDrift: { hip: [-24, -90], ln: -14, hd: 8, hF: [38, -4], hB: [-30, 4], fF: [16, -18], fB: [-40, -12], aux: 0 },
  // mão que oferece: a mão cheia de pó de ouro sobe e varre rente ao chão
  smuDustW: { hip: [-2, -90], ln: -8, hd: -4, hF: [20, -40], hB: [-18, -30], fF: [20, 0], fB: [-24, 0], aux: 6, glow: 0.6 },
  smuDust: { hip: [12, -40], ln: 54, hd: 12, hF: [62, 40], hB: [10, 44], fF: [44, 0], fB: [-46, 0], aux: 6, pl: 22, pa: 10, glow: 1 },
  smuDustEnd: { hip: [4, -50], ln: 34, hd: 8, hF: [40, 36], hB: [-4, 38], fF: [38, 0], fB: [-42, 0], aux: 1, glow: 0.4 },
  // pescoço de lanterna: recua abrindo a boca e o pescoço de fumaça estica até longe
  smuNeckW: { hip: [-10, -86], ln: -12, hd: -20, hF: [20, 6], hB: [-24, 10], fF: [18, 0], fB: [-24, 0], aux: 2, nk: 2, bl: 0.6, glow: 0.4 },
  smuNeck: { hip: [8, -82], ln: 22, hd: 6, hF: [28, 14], hB: [-20, 20], fF: [32, 0], fB: [-26, 0], aux: 2, nk: 2, bl: 1, cl: 120, ca: -6, glow: 1 },
  smuNeckBite: { hip: [10, -80], ln: 24, hd: 8, hF: [30, 16], hB: [-18, 20], fF: [34, 0], fB: [-26, 0], aux: 2, nk: 2, bl: 0, cl: 124, ca: -4, glow: 1 },
  smuNeckBack: { hip: [0, -84], ln: 12, hd: 10, hF: [26, 18], hB: [-16, 24], fF: [24, 0], fB: [-24, 0], aux: 0, nk: 0, bl: 0.2, cl: 24, ca: 0, glow: 0.3 },
  // cheio: o mesmo bote com o pescoço curvado para baixo, a lanterna desce na altura da cabeça de quem é menor
  smuNeckLow: { hip: [8, -80], ln: 26, hd: 14, hF: [28, 16], hB: [-20, 22], fF: [32, 0], fB: [-26, 0], aux: 2, nk: 2, bl: 1, cl: 112, ca: 7, glow: 1 },
  smuNeckBiteLow: { hip: [10, -78], ln: 28, hd: 16, hF: [30, 18], hB: [-18, 22], fF: [34, 0], fB: [-26, 0], aux: 2, nk: 2, bl: 0, cl: 116, ca: 8, glow: 1 },
  // pé de névoa: a perna sai do véu numa estocada comprida
  smuMistW: { hip: [-8, -82], ln: -4, hd: 8, hF: [24, 0], hB: [-26, 4], fF: [26, -40], fB: [-14, 0] },
  smuMist: { hip: [12, -84], ln: -30, hd: 14, hF: [-4, 12], hB: [-34, -2], fF: [104, -60], fB: [-16, -4] },
  // coice da sombra: agacha e a perna sobe envolta em fumaça
  smuUpKickW: { hip: [-2, -66], ln: 14, hd: 0, hF: [28, 14], hB: [-14, 18], fF: [32, 0], fB: [-34, 0] },
  smuUpKick: { hip: [6, -92], ln: -26, hd: -10, hF: [10, 10], hB: [-26, 2], fF: [86, -88], fB: [-10, -10] },
  smuUpKickTop: { hip: [6, -92], ln: -26, hd: -10, hF: [10, 10], hB: [-26, 2], fF: [40, -156], fB: [-10, -10] },
  // volta do véu: gira de costas e o calcanhar vem com o véu
  smuSpinW: { hip: [-4, -88], ln: -6, hd: 4, hF: [26, 0], hB: [-30, -6], fF: [30, -50], fB: [-10, 0] },
  smuSpinKick: { hip: [6, -86], ln: 26, hd: 10, hF: [18, 18], hB: [-6, 22], fF: [24, 0], fB: [-100, -80] },
  // ---- três mordidas ----
  smuChompOpen: { hip: [-4, -84], ln: 2, hd: -14, hF: [36, -6], hB: [-18, 12], fF: [24, 0], fB: [-24, 0], aux: 2, nk: 2, bl: 0.9, glow: 0.6 },
  smuChompA: { hip: [12, -80], ln: 26, hd: 14, hF: [44, 10], hB: [-14, 20], fF: [38, 0], fB: [-22, 0], aux: 2, nk: 2, bl: 0, cl: 16, ca: 6, glow: 0.9 },
  smuChompB: { hip: [10, -82], ln: 20, hd: 24, hF: [30, 18], hB: [40, -8], fF: [36, 0], fB: [-24, 0], aux: 2, nk: 2, bl: 0, cl: 14, ca: 16, glow: 0.9 },
  smuChompC: { hip: [12, -84], ln: 18, hd: -4, hF: [46, -14], hB: [-10, 16], fF: [38, 0], fB: [-22, 0], aux: 2, nk: 2, bl: 0, cl: 18, ca: -14, glow: 1 },
  smuChompRear: { hip: [-12, -90], ln: -18, hd: -30, hF: [26, -30], hB: [-26, -24], fF: [22, 0], fB: [-30, 0], aux: 2, nk: 2, bl: 1, glow: 1 },
  smuChompBig: { hip: [22, -78], ln: 34, hd: 18, hF: [56, 2], hB: [34, 12], fF: [52, 0], fB: [-28, 0], aux: 3, nk: 3, bl: 0, cl: 40, ca: 0, glow: 1 },
}));

Object.assign(MOVES.smeu, {
  LF: {
    name: 'Deslize Faminto', s: 6, a: 3, r: 13,
    anim: [[0, 'ready'], [3, 'smuGlideW', 'o'], [6, { p: 'smuGlideHit', gh: 0.8 }, 'snap'], [9, { p: 'smuGlideHit', gh: 0.3 }], [15, { p: 'smuGlideHit', hip: [12, -72], hF: [50, 6], gh: 0 }, 'o'], [22, 'ready', 'sine']],
    vel: [[0, 0], [3, 600], [8, 220], [11, 0]],
    hits: [{ f: 6, n: 3, seg: SMU_HAND, pad: 17, dmg: 36, stun: 19, bstun: 11, kb: [230, 0], stop: 4, h: 'mid', fx: 'smuPoke', sfx: 'smuPoke' }],
    ev: [[3, 'smuGlideFx']],
  },
  LU: {
    name: 'Dedos que Sobem', s: 6, a: 4, r: 14,
    anim: [[0, 'ready'], [3, 'smuRiseClawW', 'o'], [6, { p: 'smuRiseClaw', gh: 0.7 }, 'snap'], [9, { p: 'smuRiseClawTop', gh: 0.6 }], [14, { p: 'smuRiseClawTop', gh: 0 }], [24, 'ready', 'sine']],
    vel: [[0, 0], [3, 170], [7, 0]],
    hits: [{ f: 6, n: 4, seg: SMU_HAND, pad: 18, dmg: 36, stun: 22, bstun: 11, kb: [60, -560], akb: [60, -640], stop: 4, h: 'high', fx: 'smuPoke', sfx: 'smuPoke' }],
    ev: [[6, 'smuClawRise']],
  },
  LD: {
    name: 'Mão no Lodo', s: 6, a: 3, r: 13,
    anim: [[0, 'ready'], [3, 'smuLowW', 'o'], [6, { p: 'smuLow', gh: 0.7 }, 'snap'], [9, 'smuLow'], [15, 'smuLowW', 'o'], [22, 'ready', 'sine']],
    vel: [[0, 0], [3, 210], [7, 0]],
    hits: [{ f: 6, n: 3, seg: SMU_HAND, pad: 18, dmg: 34, stun: 18, bstun: 11, kb: [170, 0], stop: 4, h: 'low', fx: 'smuSmoke', sfx: 'smuPoke' }],
    ev: [[6, 'smuMudSplash']],
  },
  LB: {
    name: 'Recuo de Fumaça', s: 5, a: 4, r: 15,
    anim: [[0, 'ready'], [2, 'smuPatW', 'o'], [5, { p: 'smuPat', gh: 0.8 }, 'snap'], [9, { p: 'smuPat', gh: 0.3 }], [14, { p: 'smuDrift', gh: 0 }, 'o'], [24, 'ready', 'sine']],
    vel: [[0, 0], [2, 340], [5, 120], [6, -80], [9, -440], [14, -120], [17, 0]],
    hits: [{ f: 5, n: 4, seg: SMU_HAND, pad: 20, dmg: 32, stun: 18, bstun: 12, kb: [280, 0], stop: 4, h: 'high', fx: 'smuSlap', sfx: 'smuSlap' }],
    ev: [[5, 'smuSmokeArc'], [9, 'smuDriftFx']],
  },
  // a mão cheia de pó de ouro varre rente: baixo, derruba
  HD: {
    name: 'Mão que Oferece', s: 14, a: 5, r: 22,
    anim: [[0, 'ready'], [7, { p: 'smuDustW', gh: 0.2 }, 'o'], [11, { p: 'smuDustW', hip: [-4, -94], glow: 1 }], [14, { p: 'smuDust', gh: 1 }, 'snap'], [19, { p: 'smuDust', gh: 0.3 }], [28, 'smuDustEnd', 'o'], [41, 'ready', 'sine']],
    vel: [[0, 0], [12, 0], [14, 260], [18, 0]],
    hits: [{ f: 14, n: 5, box: [0, -108, 200, 108], dmg: 72, stun: 24, bstun: 14, kb: [260, -320], kd: true, stop: 8, h: 'low', fx: 'smuGoldDust', sfx: 'smuDust', big: 1, g: 30, chip: 4 }],
    ev: [[7, 'smuDustGather'], [14, 'smuDustSweep']],
  },
  // o pescoço de fumaça estica e a lanterna morde longe; volta puxando quem mordeu
  HB: {
    name: 'Pescoço de Lanterna', s: 14, a: 6, r: 20,
    anim: [[0, 'ready'], [6, { p: 'smuNeckW', gh: 0.2 }, 'o'], [12, { p: 'smuNeckW', hip: [-12, -88], hd: -26 }], [14, { p: 'smuNeck', gh: 0.8 }, 'snap'], [17, { p: 'smuNeckBite', gh: 0.4 }, 'snap'], [21, 'smuNeckBite'], [29, { p: 'smuNeckBack', gh: 0 }, 'o'], [40, 'ready', 'sine']],
    hits: [{ f: 14, n: 6, box: SMU_NECK_BOX, dmg: 84, stun: 30, bstun: 15, kb: [0, 0], pullTo: 96, stop: 9, h: 'high', fx: 'smuBiteBig', sfx: 'smuBiteBig', big: 1, chip: 3, bite: true }],
    ev: [[6, 'smuMouthTear'], [14, 'smuNeckShoot'], [17, 'smuSnap']],
    // cheio: troca pelo bote baixo logo no começo (mesmos quadros, mesmo dano)
    script(M, F, O, f) { if (f <= 1 && smuBand(F) === 2) startMove(M, F, 'HBc', 0); },
  },
  HBc: {
    name: 'Pescoço de Lanterna (cheio)', s: 14, a: 6, r: 20, hidden: true,
    anim: [[0, 'ready'], [6, { p: 'smuNeckW', gh: 0.2 }, 'o'], [12, { p: 'smuNeckW', hip: [-12, -88], hd: -26 }], [14, { p: 'smuNeckLow', gh: 0.8 }, 'snap'], [17, { p: 'smuNeckBiteLow', gh: 0.4 }, 'snap'], [21, 'smuNeckBiteLow'], [29, { p: 'smuNeckBack', gh: 0 }, 'o'], [40, 'ready', 'sine']],
    hits: [{ f: 14, n: 6, box: SMU_NECK_BOX_LOW, dmg: 84, stun: 30, bstun: 15, kb: [0, 0], pullTo: 96, stop: 9, h: 'mid', fx: 'smuBiteBig', sfx: 'smuBiteBig', big: 1, chip: 3, bite: true }],
    ev: [[6, 'smuMouthTear'], [14, 'smuNeckShoot'], [17, 'smuSnap']],
  },
  KF: {
    name: 'Pé de Névoa', s: 7, a: 6, r: 17,
    anim: [[0, 'ready'], [3, 'smuMistW', 'o'], [7, { p: 'smuMist', gh: 0.8 }, 'snap'], [13, { p: 'smuMist', gh: 0.3 }], [21, { p: 'smuMistW', gh: 0 }, 'o'], [30, 'ready', 'sine']],
    vel: [[0, 0], [3, 100], [6, 400], [12, 160], [16, 0]],
    hits: [{ f: 7, n: 6, seg: SMU_LEG_HIP, pad: 20, dmg: 58, stun: 24, bstun: 14, kb: [560, 0], stop: 6, h: 'mid', fx: 'smuSmoke', sfx: 'smuKick', big: 1 }],
    ev: [[7, 'smuLegSmoke']],
  },
  KU: {
    name: 'Coice da Sombra', s: 8, a: 5, r: 22, landEnds: true, landLag: 8,
    anim: [[0, 'ready'], [4, 'smuUpKickW', 'o'], [8, { p: 'smuUpKick', gh: 0.8 }, 'snap'], [12, { p: 'smuUpKickTop', gh: 0.4 }], [20, { p: 'smuFall', gh: 0 }, 'o'], [35, 'ready', 'sine']],
    vel: [[0, 0], [3, 240], [8, 60]],
    impulse: [[8, -760, 60]],
    hits: [{ f: 8, n: 5, seg: SMU_LEG, pad: 22, dmg: 54, stun: 30, kb: [70, -1120], akb: [70, -1060], stop: 6, h: 'mid', fx: 'smuSmoke', sfx: 'smuKick', big: 1 }],
    ev: [[8, 'smuLegSmokeUp']],
    jc: true, cw: [8, 26],
  },
  KB: {
    name: 'Volta do Véu', s: 9, a: 5, r: 19,
    anim: [[0, 'ready'], [5, { p: 'smuSpinW', turn: 0.5 }, 'i2'], [9, { p: 'smuSpinKick', turn: 1, gh: 0.7 }, 'snap'], [14, { p: 'smuSpinKick', turn: 1.15, gh: 0.3 }], [21, { p: 'ready', turn: 2, gh: 0 }, 'o'], [33, { p: 'ready', turn: 2 }, 'sine']],
    hits: [{ f: 9, n: 5, seg: SMU_HEEL, pad: 20, dmg: 58, stun: 24, bstun: 15, kb: [560, 0], stop: 6, h: 'high', fx: 'smuSmoke', sfx: 'smuVeilSweep', big: 1 }],
    ev: [[5, 'smuVeilTwirl']],
  },
  // Três Mordidas: a lanterna morde três vezes com um estalo de ouro e a quarta, de pescoço esticado, arremessa
  LC: {
    name: 'Três Mordidas', s: 3, a: 31, r: 22, multi: true,
    anim: [
      [0, 'smuBack'], [1, { p: 'smuChompOpen' }, 'o'], [3, { p: 'smuChompA', gh: 0.6 }, 'snap'], [7, { p: 'smuChompOpen', hd: -10 }, 'o'],
      [10, { p: 'smuChompB', gh: 0.6 }, 'snap'], [14, { p: 'smuChompOpen', hd: -20 }, 'o'], [17, { p: 'smuChompC', gh: 0.7 }, 'snap'],
      [22, { p: 'smuChompRear', gh: 0.2 }, 'o'], [29, { p: 'smuChompRear', hip: [-14, -92] }], [33, { p: 'smuChompBig', gh: 1 }, 'snap'], [38, 'smuChompBig'], [45, { p: 'smuBiteEnd', gh: 0.2 }, 'o'], [56, 'ready', 'sine'],
    ],
    vel: [[0, 0], [1, 130], [4, 40], [8, 110], [11, 30], [15, 90], [18, 0], [31, 0], [32, 440], [36, 160], [38, 0]],
    hits: [
      { f: 3, n: 3, seg: SMU_MAW, pad: 32, dmg: 18, stun: 24, bstun: 9, kb: [60, 0], stop: 4, h: 'high', fx: 'smuBite', sfx: 'smuBite', bite: true },
      { f: 10, n: 3, seg: SMU_MAW, pad: 32, dmg: 18, stun: 24, bstun: 9, kb: [60, 0], stop: 4, h: 'high', fx: 'smuBite', sfx: 'smuBite', bite: true },
      { f: 17, n: 3, seg: SMU_MAW, pad: 32, dmg: 22, stun: 34, bstun: 10, kb: [20, 0], stop: 5, h: 'high', fx: 'smuBite', sfx: 'smuBite', bite: true },
      { f: 33, n: 4, seg: [SMU_MAW, SMU_HAND], pad: 34, dmg: 62, stun: 36, bstun: 16, kb: [840, -360], akb: [840, -380], wb: true, stop: 10, h: 'mid', fx: 'smuHuge', sfx: 'smuBiteBig', big: 2, bite: true },
    ],
    ev: [[3, 'smuGoldSnapA'], [10, 'smuGoldSnapB'], [17, 'smuGoldSnapC'], [22, 'smuMouthTear'], [33, 'smuGoldSnapBig']],
    script(M, F, O, f) { smuGrip(M, F, O, f, 4, 31, { joint: 'head', dx: 40, k: 0.32, ground: true, anim: 'hitHigh' }); },
    cancel: ['X'], cw: [34, 50],
  },
});

// ---------- IA ----------
// come como um jogador: devora o projétil que vem, devora de longe quem está ganancioso, agarra quem fica parado ou
// bloqueando colado, oferece ouro entre os dois de média distância, volta para comer o próprio ouro quando está faminto,
// vomita tudo de perto quando está cheio (ou para fechar a luta) e guarda o supremo para quando a fome está alta
function smuAiHook(AI, M, F, O, dist) {
  if (F.smuRound !== M.round || !aiFree(F)) return undefined;
  const R = () => aiRand(AI), band = smuBand(F), full = F.smuFull, k = sizeOf(F);
  const q = AI.cfg.iq ? 0.6 : 1;
  // o quanto a CPU caça comida de propósito cresce com o nível (o mesmo fator dos combos do nível)
  const lv = clamp((AI.cfg.combo || 1) / 1.8, 0.4, 1);
  if (F.meter >= 100 && dist < 300 && O.y > -120 && full >= 45 && R() < 0.08) return IN.SUPER;
  // projétil do oponente vindo: devora
  const threat = M.projectiles.find(P => P.owner === O.slot && smuEdible(F, P) && Math.abs(P.x - F.x) < 360 && (Math.abs(P.vx) < 1 || sgn(F.x - P.x) === sgn(P.vx)) && P.y > -260);
  // (do nível 5 para cima o cérebro genérico já mira o Devorar na hora certa contra projétil, pelo `reflect`)
  if (threat && !AI.cfg.iq && R() < 0.4) return aiPress(AI, F, 'SN');
  // ganancioso ao alcance da sucção: devora de longe
  if (O.smuGreedT > 24 && O.y > -6 && dist > 120 && dist < SMU_SUCK_R[band] + SMU_GREED_REACH - 80 && R() < 0.18 * (1 - 0.6 * (AI.cfg.iq || 0))) return aiPress(AI, F, 'SN');
  // colado: o agarrão que não se bloqueia. O agarrão genérico do cérebro foi tirado (soltava o Devorar ao acaso de perto e
  // errava muito). Aqui: de castigo em quem está preso numa recuperação longa (não dá para fugir da sucção), e no
  // neutro só de vez em quando contra quem fica bloqueando (e, nos níveis baixos, parado ou andando); a CPU esperta pula o que
  // não se bloqueia, então quase não vê o Devorar no neutro
  if (dist < 150 * k && O.y > -6) {
    const om = O.st === 'attack' && O.mv ? charOf(O).moves[O.mv] : null;
    // a sucção agarra no quadro 30: só vale contra quem ainda vai ficar preso uns 22 quadros (o pouso é curto demais)
    const stuck = om && O.mf > om.s + om.a && om.total - O.mf > 22;
    if (stuck && R() < (band === 0 ? 0.5 : 0.3) * lv) return aiPress(AI, F, 'SN');
    const turtle = O.st === 'block' || O.st === 'blockstun', still = O.st === 'idle' || O.st === 'walk';
    if ((turtle || (still && !AI.cfg.iq)) && R() < 0.05 * (1 - 0.85 * (AI.cfg.iq || 0)) * (band === 0 ? 1.4 : 1)) return aiPress(AI, F, 'SN');
  }
  // vomita tudo: só bem cheio (passou de 90, para o tamanho aparecer antes) ou para fechar a luta
  if (full >= SMU_PURGE_MIN && dist < 270 * k && O.y > -60) {
    if (full >= 90 && R() < q * 0.01) return aiPress(AI, F, 'SD');
    if (O.hp < 30 + SMU_PURGE_K * (full - SMU_PURGE_LEFT) && R() < 0.12) return aiPress(AI, F, 'SD');
  }
  const gold = smuGolds(M, F), hungry = band === 0;
  // com fome (ou quase): vai comer o próprio ouro, se o oponente não está em cima
  if (band <= 1 && gold.length && dist > 150) {
    let g = gold[0];
    for (const P of gold) if (Math.abs(P.x - F.x) < Math.abs(g.x - F.x)) g = P;
    if (Math.abs(g.x - F.x) < 420 && R() < (hungry ? 0.35 : 0.12) * lv) { const to = g.x > F.x ? IN.RIGHT : IN.LEFT; AI.plan = [{ bits: to, n: 10 }]; return to; }
  }
  // com fome: procura a mordida (o Pescoço de Lanterna de longe, a sequência que morde de perto)
  if (hungry && O.y > -6 && O.st !== 'attack') {
    if (dist > 140 * k && dist < 225 * k && R() < 0.035 * lv) return aiPress(AI, F, 'HB');
    if (dist < 120 * k && R() < 0.04 * lv) return aiStartCombo(AI, M, F, O, ['L1', 'L2', 'LC']);
  }
  // isca: saciado para cima, de média distância, uma no chão por vez (a chance foi de 0,008 para 0,016: com 0,008 a Oferenda
  // aparecia em 1 ou 2 de cada 12 partidas de CPU, e é a peça do kit que mais se vê na tela)
  if (full >= 40 && dist > 240 && dist < 620 && !gold.length && R() < q * 0.016) return aiPress(AI, F, 'SF');
  // encurralado e apertado: desvanece para trás dele
  if (!(F.cd.SB > 0) && Math.abs(F.x) > smuLim() - 150 && dist < 170 && R() < 0.05) return aiPress(AI, F, 'SB');
  return undefined;
}

AI_PLUS.smeu = {
  plan: 'grappler', range: 190, keep: 270,
  poke: ['L1', 'LF', 'LD', 'K', 'KD', 'KF', 'HF', 'HB'], far: ['HB', 'HF'], mid: ['HB', 'HF', 'KF'], approach: ['HF', 'LF', 'KF', 'HB'],
  antiAir: ['SU', 'HU', 'LU', 'KU'],
  reflect: 'SN', reflectK: 0.3, reflectIf: P => !PROJ[P.type].solid && PROJ[P.type].hits !== 0,
  combos: [['L1', 'L2', 'LC'], ['LF', 'LF2', 'LCF'], ['LD', 'LD2', 'LCD'], ['L1', 'L2', 'L3', 'SU'], ['L1', 'L2', 'HF'], ['L1', 'L2', 'SU'], ['K', 'K2', 'KC'], ['KF', 'KF2', 'KCF'], ['KD', 'KD2', 'KCD'], ['K', 'KU', 'J', 'JL', 'JK'], ['LB', 'HB'], ['HD'], ['HB'], ['L1', 'K', 'H'], ['L1', 'L2', 'HU', 'J', 'JL', 'JK', 'JH']],
  punish: [['L1', 'L2', 'LC'], ['L1', 'L2', 'L3'], ['HF'], ['K', 'K2', 'KC'], ['L1', 'L2', 'HU', 'J', 'JL', 'JK', 'JH']],
  aiHook: smuAiHook,
};
