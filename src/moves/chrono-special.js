// Mestre das Horas — especiais, aéreos e supremo. O Retrocesso (S) corre o caminho gravado em marcha à ré
// até 72 quadros atrás, invulnerável. O Passo Adiantado (→ S) chega antes da reação, de ombro. A Areia
// Pesada (↓ S) varre areia rasteira que deixa os pés do alvo lentos por 2 s. O Relógio de Bronze (↑ S) dá
// meia volta com o ponteiro, das seis às doze. O Rebobina o Oponente (← S) solta um mostrador pequeno,
// que gira ao contrário e arrasta quem ele acerta pelo próprio passado. A Hora Final para o mundo: ele
// atravessa o tempo parado até o oponente e, no golpe, cinco ecos seus surgem em volta da vítima.
'use strict';

Object.assign(CHAR_DEFS.chrono.poses, chPoses({
  // Retrocesso: o corpo vai de costas, os pés arrastando, o sobretudo para a frente
  chPhase: { hip: [-6, -84], ln: -12, hd: 10, hF: [26, 2], hB: [-30, 2], fF: [20, -10], fB: [-20, -4], sa: -112, sg: 96, glow: 0.6 },
  chPhaseIn: { hip: [-2, -78], ln: 8, hd: 2, hF: [34, 14], hB: [-26, 30], fF: [30, 0], fB: [-26, 0], sa: -78, sg: 110, glow: 0.4 },
  // Passo Adiantado: arma atrás e entra de ombro, o ponteiro de pé atrás do corpo
  chBashW: { hip: [-12, -72], ln: 6, hd: 2, hF: [-10, 6], hB: [18, 0], fF: [34, 0], fB: [-46, 0], sa: -120, sg: 90, glow: 0.3 },
  chBash: { hip: [26, -70], ln: 30, hd: -8, hF: [48, -14], hB: [-30, 22], fF: [74, 0], fB: [-50, 0], sa: -70, sg: 84, glow: 0.9 },
  // Areia Pesada: o ponteiro desce e arremessa areia rente ao chão
  chSandW: { hip: [-6, -76], ln: 4, hd: 2, hF: [14, -30], hB: [-26, 14], fF: [36, 0], fB: [-42, 0], sa: 170, sg: 58, glow: 0.2 },
  chSand: { hip: [14, -56], ln: 32, hd: -8, hF: [56, 26], hB: [-20, 30], fF: [60, 0], fB: [-50, 0], sa: 24, sg: 58, glow: 0.6 },
  chSandEnd: { hip: [10, -62], ln: 22, hd: -4, hF: [46, 4], hB: [-20, 30], fF: [58, 0], fB: [-48, 0], sa: -24, sg: 58 },
  // Relógio de Bronze: das seis às doze, em duas mãos, saltando junto
  chClockW: { hip: [-6, -50], ln: 30, hd: 6, hF: [30, 30], fF: [40, 0], fB: [-42, 0], sa: 74, sg: 58, sb: 18, sbw: 1, glow: 0.6 },
  chClock: { hip: [8, -84], ln: -4, hd: -12, hF: [50, -12], fF: [34, -10], fB: [-22, -2], sa: -34, sg: 58, sb: 18, sbw: 1, glow: 1 },
  chClockTop: { hip: [4, -92], ln: -8, hd: -18, hF: [22, -58], fF: [28, -26], fB: [-14, -12], sa: -106, sg: 58, sb: 18, sbw: 1, glow: 1 },
  chClockOver: { hip: [0, -90], ln: -14, hd: -8, hF: [-10, -56], fF: [24, -20], fB: [-20, -8], sa: -170, sg: 58, sb: 18, sbw: 1, glow: 0.5 },
  // Rebobina: a mão de trás abre e solta o mostrador
  chCastW: { hip: [-6, -82], ln: -6, hd: 4, hF: [34, 8], hB: [-30, -12], fF: [28, 0], fB: [-34, 0], sa: -92, sg: 112, glow: 0.4 },
  chCast: { hip: [8, -78], ln: 12, hd: -6, hF: [32, 14], hB: [60, -18], fF: [40, 0], fB: [-36, 0], sa: -80, sg: 112, glow: 0.8 },
  // no ar
  chAirCutW: { hip: [0, -90], ln: -8, hd: -2, hF: [8, -46], hB: [-20, 8], fF: [24, -36], fB: [-14, -16], sa: -110, sg: 58, glow: 0.2 },
  chAirCut: { hip: [0, -88], ln: 14, hd: -4, hF: [56, 4], hB: [-24, -4], fF: [28, -24], fB: [-24, -14], sa: 26, sg: 58, glow: 0.5 },
  chAirKickW: { hip: [0, -90], ln: -4, hd: 0, hF: [34, -24], hB: [-20, 8], fF: [28, -46], fB: [-10, -20], sa: -96, sg: 96 },
  chAirKick: { hip: [0, -88], ln: -20, hd: 6, hF: [30, -28], hB: [-24, 4], fF: [80, -28], fB: [-8, -38], sa: -110, sg: 96 },
  chAirNoonW: { hip: [0, -92], ln: -16, hd: -6, hF: [-2, -54], fF: [20, -40], fB: [-18, -18], sa: -150, sg: 58, sb: 18, sbw: 1, glow: 0.5 },
  chAirNoon: { hip: [0, -86], ln: 24, hd: 2, hF: [56, 16], fF: [34, -26], fB: [-30, -24], sa: 46, sg: 58, sb: 18, sbw: 1, glow: 1 },
  chAirThrustW: { hip: [-4, -90], ln: -8, hd: 2, hF: [-10, -4], hB: [20, -10], fF: [22, -30], fB: [-18, -16], sa: -2, sg: 34, glow: 0.4 },
  chAirThrust: { hip: [6, -88], ln: 22, hd: -8, hF: [58, -6], hB: [-34, 6], fF: [12, -20], fB: [-44, -26], sa: 4, sg: 34, glow: 1 },
  chDiveW: { hip: [0, -92], ln: -8, hd: -4, hF: [14, -50], fF: [22, -40], fB: [-14, -26], sa: -100, sg: 60, sb: 18, sbw: 1, glow: 0.5 },
  chDive: { hip: [0, -86], ln: 12, hd: 8, hF: [24, 30], fF: [22, -44], fB: [-14, -30], sa: 86, sg: 62, sb: 22, sbw: 1, glow: 1 },
  // Hora Final
  chXRaise: { hip: [0, -88], ln: -4, hd: -14, hF: [18, -56], hB: [40, -8], fF: [22, 0], fB: [-20, 0], sa: -94, sg: 60, glow: 1 },
  chXWalkA: { hip: [6, -84], ln: 8, hd: -4, hF: [42, -34], hB: [-22, 28], fF: [42, 0], fB: [-30, -8], sa: -86, sg: 92, glow: 0.6 },
  chXWalkB: { hip: [6, -86], ln: 8, hd: -4, hF: [44, -30], hB: [-20, 30], fF: [-10, -8], fB: [34, 0], sa: -86, sg: 92, glow: 0.6 },
  chXStrikeW: { hip: [-6, -86], ln: -10, hd: -6, hF: [6, -52], fF: [36, 0], fB: [-40, 0], sa: -140, sg: 58, sb: 18, sbw: 1, glow: 1 },
  chXStrike: { hip: [16, -64], ln: 30, hd: -2, hF: [60, 6], fF: [64, 0], fB: [-52, 0], sa: 16, sg: 58, sb: 18, sbw: 1, glow: 1 },
  chXHold: { hip: [0, -86], ln: -6, hd: -16, hF: [14, -58], hB: [46, -22], fF: [22, 0], fB: [-22, 0], sa: -92, sg: 60, glow: 1 },
  chXBreak: { hip: [8, -58], ln: 30, hd: 4, hF: [48, 24], hB: [-22, 28], fF: [44, 0], fB: [-44, 0], sa: 84, sg: 100, glow: 1 },
}));

