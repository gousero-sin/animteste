// Mestre das Horas — especiais, ↓/← pesado, aéreos com especial, o supremo e a IA.
//   especial      Retrocesso            3 de Corda: volta para a silhueta, invulnerável, e desfaz parte do dano recente
//                                       (sem corda: Recuo do Relojoeiro, um passo atrás com um corte curto)
//   → especial    Passo Adiantado       chega antes da hora: entra de ombro, 150 u em 6 quadros
//   ↓ especial    Hora Parada           3 de Corda: fecha a tampa do relógio; o estalo suspende o rival por 26 quadros e
//                                       o mostrador desfaz projétil fraco (sem corda: só o estalo)
//   ↑ especial    Meio-Dia em Ponto     anti-aéreo: o ponteiro sobe das seis ao meio-dia e ele sobe junto
//   ← especial    Rebobinar             4 de Corda (pagos ao soltar): o mostrador lento arrasta quem ele acerta pelo
//                                       passado dele (sem corda: mostrador rachado, sem arrasto)
//   ↓ pesado      Chave de Corda        espeta a chave e dá duas voltas: +2 de Corda no acerto ou no bloqueio
//   ← pesado      Doze Horas            o ponteiro dá a volta toda no mostrador, das nove às nove
//   no ar         Passo no Ar           avança no ar atrás da ponta do ponteiro
//   no ar ↓       Queda Cronometrada    cai a prumo com o contrapeso para baixo; anel de choque no pouso
//   supremo       Hora Final            CINE.hrsHoraFinal
'use strict';

const HRS_DIAL_V = 560, HRS_DIAL_DMG = 44, HRS_DIAL_DRY = 30, HRS_STOP_DMG = 40, HRS_STOP_DRY = 30;
const HRS_RECUO = 70;          // Recuo do Relojoeiro (Retrocesso sem corda): unidades para trás
const HRS_X_OPEN = 20, HRS_X_HOUR = 15, HRS_X_FINAL_DMG = 70;   // 20 + 12 × 15 + 70 = 270

