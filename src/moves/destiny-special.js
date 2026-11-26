// Destiny — feitiços e os dois supremos. Todo feitiço tem duas caras: no ouro, ofensiva e controle; no sangue, a mesma
// forma em carmesim, que cura quem conjura.
// Ankh Arremessada (S): voa reto no ouro; no sangue, procura o alvo. Travessia de Areia (→ S): dissolve em areia, atravessa
// invulnerável e reaparece colado. Coluna de Hieróglifos (↓ S): sobe embaixo do oponente e o prende. Disco de Rá (↑ S):
// anti-aéreo, o sol sobe em arco. Balança de Maat (← S): pesa o que vier; no ouro vira ankh, no sangue vira vida.
// Supremo X, Pesagem do Coração: transforma, com ou sem acerto. Supremo de novo, XF, Fúria dos Deuses.
'use strict';

const DTN_WALK_RANGE = 380;     // alcance da Travessia de Areia
const DTN_WALK_GAP = 88;        // distância em que ele reaparece
const DTN_COL_WARN = 18;        // o chão acusa antes de a coluna subir
const DTN_COL_TRACK = 11;       // quadros em que o aviso ainda segue o oponente
const DTN_COL_ACTIVE = 8;
const DTN_COL_TAIL = 16;        // a coluna se desfaz (só visual)
const DTN_COL_R = 62;
const DTN_HOMING = 0.04;        // quanto a ankh de sangue corrige o rumo por quadro
const DTN_X_TURN = 44;          // quadro do supremo em que a forma vira
const DTN_XF_SEAL = 74;         // quadro da Fúria em que o selo cobre o palco
const DTN_RITE_STACKS = 2;
const DTN_IMPACT_RED = { ink: [18, 2, 5], paper: [232, 28, 44] }; // as duas cores do quadro final das cinemáticas

