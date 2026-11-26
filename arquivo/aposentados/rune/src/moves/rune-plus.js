// Direções, defesa e combate aéreo do Lutador Rúnico.
'use strict';

Object.assign(MOVES.rune, {
  LF: {
    name: 'Passo da Runa', s: 6, a: 3, r: 13,
    anim: [[0, 'ready'], [3, { p: 'ruBrace', hip: [-16, -62] }, 'o'], [6, { p: 'ruJab', hip: [20, -68], gh: 0.8, glow: 0.8 }, 'snap'], [9, { gh: 0.2 }], [22, { p: 'ready', gh: 0 }, 'sine']],
    vel: [[0, 0], [3, 540], [7, 160], [10, 0]],
    hits: [{ f: 6, n: 3, seg: RU_ARM, pad: 21, dmg: 36, stun: 20, bstun: 11, kb: [200, 0], stop: 4, h: 'mid', fx: 'runeHit', sfx: 'runeHit' }],
    ev: [[5, 'runeRush']], cancel: ['S', 'X'], cw: [6, 17],
  },
  LD: {
    name: 'Punho Rasante', s: 6, a: 3, r: 13,
    anim: [[0, 'ready'], [3, { p: 'crouch', hip: [-16, -44] }, 'o'], [6, { p: 'ruSlam', hF: [82, 42], gh: 0.6 }, 'snap'], [9, { gh: 0.2 }], [22, { p: 'ready', gh: 0 }, 'sine']],
    vel: [[0, 0], [3, 200], [7, 0]],
    hits: [{ f: 6, n: 3, seg: RU_ARM, pad: 21, dmg: 34, stun: 20, bstun: 11, kb: [150, 0], stop: 4, h: 'low', fx: 'runeHit', sfx: 'runeHit' }],
    cancel: ['S', 'X'], cw: [6, 17],
  },
  LU: {
    name: 'Traço do Céu', s: 6, a: 4, r: 14,
    anim: [[0, 'ready'], [3, { p: 'ruBrace', hip: [-12, -50], hF: [8, 26] }, 'o'], [6, { p: 'ruUpper', hF: [64, -35], gh: 0.8, glow: 0.8 }, 'snap'], [10, { p: 'ruUpper', gh: 0.3 }], [24, { p: 'ready', gh: 0 }, 'sine']],
    vel: [[0, 0], [3, 230], [7, 0]],
    hits: [{ f: 6, n: 4, seg: RU_ARM, pad: 25, dmg: 36, stun: 24, bstun: 11, kb: [70, -560], akb: [70, -620], floaty: 0.6, stop: 4, h: 'high', fx: 'runeHit', sfx: 'runeHit' }],
    cancel: ['S', 'X'], cw: [6, 19],
  },
  LB: {
    name: 'Vínculo de Retorno', s: 6, a: 4, r: 14,
    anim: [[0, 'ready'], [3, { p: 'ruCast', hF: [48, -20] }, 'o'], [6, { p: 'ruHook', hF: [72, -22], gh: 0.7, glow: 0.8 }, 'snap'], [10, { p: 'ruBrace', gh: 0.3 }], [24, { p: 'ready', gh: 0 }, 'sine']],
    hits: [{ f: 6, n: 4, seg: RU_ARM, pad: 24, dmg: 34, stun: 22, bstun: 11, kb: [-200, 0], pullTo: 85, stop: 4, h: 'mid', fx: 'runeHit', sfx: 'runeHit' }],
    cancel: ['S', 'X'], cw: [6, 19],
  },
  HD: {
    name: 'Punho da Fundação', s: 15, a: 5, r: 22,
    anim: [[0, 'ready'], [8, { p: 'ruRise', hF: [30, -72], hB: [-30, -48], glow: 0.8 }, 'o'], [15, { p: 'ruSlam', gh: 1, glow: 1 }, 'snap'], [20, { gh: 0.3 }], [42, { p: 'ready', gh: 0 }, 'sine']],
    hits: [{ f: 15, n: 5, seg: RU_ARM, pad: 28, dmg: 74, stun: 24, bstun: 14, kb: [200, -200], kd: true, stop: 8, h: 'low', fx: 'runeHitBig', sfx: 'runeHit', big: 1 }],
    ev: [[15, 'runeFinish']], cancel: ['S', 'X'], cw: [15, 30],
  },
  HB: {
    name: 'Espiral de Pedra', s: 13, a: 5, r: 20,
    anim: [[0, 'ready'], [7, { p: 'ruBrace', turn: 0.4, glow: 0.7 }, 'o'], [13, { p: 'ruHook', turn: 1, gh: 0.9, glow: 1 }, 'snap'], [18, { p: 'ruHook', turn: 1.2, gh: 0.3 }], [38, { p: 'ready', turn: 2, gh: 0 }, 'sine']],
    hits: [{ f: 13, n: 5, seg: [['eF', 'hF'], ['eB', 'hB']], pad: 26, dmg: 76, stun: 25, bstun: 15, kb: [620, -160], stop: 8, h: 'mid', fx: 'runeHitBig', sfx: 'runeHit', big: 1 }],
    ev: [[13, 'runeGuard']], cancel: ['S', 'X'], cw: [13, 28],
  },
  KF: {
    name: 'Chute do Caminho', s: 8, a: 4, r: 15,
    anim: [[0, 'ready'], [4, { p: 'ruKnee', hip: [-8, -80] }, 'o'], [8, { p: 'ruKick', hip: [12, -80], gh: 0.8, glow: 0.7 }, 'snap'], [12, { gh: 0.2 }], [27, { p: 'ready', gh: 0 }, 'sine']],
    vel: [[0, 0], [4, 600], [9, 160], [12, 0]],
    hits: [{ f: 8, n: 4, seg: RU_LEG, pad: 23, dmg: 50, stun: 21, bstun: 12, kb: [240, 0], stop: 5, h: 'mid', fx: 'runeHit', sfx: 'runeHit' }],
    cancel: ['S', 'X'], cw: [8, 21],
  },
  KU: {
    name: 'Chute do Zênite', s: 8, a: 5, r: 16,
    anim: [[0, 'ready'], [4, { p: 'ruKnee', hip: [-8, -72] }, 'o'], [8, { p: 'ruHighKick', fF: [68, -96], gh: 0.8, glow: 0.8 }, 'snap'], [12, { p: 'ruHighKick', gh: 0.3 }], [29, { p: 'ready', gh: 0 }, 'sine']],
    hits: [{ f: 8, n: 5, seg: RU_LEG, pad: 27, dmg: 48, stun: 30, bstun: 12, kb: [60, -780], akb: [60, -820], floaty: 0.6, stop: 6, h: 'mid', fx: 'runeHitBig', sfx: 'runeHit', big: 1, jp: 0 }],
    jc: true, cancel: ['S', 'X'], cw: [8, 22],
  },
  KB: {
    name: 'Gancho do Retorno', s: 8, a: 5, r: 16,
    anim: [[0, 'ready'], [4, { p: 'ruKnee', turn: 0.3 }, 'o'], [8, { p: 'ruKick', turn: 0, gh: 0.8, glow: 0.7 }, 'snap'], [13, { gh: 0.2 }], [29, { p: 'ready', turn: 0, gh: 0 }, 'sine']],
    hits: [{ f: 8, n: 5, seg: RU_LEG, pad: 24, dmg: 46, stun: 23, bstun: 12, kb: [-180, 0], pullTo: 85, stop: 5, h: 'mid', fx: 'runeHit', sfx: 'runeHit' }],
    cancel: ['S', 'X'], cw: [8, 22],
  },
  SB: {
    name: 'Guarda do Guardião', s: 5, a: 18, r: 17, special: true,
    anim: [[0, 'ready'], [5, { p: 'ruBrace', glow: 1, gh: 0.5 }, 'snap'], [23, { p: 'ruBrace', glow: 0.6, gh: 0 }], [40, 'ready', 'sine']],
    reflect: [5, 23], reflectBox: [-15, -210, 175, 210], armor: [5, 18],
    ev: [[5, 'runeGuard']],
  },
  JS: {
    name: 'Glifo em Voo', s: 10, a: 2, r: 17, air: true, special: true, landLag: 8,
    anim: [[0, 'ruAir'], [5, { p: 'ruAir', hF: [4, -16], glow: 0.7 }, 'o'], [10, { p: 'ruCast', hip: [0, -90], fF: [22, -34], fB: [-22, -24], gh: 0.7 }, 'snap'], [15, { gh: 0.2 }], [29, { p: 'ruAir', gh: 0 }, 'sine']],
    proj: [[10, 'runeBolt']], ev: [[10, 'runeCast']],
  },
  JLD: {
    name: 'Punho Descendente', s: 5, a: 4, r: 12, air: true, landLag: 5,
    anim: [[0, 'ruAir'], [3, { p: 'ruAir', hF: [0, -32] }, 'o'], [5, { p: 'ruSlam', hip: [0, -88], hF: [68, 50], fF: [20, -40], fB: [-20, -20], gh: 0.6 }, 'snap'], [9, { gh: 0.2 }], [21, { p: 'ruAir', gh: 0 }, 'sine']],
    hits: [{ f: 5, n: 4, seg: RU_ARM, pad: 22, dmg: 36, stun: 18, kb: [170, -100], akb: [150, 300], stop: 4, h: 'high', fx: 'runeHit', sfx: 'runeHit' }],
  },
  JHD: {
    name: 'Meteoro Rúnico', s: 9, a: 14, r: 13, air: true, landEnds: true, landLag: 10,
    anim: [[0, 'ruAir'], [6, { p: 'ruRise', hF: [26, -70], glow: 0.8 }, 'o'], [9, { p: 'ruSlam', hip: [0, -88], hF: [66, 64], fF: [-20, -40], fB: [-40, -30], gh: 1 }, 'snap'], [23, { gh: 0.3 }], [36, { p: 'ruAir', gh: 0 }, 'sine']],
    impulse: [[9, 1500, 100]],
    hits: [{ f: 9, n: 14, seg: RU_ARM, pad: 26, dmg: 65, stun: 24, kb: [180, -250], akb: [160, 1000], gb: true, stop: 8, h: 'high', fx: 'runeHitBig', sfx: 'runeHit', big: 1 }],
    onLand(M, F) { emit(M, 'mvfx', F, { name: 'runeLand', o: {}, mv: 'JHD' }); },
  },
  JKD: {
    name: 'Pisão da Terra', s: 6, a: 13, r: 12, air: true, landEnds: true, landLag: 8,
    anim: [[0, 'ruAir'], [4, 'tuck', 'o'], [6, { p: 'ruKick', hip: [0, -88], fF: [60, 30], fB: [-20, -40], gh: 0.8 }, 'snap'], [19, { gh: 0.3 }], [31, { p: 'ruAir', gh: 0 }, 'sine']],
    impulse: [[6, 1300, 120]], hitBounce: [60, 850],
    hits: [{ f: 6, n: 13, seg: RU_LEG, pad: 23, dmg: 42, stun: 22, kb: [160, -100], akb: [120, 500], stop: 5, h: 'high', fx: 'runeHit', sfx: 'runeHit' }],
  },
  JSD: {
    name: 'Runa Cadente', s: 9, a: 2, r: 17, air: true, special: true, landLag: 8,
    anim: [[0, 'ruAir'], [5, { p: 'ruAir', hF: [0, -20], glow: 0.7 }, 'o'], [9, { p: 'ruSlam', hip: [0, -88], fF: [20, -40], fB: [-20, -20], gh: 0.8 }, 'snap'], [14, { gh: 0.2 }], [28, { p: 'ruAir', gh: 0 }, 'sine']],
    proj: [[9, 'runeBolt', { down: true }]], ev: [[9, 'runeCast']],
  },
  LC: {
    name: 'Escritura dos Punhos', s: 3, a: 24, r: 18, multi: true,
    anim: [[0, 'ready'], [2, 'ruBrace', 'o'], [3, { p: 'ruJab', gh: 0.8 }, 'snap'], [7, 'ruBrace', 'o'],
      [9, { p: 'ruCross', gh: 0.8 }, 'snap'], [13, 'ruBrace', 'o'], [15, { p: 'ruHook', gh: 0.8 }, 'snap'],
      [19, { p: 'ruBrace', glow: 1 }, 'o'], [23, { p: 'ruSmash', glow: 1, gh: 1 }, 'snap'],
      [27, { p: 'ruSmash', gh: 0.3 }], [45, { p: 'ready', gh: 0 }, 'sine']],
    script(M, F, O, f) { if (f < 23) chaseTo(F, O, 80, 420); },
    hits: [
      { f: 3, n: 3, seg: RU_ARM, pad: 25, dmg: 20, stun: 24, kb: [60, 0], stop: 3, h: 'mid', fx: 'runeHit', sfx: 'runeHit' },
      { f: 9, n: 3, seg: RU_ARM, pad: 25, dmg: 22, stun: 24, kb: [60, 0], stop: 3, h: 'mid', fx: 'runeHit', sfx: 'runeHit' },
      { f: 15, n: 3, seg: RU_ARM, pad: 25, dmg: 24, stun: 25, kb: [60, 0], stop: 3, h: 'mid', fx: 'runeHit', sfx: 'runeHit' },
      { f: 23, n: 4, seg: RU_ARM, pad: 28, dmg: 50, stun: 34, kb: [760, -260], wb: true, stop: 10, h: 'mid', fx: 'runeHitHuge', sfx: 'runeBurst', big: 2 },
    ],
    ev: [[23, 'runeFinish']], cancel: ['X'], cw: [25, 36],
  },
});
