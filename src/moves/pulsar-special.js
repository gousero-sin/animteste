// Pulsara, a Estrela Giratória — especiais, Magnetar, aéreos com especial, o supremo e a IA.
//   especial        Pulso                 sai na direção do feixe da frente naquele quadro; ricocheteia uma vez no chão
//   → especial      Pirueta Viajante      avança girando, três acertos; o último vale 1 de Giro
//   ↓ especial      Recolher os Braços    segurar: a volta roda no dobro (e por mais 60 quadros). Vulnerável
//   ↑ especial      Farol a Pino          coluna de luz para cima, fixa. Invulnerável nos quadros 1 a 6
//   ← especial      Glitch                2 de Giro: o feixe pula para o oponente e o segue por 30 quadros
//   ↓ pesado        Magnetar              Giro 5: os feixes acertam por uma volta inteira; o Giro volta para 1
//   no ar           Pulso do Alto         o mesmo tiro, no ar
//   no ar ↓         Pião                  desce de ponta girando como broca; quica no acerto
//   supremo         Rajada de Milissegundo
'use strict';

Object.assign(CHAR_DEFS.pulsar.poses, plsPoses({
  // pulso: os braços fecham no peito (a volta acelera) e a mão da frente abre em leque na direção do feixe
  plsShotW: { hip: [-4, -84], ln: -4, hd: 2, hF: [14, 0], hB: [16, -4], fF: [16, 0], fB: [-12, 0], aux: 1, glow: 0.5 },
  plsShot: { hip: [6, -88], ln: 6, hd: -4, hF: [62, -22], hB: [-50, -8], fF: [22, 0], fB: [-18, -6], aux: 2, glow: 1 },
  plsShotEnd: { hip: [2, -86], ln: 4, hd: -2, hF: [50, -18], hB: [-44, 0], fF: [18, 0], fB: [-14, 0], aux: 2, glow: 0.3 },
  // pirueta viajante: a perna de apoio na ponta, a outra em passé, os braços abertos (pegam) e fechados (giram)
  plsTravel: { hip: [6, -90], ln: 4, hd: -6, hF: [56, -26], hB: [-56, -24], fF: [8, 0], fB: [10, -40], aux: 2, glow: 0.6 },
  plsTravelEnd: { hip: [14, -82], ln: 16, hd: -8, hF: [62, -14], hB: [-52, -30], fF: [40, 0], fB: [-50, -30], glow: 0.8 },
  // glitch: um tranco de rádio; o corpo pula de pose sem passar pelo meio
  plsGlitch: { hip: [-6, -84], ln: -12, hd: 16, hF: [52, -34], hB: [-24, -44], fF: [20, 0], fB: [-20, 0], aux: 2, glow: 1 },
  plsGlitchB: { hip: [4, -86], ln: 8, hd: -12, hF: [30, 10], hB: [-50, -10], fF: [16, 0], fB: [-18, 0], aux: 3, glow: 0.6 },
  // farol a pino: os dois braços em quinta no alto e o corpo inteiro vira coluna
  plsColumnW: { hip: [-2, -62], ln: 8, hd: 8, hF: [16, 20], hB: [-14, 22], fF: [22, 0], fB: [-20, 0], aux: 1 },
  plsColumn: { hip: [0, -100], ln: -4, hd: -20, hF: [6, -63], hB: [-4, -63], fF: [6, 0], fB: [-4, 0], glow: 1 },
  // magnetar: abre tudo de uma vez; os braços viram o eixo
  plsMagW: { hip: [0, -78], ln: 4, hd: 6, hF: [12, 6], hB: [16, 2], fF: [12, 0], fB: [-10, 0], aux: 1, glow: 0.6 },
  plsMag: { hip: [0, -94], ln: -6, hd: -10, hF: [60, -30], hB: [-60, 14], fF: [10, 0], fB: [-8, -10], aux: 2, glow: 1 },
  // no ar
  plsAirShotW: { hip: [0, -90], ln: -6, hd: 2, hF: [12, -2], hB: [14, -6], fF: [16, -36], fB: [-6, -20], aux: 1, glow: 0.5 },
  plsAirShot: { hip: [0, -90], ln: 8, hd: -4, hF: [60, -20], hB: [-48, -20], fF: [20, -36], fB: [-12, -14], aux: 2, glow: 1 },
  plsDrill: { hip: [0, -96], ln: 0, hd: -8, hF: [8, -62], hB: [-6, -62], fF: [4, 6], fB: [-2, -4], glow: 1 },
  // supremo
  plsXCall: { hip: [0, -92], ln: -4, hd: -14, hF: [4, -62], hB: [-4, -62], fF: [6, 0], fB: [-2, -10], aux: 0, glow: 1 },
  plsXOpen: { hip: [10, -86], ln: 10, hd: -6, hF: [62, -24], hB: [-58, -20], fF: [26, 0], fB: [-30, -8], aux: 2, glow: 1 },
  plsXPoint: { hip: [0, -94], ln: 0, hd: -4, hF: [10, 2], hB: [12, -2], fF: [4, 0], fB: [-2, -6], aux: 1, glow: 1 },
}));