const CH_BODY = [['hip', 'neck'], ['sh', 'eF', 'hF']];

Object.assign(MOVES.chrono, {
  // Retrocesso: invulnerável, corre o caminho gravado em marcha à ré e reaparece onde estava há 1,2 s;
  // ao chegar, pode emendar em leve, chute ou no supremo
  SN: {
    name: 'Retrocesso', s: 3, a: 10, r: 12, special: true, cd: 150, inv: [0, 14], noPush: [0, 14],
    anim: [[0, 'ready'], [2, { p: 'chPhase', gh: 1 }, 'snap'], [12, { p: 'chPhase', gh: 1 }], [14, { p: 'chPhaseIn', gh: 0.5 }, 'o'], [25, 'ready', 'sine']],
    script(M, F, O, f) { chSelfRewind(M, F, f, 2); },
    whiffCancel: true, tierCancel: false, cancel: ['L1', 'K', 'LF', 'X'], cw: [13, 22],
  },
  // Passo Adiantado: um instante parado e ele já chegou, de ombro (o golpe entra antes da reação)
  SF: {
    name: 'Passo Adiantado', s: 7, a: 4, r: 18, special: true, noPush: [4, 10],
    anim: [[0, 'ready'], [3, { p: 'chBashW', gh: 0.2 }, 'o'], [6, { p: 'chBash', gh: 1 }, 'snap'], [11, { p: 'chBash', gh: 0.5 }], [18, { p: 'chPhaseIn', gh: 0 }, 'o'], [29, 'ready', 'sine']],
    vel: [[0, 0], [3, 0], [4, 1700], [9, 700], [12, 0]],
    hits: [{ f: 7, n: 4, seg: CH_BODY, pad: 30, dmg: 66, stun: 28, bstun: 13, kb: [420, 0], stop: 7, h: 'mid', fx: 'chGear', sfx: 'chGearHit', big: 1, chip: 3 }],
    ev: [[3, 'chDashTrail']],
    cancel: ['X'], cw: [7, 22],
  },
  // Areia Pesada: o ponteiro varre o chão e a areia corre rente até o oponente
  SD: {
    name: 'Areia Pesada', s: 9, a: 3, r: 20, special: true,
    anim: [[0, 'ready'], [4, { p: 'chSandW', gh: 0.2 }, 'o'], [9, { p: 'chSand', gh: 0.8 }, 'snap'], [12, { p: 'chSandEnd', gh: 0.3 }], [20, 'chSandEnd'], [32, 'ready', 'sine']],
    proj: [[9, 'sandCloud', {}]],
    ev: [[9, 'chSandThrow']],
    cancel: ['X'], cw: [9, 18],
  },
  // Relógio de Bronze: meia volta do ponteiro, das seis às doze, com um salto curto
  SU: {
    name: 'Relógio de Bronze', s: 7, a: 10, r: 22, special: true, multi: true, inv: [1, 7], landEnds: true, landLag: 8,
    anim: [[0, 'ready'], [3, { p: 'chClockW', gh: 0.3 }, 'o'], [7, { p: 'chClock', gh: 1 }, 'snap'], [11, { p: 'chClockTop', gh: 1 }, 'l'], [16, { p: 'chClockOver', gh: 0.6 }, 'l'], [24, { p: 'chFall', gh: 0.1 }, 'o'], [39, 'chFall', 'sine']],
    impulse: [[7, -820, 60]],
    hits: [{ f: 7, n: 8, seg: CH_LINE, pad: 22, dmg: 66, stun: 30, bstun: 14, kb: [70, -1040], akb: [80, -1040], stop: 7, h: 'high', fx: 'chGear', sfx: 'chGearHit', big: 1, chip: 3 }],
    ev: [[7, 'chClockUp']],
    cancel: ['JSD', 'X'], cw: [14, 28],
  },
  // Rebobina o Oponente: a mão abre e solta o mostrador que gira ao contrário
  SB: {
    name: 'Rebobina o Oponente', s: 9, a: 3, r: 20, special: true, cd: 240,
    anim: [[0, 'ready'], [4, { p: 'chCastW', gh: 0.2 }, 'o'], [9, { p: 'chCast', gh: 0.9 }, 'snap'], [14, 'chCast'], [32, 'ready', 'sine']],
    proj: [[9, 'rewindBolt', {}]],
    ev: [[4, 'chSpring'], [9, 'chBoltCast']],
    cancel: ['X'], cw: [9, 18],
  },

  // ---------- no ar ----------
  JL: {
    name: 'Corte Suspenso', s: 5, a: 4, r: 11, air: true, landLag: 5,
    anim: [[0, 'chFall'], [3, 'chAirCutW', 'o'], [5, { p: 'chAirCut', gh: 0.6 }, 'snap'], [9, 'chAirCut'], [20, 'chFall', 'sine']],
    hits: [{ f: 5, n: 4, seg: CH_LINE, pad: 16, dmg: 34, stun: 16, kb: [120, 0], akb: [140, -200], stop: 4, h: 'high', fx: 'chCut', sfx: 'chCut' }],
    cw: [5, 16], cancel: ['JK', 'JH', 'JS', 'JSD', 'X'],
  },
  JK: {
    name: 'Bota do Relógio', s: 6, a: 6, r: 12, air: true, landLag: 5,
    anim: [[0, 'chFall'], [3, 'chAirKickW', 'o'], [6, { p: 'chAirKick', gh: 0.6 }, 'snap'], [12, 'chAirKick'], [24, 'chFall', 'sine']],
    hits: [{ f: 6, n: 6, seg: CH_LEG, pad: 22, dmg: 48, stun: 18, kb: [220, -60], akb: [260, -160], stop: 5, h: 'high', fx: 'chKick', sfx: 'K' }],
    cw: [6, 18], cancel: ['JH', 'JS', 'JSD', 'X'],
  },
  JH: {
    name: 'Meio-Dia no Ar', s: 9, a: 5, r: 15, air: true, landLag: 7,
    anim: [[0, 'chFall'], [5, { p: 'chAirNoonW', gh: 0.2 }, 'o'], [9, { p: 'chAirNoon', gh: 1 }, 'snap'], [14, 'chAirNoon'], [29, 'chFall', 'sine']],
    hits: [{ f: 9, n: 5, seg: CH_LINE, pad: 20, dmg: 66, stun: 22, kb: [300, -160], akb: [260, 560], stop: 7, h: 'high', fx: 'chCutBig', sfx: 'chCutBig', big: 1 }],
    ev: [[5, 'chWhoosh']],
    cw: [9, 22], cancel: ['JS', 'JSD', 'X'],
  },
  // Passo no Ar: um passo que o tempo não viu, com o ponteiro em riste
  JS: {
    name: 'Passo no Ar', s: 5, a: 6, r: 12, air: true, special: true, landLag: 6,
    anim: [[0, 'chFall'], [3, { p: 'chAirThrustW', gh: 0.6 }, 'o'], [5, { p: 'chAirThrust', gh: 1 }, 'snap'], [11, 'chAirThrust'], [23, 'chFall', 'sine']],
    vel: [[0, 0], [3, 0], [4, 1180], [9, 420], [13, 120]],
    impulse: [[3, -160]],
    hits: [{ f: 5, n: 6, seg: CH_LINE, pad: 18, dmg: 46, stun: 22, kb: [260, -120], akb: [220, -280], stop: 5, h: 'mid', fx: 'chCut', sfx: 'chCut', chip: 2 }],
    ev: [[3, 'chDashTrail']],
    cancel: ['JSD', 'X'], cw: [6, 20],
  },
  // Queda Cronometrada: o peso do tempo o puxa para baixo e o ponteiro crava; ao pousar, a areia sobe
  JSD: {
    name: 'Queda Cronometrada', s: 8, a: 14, r: 12, air: true, special: true, landLag: 12,
    anim: [[0, 'chFall'], [4, { p: 'chDiveW', gh: 0.2 }, 'o'], [8, { p: 'chDive', gh: 1 }, 'snap'], [22, 'chDive'], [34, 'chFall', 'sine']],
    impulse: [[0, -240, 0], [8, 1500, 40]],
    hits: [{ f: 8, n: 14, seg: [['hF', 'tip'], ['hip', 'kF', 'fF']], pad: 24, dmg: 62, stun: 24, bstun: 14, kb: [120, -240], akb: [80, 900], gb: true, stop: 8, h: 'high', fx: 'chGear', sfx: 'chGearHit', big: 1, chip: 3 }],
    ev: [[4, 'chWhoosh']],
    onLand(M, F, O) {
      emit(M, 'mvfx', F, { name: 'chSlamLand', o: {}, mv: 'JSD' });
      spawnProjectile(M, F, O, 'chQuake', { side: 1 });
      spawnProjectile(M, F, O, 'chQuake', { side: -1 });
    },
    cancel: ['X'], cw: [9, 20],
  },

  // ---------- supremo: Hora Final ----------
  // o mundo para por 1,5 s; ele atravessa o tempo parado até o oponente e, quando o tempo volta (o
  // motor não resolve combate no congelamento: por isso `s` é maior que `freeze`), o ponteiro desce
  X: {
    name: 'Hora Final', super: true, special: true, freeze: 90,
    s: 94, a: 5, r: 26,
    anim: [
      [0, 'ready'], [10, { p: 'chXRaise', gh: 0.2 }, 'o'], [24, { p: 'chXRaise', hd: -8 }, 'sine'],
      [30, { p: 'chXWalkA', gh: 0.7 }, 'o'], [40, { p: 'chXWalkB', gh: 0.7 }, 'sine'], [50, { p: 'chXWalkA', gh: 0.7 }, 'sine'], [60, { p: 'chXWalkB', gh: 0.7 }, 'sine'], [70, { p: 'chXWalkA', gh: 0.7 }, 'sine'], [80, { p: 'chXWalkB', gh: 0.7 }, 'sine'],
      [88, { p: 'chXStrikeW', gh: 0.4 }, 'o'], [94, { p: 'chXStrike', gh: 1 }, 'snap'], [99, 'chXStrike'], [125, 'ready', 'sine'],
    ],
    // anda sobre o tempo parado até ficar ao alcance do ponteiro
    script(M, F, O, f) {
      if (f < 26 || f > 86) { F.vx = 0; return; }
      const gap = (O.x - F.x) - sgn(O.x - F.x) * 120;
      F.vx = gap / ((88 - f) * DT);
      if (Math.abs(O.x - F.x) > 4) F.face = sgn(O.x - F.x);
    },
    hits: [{ f: 94, n: 5, box: [0, -460, 300, 460], dmg: 30, stun: 40, bstun: 26, kb: [100, -200], stop: 10, h: 'mid', fx: 'chCutHuge', sfx: 'chCutBig', chip: 30, g: 60, big: 2, cine: 'horaFinal' }],
    ev: [[1, 'chWorldStop'], [26, 'chTimeWalk'], [94, 'chXSlash']],
    noPush: [0, 94], inv: [0, 93],
  },
});