Object.assign(HRS_DEF.poses, hrsPoses({
  // Passo Adiantado: arma atrás e entra de ombro, o ponteiro erguido atrás do corpo
  hrsBashW: { hip: [-12, -74], ln: 6, hd: 8, hF: [-12, 0], hB: [18, 4], fF: [32, 0], fB: [-44, 0], sa: -124, sg: 90, glow: 0.3 },
  hrsBash: { hip: [26, -72], ln: 28, hd: 2, hF: [-20, -16], hB: [30, 20], fF: [72, 0], fB: [-48, 0], sa: -112, sg: 84, glow: 0.9 },
  // Hora Parada: o relógio vem à frente, aberto, e a tampa fecha com um estalo
  hrsLidW: { hip: [-4, -84], ln: 0, hd: 14, hF: [26, -6], hB: [44, -22], fF: [26, 0], fB: [-28, 0], sa: -118, sg: 110, aux: 1, glow: 0.4 },
  hrsLid: { hip: [2, -82], ln: 6, hd: 16, hF: [26, -6], hB: [52, -16], fF: [30, 0], fB: [-28, 0], sa: -118, sg: 110, aux: 0, glow: 1 },
  // Meio-Dia em Ponto: das seis ao meio-dia, em duas mãos, subindo junto
  hrsClockW: { hip: [-6, -56], ln: 24, hd: 10, hF: [34, 6], fF: [38, 0], fB: [-40, 0], sa: 84, sg: 106, sb: 18, sbw: 1, glow: 0.6 },
  hrsClockMid: { hip: [8, -84], ln: -2, hd: -4, hF: [52, -10], fF: [34, -10], fB: [-22, -2], sa: -8, sg: 58, sb: 18, sbw: 1, glow: 1 },
  hrsClockTop: { hip: [4, -92], ln: -8, hd: -12, hF: [22, -58], fF: [28, -26], fB: [-14, -12], sa: -90, sg: 58, sb: 18, sbw: 1, glow: 1 },
  // Rebobinar: a mão de trás abre e solta o mostrador
  hrsCastW: { hip: [-6, -84], ln: -6, hd: 12, hF: [30, 4], hB: [-28, -12], fF: [26, 0], fB: [-32, 0], sa: -126, aux: 1, glow: 0.4 },
  hrsCast: { hip: [8, -80], ln: 12, hd: 6, hF: [28, 8], hB: [60, -18], fF: [38, 0], fB: [-34, 0], sa: -130, aux: 1, glow: 0.8 },
  // Chave de Corda: a mão de trás espeta a chave e gira duas vezes
  hrsKeyW: { hip: [-10, -80], ln: -4, hd: 10, hF: [24, -8], hB: [-26, 0], fF: [30, 0], fB: [-40, 0], sa: -132, glow: 0.2 },
  hrsKey: { hip: [24, -74], ln: 22, hd: 6, hF: [8, 6], hB: [62, -6], fF: [64, 0], fB: [-44, 0], sa: -140, glow: 0.8 },
  hrsKeyTurn: { hip: [24, -74], ln: 20, hd: 10, hF: [8, 6], hB: [60, 4], fF: [64, 0], fB: [-44, 0], sa: -140, glow: 1 },
  // Doze Horas: a mão acima da cabeça, o ponteiro gira no plano do mostrador
  hrsWheelW: { hip: [-8, -80], ln: -8, hd: 6, hF: [-20, -40], hB: [-20, 26], fF: [32, 0], fB: [-36, 0], sa: 150, sg: 58, glow: 0.4 },
  hrsWheel: { hip: [6, -82], ln: 4, hd: 2, hF: [14, -56], hB: [-22, 26], fF: [38, 0], fB: [-36, 0], sa: 180, sg: 58, glow: 1 },
  // no ar
  hrsAirStepW: { hip: [-4, -90], ln: -6, hd: 8, hF: [-10, -4], hB: [20, -10], fF: [22, -30], fB: [-18, -16], sa: 0, sg: 40, glow: 0.4 },
  hrsAirStep: { hip: [6, -88], ln: 22, hd: 2, hF: [58, -6], hB: [-34, 6], fF: [12, -20], fB: [-44, -26], sa: 2, sg: 40, glow: 1 },
  // a prumo: o contrapeso para baixo, a ponta no meio-dia
  hrsDiveW: { hip: [0, -92], ln: -6, hd: 4, hF: [22, -30], fF: [22, -40], fB: [-14, -26], sa: -90, sg: 30, sb: 16, sbw: 1, glow: 0.5 },
  hrsDive: { hip: [0, -86], ln: 6, hd: 12, hF: [20, 14], fF: [20, -44], fB: [-14, -30], sa: -90, sg: 46, sb: 18, sbw: 1, glow: 1 },
  // Hora Final
  hrsXWalk: { hip: [10, -82], ln: 12, hd: 4, hF: [34, -30], hB: [-20, 30], fF: [40, 0], fB: [-30, -6], sa: -70, sg: 58, glow: 0.6 },
  hrsXCut: { hip: [18, -70], ln: 26, hd: 6, hF: [58, -4], fF: [62, 0], fB: [-50, 0], sa: 30, sg: 58, sb: 18, sbw: 1, glow: 1 },
  // pára o mundo: o relógio no alto, a tampa fechada; depois aberto, à frente do peito
  hrsXStop: { hip: [0, -86], ln: -4, hd: 0, hF: [30, 2], hB: [34, -46], fF: [22, 0], fB: [-22, 0], aux: 0, glow: 1 },
  hrsXOpen: { hip: [0, -86], ln: 2, hd: 16, hF: [30, 2], hB: [34, -14], fF: [22, 0], fB: [-22, 0], aux: 1, glow: 1 },
  // dá corda para trás: a mão da frente larga o ponteiro no cotovelo e gira a coroa (duas chaves alternadas)
  hrsXTurnA: { hip: [0, -86], ln: 4, hd: 18, hF: [26, -18], hB: [30, -12], fF: [22, 0], fB: [-22, 0], sa: -98, sg: 72, aux: 1, glow: 0.8 },
  hrsXTurnB: { hip: [0, -86], ln: 2, hd: 20, hF: [20, -8], hB: [30, -12], fF: [22, 0], fB: [-22, 0], sa: -98, sg: 72, aux: 1, glow: 1 },
  hrsXNoon: { hip: [-4, -88], ln: -8, hd: -8, hF: [14, -56], hB: [-22, 30], fF: [24, 0], fB: [-24, 0], sa: -90, sg: 58, aux: 0, glow: 1 },
  hrsXLeap: { hip: [0, -92], ln: -10, hd: -6, hF: [10, -54], fF: [20, -34], fB: [-16, -18], sa: 60, sg: 110, sb: 18, sbw: 1, glow: 1 },
  hrsXFall: { hip: [0, -86], ln: 14, hd: 12, hF: [30, -20], fF: [22, -40], fB: [-16, -28], sa: 90, sg: 110, sb: 18, sbw: 1, glow: 1 },
}));

const HRS_BODY = [['hip', 'neck'], ['sh', 'eB', 'hB']];