Object.assign(CHAR_DEFS.destiny.poses, dtnPoses({
  // ankh arremessada: a mão desenha o círculo e empurra
  dtnCastW: { hip: [-14, -80], ln: -14, hd: -2, hF: [4, -36], hB: [16, -2], fF: [28, 0], fB: [-36, 0], pl: 40, pa: -146, aux: 0, glow: 0.8, sq: 0.96 },
  dtnCast: { hip: [16, -78], ln: 18, hd: -6, hF: [62, -20], hB: [-42, 12], fF: [50, 0], fB: [-40, 0], pl: 34, pa: -6, aux: 0, glow: 1 },
  dtnCastOver: { hip: [20, -74], ln: 24, hd: -2, hF: [56, 0], hB: [-46, 4], fF: [50, 0], fB: [-40, 0], pl: 22, pa: 30, aux: 0, glow: 0.7 },
  dtnCastEnd: { hip: [4, -85], ln: 6, hd: -2, hF: [48, -10], hB: [-20, 8], fF: [34, 0], fB: [-30, 0], pl: 18, pa: -40, aux: 0, glow: 0.4 },
  // travessia: o corpo vira areia e reaparece adiante com a mão aberta
  dtnFade: { hip: [12, -80], ln: 20, hd: -4, hF: [46, -14], hB: [-32, 8], fF: [28, -6], fB: [-34, -6], glow: 0.8 },
  dtnAppear: { hip: [10, -82], ln: 14, hd: -6, hF: [60, -22], hB: [-30, 8], fF: [44, 0], fB: [-34, 0], pl: 44, pa: -6, aux: 2, glow: 1 },
  // coluna: as duas mãos sobem e puxam o chão
  dtnColW: { hip: [-4, -54], ln: 32, hd: 12, hF: [40, 34], hB: [8, 34], fF: [40, 0], fB: [-40, 0], glow: 0.8, sq: 0.95 },
  dtnCol: { hip: [2, -98], ln: -14, hd: -20, hF: [34, -70], hB: [-20, -66], fF: [26, -2], fB: [-28, -3], pl: 24, pa: -90, aux: 0, glow: 1, sq: 1.04 },
  dtnColUp: { hip: [0, -90], ln: -4, hd: -6, hF: [44, -30], hB: [-26, -18], fF: [26, 0], fB: [-28, 0], pl: 20, pa: -80, aux: 0, glow: 0.5 },
  // disco: agacha e joga o sol para o alto com as duas mãos
  dtnDiscW: { hip: [-6, -54], ln: 30, hd: 12, hF: [38, 28], hB: [14, 30], fF: [36, 0], fB: [-40, 0], pl: 34, pa: 60, aux: 3, glow: 0.7 },
  dtnDisc: { hip: [6, -98], ln: -14, hd: -26, hF: [34, -74], hB: [8, -72], fF: [22, -4], fB: [-20, -8], pl: 66, pa: -84, aux: 0, glow: 1, sq: 1.04 },
  dtnDiscHold: { hip: [2, -92], ln: -10, hd: -20, hF: [32, -64], hB: [-18, -40], fF: [24, 0], fB: [-26, 0], pl: 40, pa: -86, aux: 3, glow: 0.7 },
  // balança: os braços nivelados, cada um como um prato
  dtnWeighW: { hip: [-6, -82], ln: 8, hd: 8, hF: [12, -46], hB: [20, -48], fF: [24, 0], fB: [-30, 0], glow: 0.6, sq: 0.97 },
  dtnWeigh: { hip: [-2, -94], ln: -6, hd: -8, hF: [58, -22], hB: [-52, -22], fF: [26, -2], fB: [-30, -2], glow: 1, sq: 1.03 },
  dtnWeighEnd: { hip: [-2, -88], ln: -2, hd: -3, hF: [48, -22], hB: [-34, -2], fF: [24, 0], fB: [-26, 0], pl: 20, pa: -70, aux: 0, glow: 0.4 },
  // no ar
  dtnAirCastW: { hip: [0, -89], ln: -12, hd: -6, hF: [16, -44], hB: [-20, 2], fF: [16, -30], fB: [-14, -18], pl: 34, pa: -90, aux: 0, glow: 0.6 },
  dtnAirCast: { hip: [0, -89], ln: 14, hd: 8, hF: [48, 8], hB: [-26, -2], fF: [14, -34], fB: [-24, -16], pl: 30, pa: 28, aux: 0, glow: 1 },
  dtnDiveW: { hip: [0, -92], ln: -14, hd: -8, hF: [16, -50], hB: [-16, -30], fF: [10, -46], fB: [-14, -34], glow: 0.7 },
  dtnDive: { hip: [0, -86], ln: 42, hd: 4, hF: [46, 24], hB: [10, 28], fF: [-10, -50], fB: [-28, -40], pl: 70, pa: 56, aux: 2, glow: 1 },
  // supremo: junta as mãos no peito, ergue, racha, e o sangue desce pelos braços
  dtnXW: { hip: [-4, -86], ln: 6, hd: 8, hF: [18, -26], hB: [12, -24], fF: [24, 0], fB: [-26, 0], glow: 1 },
  dtnXUp: { hip: [-2, -98], ln: -10, hd: -24, hF: [50, -60], hB: [-48, -58], fF: [24, 0], fB: [-28, 0], glow: 1, sq: 1.03 },
  dtnXTurn: { hip: [-2, -70], ln: 26, hd: 16, hF: [50, 24], hB: [-46, 26], fF: [36, 0], fB: [-36, 0], glow: 1, sq: 0.95 },
  dtnXReady: { hip: [-6, -84], ln: -6, hd: -6, hF: [34, -16], hB: [-32, -8], fF: [32, 0], fB: [-36, 0], pl: 70, pa: 170, aux: 1, glow: 1 },
  dtnXCast: { hip: [18, -80], ln: 14, hd: -6, hF: [60, -14], hB: [-32, -6], fF: [54, 0], fB: [-42, 0], pl: 290, pa: -2, aux: 1, glow: 1 },
  // o rito: rege as ankhs vermelhas, uma de cada lado
  dtnRiteL: { hip: [-4, -92], ln: -8, hd: -14, hF: [56, -30], hB: [-24, -56], fF: [26, 0], fB: [-28, 0], pl: 40, pa: -30, aux: 0, glow: 1 },
  dtnRiteR: { hip: [-6, -92], ln: -12, hd: -18, hF: [24, -60], hB: [-52, -26], fF: [26, 0], fB: [-28, 0], pl: 40, pa: -96, aux: 0, glow: 1 },
  dtnRiteCrush: { hip: [10, -72], ln: 26, hd: 4, hF: [58, 6], hB: [36, 2], fF: [54, 0], fB: [-44, 0], pl: 60, pa: 30, aux: 2, glow: 1 },
  // a Fúria: os braços abertos para o céu, e os deuses respondem
  dtnFuryCall: { hip: [-2, -92], ln: 8, hd: 12, hF: [22, -14], hB: [-20, -14], fF: [24, 0], fB: [-28, 0], glow: 1 },
  dtnFuryHigh: { hip: [-2, -100], ln: -12, hd: -30, hF: [42, -72], hB: [-40, -70], fF: [16, -8], fB: [-18, -10], pl: 40, pa: -90, aux: 4, glow: 1, sq: 1.03 },
  dtnFuryDown: { hip: [6, -74], ln: 24, hd: 10, hF: [60, 14], hB: [-52, 16], fF: [48, 0], fB: [-42, 0], glow: 1 },
}));