Object.assign(MOVES.pulsar, {
  SN: {
    name: 'Pulso', s: 8, a: 2, r: 20, special: true,
    desc: 'Dispara na direção do feixe da frente naquele quadro: reto, para cima ou para baixo. Para baixo, bate no chão e ricocheteia uma vez. 46 de dano.',
    anim: [[0, 'ready'], [4, { p: 'plsShotW', gh: 0.2 }, 'o'], [8, { p: 'plsShot', gh: 0.8 }, 'snap'], [12, 'plsShot'], [20, 'plsShotEnd', 'o'], [30, 'ready', 'sine']],
    vel: [[0, 0], [8, -90], [12, 0]],
    proj: [[8, 'plsPulse']],
    ev: [[4, 'plsCloseFx'], [8, 'plsShotFx']],
    cancel: ['X'], cw: [8, 24],
  },
  SF: {
    name: 'Pirueta Viajante', s: 9, a: 15, r: 18, special: true,
    desc: 'Avança girando na ponta, em três voltas que acertam. O último acerto vale 1 de Giro.',
    anim: [
      [0, 'ready'], [4, { p: 'plsPlie', turn: 0 }, 'o'], [7, { p: 'plsClosed', turn: 0.6, gh: 0.4 }, 'i2'], [9, { p: 'plsTravel', turn: 1, gh: 0.8 }],
      [12, { p: 'plsClosed', turn: 1.5, gh: 0.8 }, 'l'], [15, { p: 'plsTravel', turn: 2, gh: 0.8 }, 'l'], [18, { p: 'plsClosed', turn: 2.5, gh: 0.8 }, 'l'],
      [21, { p: 'plsTravelEnd', turn: 3, gh: 1 }, 'l'], [26, { p: 'plsTravelEnd', turn: 3, gh: 0.3 }], [33, { p: 'plsOpenArms', turn: 4, gh: 0 }, 'o'], [42, { p: 'ready', turn: 4 }, 'sine'],
    ],
    vel: [[0, 0], [6, 0], [7, 440], [21, 360], [24, 80], [27, 0]],
    hits: [
      { f: 9, n: 3, box: [-30, -170, 130, 150], dmg: 26, stun: 24, bstun: 10, kb: [90, 0], stop: 3, h: 'mid', fx: 'plsSpin', sfx: 'plsSnap' },
      { f: 15, n: 3, box: [-30, -170, 130, 150], dmg: 26, stun: 24, bstun: 10, kb: [90, 0], stop: 3, h: 'mid', fx: 'plsSpin', sfx: 'plsSnap' },
      { f: 21, n: 3, box: [-20, -170, 140, 150], dmg: 42, stun: 28, bstun: 14, kb: [560, -300], akb: [520, -420], stop: 8, h: 'mid', fx: 'plsHeavy', sfx: 'plsBell', big: 1, giro: 1 },
    ],
    ev: [[6, 'plsSpinFx'], [21, 'plsOpenFx']],
    cancel: ['X'], cw: [21, 34],
  },
  SB: {
    name: 'Glitch', s: 4, a: 1, r: 14, special: true, giroCost: PLS_GLITCH_COST, cd: 90, whiffCancel: true,
    desc: 'Custa 2 de Giro. O feixe salta e aponta direto para o oponente, e por 30 quadros ele acompanha. Dá para emendar o Pulso.',
    anim: [[0, 'ready'], [1, { p: 'plsGlitch', gh: 1 }, 'snap'], [3, { p: 'plsGlitchB', gh: 0.6 }, 'snap'], [5, { p: 'plsGlitch', gh: 0.4 }, 'snap'], [9, { p: 'plsShotEnd', gh: 0 }, 'o'], [19, 'ready', 'sine']],
    ev: [[1, 'plsGlitchFx']],
    cancel: ['SN', 'X'], cw: [4, 18],
  },
  SD: {
    name: 'Recolher os Braços', s: 6, a: 1, r: 14, special: true,
    desc: 'Segurar: ela fecha os braços no peito e a volta roda no dobro da velocidade, enquanto segura e por mais 60 quadros. Fica vulnerável.',
    anim: [[0, 'ready'], [3, { p: 'plsPlie', gh: 0.2 }, 'o'], [6, { p: 'plsClosed', gh: 0.6 }, 'o'], [8, { p: 'plsClosed', gh: 0.3 }], [14, { p: 'plsOpenArms', gh: 0 }, 'o'], [21, 'ready', 'sine']],
    charge: { at: 6, min: 0, max: 150, btn: IN.SPECIAL },
    ev: [[3, 'plsCloseFx']],
    cancel: ['X'], cw: [7, 18],
  },
  SU: {
    name: 'Farol a Pino', s: 7, a: 8, r: 20, special: true,
    desc: 'Anti-aéreo: uma coluna de luz sobe reta, fixa, sem depender do feixe. Invulnerável nos quadros 1 a 6.',
    anim: [[0, 'ready'], [3, { p: 'plsColumnW', gh: 0.2, sq: 0.9 }, 'o'], [7, { p: 'plsColumn', gh: 1, sq: 1.08 }, 'snap'], [15, { p: 'plsColumn', gh: 0.5 }], [24, { p: 'plsPointe', gh: 0 }, 'o'], [35, 'ready', 'sine']],
    inv: [1, 6],
    hits: [{ f: 7, n: 8, box: [-40, -520, 120, 440], dmg: 60, stun: 36, bstun: 13, kb: [40, -900], akb: [40, -900], stop: 7, h: 'mid', fx: 'plsUp', sfx: 'plsColumn', chip: 3, giro: 1 }],
    ev: [[3, 'plsFloorArc'], [7, 'plsColumnFx']],
    cancel: ['X'], cw: [7, 26],
  },
  HD: {
    name: 'Magnetar', s: 10, a: 2, r: 20, giroFull: true,
    desc: 'Só com Giro 5. Por uma volta inteira, os dois feixes acertam: 40 por passagem, no máximo duas no mesmo alvo. Depois o Giro volta para 1.',
    anim: [[0, 'ready'], [5, { p: 'plsMagW', gh: 0.3, sq: 0.92 }, 'o'], [10, { p: 'plsMag', gh: 1, sq: 1.05 }, 'snap'], [14, 'plsMag'], [22, { p: 'plsOpenArms', gh: 0.3 }, 'o'], [32, 'ready', 'sine']],
    proj: [[10, 'plsMagnetar']],
    ev: [[5, 'plsCloseFx'], [10, 'plsMagFx']],
  },
  // ---------- no ar ----------
  JS: {
    name: 'Pulso do Alto', s: 7, a: 2, r: 16, air: true, special: true, landLag: 8,
    desc: 'O mesmo Pulso, no ar: sai para onde o feixe da frente aponta naquele quadro.',
    anim: [[0, 'plsFall'], [3, { p: 'plsAirShotW', gh: 0.2 }, 'o'], [7, { p: 'plsAirShot', gh: 0.8 }, 'snap'], [11, 'plsAirShot'], [25, 'plsFall', 'sine']],
    impulse: [[7, -200]],
    proj: [[7, 'plsPulse']],
    ev: [[3, 'plsCloseFx'], [7, 'plsShotFx']],
  },
  JSD: {
    name: 'Pião', s: 6, a: 18, r: 12, air: true, special: true, landEnds: true, landLag: 12,
    desc: 'Desce de ponta girando como uma broca. Se acerta, quica para cima e pode continuar.',
    anim: [[0, 'plsFall'], [3, { p: 'plsTuck', turn: 0 }, 'o'], [6, { p: 'plsDrill', turn: 1, gh: 1 }, 'i2'], [12, { p: 'plsDrill', turn: 3, gh: 1 }, 'l'], [18, { p: 'plsDrill', turn: 5, gh: 1 }, 'l'], [24, { p: 'plsDrill', turn: 7, gh: 0.6 }, 'l'], [36, { p: 'plsFall', turn: 8, gh: 0 }, 'sine']],
    impulse: [[6, 1300, 60]],
    hitBounce: [180, 820],
    hits: [{ f: 6, n: 18, box: [-38, -80, 76, 100], dmg: 50, stun: 22, bstun: 13, kb: [200, -200], akb: [160, 640], stop: 6, h: 'high', fx: 'plsSpin', sfx: 'plsDrill', giro: 1 }],
    ev: [[6, 'plsDrillFx']],
  },
  // ---------- supremo ----------
  X: {
    name: 'Rajada de Milissegundo', super: true, special: true, freeze: 22,
    desc: 'Ela fecha os braços e a volta cai para quatro quadros: os feixes viram um disco piscando, doze varridas em seis acertos, o corpo vira um ponto branco e um último feixe largo atravessa a tela. Termina com Giro 3.',
    s: 26, a: 8, r: 28,
    anim: [[0, 'ready'], [8, { p: 'plsClosed', gh: 0.4 }, 'o'], [20, { p: 'plsXCall', gh: 0.6 }, 'sine'], [26, { p: 'plsXOpen', gh: 1 }, 'snap'], [34, 'plsXOpen'], [62, { p: 'ready', gh: 0 }, 'sine']],
    hits: [{ f: 26, n: 8, box: [-20, -260, 420, 260], dmg: 24, stun: 40, bstun: 26, kb: [60, -200], stop: 10, h: 'mid', fx: 'plsBeam', sfx: 'plsXBeam', chip: 30, g: 60, big: 2, cine: 'plsBurst' }],
    ev: [[6, 'plsXCallFx'], [26, 'plsShotFx']],
  },
});