Object.assign(MOVES.chrono, {
  // Retrocesso: o corpo corre o próprio caminho em marcha à ré até o Atrasado (quadros 3 a 12) e chega de guarda
  // armada; sem corda é o Recuo do Relojoeiro: 70 u para trás, vulnerável, e o corte curto ao parar
  SN: {
    name: 'Retrocesso', s: 13, a: 3, r: 9, special: true,
    desc: 'Volta para a silhueta e desfaz parte do dano recente. Custa 3 de Corda.',
    anim: [[0, 'ready'], [2, { p: 'hrsRewindA', gh: 1 }, 'snap'], [5, { p: 'hrsRewindB', gh: 1 }, 'l'], [8, { p: 'hrsRewindA', gh: 1 }, 'l'], [11, { p: 'hrsRewindB', gh: 1 }, 'l'],
      [13, { p: 'hrsAlert', gh: 0.4, glow: 0.4 }, 'snap'], [17, 'hrsAlert'], [25, 'ready', 'snap']],
    hits: [{ f: 13, n: 3, box: [10, -176, 124, 96], dmg: 34, stun: 18, bstun: 11, kb: [240, 0], stop: 4, h: 'mid', fx: 'hrsCut', sfx: 'hrsCut', hrsDry: 1 }],
    script(M, F, O, f) {
      if (F.hrsDry) { F.vx = f >= 2 && f <= 9 ? -F.face * HRS_RECUO / (8 * DT) : 0; return; }
      if (f <= 14) { F.inv = Math.max(F.inv, 1); F.noPush = 1; } else F.noPush = 0;
      hrsSelfRewind(M, F, f, 2);
    },
    ev: [[2, 'hrsRewindFx'], [13, 'hrsArriveFx']],
    whiffCancel: true, tierCancel: false, cancel: ['L1', 'K', 'LF', 'X'], cw: [13, 22],
  },
  // Passo Adiantado: um instante parado e ele já chegou, de ombro (desenhado em quadros saltados; o corpo é tangível)
  SF: {
    name: 'Passo Adiantado', s: 7, a: 4, r: 18, special: true,
    desc: 'Chega antes da hora: entra de ombro com o ponteiro erguido atrás.',
    anim: [[0, 'ready'], [2, { p: 'hrsBashW', gh: 0.2 }, 'snap'], [6, { p: 'hrsBashW', gh: 1 }], [7, { p: 'hrsBash', gh: 1 }, 'snap'], [11, { p: 'hrsBash', gh: 0.4 }], [18, { p: 'hrsBrake', gh: 0 }, 'snap'], [29, 'ready', 'sine']],
    vel: [[0, 0], [1, 0], [2, 1500], [7, 1500], [8, 0]],
    hits: [{ f: 7, n: 4, seg: HRS_BODY, pad: 28, dmg: 62, stun: 26, bstun: 13, kb: [420, 0], stop: 7, h: 'mid', fx: 'hrsButt', sfx: 'hrsSpring', big: 1, chip: 3 }],
    ev: [[2, 'hrsSkipFx']],
    cancel: ['X'], cw: [7, 22],
  },
  // Hora Parada: abre a tampa (quadro 4) e fecha com o estalo (quadro 12); o mostrador de luz nasce aos pés dele (antes
  // do estalo na lista: ele anda primeiro no projStep e só segura o rival a partir do quadro seguinte ao acerto)
  SD: {
    name: 'Hora Parada', s: 12, a: 3, r: 18, special: true,
    desc: 'Fecha a tampa do relógio: o rival fica suspenso onde está. Custa 3 de Corda.',
    anim: [[0, 'ready'], [4, { p: 'hrsLidW', gh: 0.2 }, 'snap'], [11, 'hrsLidW'], [12, { p: 'hrsLid', gh: 0.6 }, 'snap'], [20, 'hrsLid'], [33, 'ready', 'sine']],
    hits: [],
    script(M, F, O, f) {
      if (f !== 12) return;
      if (!F.hrsDry) { hrsStopEnd(M, F.slot); hrsSpawnGhost(M, F, O, 'hrsStop', {}); }
      spawnProjectile(M, F, O, 'hrsSnap', { full: F.hrsDry ? 0 : 1 });
    },
    ev: [[4, 'hrsLidOpen'], [12, 'hrsLidSnap']],
    cancel: ['X'], cw: [12, 24],
  },
  // Meio-Dia em Ponto: o ponteiro sobe das seis ao meio-dia e ele sobe junto (invulnerável no começo)
  SU: {
    name: 'Meio-Dia em Ponto', s: 7, a: 10, r: 22, special: true, multi: true, inv: [1, 6], landEnds: true, landLag: 8,
    desc: 'O ponteiro sobe das seis ao meio-dia e ele sobe junto.',
    anim: [[0, 'ready'], [3, { p: 'hrsClockW', gh: 0.3 }, 'o'], [7, { p: 'hrsClockMid', gh: 1 }, 'snap'], [12, { p: 'hrsClockTop', gh: 1 }, 'l'], [17, { p: 'hrsClockTop', gh: 0.6 }], [25, { p: 'hrsApex', aux: 0, gh: 0.1 }, 'o'], [39, 'hrsFall', 'sine']],
    impulse: [[7, -820, 50]],
    hits: [
      { f: 7, n: 4, seg: HRS_LINE, pad: 22, dmg: 24, stun: 26, bstun: 12, kb: [40, -720], akb: [40, -760], stop: 4, h: 'mid', fx: 'hrsCut', sfx: 'hrsCut', chip: 2 },
      { f: 12, n: 5, box: [-10, -330, 160, 300], dmg: 44, stun: 30, bstun: 14, kb: [80, -1040], akb: [90, -1040], stop: 7, h: 'high', fx: 'hrsCutBig', sfx: 'hrsCutBig', big: 1, chip: 3 },
    ],
    ev: [[7, 'hrsArcFx', { a0: 84, a1: -90, r: 1.3 }], [12, 'hrsNoonChime']],
    cancel: ['JSD', 'X'], cw: [14, 28],
  },
  // Rebobinar: a mão abre e solta o mostrador que gira ao contrário (a Corda é paga ao soltar)
  SB: {
    name: 'Rebobinar', s: 9, a: 3, r: 20, special: true,
    desc: 'Solta um mostrador que gira ao contrário: quem ele acerta volta para onde estava. Custa 4 de Corda.',
    anim: [[0, 'ready'], [4, { p: 'hrsCastW', gh: 0.2 }, 'snap'], [8, 'hrsCastW'], [9, { p: 'hrsCast', gh: 0.9 }, 'snap'], [14, 'hrsCast'], [32, 'ready', 'sine']],
    hits: [],
    script(M, F, O, f) {
      if (f !== 9) return;
      const full = hrsPay(M, F, HRS_COST_SB, 'SB') ? 1 : 0;
      if (!full) { F.hrsDry = 1; emit(M, 'hrsDry', F, { mv: 'SB' }); }
      spawnProjectile(M, F, O, 'hrsDial', { full });
    },
    ev: [[4, 'hrsCrownFx'], [9, 'hrsCastFx']],
    cancel: ['X'], cw: [9, 18],
  },
  // Chave de Corda: espeta a chave no rival e dá duas voltas — a corda que entra é a dele
  HD: {
    name: 'Chave de Corda', s: 14, a: 4, r: 22,
    desc: 'Espeta a chave no rival e dá duas voltas: a corda que entra é a dele.',
    anim: [[0, 'ready'], [6, { p: 'hrsKeyW', gh: 0.2 }, 'o'], [12, { p: 'hrsKeyW', hip: [-14, -80] }], [14, { p: 'hrsKey', gh: 0.8 }, 'snap'], [18, 'hrsKey'], [21, 'hrsKeyTurn', 'snap'], [24, 'hrsKey', 'snap'], [27, 'hrsKeyTurn', 'snap'], [30, 'hrsKey', 'snap'], [40, 'ready', 'sine']],
    vel: [[0, 0], [11, 0], [13, 420], [16, 0]],
    hits: [{ f: 14, n: 4, seg: HRS_BACKHAND, pad: 22, dmg: 60, stun: 30, bstun: 20, kb: [150, 0], stop: 9, h: 'mid', fx: 'hrsKey', sfx: 'hrsRatchet', big: 1, chip: 3 }],
    ev: [[6, 'hrsWindFx'], [21, 'hrsKeyTurnFx'], [27, 'hrsKeyTurnFx']],
    cancel: ['S', 'X'], cw: [14, 32],
  },
  // Doze Horas: o ponteiro dá a volta inteira acima da cabeça, das nove às nove (pega atrás e na frente)
  HB: {
    name: 'Doze Horas', s: 15, a: 6, r: 24,
    desc: 'O ponteiro dá a volta toda no mostrador, das nove às nove.',
    anim: [[0, 'ready'], [7, { p: 'hrsWheelW', gh: 0.2 }, 'o'], [14, { p: 'hrsWheel', gh: 0.6 }, 'o'], [15, { p: 'hrsWheel', sa: 180, gh: 1 }, 'l'], [16, { p: 'hrsWheel', sa: 252, gh: 1 }, 'l'], [17, { p: 'hrsWheel', sa: 324, gh: 1 }, 'l'],
      [18, { p: 'hrsWheel', sa: 396, gh: 1 }, 'l'], [19, { p: 'hrsWheel', sa: 468, gh: 1 }, 'l'], [20, { p: 'hrsWheel', sa: 540, gh: 1 }, 'l'], [26, { p: 'hrsWheel', sa: 552, gh: 0.3 }, 'o'], [45, { p: 'ready', sa: 600 }, 'sine']],
    hits: [{ f: 15, n: 6, seg: HRS_BLADE, pad: 22, dmg: 84, stun: 28, bstun: 18, kb: [360, -300], stop: 9, kd: true, h: 'mid', fx: 'hrsCutBig', sfx: 'hrsCutBig', big: 1, chip: 4 }],
    ev: [[7, 'hrsWindFx'], [15, 'hrsWheelFx']],
    cancel: ['S', 'X'], cw: [15, 34],
  },
  // ---------- no ar ----------
  JS: {
    name: 'Passo no Ar', s: 5, a: 6, r: 12, air: true, special: true, landLag: 6,
    desc: 'Avança no ar atrás da ponta do ponteiro.',
    anim: [[0, 'hrsFall'], [3, { p: 'hrsAirStepW', gh: 0.6 }, 'snap'], [5, { p: 'hrsAirStep', gh: 1 }, 'snap'], [11, 'hrsAirStep'], [23, 'hrsFall', 'sine']],
    impulse: [[4, -150, 520]],
    hits: [{ f: 5, n: 6, seg: HRS_LINE, pad: 18, dmg: 46, stun: 22, kb: [260, -120], akb: [220, -280], stop: 5, h: 'high', fx: 'hrsCut', sfx: 'hrsCut', chip: 2 }],
    ev: [[3, 'hrsSkipFx']],
    cancel: ['JSD'], cw: [6, 20],
  },
  JSD: {
    name: 'Queda Cronometrada', s: 8, a: 14, r: 12, air: true, special: true, landLag: 12,
    desc: 'Cai a prumo com o contrapeso para baixo; no pouso, um anel de choque corre pelo chão.',
    anim: [[0, 'hrsFall'], [4, { p: 'hrsDiveW', gh: 0.2 }, 'snap'], [8, { p: 'hrsDive', gh: 1 }, 'snap'], [22, 'hrsDive'], [34, 'hrsFall', 'sine']],
    impulse: [[1, -220, 0], [8, 1500, 30]],
    hits: [{ f: 8, n: 14, seg: [['hF', 'butt'], HRS_LEG_HIP], pad: 24, dmg: 44, stun: 24, bstun: 14, kb: [120, -240], akb: [80, 900], gb: true, stop: 7, h: 'high', fx: 'hrsButt', sfx: 'hrsTock', big: 1, chip: 3 }],
    onLand(M, F, O) {
      emit(M, 'mvfx', F, { name: 'hrsPlumbLand', o: {}, mv: 'JSD' });
      spawnProjectile(M, F, O, 'hrsRing', {});
    },
  },
  // ---------- supremo: Hora Final ----------
  // o acerto só existe depois do super flash (freeze 22, s 26): 240 u de avanço fixo em 20 quadros e o ponteiro desce
  X: {
    name: 'Hora Final', super: true, special: true, freeze: 22,
    desc: 'Pára o mundo e dá corda para trás: o rival revive o round inteiro de uma vez.',
    s: 26, a: 6, r: 24,
    anim: [[0, 'ready'], [4, { p: 'hrsXStop', gh: 0.3 }, 'snap'], [6, { p: 'hrsXWalk', gh: 0.8 }, 'snap'], [22, { p: 'hrsNoonW', gh: 0.8 }, 'o'], [26, { p: 'hrsXCut', gh: 1 }, 'snap'], [32, 'hrsXCut'], [56, 'ready', 'sine']],
    // avanço fixo de até 240 u em 20 quadros (ainda com o tempo parado); pára ao alcance do ponteiro
    script(M, F, O, f) { F.vx = f >= 6 && f <= 25 && (hrsFoe(O).x - F.x) * F.face > 124 ? F.face * 720 : 0; },
    hits: [{ f: 26, n: 6, seg: [HRS_LINE, ['hip', 'neck']], pad: 28, dmg: HRS_X_OPEN, stun: 40, bstun: 26, kb: [60, -200], stop: 10, h: 'mid', fx: 'hrsCutBig', sfx: 'hrsCutBig', chip: 24, g: 60, big: 2, cine: 'hrsHoraFinal' }],
    ev: [[2, 'hrsXCall'], [26, 'hrsArcFx', { a0: -150, a1: 30, r: 1.3 }]],
  },
});