// mostrador do Rebobina: lento, gira ao contrário e, ao acertar, arrasta o alvo pelo passado dele
PROJ.rewindBolt = {
  life: 130, hits: 1, limit: 1,
  hit: { dmg: 22, stun: 34, bstun: 14, kb: [0, 0], stop: 5, h: 'mid', fx: 'chDial', sfx: 'chBell', chip: 2, g: 6 },
  init(M, P, F) { P.x = F.x + F.face * 76; P.y = F.y - 112; P.vx = F.face * 560; P.face = F.face; },
  onContact(M, P, r, A, D) { if (r === 'hit') chRewindTarget(M, A, D); },
  box(P) { return [P.x - 30, P.y - 30, 60, 60]; },
};
// areia rasteira: ao acertar, os pés do alvo pesam por 120 quadros (anda e corre pela metade)
PROJ.sandCloud = {
  life: 42, hits: 1, limit: 1,
  hit: { dmg: 30, stun: 18, bstun: 10, kb: [120, 0], stop: 3, h: 'low', fx: 'chSandHit', sfx: 'chSand', chip: 2, g: 6 },
  init(M, P, F) { P.x = F.x + F.face * 90; P.y = -14; P.vx = F.face * 780; P.face = F.face; },
  onContact(M, P, r, A, D) {
    if (r !== 'hit') return;
    D.moveK = 0.5; D.moveT = 120;
    emit(M, 'chronoSandHit', A, { target: D.slot, px: D.x, py: D.y, t: 120 });
  },
  box(P) { return [P.x - 54, P.y - 34, 108, 48]; },
};
// choque da Queda Cronometrada: uma onda de areia para cada lado
PROJ.chQuake = {
  life: 12, hits: 1, noClash: true, noReflect: true,
  hit: { dmg: 24, stun: 18, bstun: 10, kb: [300, -420], stop: 4, h: 'low', fx: 'chSandHit', sfx: 'chSand', chip: 3 },
  init(M, P, F, O, o) { P.face = o.side || 1; P.x = F.x; P.y = 0; },
  box(P) { const r = 50 + P.t * 13; return P.face > 0 ? [P.x, -80, r, 80] : [P.x - r, -80, r, 80]; },
};