// ---------- Magnetar: os dois feixes acertam por uma volta ----------
// a passagem do feixe pelo oponente é vista por comparação de ângulos (anterior e atual, módulo 180: são dois feixes).
// O ângulo é o do passo dela (plsBeamAng): parado no hitstop e entre passos do tempo lento, o mesmo do desenho e do HUD.
// A volta é somada pelos avanços (cada um entre 0 e 360), para a âncora refeita em 0…360 não confundir a conta.
PROJ.plsMagnetar = {
  life: 240, hits: 2, rehit: 12, noClash: true, noReflect: true, pierce: true, limit: 1,
  hit: { dmg: 40, stun: 26, bstun: 14, kb: [300, -300], akb: [260, -420], stop: 7, h: 'mid', fx: 'plsBeam', sfx: 'plsBell', chip: 6, big: 1 },
  init(M, P, F) {
    P.x = F.x; P.y = F.y - 100;
    F.plsMagEnd = M.frame + 130;
    P.a0 = plsBeamAng(F, M); P.prev = P.a0; P.turn = 0; P.passT = -99; P.bx = 0; P.by = 0;
    emit(M, 'plsMagOn', F, { ang: P.a0 });
  },
  step(M, P) {
    const A = M.fighters[P.owner], D = M.fighters[1 - P.owner];
    const cur = plsBeamAng(A, M), tgt = plsAimAt(A, D), step = (((cur - P.prev) % 360) + 360) % 360;
    P.x = A.x; P.y = A.y - 100; P.bx = D.x; P.by = D.y; P.face = A.face;
    if (step > 0) {
      const d = (((tgt - P.prev) % 180) + 180) % 180;
      if (d <= step) { P.passT = P.t; emit(M, 'plsMagPass', A, { px: D.x, py: D.y - 90, ang: tgt }); }
    }
    P.prev = cur; P.turn += step;
    if (P.turn >= 360 || M.frame > A.plsMagEnd) {
      plsMagStop(M, A);
      killProj(M, P, 'turn');
    }
  },
  box(P) { return [P.bx - 46, P.by - 170, 92, 170]; },
  active(P) { return P.t - P.passT <= 2; },
};
function plsMagStop(M, F) {
  if (F.plsMagEnd < 0) return;
  F.plsMagEnd = -1;
  F.plsLastHit = M.frame;
  const before = F.plsGiro;
  F.plsGiro = 1;
  emit(M, 'plsMagOff', F, { giro: 1 });
  if (before !== 1) emit(M, 'plsGiroDown', F, { giro: 1, why: 'HD' });
}