// ---------- projéteis ----------
// mostrador do Rebobinar: lento, gira ao contrário; com corda, arrasta quem ele acerta pelo passado dele
PROJ.hrsDial = {
  life: 130, hits: 1, limit: 1,
  hit: { dmg: HRS_DIAL_DMG, stun: 34, bstun: 14, kb: [0, 0], akb: [0, -120], stop: 5, h: 'mid', fx: 'hrsDialHit', sfx: 'hrsRewind', chip: 2, g: 6 },
  init(M, P, F, O, o) {
    P.x = F.x + F.face * 76; P.y = F.y - 112; P.vx = F.face * HRS_DIAL_V; P.face = F.face;
    if (!o.full) P.hitOverride = Object.assign({}, projHit(P), { dmg: HRS_DIAL_DRY, stun: 20, fx: 'hrsDryHit', sfx: 'hrsTock' });
  },
  onContact(M, P, r, A, D) {
    if (r !== 'hit' || !P.o.full || D.hp <= 0) return;
    if (hrsRewindTarget(M, A, D)) emit(M, 'hrsRewound', A, { target: D.slot, px: D.x, py: D.y });
  },
  box(P) { return [P.x - 30, P.y - 30, 60, 60]; },
};
// Hora Parada, em duas peças. O ESTALO (hrsSnap) é o golpe: vive 3 quadros e só bate nos dois primeiros. Com corda,
// quem ele acerta fica SUSPENSO no MOSTRADOR (hrsStop): o mostrador de luz no chão, 60 quadros, uma entidade sem corpo
// (hrsGhost: sólida, longe de tudo, "velha" de nascença com P.t de 1000 a 1060). Ele recoloca x e y do rival depois da
// física e dos empurrões e desfaz projétil fraco do rival; o centro de verdade fica em P.hx. Sem corda, só o estalo.
// Três travas: sem gelo nem `frozen`; o Suspenso não desliza nem é empurrado; uma vez por sequência (F.hrsPaused)
const HRS_STOP_T0 = 1000;
PROJ.hrsSnap = {
  life: 3, hits: 2, limit: 1, pierce: true, noClash: true, noReflect: true,
  hit: { dmg: HRS_STOP_DMG, stun: HRS_HANG_T, bstun: 12, kb: [0, 0], akb: [0, 0], stop: 2, h: 'mid', fx: 'hrsStopHit', sfx: 'hrsStop', chip: 2, g: 8 },
  init(M, P, F, O, o) {
    P.x = F.x; P.y = 0; P.face = F.face;
    if (!o.full) P.hitOverride = Object.assign({}, projHit(P), { dmg: HRS_STOP_DRY, stun: 18, fx: 'hrsDryHit' });
  },
  active(P) { return P.t <= 2; },
  box(P) { return [P.x - HRS_STOP_R, -HRS_STOP_R * 1.6, HRS_STOP_R * 2, HRS_STOP_R * 1.6]; },
  onContact(M, P, r, A, D) {
    if (r !== 'hit' || !P.o.full || A.hrsPaused || D.hp <= 0 || !HRS_STUNNED.has(D.st)) return;
    const Q = M.projectiles.find(W => !W.dead && W.type === 'hrsStop' && W.hrs === A.slot);
    if (!Q) return;
    A.hrsPaused = 1;
    Q.hang = { x: D.x, y: D.st === 'juggle' ? Math.min(D.y, -2) : 0, t: HRS_HANG_T };
    D.vx = 0; D.vy = 0;
    playAnim(D, 'hrsHang');
    emit(M, 'hrsHang', A, { target: D.slot, px: D.x, py: D.y, t: HRS_HANG_T });
  },
};
PROJ.hrsStop = {
  life: HRS_STOP_T0 + HRS_STOP_LIFE, hits: 1, solid: true, noClash: true, noReflect: true,
  hit: { dmg: 999, stun: 1, kb: [0, 0] },
  init(M, P, F) { P.hx = F.x; P.face = F.face; P.hang = null; P.t = HRS_STOP_T0; P.x = HRS_OFF; P.y = HRS_FAR; },
  active() { return false; },
  box: hrsGhostBox,
  step(M, P) {
    const D = M.fighters[1 - P.hrs];
    hrsStopUndo(M, P);
    const H = P.hang;
    if (!H) return;
    if (!HRS_STUNNED.has(D.st) || D.hp <= 0) { P.hang = null; D.noPush = 0; return; }
    if (H.t <= 0) {
      P.hang = null; D.noPush = 0;
      if (D.st === 'juggle') playAnim(D, 'airHit');
      emit(M, 'hrsRelease', M.fighters[P.hrs], { target: D.slot, px: D.x, py: D.y });
      return;
    }
    D.x = H.x; D.y = H.y; D.vx = 0; D.vy = 0; D.noPush = 1;
    D.stunT = Math.max(D.stunT, D.sf + H.t + 6);
    if (D.anim !== 'hrsHang') playAnim(D, 'hrsHang');
    H.t--;
  },
};
// o mostrador desfaz projétil fraco do rival que entra nele (pula parede, entidade sem choque, preso e inativo)
function hrsStopUndo(M, P) {
  for (const Q of M.projectiles) {
    if (Q.dead || Q.owner === P.hrs || Q.hold) continue;
    const def = PROJ[Q.type];
    if (def.solid || def.noClash || (def.active && !def.active(Q)) || projHit(Q).dmg > HRS_UNDO_MAX) continue;
    if (Math.abs(Q.x - P.hx) > HRS_STOP_R || Q.y < -HRS_STOP_R * 1.6) continue;
    killProj(M, Q, 'hrsStop');
    emit(M, 'hrsUndo', M.fighters[P.hrs], { px: Q.x, py: Q.y, ptype: Q.type });
  }
}
// apaga o mostrador do Mestre do slot (um só no palco; e nenhum dentro do supremo dele), soltando quem ele segurava
function hrsStopEnd(M, slot) {
  for (const Q of M.projectiles) {
    if (Q.dead || Q.type !== 'hrsStop' || Q.hrs !== slot) continue;
    if (Q.hang) M.fighters[1 - slot].noPush = 0;
    killProj(M, Q, 'replace');
  }
}
// anel de choque da Queda Cronometrada: corre pelo chão para os dois lados, até 200, e some em 12 quadros
PROJ.hrsRing = {
  life: 12, hits: 1, noClash: true, noReflect: true,
  hit: { dmg: 22, stun: 18, bstun: 10, kb: [280, -400], stop: 4, h: 'low', fx: 'hrsRingHit', sfx: 'hrsTock', chip: 2 },
  init(M, P, F) { P.x = F.x; P.y = 0; P.face = F.face; },
  box(P) { const r = Math.min(200, 40 + P.t * 14); return [P.x - r, -70, r * 2, 70]; },
  step(M, P) { const D = M.fighters[1 - P.owner]; P.vx = sgn(hrsFoe(D).x - P.x) || P.face; },
};