// ---------- cinemática do supremo ----------
// ele fica para trás, de ponteiro erguido e mão aberta; cinco ecos surgem em volta da vítima, um de cada
// vez, e cada um golpeia; no fim os cinco juntos, ele crava o ponteiro, a ampulheta quebra e a cor volta
const CH_X_STRIKES = [34, 62, 90, 118, 146];
const CH_X_FINAL = 186;

CHAR_DEFS.chrono.anims['cine.horaFinal'] = {
  k: [
    [0, { p: 'chXStrike', glow: 1 }], [10, { p: 'chXHold', gh: 0.4 }, 'o'], [30, 'chXHold'],
    [60, { p: 'chXHold', hd: -12, hB: [48, -26] }, 'sine'], [100, { p: 'chXHold', hd: -18, hB: [44, -18] }, 'sine'], [150, { p: 'chXHold', hd: -14 }, 'sine'],
    [172, { p: 'chXRaise', hF: [20, -60], sa: -88, gh: 0.3 }, 'o'], [182, { p: 'chXRaise', hF: [18, -60], sa: -88 }], [186, { p: 'chXBreak', gh: 1 }, 'snap'], [200, 'chXBreak'], [240, 'ready', 'sine'],
  ],
  blend: 2,
};

CINE.horaFinal = {
  len: 240, aAnim: 'cine.horaFinal',
  vAnim: [[0, 'cineHit'], [10, 'cineHitLoop'], [180, 'cineHit']],
  setup(M, A, D) {
    const f = A.face, lim = ARENA.half - ARENA.wallPad - 150;
    const vx = clamp(D.x, -lim, lim);
    const v = [[0, D.x, D.y], [14, vx, -80, 'o']];
    // cada golpe sacode o corpo parado no ar, cada vez para um lado
    CH_X_STRIKES.forEach((t, i) => { v.push([t, vx, -84 - i * 4, 'sine'], [t + 4, vx + (i % 2 ? -1 : 1) * f * 20, -96 - i * 4, 'o'], [t + 16, vx, -84 - i * 4, 'sine']); });
    v.push([CH_X_FINAL - 8, vx, -116], [CH_X_FINAL, vx, -116]);
    const ax = clamp(vx - f * 250, -ARENA.half + ARENA.wallPad + 30, ARENA.half - ARENA.wallPad - 30);
    return { a: [[0, A.x, 0], [8, A.x, 0], [12, ax, 0, 'o'], [240, ax, 0]], v };
  },
  events: [[3, 'chStopDeep']]
    .concat(CH_X_STRIKES.map((t, i) => [t - 12, 'chEchoRise', { i }]))
    .concat(CH_X_STRIKES.map((t, i) => [t, 'chEchoHit', { i }]))
    .concat(CH_X_STRIKES.map((t, i) => [t, 'dmg', { dmg: 42, fx: 'chCutBig', sfx: 'chCutBig', big: i === 4 ? 2 : 1 }]))
    .concat([[CH_X_FINAL - 18, 'chEchoAll'], [CH_X_FINAL - 2, 'chGlass'], [CH_X_FINAL, 'chTimeBack']]),
  final: { f: CH_X_FINAL, hit: { dmg: 70, stun: 44, kb: [820, -880], stop: 16, h: 'mid', fx: 'chCutHuge', sfx: 'chCutBig', big: 2 } },
  cam: [[0, 'mid', 1.05], [14, 'victim', 1.2], [60, 'victim', 1.16], [130, 'mid', 1.0], [176, 'victim', 1.2], [186, 'victim', 1.35], [205, 'mid', 1.0]],
};

