// Magistrada dos Éditos — golpes por direção, os aéreos ↓ e o combo neutro. Ela luta como quem preside: a vara de meirinho
// em linha reta, as mangas que puxam, a sola que manda sair. → leve desliza com a vara deitada; ↑ leve é a cabeçada do
// chifre com as asas do chapéu chicoteando; ↓ leve cutuca o tornozelo; ← leve gira e a manga traz o oponente. Os chutes são
// de porta de tribunal: empurram, sobem como degrau e voltam de costas. No ar, ↓ pesado é o Bloco que Cai: mergulha reto e
// o pouso abre uma onda curta. O combo neutro é Três Batidas de Silêncio (testa, peito e o golpe de cima).
'use strict';

const EDT_HELD_ST = new Set(['hitstun', 'juggle']);

// segura o oponente preso ao golpe (combos fluidos): no chão a `dx` à frente dela; com `dy`, no ar àquela altura
function edtHold(M, F, O, f, f0, f1, o = {}) {
  if (f < f0 || f > f1 || !(F.hitMask & 1) || !EDT_HELD_ST.has(O.st) || O.hp <= 0) return false;
  const lim = edtLim(), k = o.k || 0.5;
  const tx = clamp(F.x + F.face * (o.dx || 80), -lim, lim);
  if (o.dy === undefined && O.st === 'hitstun' && O.y >= -2) {
    O.x = lerp(O.x, tx, k); O.vx = 0; O.noPush = 1;
    O.stunT = Math.max(O.stunT, O.sf + 8);
    const stand = o.anim || 'hitMid';
    if (O.anim !== stand) playAnim(O, stand);
  } else {
    if (O.st === 'hitstun') { setState(O, 'juggle'); O.stunT = 12; }
    O.x = lerp(O.x, tx, k); O.y = Math.min(-2, lerp(O.y, F.y + (o.dy !== undefined ? o.dy : -60), k));
    O.vx = 0; O.vy = 0; O.grav = 1; O.noPush = 1;
    O.stunT = Math.max(O.stunT, O.sf + 8);
    const air = o.anim || 'airHit';
    if (O.anim !== air) playAnim(O, air);
  }
  if (f === f1) O.noPush = 0;
  return true;
}