// ---------- cinemática do supremo: Hora Final ----------
// ele pára o mundo (tudo sépia menos ele, o relógio e o ponteiro), abre a tampa e o mostrador cresce atrás do rival, do
// tamanho do palco. Doze vezes ele gira a coroa PARA TRÁS: o ponteiro gigante anda de marca em marca ao contrário e, a
// cada marca, o rival é levado para a marca daquela hora e toma de novo o golpe dela. À meia-noite as silhuetas se
// juntam e o Ponteiro de verdade cai a prumo. As posições passadas (silhuetas sépia) são desenho.
const HRS_X_LEN = 300, HRS_X_FINAL = 258, HRS_X_H0 = 50, HRS_X_STEP = 16, HRS_X_R = 230, HRS_X_CY = -330;
const HRS_X_HOURS = Array.from({ length: 12 }, (_, i) => HRS_X_H0 + i * HRS_X_STEP);     // 50 … 226
// a marca da hora h no mostrador (centro cx): h = 0 é o meio-dia, no alto; o lado espelha com a face
const hrsXMark = (cx, f, h) => [cx + f * Math.sin(h * Math.PI / 6) * HRS_X_R, HRS_X_CY - Math.cos(h * Math.PI / 6) * HRS_X_R];

HRS_DEF.anims['cine.hrsHoraFinal'] = {
  k: [
    [0, { p: 'hrsXCut', gh: 1 }], [8, { p: 'hrsBrake', gh: 0.3 }, 'o'], [14, 'hrsXStop', 'snap'], [28, 'hrsXStop'], [30, 'hrsXOpen', 'snap'], [44, 'hrsXOpen'], [46, 'hrsXTurnA', 'snap'],
    ...HRS_X_HOURS.flatMap((t, i) => [[t, i % 2 ? 'hrsXTurnA' : 'hrsXTurnB', 'snap'], [t + 10, i % 2 ? 'hrsXTurnA' : 'hrsXTurnB']]),
    [240, 'hrsXOpen', 'o'], [244, 'hrsXNoon', 'snap'], [248, { p: 'hrsXLeap', gh: 1 }, 'o'], [254, { p: 'hrsXLeap', gh: 1 }], [HRS_X_FINAL, { p: 'hrsXFall', gh: 1 }, 'snap'],
    [HRS_X_FINAL + 8, 'hrsXFall'], [HRS_X_FINAL + 16, { p: 'hrsLand', gh: 0 }, 'snap'], [286, 'hrsCheck', 'snap'], [294, { p: 'hrsCheck', aux: 0 }, 'snap'], [HRS_X_LEN, 'ready', 'snap'],
  ],
  blend: 2,
};