// ---------- projéteis ----------
// a ankh que voa: reta e pesada no ouro; no sangue, procura o alvo
PROJ.dtnAnkhShot = {
  life: 80, hits: 1, w: 76, h: 110,
  hit: { dmg: 30, stun: 18, bstun: 12, kb: [320, -60], akb: [320, -240], stop: 5, h: 'mid', fx: 'dtnAnkhFx', sfx: 'dtnAnkhS', chip: 3, g: 12, spell: 2 },
  init(M, P, F, O, o) {
    const a = (o.ang || 0) * DEG;
    P.x = F.x + F.face * 74; P.y = F.y - 112 + (o.dy || 0);
    P.vx = F.face * 840 * Math.cos(a); P.vy = 840 * Math.sin(a); P.face = F.face;
    P.red = dtnIsRed(F);
  },
  step(M, P) {
    if (P.red && P.t < 48) {
      const D = M.fighters[1 - P.owner], want = (D.y - 110 - P.y) * 3.2;
      P.vy = lerp(P.vy, clamp(want, -520, 520), DTN_HOMING * 2);
      P.vx = lerp(P.vx, sgn(D.x - P.x || P.face) * 840, DTN_HOMING);
      P.face = sgn(P.vx) || P.face;
    }
    P.x += P.vx * DT; P.y += P.vy * DT;
  },
};
// a coluna: o chão acusa, ela sobe embaixo do oponente e o prende. Bloqueada, ele só fica lento
PROJ.dtnColumn = {
  life: DTN_COL_WARN + DTN_COL_ACTIVE + DTN_COL_TAIL, hits: 1, noClash: true, noReflect: true,
  hit: { dmg: 34, stun: 30, bstun: 14, kb: [0, 0], akb: [0, -520], stop: 7, h: 'low', fx: 'dtnSandFx', sfx: 'dtnColumnS', big: 1, chip: 4, g: 16, spell: 2 },
  init(M, P, F, O) {
    const lim = dtnLim();
    P.x = clamp(clamp(O.x, F.x - 680, F.x + 680), -lim, lim);
    P.y = -6; P.face = F.face; P.red = dtnIsRed(F);
  },
  active(P) { return P.t > DTN_COL_WARN && P.t <= DTN_COL_WARN + DTN_COL_ACTIVE; },
  step(M, P) {
    const D = M.fighters[1 - P.owner];
    if (P.t <= DTN_COL_TRACK) P.x = lerp(P.x, clamp(D.x, -dtnLim(), dtnLim()), 0.14);
    if (P.t === DTN_COL_WARN + 1) emit(M, 'dtnColumnOn', M.fighters[P.owner], { px: P.x, red: P.red });
  },
  box(P) { return [P.x - DTN_COL_R, -400, DTN_COL_R * 2, 400]; },
  onContact(M, P, r, A, D) {
    if (D.hp <= 0) return;
    if (r === 'hit') { if (D.y > -2) dtnPinStart(M, A, D, DTN_PIN_LIFE); } else if (r === 'block') { D.moveK = 0.5; D.moveT = Math.max(D.moveT, 70); }
  },
};
// o disco sobe em arco à frente dele: é o que pega quem salta de longe
PROJ.dtnDisc = {
  life: 40, hits: 1, noClash: true, w: 118, h: 118,
  hit: { dmg: 40, stun: 28, bstun: 12, kb: [80, -860], akb: [80, -860], stop: 7, h: 'high', fx: 'dtnSunFx', sfx: 'dtnSunS', big: 1, chip: 4, g: 16, spell: 2 },
  init(M, P, F) { P.x = F.x + F.face * 74; P.y = F.y - 150; P.vx = F.face * 240; P.vy = -760; P.face = F.face; P.red = dtnIsRed(F); },
  step(M, P) { P.vy = Math.min(P.vy + 18, -120); P.x += P.vx * DT; P.y += P.vy * DT; },
};
// escaravelhos: um enxame rasteiro que corre pelo chão e morde várias vezes
PROJ.dtnScarabs = {
  life: 62, hits: 3, rehit: 12, noClash: true, pierce: true, w: 120, h: 52,
  hit: { dmg: 14, stun: 16, bstun: 8, kb: [150, 0], akb: [150, -220], stop: 3, h: 'low', fx: 'dtnScarabFx', sfx: 'dtnScarabS', chip: 2, g: 8, spell: 1 },
  init(M, P, F) { P.x = F.x + F.face * 60; P.y = -22; P.vx = F.face * 500; P.face = F.face; P.red = dtnIsRed(F); },
};
// a onda de areia do pouso, dos dois lados
PROJ.dtnSandWave = {
  life: 18, hits: 1, noClash: true, noReflect: true,
  hit: { dmg: 36, stun: 22, bstun: 12, kb: [240, -420], akb: [220, -440], stop: 6, h: 'low', fx: 'dtnSandFx', sfx: 'dtnSandS', chip: 4, g: 14, spell: 2 },
  init(M, P, F) { P.x = F.x; P.y = -6; P.face = F.face; P.red = dtnIsRed(F); },
  step(M, P) { P.r = 40 + P.t * 15; },
  box(P) { const r = P.r || 40; return [P.x - r, -66, r * 2, 66]; },
};
// o selo da Fúria: cobre o palco inteiro e não se bloqueia. Só quem está invulnerável escapa
PROJ.dtnFurySeal = {
  life: 8, hits: 1, noClash: true, noReflect: true,
  hit: { dmg: 30, stun: 40, bstun: 26, kb: [100, -200], akb: [100, -200], stop: 10, h: 'mid', fx: 'dtnSunFx', sfx: 'dtnGong', big: 2, unblock: true, cine: 'dtnFury' },
  init(M, P, F) { P.x = 0; P.y = -300; P.face = F.face; P.vx = F.face; },
  step() {},
  box() { return [-ARENA.half - 60, -1400, (ARENA.half + 60) * 2, 1420]; },
};