// ---------- cinemática do supremo: Rajada de Milissegundo ----------
const PLS_X_LEN = 300, PLS_X_FINAL = 252;
const PLS_X_DMG = [96, 120, 144, 168, 192, 216];

CHAR_DEFS.pulsar.anims['cine.plsBurst'] = {
  k: [
    // fecha os braços: a volta acelera até virar disco
    [0, { p: 'plsXOpen' }], [14, { p: 'plsClosed', turn: 0 }, 'o'], [30, { p: 'plsClosed', turn: 4 }, 'i2'], [60, { p: 'plsXPoint', turn: 16 }, 'l'],
    [90, { p: 'plsXPoint', turn: 32 }, 'l'], [230, { p: 'plsXPoint', turn: 112 }, 'l'],
    // o ponto branco; o último feixe sai da mão aberta
    [240, { p: 'plsXPoint', turn: 118 }, 'o'], [PLS_X_FINAL, { p: 'plsXOpen', turn: 120, gh: 1 }, 'snap'], [270, { p: 'plsXOpen', turn: 120, gh: 0.4 }],
    [288, { p: 'plsBow', turn: 120 }, 'sine'], [PLS_X_LEN, { p: 'ready', turn: 120 }, 'sine'],
  ],
  blend: 2,
};

CINE.plsBurst = {
  len: PLS_X_LEN, aAnim: 'cine.plsBurst',
  vAnim: [[0, 'cineHit'], [24, 'plsTop'], [90, 'cineHitLoop'], [228, 'plsTwirl'], [PLS_X_FINAL - 2, 'airHit']],
  setup(M, A, D) {
    plsInit(M, A);
    // termina com Giro 3: a âncora é refeita no ângulo e no quadro do último passo dela (a cinemática não conta)
    A.plsGiro = 3; A.plsMagEnd = -1; A.plsGlitchEnd = -1; A.plsFastEnd = -1; A.plsLastHit = M.frame + PLS_X_LEN;
    plsAnchorAtTick(A, plsRateOf(A, M.frame));
    const f = A.face, lim = ARENA.half - ARENA.wallPad - 60;
    const ax = clamp(A.x, -lim + 220, lim - 220), sx = ax + f * 160;
    emit(M, 'plsBurstOn', A, { target: D.slot, ax, sx });
    return {
      a: [[0, A.x, 0], [12, ax, 0], [30, ax, -40, 'o'], [230, ax, -60, 'sine'], [PLS_X_FINAL, ax, 0, 'i2'], [PLS_X_LEN, ax, 0]],
      v: [[0, D.x, D.y], [20, sx, -60, 'o'], [90, sx, -110, 'sine'], [226, sx + f * 20, -120, 'sine'], [PLS_X_FINAL - 1, sx + f * 30, -110, 'sine']],
    };
  },
  events: [
    [2, 'plsXWind'], [30, 'plsXSpin'], [60, 'plsXDisc'],
    ...PLS_X_DMG.map(f => [f - 2, 'plsXStrobe']),
    ...PLS_X_DMG.map(f => [f, 'dmg', { dmg: 18, fx: 'plsBeam', sfx: 'plsBell', big: 1 }]),
    [230, 'plsXPoint'], [244, 'plsXCharge'], [PLS_X_FINAL, 'plsXBeam'], [278, 'plsXSettle'],
  ],
  final: { f: PLS_X_FINAL, hit: { dmg: 162, stun: 44, kb: [900, -500], akb: [900, -560], wb: true, stop: 20, h: 'high', fx: 'plsHuge', sfx: 'plsXBeam', big: 2 } },
  cam: [[0, 'mid', 1.05], [14, 'attacker', 1.35], [40, 'mid', 0.9], [96, 'victim', 1.12], [222, 'mid', 0.86], [236, 'attacker', 1.5], [PLS_X_FINAL, 'mid', 0.78], [280, 'mid', 0.9], [PLS_X_LEN, 'mid', 1.0]],
};