CINE.hrsHoraFinal = {
  len: HRS_X_LEN, aAnim: 'cine.hrsHoraFinal',
  vAnim: [[0, 'cineHit'], [14, 'hrsHang'], ...HRS_X_HOURS.map(t => [t, 'cineHit']), [236, 'hrsHang'], [HRS_X_FINAL - 2, 'airHit']],
  setup(M, A, D) {
    hrsInit(M, A);
    // as entidades sem corpo sobrevivem à limpeza do startCine (são sólidas): o arrasto e o mostrador dele saem aqui
    hrsKillDrags(M, A.slot); hrsStopEnd(M, A.slot);
    // Meia-Noite: a cena leva toda a Corda (o bônus sai no passo, logo antes do golpe final)
    A.hrsXCorda = A.hrsCorda; A.hrsCorda = 0; A.hrsUsed += A.hrsXCorda;
    const f = A.face, lim = hrsLim() - 40;
    const cx = clamp(D.x, -lim + HRS_X_R + 60, lim - HRS_X_R - 60);
    const ax = clamp(cx - f * (HRS_X_R + 90), -lim, lim);
    emit(M, 'hrsXSetup', A, { target: D.slot, cx, cy: HRS_X_CY, r: HRS_X_R, side: f, corda: A.hrsXCorda });
    const v = [[0, D.x, D.y], [14, cx, -90, 'o'], [30, cx, -90], [44, ...hrsXMark(cx, f, 0), 'o']];
    // de marca em marca, ao contrário: onze, dez, … até voltar ao meio-dia
    HRS_X_HOURS.forEach((t, i) => { const h = 11 - i; v.push([t - 5, ...hrsXMark(cx, f, (h + 1) % 12)], [t, ...hrsXMark(cx, f, h), 'o2']); });
    v.push([236, ...hrsXMark(cx, f, 0)], [250, cx, -170, 'sine'], [HRS_X_FINAL - 1, cx, -150]);
    return {
      a: [[0, A.x, 0], [8, A.x, 0], [14, ax, 0, 'o'], [244, ax, 0], [252, cx - f * 60, -470, 'o'], [HRS_X_FINAL, cx - f * 44, -190, 'i2'], [HRS_X_FINAL + 16, cx - f * 130, 0, 'o'], [HRS_X_LEN, cx - f * 130, 0]],
      v,
    };
  },
  events: [
    [14, 'hrsXStop'], [30, 'hrsXOpen'],
    ...HRS_X_HOURS.map((t, i) => [t, 'hrsXHour', { i, h: 11 - i }]),
    ...HRS_X_HOURS.map((t, i) => [t, 'dmg', { dmg: HRS_X_HOUR, fx: 'hrsXHourHit', sfx: 'hrsXTick', big: i === 11 ? 1 : 0 }]),
    [244, 'hrsXNoon'], [HRS_X_FINAL, 'hrsXFall'], [HRS_X_FINAL + 16, 'hrsXLand'], [286, 'hrsXDone'],
  ],
  step(M, A, D, f) {
    if (f === HRS_X_FINAL - 1 && A.hrsXCorda > 0 && D.hp > 1) {
      const extra = A.hrsXCorda * HRS_X_PER_CORDA;
      D.hp = Math.max(1, D.hp - extra); D.comboDmg += extra;
      emit(M, 'hrsXBonus', A, { target: D.slot, dmg: extra, corda: A.hrsXCorda, px: D.x, py: D.y - 110 });
    }
    // depois: Corda 4, o tique recomeça e o relógio é recriado (o onTick o refaz; o anel é igualado)
    if (f === HRS_X_LEN - 2) { A.hrsCorda = HRS_START; A.hrsXCorda = 0; A.hrsTickT = 0; A.hrsCineSeen = 1; emit(M, 'hrsCorda', A, { corda: HRS_START, from: 0, why: 'super' }); }
  },
  final: { f: HRS_X_FINAL, hit: { dmg: HRS_X_FINAL_DMG, stun: 44, kb: [880, -320], stop: 18, wb: true, h: 'high', fx: 'hrsXHit', sfx: 'hrsXFall', big: 2 } },
  // plano conjunto durante as doze horas: ele girando a coroa de um lado e o mostrador do outro (0,75: em 0,6 ele ficava
  // pequeno num canto e o rival virava uma mancha)
  cam: [[0, 'mid', 1.05], [14, 'mid', 1.1], [30, 'mid', 0.9], [48, 'mid', 0.75], [236, 'mid', 0.75], [250, 'victim', 0.9], [HRS_X_FINAL, 'victim', 1.3], [274, 'mid', 0.85], [HRS_X_LEN, 'mid', 1.0]],
};