Object.assign(CHAR_DEFS.edict.poses, edtPoses({
  // passo de cortejo: a vara deitada nas duas mãos, ela desliza e empurra com a haste
  edtProcW: { hip: [-8, -78], ln: -2, hd: -4, hF: [16, 4], fF: [36, 0], fB: [-40, 0], sa: -4, sg: 112, sb: 44, sbw: 1 },
  edtProc: { hip: [16, -74], ln: 14, hd: -6, hF: [58, -6], fF: [60, 0], fB: [-40, 0], sa: -2, sg: 82, sb: 30, sbw: 1, glow: 0.6 },
  // asa do chapéu: abaixa a cabeça e sobe com o chifre na frente
  edtWingW: { hip: [-4, -66], ln: 24, hd: 22, hF: [30, 18], hB: [-20, 20], fF: [34, 0], fB: [-36, 0], sa: -80, sg: 110, sb: -1, aux: 1 },
  edtWing: { hip: [18, -94], ln: 14, hd: -30, hF: [30, 0], hB: [-34, 8], fF: [44, -8], fB: [-30, 0], sa: -90, sg: 110, sb: -1, aux: 1, glow: 0.5 },
  // ponta no tornozelo: dobra o joelho e a ponta preta cutuca rente ao chão
  edtAnkleW: { hip: [-6, -62], ln: 16, hd: 4, hF: [18, 18], fF: [40, 0], fB: [-42, 0], sa: 30, sg: 112, sb: 44, sbw: 1 },
  edtAnkle: { hip: [12, -56], ln: 26, hd: 6, hF: [54, 30], fF: [60, 0], fB: [-44, 0], sa: 18, sg: 74, sb: 30, sbw: 1 },
  // meia-volta de manga: gira de costas e a manga de trás varre puxando
  edtSleeveW: { hip: [-6, -80], ln: -6, hd: 0, hF: [30, 10], hB: [-50, -10], fF: [32, 0], fB: [-36, 0], sa: -86, sg: 108, sb: -1, aux: 1 },
  edtSleeve: { hip: [10, -78], ln: 10, hd: -2, hF: [20, 16], hB: [64, -12], fF: [46, 0], fB: [-38, 0], sa: -84, sg: 108, sb: -1, aux: 1, glow: 0.4 },
  // a mesma manga de costas (turn 1 espelha o corpo: o que era atrás vai à frente)
  edtSleeveT: { hip: [-10, -78], ln: 10, hd: -2, hF: [-20, 16], hB: [-66, -12], fF: [-46, 0], fB: [38, 0], sa: -94, sg: 108, sb: -1, aux: 1, glow: 0.4 },
  // chute de portão: o joelho dobra no peito e a sola abre a porta
  edtGateW: { hip: [-10, -86], ln: -4, hd: -2, hF: [28, 6], hB: [-20, 18], fF: [36, -52], fB: [-18, 0], sa: -88, sg: 108, sb: -1, aux: 1 },
  edtGate: { hip: [6, -84], ln: -22, hd: 4, hF: [22, 10], hB: [-26, 14], fF: [100, -44], fB: [-20, 0], sa: -92, sg: 108, sb: -1, aux: 1 },
  // joelho de degrau: o joelho estoura para cima com o corpo atrás
  edtKneeW: { hip: [-4, -60], ln: 18, hd: 6, hF: [30, 22], hB: [-20, 22], fF: [36, 0], fB: [-38, 0], sa: -74, sg: 108, sb: -1, aux: 1 },
  edtKnee: { hip: [8, -98], ln: -12, hd: -10, hF: [32, -10], hB: [-30, 4], fF: [40, -72], fB: [-10, 0], sa: -92, sg: 108, sb: -1, aux: 1, glow: 0.4 },
  // calcanhar de costas: vira de costas e o calcanhar sai reto
  edtHeelW: { hip: [-6, -84], ln: 6, hd: 4, hF: [26, 10], hB: [-20, 18], fF: [30, 0], fB: [-30, -40], sa: -88, sg: 108, sb: -1, aux: 1 },
  edtHeel: { hip: [8, -86], ln: 24, hd: 10, hF: [18, 22], hB: [-6, 24], fF: [24, 0], fB: [-100, -64], sa: -80, sg: 108, sb: -1, aux: 1 },
  // no ar ↓
  edtAirStab: { hip: [0, -90], ln: 20, hd: 14, hF: [44, 42], hB: [-28, -4], fF: [22, -38], fB: [-12, -22], sa: -40, sg: 100, sb: -1, aux: 1, glow: 0.4 },
  edtDiveW: { hip: [0, -94], ln: -10, hd: -6, hF: [24, -40], hB: [6, -64], fF: [18, -40], fB: [-12, -24], sa: -90, sg: 110, sb: -1, aux: 2 },
  edtDive: { hip: [0, -88], ln: 30, hd: 18, hF: [30, 40], hB: [40, 46], fF: [10, -26], fB: [-12, -18], sa: -100, sg: 110, sb: -1, aux: 2, glow: 1 },
  edtStomp: { hip: [0, -90], ln: -10, hd: 6, hF: [24, -10], hB: [-30, 0], fF: [56, 4], fB: [-12, -36], sa: -70, sg: 108, sb: -1, aux: 1, glow: 0.4 },
  // três batidas de silêncio: o bloco de espanto bate na testa, no peito e desce de cima
  edtKnockA: { hip: [10, -82], ln: 6, hd: -4, hF: [24, 10], hB: [64, -40], fF: [50, 0], fB: [-38, 0], sa: -86, sg: 108, sb: -1, aux: 2, glow: 0.5 },
  edtKnockB: { hip: [14, -74], ln: 16, hd: -2, hF: [24, 14], hB: [66, -6], fF: [56, 0], fB: [-40, 0], sa: -84, sg: 108, sb: -1, aux: 2, glow: 0.6 },
  edtKnockUp: { hip: [-4, -88], ln: -12, hd: -14, hF: [26, 6], hB: [10, -72], fF: [40, 0], fB: [-40, 0], sa: -88, sg: 108, sb: -1, aux: 2, glow: 0.7 },
  edtKnockC: { hip: [16, -58], ln: 36, hd: 10, hF: [28, 24], hB: [70, 26], fF: [62, 0], fB: [-46, 0], sa: -72, sg: 108, sb: -1, aux: 2, glow: 1 },
}));