// ---------- IA ----------
// passos dela até o n-ésimo, em quadros vivos, pelo tempo lento dela (a mesma conta do stepFighterTimed)
function plsStepsToFrames(F, n) {
  let t = F.tacc || 0, sT = F.slowT || 0, frames = 0, ticks = 0;
  while (ticks < n && frames < 900) {
    frames++;
    if (sT > 0) { sT--; t += F.slowK; while (t >= 1 && ticks < n) { t -= 1; ticks++; } } else { t = 0; ticks++; }
  }
  return frames;
}
// para onde o Pulso sai se ela apertar agora. O passo seguinte começa o golpe e mais `s` passos chegam ao disparo; o
// feixe anda pelos quadros vivos desde o último passo (os já passados e os até o disparo; hitstop não conta). No passo
// seguinte a âncora é refeita se a velocidade mudou (Giro novo): até ali vale a de agora, depois a nova.
function plsPulseAim(F, M) {
  if (F.plsGlitchEnd >= M.frame) return plsFront(F.plsAng);
  const done = F.plsTickFr === M.frame ? 0 : plsLiveAfterTick(F);
  const f1 = plsStepsToFrames(F, 1), n = plsStepsToFrames(F, MOVES.pulsar.SN.s + 1);
  const aNext = plsAngAt(F, F.plsTickFr + done + f1);
  return plsFront(aNext + (n - f1) * plsRateOf(F, M.frame + f1));
}
// mira pela volta: atira quando o feixe (no quadro do disparo) cruza o oponente, reto ou de ricochete; sem mira e com
// giro, usa o Glitch e emenda o Pulso; Magnetar no giro cheio; quem pula leva o Farol a Pino
function plsAiHook(AI, M, F, O, dist) {
  if (F.plsRound !== M.round || !aiFree(F)) return undefined;
  const R = () => aiRand(AI), g = F.plsGiro;
  if (F.meter >= 100 && dist < 360 && R() < 0.05) return IN.SUPER;
  if (g >= PLS_GIRO_MAX && dist < 520 && R() < 0.2) return aiPress(AI, F, 'HD');
  if (O.y < -90 && O.vy < 300 && dist < 110 && R() < 0.14) return aiPress(AI, F, 'SU');
  if (dist > 170) {
    const phi = plsPulseAim(F, M);
    if (plsShotHits(F, O, phi) && R() < 0.5) return aiPress(AI, F, 'SN');
    if (g >= PLS_GLITCH_COST + 1 && !(F.cd.SB > 0) && dist > 300 && R() < 0.02) return aiPress(AI, F, 'SB');
    if (g <= 2 && dist > 420 && R() < 0.01) return aiPress(AI, F, 'SD');
  }
  if (dist > 220 && dist < 420 && R() < 0.012) return aiPress(AI, F, 'SF');
  return undefined;
}