// ---------- IA ----------
// cutuca de média distância e gasta a Corda com critério: Retrocesso quando há dano para desfazer (ou para sair de um
// golpe que vem), Rebobinar quem fugiu, Hora Parada contra pulo (e no meio da sequência, nos níveis altos), Chave de
// Corda quando a Corda acabou. Guarda o supremo para a Corda alta.
function hrsAiHook(AI, M, F, O, dist) {
  if (F.hrsRound !== M.round || !aiFree(F)) return undefined;
  const R = () => aiRand(AI), c = F.hrsCorda, high = AI.cfg && AI.cfg.best >= 0.6;
  if (F.meter >= 100 && dist < 250 && R() < (c >= 9 ? 0.09 : 0.012)) return IN.SUPER;
  if (c >= HRS_COST_SN) {
    const past = histAt(F, HRS_BACK), far = past ? Math.abs(past.x - F.x) : 0;
    if (past && F.hrsSaved >= 20 && R() < 0.3) return aiPress(AI, F, 'SN');
    const omv = O.st === 'attack' ? moveOf(O) : null;
    if (past && omv && O.mf < omv.s + 2 && dist < 200 && far > 90 && Math.abs(past.x - O.x) > 200 && R() < 0.14) return aiPress(AI, F, 'SN');
  }
  if (c >= HRS_COST_SD) {
    if (O.y < -60 && dist < HRS_STOP_R - 20 && !HRS_STUNNED.has(O.st) && R() < 0.2) return aiPress(AI, F, 'SD');
    if (high && O.st === 'hitstun' && !F.hrsPaused && dist < 170 && O.stunT - O.sf > 12 && R() < 0.25) return aiPress(AI, F, 'SD');
  }
  if (c >= HRS_COST_SB && dist > 240 && dist < 760 && O.y > -40) {
    const po = histAt(O, HRS_BACK);
    if (po && dist - Math.abs(po.x - F.x) >= 140 && R() < 0.14) return aiPress(AI, F, 'SB');
    if (c >= 8 && R() < 0.012) return aiPress(AI, F, 'SB');
  }
  if (c < HRS_COST_SN && dist < 120 && O.y > -20 && R() < (O.st === 'block' || O.st === 'blockstun' ? 0.2 : 0.06)) return aiPress(AI, F, 'HD');
  if (O.y < -90 && O.vy < 300 && dist < 190 && R() < 0.1) return aiPress(AI, F, 'SU');
  if (dist > 150 && dist < 300 && O.st !== 'attack' && R() < 0.02) return aiPress(AI, F, 'SF');
  return undefined;
}