Object.assign(MOVES.edict, {
  LF: {
    name: 'Passo de Cortejo', s: 7, a: 3, r: 13,
    anim: [[0, 'ready'], [3, 'edtProcW', 'o'], [7, { p: 'edtProc', gh: 0.6 }, 'snap'], [10, { p: 'edtProc', gh: 0.3 }], [16, { p: 'edtProcW', gh: 0 }, 'o'], [23, 'ready', 'sine']],
    vel: [[0, 0], [3, 620], [8, 220], [11, 0]],
    hits: [{ f: 7, n: 3, seg: EDT_THRUST, pad: 20, dmg: 38, stun: 19, bstun: 11, kb: [240, 0], stop: 4, h: 'mid', fx: 'edtWood', sfx: 'edtStaffL' }],
    ev: [[3, 'edtStepDust'], [7, 'edtStaffTrail']],
  },
  LU: {
    name: 'Asa do Chapéu', s: 6, a: 4, r: 14,
    anim: [[0, 'ready'], [3, 'edtWingW', 'o'], [6, { p: 'edtWing', gh: 0.6 }, 'snap'], [10, { p: 'edtWing', gh: 0.3 }], [14, { p: 'edtWing', gh: 0 }], [24, 'ready', 'sine']],
    vel: [[0, 0], [2, 520], [7, 0]],
    hits: [{ f: 6, n: 4, seg: EDT_HEAD, pad: 26, dmg: 36, stun: 24, bstun: 11, kb: [40, -820], akb: [40, -820], stop: 5, h: 'high', fx: 'edtWood', sfx: 'edtStaffL' }],
    ev: [[6, 'edtWingFlick']],
  },
  LD: {
    name: 'Ponta no Tornozelo', s: 6, a: 3, r: 12,
    anim: [[0, 'ready'], [3, 'edtAnkleW', 'o'], [6, { p: 'edtAnkle', gh: 0.6 }, 'snap'], [9, 'edtAnkle'], [14, 'edtAnkleW', 'o'], [21, 'ready', 'sine']],
    vel: [[0, 0], [3, 160], [7, 0]],
    hits: [{ f: 6, n: 3, seg: EDT_THRUST, pad: 18, dmg: 32, stun: 18, bstun: 11, kb: [160, 0], stop: 4, h: 'low', fx: 'edtWood', sfx: 'edtStaffL' }],
    ev: [[6, 'edtHemSweep']],
  },
  LB: {
    name: 'Meia-Volta de Manga', s: 7, a: 3, r: 14,
    anim: [[0, 'ready'], [3, { p: 'edtSleeveW', turn: 0.5 }, 'i2'], [7, { p: 'edtSleeveT', turn: 1, gh: 0.6 }, 'snap'], [10, { p: 'edtSleeveT', turn: 1.2, gh: 0.3 }], [16, { p: 'ready', turn: 2, gh: 0 }, 'o'], [24, { p: 'ready', turn: 2 }, 'sine']],
    vel: [[0, 0], [3, 240], [8, 0]],
    hits: [{ f: 7, n: 3, seg: EDT_BACK, pad: 24, dmg: 34, stun: 22, bstun: 12, kb: [40, 0], pull: 260, stop: 4, h: 'high', fx: 'edtSlipHit', sfx: 'edtSleeve' }],
    ev: [[7, 'edtSleeveFx']],
  },
  KF: {
    name: 'Chute de Portão', s: 9, a: 3, r: 15,
    anim: [[0, 'ready'], [4, 'edtGateW', 'o'], [9, { p: 'edtGate', gh: 0.7 }, 'snap'], [12, { p: 'edtGate', gh: 0.3 }], [18, { p: 'edtGateW', gh: 0 }, 'o'], [27, 'ready', 'sine']],
    vel: [[0, 0], [4, 120], [7, 420], [12, 120], [15, 0]],
    hits: [{ f: 9, n: 3, seg: EDT_LEG_HIP, pad: 22, dmg: 56, stun: 22, bstun: 14, kb: [520, 0], stop: 6, h: 'mid', fx: 'edtWood', sfx: 'edtStaffH', big: 1 }],
    ev: [[9, 'edtSoleFx']],
  },
  KU: {
    name: 'Joelho de Degrau', s: 8, a: 4, r: 16,
    anim: [[0, 'ready'], [4, 'edtKneeW', 'o'], [8, { p: 'edtKnee', gh: 0.7 }, 'snap'], [12, { p: 'edtKnee', gh: 0.3 }], [18, { p: 'edtLand', gh: 0 }, 'o'], [28, 'ready', 'sine']],
    vel: [[0, 0], [3, 220], [9, 0]],
    hits: [{ f: 8, n: 4, seg: EDT_LEG_HIP, pad: 22, dmg: 54, stun: 30, bstun: 13, kb: [30, -860], akb: [30, -860], stop: 6, h: 'mid', fx: 'edtWood', sfx: 'edtStaffH', big: 1 }],
    ev: [[8, 'edtRiseArc']],
    jc: true, cw: [8, 22],
  },
  KB: {
    name: 'Calcanhar de Costas', s: 9, a: 3, r: 16,
    anim: [[0, 'ready'], [5, { p: 'edtHeelW', turn: 0.5 }, 'i2'], [9, { p: 'edtHeel', turn: 1, gh: 0.7 }, 'snap'], [12, { p: 'edtHeel', turn: 1.15, gh: 0.3 }], [19, { p: 'ready', turn: 2, gh: 0 }, 'o'], [28, { p: 'ready', turn: 2 }, 'sine']],
    vel: [[0, 0], [4, 160], [9, 0]],
    hits: [{ f: 9, n: 3, seg: EDT_HEEL, pad: 22, dmg: 50, stun: 24, bstun: 14, kb: [40, 0], pull: 240, stop: 6, h: 'high', fx: 'edtWood', sfx: 'edtSleeve' }],
    ev: [[9, 'edtSoleFx']],
  },
  // ---------- no ar ↓ ----------
  JLD: {
    name: 'Tala Cravada', s: 6, a: 5, r: 10, air: true, landLag: 5,
    anim: [[0, 'edtFall'], [3, 'edtAirTapW', 'o'], [6, { p: 'edtAirStab', gh: 0.7 }, 'snap'], [11, { p: 'edtAirStab', gh: 0.3 }], [21, { p: 'edtFall', gh: 0 }, 'sine']],
    hitBounce: [180, 640],
    hits: [{ f: 6, n: 5, seg: EDT_SLIP, pad: 22, dmg: 34, stun: 20, bstun: 12, kb: [200, -100], akb: [180, 520], stop: 4, h: 'high', fx: 'edtSlipHit', sfx: 'edtTap' }],
    cancel: ['JK', 'JH', 'JS', 'JKD', 'JHD', 'JSD'], cw: [6, 16],
  },
  JHD: {
    name: 'Bloco que Cai', s: 11, a: 14, r: 12, air: true, landEnds: true, landLag: 12,
    anim: [[0, 'edtFall'], [5, { p: 'edtDiveW', gh: 0.3 }, 'o'], [11, { p: 'edtDive', gh: 1 }, 'snap'], [25, { p: 'edtDive', gh: 0.5 }], [37, { p: 'edtFall', gh: 0 }, 'sine']],
    impulse: [[11, 1700, 0]],
    hits: [{ f: 11, n: 14, seg: [EDT_BACK, ['hip', 'kF', 'fF']], pad: 24, dmg: 74, stun: 24, bstun: 16, kb: [200, -300], akb: [120, 1100], gb: true, stop: 8, h: 'high', fx: 'edtBlock', sfx: 'edtBlockHit', big: 1 }],
    onLand(M, F, O) { spawnProjectile(M, F, O, 'edtShock', {}); emit(M, 'mvfx', F, { name: 'edtHardLand', o: {}, mv: 'JHD' }); },
  },
  JKD: {
    name: 'Pisão de Degrau', s: 8, a: 6, r: 12, air: true, landEnds: true, landLag: 8,
    anim: [[0, 'edtFall'], [4, { p: 'edtTuck' }, 'o'], [8, { p: 'edtStomp', gh: 0.7 }, 'snap'], [14, { p: 'edtStomp', gh: 0.4 }], [26, 'edtFall', 'sine']],
    impulse: [[8, 1100, 800]],
    hitBounce: [240, 760],
    hits: [{ f: 8, n: 6, seg: EDT_LEG, pad: 22, dmg: 50, stun: 22, bstun: 14, kb: [300, -160], akb: [260, 600], stop: 5, h: 'high', fx: 'edtWood', sfx: 'edtStaffL' }],
  },
  // ---------- combo fluido neutro: Três Batidas de Silêncio ----------
  // o bloco bate três vezes; a cada batida a placa 肃静 desce um palmo atrás dela e na última cai inteira
  LC: {
    name: 'Três Batidas de Silêncio', s: 3, a: 22, r: 24, multi: true,
    anim: [
      [0, 'edtButt'], [1, { p: 'edtSentW', gh: 0.2 }, 'o'], [3, { p: 'edtKnockA', gh: 0.8 }, 'snap'], [7, 'edtKnockA'],
      [9, { p: 'edtKnockB', gh: 0.8 }, 'snap'], [13, 'edtKnockB'], [16, { p: 'edtKnockUp', gh: 0.4 }, 'o'], [20, { p: 'edtKnockUp', hip: [-6, -92] }],
      [22, { p: 'edtKnockC', gh: 1 }, 'snap'], [28, 'edtKnockC'], [36, { p: 'edtSentEnd', gh: 0 }, 'o'], [48, 'ready', 'sine'],
    ],
    vel: [[0, 0], [1, 260], [4, 120], [10, 120], [14, 0]],
    hits: [
      { f: 3, n: 3, seg: EDT_BACK, pad: 30, dmg: 30, stun: 30, bstun: 10, kb: [60, 0], stop: 4, h: 'high', fx: 'edtBlock', sfx: 'edtBlockHit' },
      { f: 9, n: 3, box: [10, -170, 150, 170], dmg: 34, stun: 30, bstun: 10, kb: [50, 0], stop: 4, h: 'mid', fx: 'edtBlock', sfx: 'edtBlockHit' },
      { f: 22, n: 4, box: [10, -190, 170, 190], dmg: 54, stun: 34, bstun: 16, kb: [420, -300], akb: [420, -320], kd: true, stop: 10, h: 'mid', fx: 'edtVerdict', sfx: 'edtGong', big: 2 },
    ],
    ev: [[3, 'edtSilenceA'], [9, 'edtSilenceB'], [22, 'edtSilenceC']],
    script(M, F, O, f) {
      if (f <= 3 && !(F.hitMask & 1)) chaseTo(F, O, 76, 600);
      edtHold(M, F, O, f, 3, 21, { dx: 78, k: 0.5, anim: 'hitHigh' });
    },
    cancel: ['X'], cw: [23, 40],
  },
});
