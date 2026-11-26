// Telecinético — especiais, Mão Fantasma, Queda Telecinética, o supremo Três Mãos e os projéteis próprios.
// Pinça de Força (S): a mão salta, pega no ar o projétil que vem e o segura; sem projétil, agarra quem
// estiver ao alcance e o traz para perto. Empurrão Mental (→ S): duas palmadas avançando, a última arremessa.
// Peso Invisível (↓ S): a mão desce do céu em cima do oponente e o crava no chão. Mão que Levanta (↑ S): a
// garra pega quem pula e o sobe preso, antes de lançá-lo. Desarme Mental (← S): a mão voa até a mão do
// oponente e volta com a arma. No ar: a mão inteira voa em diagonal (Mão Fantasma) ou o corpo mergulha atrás
// dela (Queda Telecinética). Nos três últimos a própria mão espectral é o projétil: a vista prende o
// seguidor nele (draw-telekinetic.js), então nunca há duas mãos na tela fora do supremo.
'use strict';

Object.assign(CHAR_DEFS.telekinetic.poses, tkPoses({
  // pinça: os dedos da mão real se fecham no ar e a mão espectral vai até lá
  tkPinchW: { hip: [-6, -84], ln: -6, hd: -2, hF: [12, -36], hB: [-14, 6], fF: [26, 0], fB: [-30, 0], pl: 48, pa: -44, aux: 0, glow: 0.3 },
  tkPinch: { hip: [12, -80], ln: 14, hd: -8, hF: [56, -18], hB: [-22, 14], fF: [50, 0], fB: [-36, 0], pl: 172, pa: -2, aux: 3, glow: 1 },
  tkPinchBack: { hip: [-6, -84], ln: -8, hd: -2, hF: [30, -32], hB: [-10, 8], fF: [28, 0], fB: [-30, 0], pl: 66, pa: -4, aux: 3, glow: 0.5 },
  // empurrão: dois passos, duas palmadas abertas
  tkShoveW: { hip: [-14, -80], ln: -8, hd: 0, hF: [6, -26], hB: [-4, -4], fF: [30, 0], fB: [-44, 0], pl: 42, pa: 170, aux: 4, glow: 0.5 },
  tkShove1: { hip: [18, -76], ln: 18, hd: -6, hF: [56, -18], hB: [-22, 16], fF: [66, 0], fB: [-44, 0], pl: 96, pa: -2, aux: 4, glow: 0.8 },
  tkShove2W: { hip: [10, -78], ln: 4, hd: -2, hF: [16, -26], hB: [-4, -6], fF: [58, 0], fB: [-40, 0], pl: 54, pa: 150, aux: 4, glow: 0.8 },
  tkShove2: { hip: [30, -70], ln: 26, hd: -10, hF: [58, -12], hB: [24, -8], fF: [86, 0], fB: [-46, 0], pl: 132, pa: 0, aux: 4, glow: 1 },
  // peso invisível: as duas mãos sobem e descem juntas, pressionando o ar
  tkPressW: { hip: [-4, -90], ln: -10, hd: -16, hF: [24, -60], hB: [-6, -60], fF: [24, 0], fB: [-28, 0], glow: 0.7 },
  tkPress: { hip: [8, -60], ln: 24, hd: 8, hF: [48, 26], hB: [26, 30], fF: [46, 0], fB: [-40, 0], glow: 1 },
  // mão que levanta: agacha, a garra sobe por baixo do oponente
  tkLiftW: { hip: [-4, -58], ln: 20, hd: -2, hF: [26, 28], hB: [-6, 28], fF: [38, 0], fB: [-40, 0], pl: 54, pa: 44, aux: 2, glow: 0.5 },
  tkLift1: { hip: [4, -74], ln: 8, hd: -12, hF: [46, -14], hB: [-12, 20], fF: [34, 0], fB: [-36, 0], pl: 112, pa: -36, aux: 2, glow: 0.9 },
  tkLift2: { hip: [2, -86], ln: -4, hd: -20, hF: [38, -40], hB: [-14, 16], fF: [30, 0], fB: [-28, 0], pl: 140, pa: -62, aux: 2, glow: 1 },
  tkLift3: { hip: [0, -92], ln: -12, hd: -26, hF: [18, -60], hB: [-20, 8], fF: [24, -6], fB: [-22, 0], pl: 150, pa: -80, aux: 4, glow: 1 },
  // desarme: a mão de trás cruza o corpo, a da frente estica e o pulso gira, arrancando
  tkRipW: { hip: [-10, -82], ln: -8, hd: -2, hF: [8, -30], hB: [14, -8], fF: [26, 0], fB: [-36, 0], pl: 40, pa: 170, aux: 0, glow: 0.5 },
  tkRip: { hip: [12, -78], ln: 16, hd: -10, hF: [58, -22], hB: [-20, 14], fF: [50, 0], fB: [-38, 0], pl: 150, pa: -4, aux: 2, glow: 1 },
  tkRipBack: { hip: [-12, -84], ln: -14, hd: 4, hF: [24, -38], hB: [-18, 10], fF: [24, 0], fB: [-40, 0], pl: 74, pa: -30, aux: 3, glow: 0.8 },
  // no ar: a mão salta do corpo (fantasma) e o mergulho de cabeça atrás dela
  tkPhantomW: { hip: [0, -88], ln: -16, hd: -6, hF: [6, -40], hB: [-18, 8], fF: [16, -30], fB: [-14, -18], glow: 0.7 },
  tkPhantom: { hip: [0, -88], ln: 22, hd: 6, hF: [52, 12], hB: [-20, 10], fF: [14, -34], fB: [-24, -16], glow: 1 },
  tkDiveW: { hip: [0, -92], ln: -14, hd: -8, hF: [14, -50], hB: [-14, -30], fF: [10, -48], fB: [-14, -36], pl: 72, pa: -70, aux: 1, glow: 0.7 },
  tkDive: { hip: [0, -86], ln: 44, hd: 2, hF: [44, 28], hB: [8, 34], fF: [-12, -54], fB: [-30, -44], pl: 88, pa: 58, aux: 1, glow: 1 },
  // supremo: chama, ergue as duas mãos, rege a torção e crava
  tkXW: { hip: [-14, -78], ln: -10, hd: -2, hF: [-10, -32], hB: [12, -2], fF: [30, 0], fB: [-46, 0], pl: 56, pa: 168, aux: 2, glow: 1 },
  tkXStrike: { hip: [20, -70], ln: 22, hd: -8, hF: [58, -14], hB: [-24, 20], fF: [70, 0], fB: [-50, 0], pl: 250, pa: 0, aux: 2, glow: 1 },
  tkXHold: { hip: [-4, -88], ln: -10, hd: -16, hF: [42, -48], hB: [-34, -48], fF: [28, 0], fB: [-28, 0], glow: 1 },
  tkXTwistA: { hip: [2, -86], ln: -6, hd: -14, hF: [52, -30], hB: [-20, -56], fF: [28, 0], fB: [-28, 0], glow: 1 },
  tkXTwistB: { hip: [-6, -86], ln: -12, hd: -18, hF: [20, -58], hB: [-46, -26], fF: [28, 0], fB: [-28, 0], glow: 1 },
  tkXRaise: { hip: [0, -92], ln: -14, hd: -26, hF: [24, -60], hB: [-14, -60], fF: [24, -4], fB: [-26, 0], glow: 1 },
  tkXSlam: { hip: [10, -56], ln: 32, hd: 8, hF: [48, 30], hB: [28, 32], fF: [50, 0], fB: [-44, 0], glow: 1 },
}));