// quem cai no rito já paga em sangue: dois stacks de saída
function dtnRiteStacks(M, A) {
  A.dtnStacks = Math.min(DTN_STACK_MAX, A.dtnStacks + DTN_RITE_STACKS);
  emit(M, 'dtnStack', A, { n: A.dtnStacks, full: A.dtnStacks >= DTN_STACK_MAX });
}

Object.assign(MOVES.destiny, {
  SN: {
    name: 'Ankh Arremessada', s: 11, a: 3, r: 20, special: true, cd: 70,
    desc: 'No ouro, uma ankh reta e pesada. No sangue, ela procura o alvo e o acerto cura. Cada acerto soma uma ankh ou um stack.',
    anim: [[0, 'ready'], [5, 'dtnCastW', 'o'], [8, { p: 'dtnCastW', hip: [-18, -76] }], [10, { p: 'dtnCast', gh: 0.8 }, 'snap'], [14, { p: 'dtnCastOver', gh: 0.2 }, 'o'], [22, 'dtnCastEnd', 'sine'], [31, 'ready', 'sine']],
    script(M, F, O, f) {
      if (f !== 10) return;
      spawnProjectile(M, F, O, 'dtnAnkhShot', {});
      F.connected = true; // pode emendar
    },
    ev: [[4, 'dtnGather'], [10, 'dtnCastFx']],
    cancel: ['L1', 'LF', 'LD', 'LU', 'LB', 'K', 'KF', 'KD', 'KU', 'KB', 'H', 'HF', 'HU', 'X'], cw: [11, 28],
  },
  SF: {
    name: 'Travessia de Areia', s: 11, a: 4, r: 16, special: true, cd: 120, inv: [1, 14],
    desc: 'Vira areia, atravessa invulnerável e reaparece colado no oponente com um golpe de ankh.',
    anim: [[0, 'ready'], [3, { p: 'dtnFade', gh: 0.6 }, 'o'], [8, { p: 'dtnFade', vis: 0.08 }], [9, { p: 'dtnAppear', vis: 0.08 }, 'h'], [11, { p: 'dtnAppear', vis: 1, gh: 0.5 }, 'snap'], [15, 'dtnAppear'], [31, 'ready', 'sine']],
    hits: [{ f: 11, n: 4, seg: DTN_REACH, pad: 34, dmg: 44, stun: 24, bstun: 12, kb: [300, -160], akb: [300, -300], stop: 6, h: 'mid', fx: 'dtnSandFx', sfx: 'dtnSandS', g: 14, spell: 2 }],
    script(M, F, O, f) {
      if (f !== 8) return;
      const lim = dtnLim(), x0 = F.x, d = sgn(O.x - F.x) || F.face, gap = Math.abs(O.x - F.x) - DTN_WALK_GAP;
      F.x = clamp(F.x + d * clamp(gap, 0, DTN_WALK_RANGE), -lim, lim);
      F.vx = 0;
      faceOpponent(F, O);
      F.connected = true;
      emit(M, 'dtnSandWalk', F, { x0, x1: F.x, y0: F.y, red: dtnIsRed(F) });
    },
    ev: [[3, 'dtnSandGather']],
    cancel: ['L1', 'LF', 'LD', 'K', 'KF', 'SN', 'X'], cw: [14, 24],
  },
  SD: {
    name: 'Coluna de Hieróglifos', s: 12, a: 3, r: 22, special: true, cd: 240,
    desc: 'O chão acusa embaixo do oponente e a coluna sobe: prende por quase um segundo. Bloqueada, só o deixa lento.',
    anim: [[0, 'ready'], [6, 'dtnColW', 'o'], [12, { p: 'dtnCol', gh: 0.6 }, 'snap'], [18, { p: 'dtnCol', hip: [2, -96] }], [26, 'dtnColUp', 'sine'], [37, 'ready', 'sine']],
    script(M, F, O, f) {
      if (f !== 12) return;
      spawnProjectile(M, F, O, 'dtnColumn', {});
      F.connected = true;
    },
    ev: [[4, 'dtnGather'], [12, 'dtnGroundFx']],
    cancel: ['SN', 'SU', 'X'], cw: [14, 28],
  },
  SU: {
    name: 'Disco de Rá', s: 8, a: 6, r: 20, special: true, cd: 200, inv: [1, 11],
    desc: 'Anti-aéreo: invulnerável na subida, o disco solar sobe em arco e lança quem estiver no caminho.',
    anim: [[0, 'ready'], [3, { p: 'dtnDiscW', sq: 0.96 }, 'o'], [8, { p: 'dtnDisc', gh: 0.8, sq: 1.05 }, 'snap'], [14, { p: 'dtnDisc', sq: 1.02 }], [24, 'dtnDiscHold', 'sine'], [34, 'ready', 'sine']],
    hits: [{ f: 8, n: 6, seg: DTN_REACH, pad: 36, dmg: 44, stun: 28, bstun: 12, kb: [70, -900], akb: [70, -900], stop: 7, h: 'high', fx: 'dtnSunFx', sfx: 'dtnSunS', big: 1, g: 16, spell: 2 }],
    script(M, F, O, f) {
      if (f !== 8) return;
      spawnProjectile(M, F, O, 'dtnDisc', {});
      F.connected = true;
    },
    ev: [[2, 'dtnGather'], [8, 'dtnDiscFx']],
    cancel: ['SN', 'L1', 'K', 'X'], cw: [12, 28],
  },
  SB: {
    name: 'Balança de Maat', s: 8, a: 4, r: 15, special: true, cd: 300,
    desc: 'A balança pesa o que vier: absorve golpes e projéteis. No ouro cada peso vira ankh; no sangue, vira vida.',
    anim: [[0, 'ready'], [5, 'dtnWeighW', 'o'], [8, { p: 'dtnWeigh', gh: 0.5 }, 'snap'], [15, { p: 'dtnWeigh', hip: [-2, -92] }], [20, 'dtnWeighEnd', 'sine'], [27, 'ready', 'sine']],
    script(M, F, O, f) {
      if (f !== 8) return;
      F.dtnScale = { t: DTN_SCALE_LIFE, hp: DTN_SCALE_HP };
      F.connected = true;
      emit(M, 'dtnScaleOn', F, { red: dtnIsRed(F) });
    },
    ev: [[3, 'dtnChant']],
    cancel: ['L1', 'LF', 'K', 'KF', 'H', 'SN', 'SD', 'SU', 'X'], cw: [9, 22],
  },

  // ---------- no ar ----------
  JS: {
    name: 'Ankh em Mergulho', s: 8, a: 3, r: 14, air: true, special: true, landLag: 7, cd: 60,
    desc: 'A ankh sai em diagonal para baixo e o corpo ganha um pouco de altura.',
    anim: [[0, 'dtnFallAir'], [4, 'dtnAirCastW', 'o'], [8, { p: 'dtnAirCast', gh: 0.7 }, 'snap'], [13, 'dtnAirCast'], [25, 'dtnFallAir', 'sine']],
    impulse: [[8, -220]],
    script(M, F, O, f) { if (f === 8) spawnProjectile(M, F, O, 'dtnAnkhShot', { ang: 26 }); },
    ev: [[3, 'dtnGather'], [8, 'dtnCastFx']],
    cancel: ['JSD'], cw: [8, 20], whiffCancel: true,
  },
  JSD: {
    name: 'Queda do Falcão', s: 7, a: 22, r: 8, air: true, special: true, landEnds: true, landLag: 10, hitBounce: [180, 760],
    desc: 'Mergulha com a ankh monumental à frente; no pouso, areia corre pelo chão para os dois lados.',
    anim: [[0, 'dtnFallAir'], [4, 'dtnDiveW', 'o'], [7, { p: 'dtnDive', gh: 1 }, 'snap'], [29, { p: 'dtnDive', gh: 0.8 }], [37, 'dtnFallAir', 'sine']],
    impulse: [[7, 1500, 280]],
    hits: [{ f: 7, n: 22, seg: [DTN_REACH, ['hip', 'neck']], pad: 26, dmg: 52, stun: 26, bstun: 14, kb: [140, -420], akb: [120, 900], gb: true, stop: 8, h: 'high', fx: 'dtnAnkhBig', sfx: 'dtnAnkhB', big: 1, g: 20, spell: 2 }],
    ev: [[4, 'dtnSandGather']],
    onLand(M, F, O) { spawnProjectile(M, F, O, 'dtnSandWave', {}); emit(M, 'dtnSandLand', F, { px: F.x, red: dtnIsRed(F) }); },
  },

  // ---------- 1º supremo: a transformação ----------
  // a chamada é a própria cena: o tempo para, o coração é pesado, o ouro racha e a cor vira. Depois a serpente de sangue vai
  // longe: se pegar, abre o rito. Com ou sem acerto, ele fica no Lado Vermelho
  X: {
    name: 'Pesagem do Coração', super: true, special: true, freeze: 64, s: 66, a: 6, r: 26,
    desc: 'Pesa o próprio coração, o ouro racha e ele entra no Lado Vermelho, com ou sem acerto. As ankhs de ouro viram stacks. Se a serpente pegar, abre o Rito de Sangue.',
    anim: [[0, 'ready'], [12, { p: 'dtnXW', gh: 0.2 }, 'o'], [34, { p: 'dtnXUp', gh: 0.3 }, 'sine'], [44, { p: 'dtnXTurn', gh: 1 }, 'snap'], [52, 'dtnXTurn'], [60, { p: 'dtnXReady', gh: 0.3 }, 'o'], [66, { p: 'dtnXCast', gh: 1 }, 'snap'], [72, 'dtnXCast'], [84, { p: 'dtnXCast', pl: 90, gh: 0 }, 'o'], [98, 'ready', 'sine']],
    vel: [[0, 0], [62, 0], [64, 200], [68, 0]],
    hits: [{ f: 66, n: 6, seg: DTN_REACH, pad: 34, dmg: 28, stun: 40, bstun: 26, kb: [100, -200], stop: 10, h: 'mid', fx: 'dtnBloodFx', sfx: 'dtnBloodB', chip: 26, g: 56, big: 2, cine: 'dtnBloodRite', onHit: dtnRiteStacks }],
    script(M, F, O, f) { if (f === DTN_X_TURN) dtnTurnRed(M, F); },
    ev: [[2, 'dtnTurnCall'], [18, 'dtnTurnWeigh'], [54, 'dtnTurnRain']],
  },
  // ---------- 2º supremo: Fúria dos Deuses ----------
  XF: {
    name: 'Fúria dos Deuses', super: true, special: true, freeze: 72, s: DTN_XF_SEAL, a: 6, r: 30, inv: [1, 84],
    desc: 'Só no Lado Vermelho, com os stacks cheios. Gasta os stacks: o panteão se ergue, cada deus golpeia e o disco solar cai sobre o oponente. Cobre o palco, não se bloqueia e encerra a forma.',
    anim: [[0, 'ready'], [16, { p: 'dtnFuryCall', gh: 0.2 }, 'o'], [44, { p: 'dtnFuryCall', hd: 18 }, 'sine'], [66, { p: 'dtnFuryHigh', gh: 0.6 }, 'o'], [74, { p: 'dtnFuryHigh', gh: 1 }, 'snap'], [80, 'dtnFuryHigh'], [94, { p: 'dtnFuryDown', gh: 0.3 }, 'o'], [110, 'ready', 'sine']],
    script(M, F, O, f) {
      if (f === 1) emit(M, 'dtnFuryCall', F, {});
      if (f !== DTN_XF_SEAL) return;
      spawnProjectile(M, F, O, 'dtnFurySeal', {});
      emit(M, 'dtnFuryFall', F, { target: O.slot });
    },
  },
});