AI_PLUS.chrono = {
  plan: 'poke', range: 170, keep: 250,
  poke: ['L1', 'LF', 'K', 'LD', 'KD', 'HF'], far: ['SF', 'HF'], mid: ['HF', 'SF', 'LF', 'KF'], approach: ['SF', 'HF', 'LF'],
  antiAir: ['SU', 'HU', 'LU', 'KU'],
  combos: [['L1', 'L2', 'LC'], ['LF', 'LF2', 'LCF'], ['LD', 'LD2', 'LCD'], ['LU', 'LU2', 'LCU'], ['LB', 'LB2', 'LCB'], ['K', 'K2', 'KC'], ['KF', 'KF2', 'KCF'], ['KD', 'KD2', 'KCD'], ['KU', 'KU2', 'KCU'], ['KB', 'KB2', 'KCB'],
    ['L1', 'L2', 'H'], ['L1', 'L2', 'SF'], ['K', 'HF'], ['L1', 'L2', 'HU', 'J', 'JL', 'JK', 'JH'], ['L1', 'L2', 'HD'], ['HB']],
  punish: [['L1', 'L2', 'LC'], ['K', 'K2', 'KC'], ['HF'], ['L1', 'L2', 'H'], ['L1', 'L2', 'HU', 'J', 'JL', 'JK', 'JH'], ['SF']],
  aiHook: hrsAiHook,
};