// ---------- projéteis próprios ----------
// a arma roubada: flutua presa na mão e sai pelo próximo leve, chute ou pesado, com dano fixo
PROJ.telekineticBlade = {
  life: 44, hits: 1, w: 120, h: 34, noClash: true, noReflect: true,
  hit: { dmg: 70, stun: 24, bstun: 14, kb: [420, 0], akb: [380, -240], stop: 8, h: 'mid', fx: 'teleBig', sfx: 'tkThrow', big: 1, chip: 8, g: 30 },
  init(M, P, F) { P.x = F.x + F.face * TK_HOLD_DX; P.y = F.y + TK_HOLD_DY; },
  step(M, P) { P.x += P.vx * DT; P.y += P.vy * DT; },
};
// peso invisível: a mão aparece bem alto sobre o oponente (aviso), cai e crava. Em pé ele sobe um palmo e
// quica; no ar, desce de vez. Bloqueável
const TK_WEIGHT_WARN = 12;
PROJ.tkWeight = {
  life: 40, hits: 1, noClash: true, noReflect: true, handPin: true,
  hit: { dmg: 56, stun: 32, bstun: 18, kb: [30, -430], akb: [60, 1100], gb: true, stop: 9, h: 'high', fx: 'teleCrush', sfx: 'tkCrush', big: 2, chip: 6, g: 40 },
  init(M, P, F, O) {
    const reach = 460;
    P.x = clamp(O.x, F.x - reach, F.x + reach);
    P.y = Math.min(-400, O.y - 330); P.face = F.face;
  },
  active(P) { return P.t > TK_WEIGHT_WARN; },
  step(M, P) {
    const D = M.fighters[1 - P.owner];
    if (P.t <= TK_WEIGHT_WARN) { P.x = lerp(P.x, D.x, 0.14); return; }
    P.y += 44 + (P.t - TK_WEIGHT_WARN) * 8;
    if (P.y >= -24) {
      P.y = -24;
      emit(M, 'tkPressGround', M.fighters[P.owner], { px: P.x });
      killProj(M, P, 'ground');
    }
  },
  box(P) { return [P.x - 66, P.y - 34, 132, 84]; },
};
// mão fantasma: a mão inteira voa em diagonal para baixo, à frente dele
PROJ.tkPhantom = {
  life: 34, hits: 1, limit: 1, noClash: true, noReflect: true, handPin: true,
  hit: { dmg: 64, stun: 24, bstun: 14, kb: [320, -260], akb: [340, -300], stop: 7, h: 'high', fx: 'teleBig', sfx: 'teleHit', big: 1, chip: 6, g: 24 },
  init(M, P, F) { P.x = F.x + F.face * 70; P.y = F.y - 96; P.vx = F.face * 1120; P.vy = 680; P.face = F.face; },
  step(M, P) {
    P.x += P.vx * DT; P.y += P.vy * DT;
    if (P.y >= -22) { emit(M, 'tkPhantomGround', M.fighters[P.owner], { px: P.x }); killProj(M, P, 'ground'); }
  },
  box(P) { return [P.x - 56, P.y - 44, 112, 88]; },
};