CHAR_DEFS.destiny.anims['cine.dtnBloodRite'] = {
  k: [
    [0, { p: 'dtnXCast', glow: 1 }], [10, { p: 'dtnRiteL', pl: 60 }, 'o'],
    [18, { p: 'dtnRiteL', gh: 0.8 }, 'snap'], [46, { p: 'dtnRiteR', gh: 0.8 }, 'o'], [76, { p: 'dtnRiteL', gh: 0.8 }, 'o'], [106, { p: 'dtnRiteR', gh: 0.8 }, 'o'],
    [136, { p: 'dtnOpen2', glow: 1 }, 'o'], [170, { p: 'dtnJudge', glow: 1 }, 'sine'], [188, { p: 'dtnJudge', hF: [50, -30], hB: [-50, 12] }, 'sine'],
    [198, { p: 'dtnRiteCrush', gh: 1 }, 'snap'], [212, { p: 'dtnRiteCrush', gh: 0.1 }], [240, { p: 'ready', glow: 0.4 }, 'sine'],
  ],
  blend: 2,
};
// o rito: o céu fica vermelho e cada ankh de sangue crava no oponente; o coração dele sai do peito, vai para a balança, pesa
// mais que a pena e é esmagado
CINE.dtnBloodRite = {
  len: 240, aAnim: 'cine.dtnBloodRite',
  vAnim: [[0, 'cineHit'], [8, 'dtnHeld'], [18, 'cineHit'], [24, 'dtnHeld'], [48, 'cineHit'], [54, 'dtnHeld'], [78, 'cineHit'], [84, 'dtnHeld'], [108, 'cineHit'], [114, 'dtnHeld'], [140, 'cineSpin'], [152, 'dtnHeld']],
  setup(M, A, D) {
    const f = A.face, lim = ARENA.half - ARENA.wallPad - 70, ax = clamp(A.x, -lim + 280, lim - 280), vx = ax + f * 250;
    return {
      a: [[0, A.x, 0], [10, ax, 0], [130, ax, -20, 'sine'], [190, ax, -60, 'sine'], [198, ax, 0, 'i2'], [240, ax, 0]],
      v: [[0, D.x, D.y], [10, vx, -50, 'o'], [18, vx, -50], [22, vx + f * 20, -74, 'o'], [48, vx, -90], [52, vx - f * 20, -116, 'o'], [78, vx, -130], [82, vx + f * 16, -156, 'o'], [108, vx, -170], [112, vx - f * 14, -196, 'o'], [140, vx, -220], [190, vx, -300, 'sine'], [198, vx, 0, 'i2'], [240, vx, 0]],
    };
  },
  events: [
    [2, 'dtnRiteOpen'],
    [16, 'dtnRiteStake', { i: 0 }], [18, 'dmg', { dmg: 30, fx: 'dtnBloodFx', sfx: 'dtnBloodS', big: 1, ls: 0.3 }],
    [46, 'dtnRiteStake', { i: 1 }], [48, 'dmg', { dmg: 32, fx: 'dtnBloodFx', sfx: 'dtnBloodS', big: 1, ls: 0.3 }],
    [76, 'dtnRiteStake', { i: 2 }], [78, 'dmg', { dmg: 34, fx: 'dtnBloodFx', sfx: 'dtnBloodS', big: 1, ls: 0.3 }],
    [106, 'dtnRiteStake', { i: 3 }], [108, 'dmg', { dmg: 36, fx: 'dtnBloodBig', sfx: 'dtnBloodB', big: 1, ls: 0.3 }],
    [138, 'dtnRiteHeart'], [140, 'dmg', { dmg: 40, fx: 'dtnBloodBig', sfx: 'dtnHeartS', big: 2, ls: 0.3 }],
    [170, 'dtnRiteScale'], [198, 'dtnRiteCrush'], [228, 'dtnRiteFade'],
  ],
  final: { f: 198, impact: DTN_IMPACT_RED, hit: { dmg: 62, stun: 44, kb: [220, 900], gb: true, stop: 18, h: 'mid', fx: 'dtnBloodHuge', sfx: 'dtnBoom', big: 2 } },
  cam: [[0, 'victim', 1.15], [14, 'mid', 0.9], [136, 'mid', 0.84], [170, 'mid', 0.74], [190, 'victim', 0.96], [200, 'victim', 1.2], [216, 'mid', 1]],
};