AI_PLUS.pulsar = {
  plan: 'zoner', range: 160, keep: 320,
  poke: ['L1', 'LF', 'LD', 'K', 'KD', 'KF'], far: ['SN'], mid: ['SN', 'HF', 'SF'], approach: ['HF', 'LF', 'KF', 'SF'],
  antiAir: ['SU', 'HU', 'LU', 'KU'],
  combos: [['L1', 'L2', 'LC'], ['LF', 'LF2', 'LCF'], ['LD', 'LD2', 'LCD'], ['LU', 'LU2', 'LCU'], ['LB', 'LB2', 'LCB'], ['K', 'K2', 'KC'], ['KF', 'KF2', 'KCF'], ['KD', 'KD2', 'KCD'], ['KU', 'KU2', 'KCU'], ['KB', 'KB2', 'KCB'], ['L1', 'L2', 'H'], ['L1', 'L2', 'SF'], ['L1', 'L2', 'HU', 'J', 'JL', 'JK', 'JH'], ['K', 'HF'], ['HB']],
  punish: [['L1', 'L2', 'LC'], ['K', 'K2', 'KC'], ['HF'], ['L1', 'L2', 'SF'], ['L1', 'L2', 'HU', 'J', 'JL', 'JK', 'JH']],
  aiHook: plsAiHook,
};