Object.assign(MOVES.telekinetic, {
  // pinça: pega o projétil no ar (fica preso e o próximo golpe o devolve); sem projétil, agarra e puxa
  SN: {
    name: 'Pinça de Força', s: 8, a: 8, r: 18, special: true,
    anim: [[0, 'ready'], [4, 'tkPinchW', 'o'], [8, { p: 'tkPinch', gh: 0.7 }, 'snap'], [13, 'tkPinch'], [18, 'tkPinchBack', 'o'], [34, 'ready', 'sine']],
    vel: [[0, 0], [5, 140], [9, 0]],
    hits: [{ f: 8, n: 8, seg: TK_REACH, pad: 26, dmg: 34, stun: 30, bstun: 12, kb: [0, 0], pullTo: 92, stop: 6, h: 'high', fx: 'tele', sfx: 'tkGrip', g: 8 }],
    script(M, F, O, f) {
      if (f < 5 || f > 15 || tkHeldObj(M, F)) return;
      const P = tkCatchable(M, F, O);
      if (!P) return;
      holdProj(M, P, F, { t: TK_PIN_T, dx: TK_HOLD_DX, dy: TK_HOLD_DY });
      F.connected = true;
      F.hitMask |= 1; // pegou no ar: esta mão não puxa ninguém neste golpe
      emit(M, 'tkCatch', F, { ptype: P.type, px: P.x, py: P.y });
    },
    ev: [[4, 'tkGather']],
    cancel: ['L1', 'LF', 'LD', 'LU', 'LB', 'K', 'KF', 'KD', 'KU', 'KB', 'H', 'HF', 'HU', 'HD', 'HB', 'X'], cw: [8, 30],
  },
  // empurrão mental: avança, palmada que segura e palmada que arremessa
  SF: {
    name: 'Empurrão Mental', s: 8, a: 10, r: 18, special: true, multi: true,
    anim: [[0, 'ready'], [4, 'tkShoveW', 'o'], [8, { p: 'tkShove1', gh: 0.9 }, 'snap'], [12, 'tkShove1'], [15, 'tkShove2W', 'o'], [18, { p: 'tkShove2', gh: 1 }, 'snap'], [22, 'tkShove2'], [36, 'ready', 'sine']],
    vel: [[0, 0], [5, 420], [10, 240], [16, 300], [20, 60], [24, 0]],
    hits: [
      { f: 8, n: 4, seg: TK_REACH, pad: 26, dmg: 30, stun: 26, bstun: 12, kb: [90, 0], stop: 4, h: 'mid', fx: 'tele', sfx: 'tele', g: 10 },
      { f: 18, n: 4, seg: TK_REACH, pad: 30, dmg: 52, stun: 28, bstun: 16, kb: [920, -200], akb: [920, -240], wb: true, stop: 9, h: 'mid', fx: 'teleHuge', sfx: 'teleHit', big: 2, g: 26 },
    ],
    ev: [[3, 'tkGather'], [8, 'tkShove'], [18, 'tkShove']],
    cancel: ['X'], cw: [18, 30],
  },
  // peso invisível: as mãos sobem e descem; a mão espectral cai do alto em cima do oponente
  SD: {
    name: 'Peso Invisível', s: 12, a: 6, r: 22, special: true,
    anim: [[0, 'ready'], [7, 'tkPressW', 'o'], [14, { p: 'tkPressW', hd: -20 }, 'sine'], [20, { p: 'tkPress', gh: 0.6 }, 'snap'], [28, 'tkPress'], [40, 'ready', 'sine']],
    proj: [[8, 'tkWeight', {}]],
    ev: [[6, 'tkGather']],
    cancel: ['X'], cw: [14, 34], whiffCancel: false,
  },
  // mão que levanta: pega quem pula (invulnerável na subida), sobe com ele preso e lança
  SU: {
    name: 'Mão que Levanta', s: 7, a: 18, r: 22, special: true, multi: true, inv: [1, 7],
    anim: [[0, 'ready'], [3, 'tkLiftW', 'o'], [7, { p: 'tkLift1', gh: 0.8 }, 'snap'], [14, { p: 'tkLift2', gh: 0.5 }, 'sine'], [22, { p: 'tkLift3', gh: 0.8 }, 'o'], [26, 'tkLift3'], [47, 'ready', 'sine']],
    vel: [[0, 0], [3, 140], [8, 0]],
    hits: [
      { f: 7, n: 5, seg: TK_REACH, pad: 34, dmg: 28, stun: 40, bstun: 14, kb: [30, -620], akb: [30, -520], stop: 5, h: 'high', fx: 'teleLift', sfx: 'tkGrip', g: 10 },
      { f: 22, n: 3, seg: TK_PALM, pad: 44, dmg: 40, stun: 32, bstun: 12, kb: [80, -1120], akb: [80, -1120], stop: 8, h: 'high', fx: 'teleLift', sfx: 'teleLift', big: 1, g: 14 },
    ],
    script(M, F, O, f) { tkGrip(M, F, O, f, 8, 21); },
    ev: [[7, 'tkLiftDust']],
    cancel: ['X'], cw: [22, 36],
  },
  // desarme mental: a mão voa até a mão do oponente; com arma de empunhar, volta com ela e ele fica sem as
  // mãos por 2 s; sem arma, o braço fica travado 1 s. Não causa dano
  SB: {
    name: 'Desarme Mental', s: 9, a: 6, r: 20, special: true, cd: 240,
    anim: [[0, 'ready'], [4, 'tkRipW', 'o'], [9, { p: 'tkRip', gh: 0.9 }, 'snap'], [14, 'tkRip'], [18, { p: 'tkRipBack', gh: 0.6 }, 'snap'], [35, 'ready', 'sine']],
    script(M, F, O, f) {
      const inRange = Math.abs(O.x - F.x) <= 380 && O.y > -300;
      if (f === 3 && inRange) emit(M, 'tkReach', F, { target: O.slot, t: 13 });
      if (f !== 16 || !inRange || isInvulnerable(O) || O.st === 'cineVictim') return;
      const wpn = charOf(O).rig.weapon;
      if (TK_DISARMABLE.has(wpn) && !tkHeldObj(M, F)) {
        const P = spawnProjectile(M, F, O, 'telekineticBlade', { wpn });
        holdProj(M, P, F, { t: TK_BLADE_T, dx: TK_HOLD_DX, dy: TK_HOLD_DY });
        P.x = O.x; P.y = O.y - 110; // nasce na mão do oponente; a primeira atualização a traz junto da mão
        O.lockHandT = Math.max(O.lockHandT, TK_LOCK_ARMED);
        emit(M, 'tkDisarm', F, { target: O.slot, wpn, t: TK_LOCK_ARMED });
      } else {
        O.lockHandT = Math.max(O.lockHandT, TK_LOCK_BARE);
        emit(M, 'tkLock', F, { target: O.slot, t: TK_LOCK_BARE });
      }
      F.connected = true;
    },
    ev: [[4, 'tkGather']],
    cancel: ['L1', 'LF', 'K', 'KF', 'H', 'HF', 'X'], cw: [17, 28],
  },

  // ---------- no ar ----------
  // mão fantasma: a mão inteira voa em diagonal
  JS: {
    name: 'Mão Fantasma', s: 7, a: 4, r: 16, air: true, special: true, landLag: 7,
    anim: [[0, 'tkFallAir'], [4, 'tkPhantomW', 'o'], [7, { p: 'tkPhantom', gh: 0.7 }, 'snap'], [11, 'tkPhantom'], [27, 'tkFallAir', 'sine']],
    proj: [[7, 'tkPhantom', {}]],
    impulse: [[7, -160]],
    ev: [[4, 'tkGather'], [7, 'tkShove']],
    cancel: ['JSD'], cw: [7, 22], whiffCancel: true,
  },
  // queda telecinética: mergulha atrás do punho; se acertar, quica no oponente
  JSD: {
    name: 'Queda Telecinética', s: 8, a: 22, r: 8, air: true, special: true, landEnds: true, landLag: 10, hitBounce: [180, 760],
    anim: [[0, 'tkFallAir'], [5, 'tkDiveW', 'o'], [8, { p: 'tkDive', gh: 1 }, 'snap'], [30, { p: 'tkDive', gh: 0.8 }], [38, 'tkFallAir', 'sine']],
    impulse: [[8, 1500, 300]],
    hits: [{ f: 8, n: 22, seg: [TK_REACH, ['hip', 'neck']], pad: 26, dmg: 58, stun: 26, bstun: 14, kb: [140, -420], akb: [120, 900], gb: true, stop: 8, h: 'high', fx: 'teleCrush', sfx: 'tkCrush', big: 1, g: 22 }],
    ev: [[5, 'tkGather']],
    onLand(M, F) { emit(M, 'tkDiveLand', F, { px: F.x }); },
  },

  // ---------- supremo: Três Mãos ----------
  X: {
    name: 'Três Mãos', super: true, special: true, freeze: 44, s: 48, a: 5, r: 28,
    // o tempo para durante a chamada (o motor não resolve combate no congelamento): o golpe sai logo depois
    anim: [[0, 'ready'], [14, { p: 'tkXW', gh: 0.2 }, 'o'], [40, { p: 'tkXW', pl: 70, gh: 0.4 }, 'sine'], [48, { p: 'tkXStrike', gh: 1 }, 'snap'], [53, 'tkXStrike'], [66, { p: 'tkXStrike', pl: 110, aux: 0, gh: 0 }, 'o'], [81, 'ready', 'sine']],
    vel: [[0, 0], [44, 0], [46, 240], [49, 0]],
    hits: [{ f: 48, n: 5, seg: TK_REACH, pad: 34, dmg: 40, stun: 40, bstun: 26, kb: [100, -200], stop: 10, h: 'mid', fx: 'teleHuge', sfx: 'tkGrip', chip: 30, g: 60, big: 2, cine: 'threeHands' }],
    ev: [[3, 'tkThreeCharge'], [48, 'tkShove']],
  },
});