CHAR_DEFS.destiny.anims['cine.dtnFury'] = {
  k: [
    [0, { p: 'dtnFuryHigh', gh: 0.4 }], [24, { p: 'dtnFuryCall', glow: 1 }, 'o'], [50, { p: 'dtnFuryHigh', hd: -34 }, 'sine'],
    [120, { p: 'dtnFuryHigh', hF: [56, -60], hB: [-30, -74] }, 'sine'], [190, { p: 'dtnFuryHigh', hF: [30, -74], hB: [-56, -60] }, 'sine'], [246, { p: 'dtnFuryHigh', sq: 1.05 }, 'sine'],
    [340, { p: 'dtnFuryHigh', hd: -38, sq: 1.08 }, 'sine'], [372, { p: 'dtnFuryDown', gh: 1 }, 'snap'], [392, { p: 'dtnFuryDown', gh: 0.2 }], [440, { p: 'dtnLand', glow: 0.8 }, 'sine'], [456, { p: 'ready', glow: 0.5 }, 'sine'],
  ],
  blend: 2,
};
// A cinemática maior do jogo: o céu vira noite dourada, o chão se abre em colunas e seis deuses se erguem, cada um com o seu
// golpe. Rá por último: o disco solar se solta do céu e cai sobre o oponente. O ouro vira sangue no instante da queda
CINE.dtnFury = {
  len: 456, aAnim: 'cine.dtnFury',
  vAnim: [[0, 'cineHit'], [12, 'dtnHeld'], [58, 'cineHit'], [66, 'dtnHeld'], [102, 'cineSpin'], [116, 'dtnHeld'], [146, 'cineHit'], [154, 'dtnHeld'], [190, 'cineHit'], [198, 'dtnHeld'], [234, 'cineSpin'], [248, 'dtnHeld'], [282, 'cineHit'], [292, 'dtnHeld']],
  setup(M, A, D) {
    const f = A.face, lim = ARENA.half - ARENA.wallPad - 70, ax = clamp(A.x, -lim + 300, lim - 300), vx = ax + f * 300;
    return {
      a: [[0, A.x, 0], [30, ax - f * 40, -60, 'o'], [246, ax - f * 40, -150, 'sine'], [340, ax - f * 40, -190, 'sine'], [372, ax - f * 40, 0, 'i2'], [456, ax - f * 40, 0]],
      v: [[0, D.x, D.y], [24, vx, -120, 'o'], [58, vx, -130], [62, vx + f * 40, -150, 'o'], [102, vx, -170], [108, vx - f * 50, -210, 'o'], [146, vx, -190], [150, vx + f * 30, -170, 'o'], [190, vx, -210], [194, vx - f * 20, -240, 'o'], [234, vx, -280], [282, vx, -340, 'sine'], [290, vx + f * 20, -320, 'o'], [340, vx, -300], [372, vx, 0, 'i2'], [456, vx, 0]],
    };
  },
  events: [
    [2, 'dtnFuryOpen'], [12, 'dtnFuryRain', { n: 8 }],
    [26, 'dtnGod', { kind: 'anubis', side: -1 }], [58, 'dmg', { dmg: 30, fx: 'dtnAnkhBig', sfx: 'dtnAnkhB', big: 1 }], [58, 'dtnGodHit', { kind: 'anubis' }],
    [60, 'dtnFuryRain', { n: 8 }],
    [70, 'dtnGod', { kind: 'horus', side: 1 }], [102, 'dmg', { dmg: 32, fx: 'dtnAnkhBig', sfx: 'dtnAnkhB', big: 1 }], [102, 'dtnGodHit', { kind: 'horus' }],
    [110, 'dtnFuryRain', { n: 10 }],
    [114, 'dtnGod', { kind: 'sekhmet', side: -1 }], [146, 'dmg', { dmg: 34, fx: 'dtnSandFx', sfx: 'dtnSandS', big: 1 }], [146, 'dtnGodHit', { kind: 'sekhmet' }],
    [158, 'dtnGod', { kind: 'thoth', side: 1 }], [190, 'dmg', { dmg: 36, fx: 'dtnEyeFx', sfx: 'dtnAnkhB', big: 1 }], [190, 'dtnGodHit', { kind: 'thoth' }],
    [170, 'dtnFuryRain', { n: 10 }],
    [202, 'dtnGod', { kind: 'isis', side: -1 }], [234, 'dmg', { dmg: 38, fx: 'dtnAnkhBig', sfx: 'dtnAnkhB', big: 1 }], [234, 'dtnGodHit', { kind: 'isis' }],
    [230, 'dtnFuryRain', { n: 12 }],
    [246, 'dtnGod', { kind: 'ra', side: 0 }], [282, 'dmg', { dmg: 48, fx: 'dtnSunFx', sfx: 'dtnSunS', big: 2 }], [282, 'dtnGodHit', { kind: 'ra' }],
    [296, 'dtnFurySun'], [300, 'dtnFuryRain', { n: 16 }], [330, 'dtnFuryRain', { n: 16, red: true }], [344, 'dtnFuryBlood'], [356, 'dtnFuryRain', { n: 18, red: true }],
    [372, 'dtnFuryImpact'], [400, 'dtnFuryAsh'], [440, 'dtnFuryFade'],
  ],
  final: { f: 372, impact: DTN_IMPACT_RED, hit: { dmg: 130, stun: 50, kb: [260, 1000], gb: true, stop: 22, h: 'mid', fx: 'dtnBloodHuge', sfx: 'dtnBoom', big: 2 } },
  cam: [[0, 'attacker', 1.25], [28, 'mid', 0.7], [280, 'mid', 0.66], [320, 'mid', 0.6], [356, 'victim', 0.76], [374, 'victim', 1.15], [410, 'mid', 0.84]],
};