// usa o alcance do ponteiro: cutuca de longe com a estocada e a areia, rebobina quem foge e usa o
// Retrocesso como esquiva (`counter`); o Passo Adiantado é a entrada
AI_DATA.chrono = {
  plan: 'poke', range: 170, keep: 260,
  poke: ['L1', 'LF', 'K', 'LD', 'KD', 'HF'], far: ['SD', 'SB', 'SF'], mid: ['SD', 'HF', 'SB', 'SF'], approach: ['SF', 'HF'],
  antiAir: ['SU', 'HU', 'LU'], counter: 'SN',
  // o Retrocesso é a esquiva dele: vale quando o passado guardado fica longe de onde ele está
  dodge: 'SN', dodgeK: 0.3, dodgeIf: (F) => { const p = histAt(F, 72); return !!p && Math.abs(p.x - F.x) > 90; },
  combos: [['L1', 'L2', 'LC'], ['LF', 'L2', 'LC'], ['L1', 'L2', 'H'], ['L1', 'L2', 'SF'], ['L1', 'L2', 'SB'], ['K', 'SF'], ['L1', 'L2', 'SU'], ['K', 'KU', 'J', 'JL', 'JK'], ['L1', 'L2', 'HU', 'J', 'JL', 'JK', 'JH'], ['K', 'HF']],
  punish: [['L1', 'L2', 'HU', 'J', 'JL', 'JK', 'JH'], ['HF'], ['L1', 'L2', 'LC'], ['SF']],
};