CHAR_DEFS.telekinetic.anims['cine.threeHands'] = {
  k: [
    [0, { p: 'tkXStrike', glow: 1 }], [8, { p: 'tkXHold', glow: 1 }, 'o'],
    // rege a torção com as duas mãos, para um lado e para o outro
    [18, 'tkXTwistA', 'o'], [32, 'tkXTwistB', 'o'], [46, 'tkXTwistA', 'o'], [60, 'tkXTwistB', 'o'], [74, 'tkXHold', 'o'],
    // ergue o oponente até o alto, girando
    [88, { p: 'tkXRaise', gh: 0.4 }, 'o'], [128, { p: 'tkXRaise', hd: -30 }, 'sine'],
    // crava: as duas mãos descem de uma vez
    [136, { p: 'tkXSlam', gh: 1 }, 'snap'], [152, { p: 'tkXSlam', gh: 0.2 }], [172, { p: 'tkLand', glow: 0.6, gh: 0 }, 'sine'], [190, { p: 'ready', glow: 0 }, 'sine'],
  ],
  blend: 2,
};

// a vítima é erguida à frente dele, torcida no ar pelas três mãos, levada ao alto girando e cravada no chão
CINE.threeHands = {
  len: 190, aAnim: 'cine.threeHands',
  vAnim: [[0, 'cineHit'], [8, 'tkHeld'], [88, 'cineSpin'], [128, 'cineFall']],
  setup(M, A, D) {
    const f = A.face, lim = ARENA.half - ARENA.wallPad - 70;
    const ax = clamp(A.x, -lim + 240, lim - 240), vx = ax + f * 230;
    return {
      a: [[0, A.x, 0], [10, ax, 0], [190, ax, 0]],
      v: [[0, D.x, D.y], [10, vx, -130, 'o'], [18, vx, -150], [22, vx - f * 10, -120, 'o'], [32, vx + f * 14, -160, 'sine'],
        [40, vx + f * 4, -120, 'o'], [50, vx - f * 14, -165, 'sine'], [58, vx, -125, 'o'], [68, vx + f * 12, -170, 'sine'], [76, vx, -130, 'o'],
        [92, vx, -240, 'o'], [128, vx + f * 8, -470, 'sine'], [140, vx, 0, 'i2'], [190, vx, 0]],
    };
  },
  events: [
    [2, 'tkThreeSummon'],
    [18, 'dmg', { dmg: 40, fx: 'teleBig', sfx: 'tkSqueeze', big: 1 }], [18, 'tkThreeSqueeze'],
    [36, 'dmg', { dmg: 40, fx: 'teleBig', sfx: 'tkSqueeze', big: 1 }], [36, 'tkThreeSqueeze'],
    [54, 'dmg', { dmg: 40, fx: 'teleBig', sfx: 'tkSqueeze', big: 1 }], [54, 'tkThreeSqueeze'],
    [72, 'dmg', { dmg: 40, fx: 'teleHuge', sfx: 'tkSqueeze', big: 2 }], [72, 'tkThreeSqueeze'],
    [88, 'tkThreeRaise'], [128, 'tkThreeDrop'], [140, 'tkThreeCrater'],
  ],
  final: { f: 140, hit: { dmg: 110, stun: 44, kb: [200, 900], gb: true, stop: 18, h: 'mid', fx: 'teleHuge', sfx: 'tkCrush', big: 2 } },
  cam: [[0, 'victim', 1.15], [12, 'mid', 0.92], [80, 'mid', 0.98], [92, 'mid', 0.86], [126, 'mid', 0.78], [136, 'victim', 0.95], [142, 'victim', 1.2], [165, 'mid', 1.0]],
};
