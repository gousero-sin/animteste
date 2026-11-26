// Sargaça, a Floresta que Anda — sequências de leve e de chute (etapa 2 e combo fluido de cada direção). Cada combo é uma
// coisa que a floresta faz com quem entra nela, e o caminho é contínuo (nada de teleporte).
// Leve: → Correnteza de Kelp (avança deitada na cabeleira, três chicotadas, a última arremessa); ↓ Jardim Rasteiro (as
// fitas dão duas voltas nos tornozelos, viram o rival de cabeça para baixo e soltam no chão); ↑ Flutuadores (as bolsas de
// ar grudam nele e o sobem devagar; ela sobe pela própria fita e crava de cima); ← Costura (passa por baixo do braço dele
// costurando a fita, sai do outro lado e puxa a ponta: ele gira como carretel e voa).
// Chute: parado Dossel (cinco chutes e a cabeleira batendo de cima entre eles); → Vela de Folhas (o manto abre como vela e
// a empurra; chute, o manto bate duas vezes, chute); ↓ Raiz Exposta (rasteira, as fitas erguem o rival pelos pés e o
// calcanhar desce); ↑ Em Direção à Luz (os dois sobem por uma coluna de fitas e ela desce com os dois pés); ← Rede Viva
// (o rival dá meia volta enrolado no manto e é solto do outro lado).
'use strict';

// arrasta o rival junto, a `gap` dela, enquanto ela anda a `speed` (Correnteza, Vela); na parede, ela para
function algDragAlong(M, F, O, gap, speed) {
  const lim = algLim(), nx = F.x + F.face * speed * DT, want = nx + F.face * gap;
  F.vx = F.face * speed;
  O.x = clamp(want, -lim, lim); O.vx = 0; O.noPush = 1;
  O.stunT = Math.max(O.stunT, O.sf + 8);
  if (Math.abs(want) > lim) F.vx = 0;
}
// passa rente ao chão por baixo dele até `gap` do outro lado (é uma passagem, não um salto)
function algThrough(M, F, O, f, f0, f1, gap) {
  if (f < f0 || f > f1) return;
  // começa no primeiro quadro da janela em que é chamada (o golpe só chama segurando o rival, que pode vir depois de f0);
  // sem isso a origem ficava indefinida ou a de outro golpe (integração, 17/11/2026)
  const fresh = f === f0 || (F.algThF !== f - 1 && F.algThF !== f);
  F.algThF = f;
  if (fresh) {
    const side = sgn(O.x - F.x) || F.face, lim = algLim();
    F.algPx0 = F.x; F.algPx1 = clamp(O.x + side * gap, -lim, lim);
  }
  const u = Ease.io((f - f0 + 1) / (f1 - f0 + 1));
  algGoTo(F, lerp(F.algPx0, F.algPx1, u), 0);
  F.noPush = 1;
  if (f === f1) { F.vx = 0; F.noPush = 0; }
}

Object.assign(CHAR_DEFS.alga.poses, algPoses({
  // ---------- etapas 2 ----------
  algDrift2: { hip: [30, -64], ln: 38, hd: -18, hF: [-28, 10], hB: [58, -10], fF: [74, 0], fB: [-34, -10], glow: 0.4 },
  algAnkle2: { hip: [18, -48], ln: 46, hd: -16, hF: [-20, 30], hB: [40, 46], fF: [64, 0], fB: [-46, 0], glow: 0.3 },
  algUp2: { hip: [0, -92], ln: -12, hd: -18, hF: [50, -36], hB: [-30, -8], fF: [22, -40], fB: [-14, -20], pl: 70, pa: -40, glow: 0.5 },
  algLoop2: { hip: [14, -74], ln: 20, hd: -10, hF: [-24, 14], hB: [56, -14], fF: [50, 0], fB: [-36, -4], pl: 0, glow: 0.4 },
  algKnee2: { hip: [8, -82], ln: -14, hd: -2, hF: [24, 4], hB: [-34, -4], fF: [24, 0], fB: [80, -50], glow: 0.3 },
  algStamp2: { hip: [12, -84], ln: -24, hd: 4, hF: [-4, 10], hB: [-36, -2], fF: [90, -50], fB: [34, -40], glow: 0.4 },
  algScoopW: { hip: [-6, -58], ln: 22, hd: -6, hF: [34, 22], hB: [-20, 18], fF: [34, 0], fB: [-44, 0] },
  algScoop: { hip: [2, -70], ln: -14, hd: -6, hF: [10, 18], hB: [-36, 4], fF: [90, -34], fB: [-24, 0], pl: 60, pa: 30, glow: 0.4 },
  algAirUp: { hip: [0, -92], ln: -28, hd: -12, hF: [10, -20], hB: [-30, 10], fF: [62, -84], fB: [-8, -20], glow: 0.4 },
  algBuck2: { hip: [6, -88], ln: 26, hd: 10, hF: [14, 12], hB: [-14, 18], fF: [24, 0], fB: [-100, -78], glow: 0.5 },
  // ---------- combos ----------
  // deitada na própria cabeleira, levada pela correnteza
  algRide: { hip: [18, -44], ln: 68, hd: -30, hF: [54, 22], hB: [-30, 30], fF: [46, 0], fB: [-62, -14], pl: 70, pa: 4, glow: 0.6 },
  algRideWhipA: { hip: [20, -46], ln: 62, hd: -28, hF: [58, 4], hB: [-28, 30], fF: [48, 0], fB: [-62, -12], pl: 118, pa: -16, glow: 0.8 },
  algRideWhipB: { hip: [20, -46], ln: 62, hd: -28, hF: [56, 36], hB: [-28, 30], fF: [48, 0], fB: [-62, -12], pl: 118, pa: 22, glow: 0.8 },
  algRideThrow: { hip: [26, -72], ln: 20, hd: -14, hF: [60, -18], hB: [52, -8], fF: [72, 0], fB: [-36, -8], pl: 150, pa: -12, glow: 1 },
  // jardim rasteiro: a fita rente ao chão, depois as duas mãos erguem o rival pelos pés e o descem
  algGarden: { hip: [8, -46], ln: 50, hd: -16, hF: [54, 40], hB: [-30, 26], fF: [56, 0], fB: [-44, 0], pl: 100, pa: 12, glow: 0.5 },
  algGardenB: { hip: [6, -48], ln: 48, hd: -14, hF: [44, 44], hB: [36, 40], fF: [54, 0], fB: [-44, 0], pl: 100, pa: 24, glow: 0.5 },
  algGardenLift: { hip: [-10, -78], ln: -14, hd: -20, hF: [30, -56], hB: [-6, -52], fF: [34, 0], fB: [-40, 0], pl: 120, pa: -64, glow: 0.8 },
  algGardenSlam: { hip: [14, -56], ln: 46, hd: -12, hF: [60, 34], hB: [40, 40], fF: [56, 0], fB: [-42, 0], pl: 130, pa: 50, glow: 1 },
  // flutuadores: sobe pela fita, mão sobre mão
  algClimb: { hip: [0, -90], ln: 4, hd: -24, hF: [14, -56], hB: [8, -30], fF: [10, -34], fB: [-10, -10], pl: 90, pa: -84, glow: 0.4 },
  algClimbB: { hip: [0, -90], ln: 4, hd: -24, hF: [10, -30], hB: [12, -56], fF: [12, -12], fB: [-8, -36], pl: 70, pa: -84, glow: 0.4 },
  algStakeW: { hip: [0, -92], ln: -18, hd: 10, hF: [20, -50], hB: [4, -46], fF: [18, -44], fB: [-14, -30], pl: 80, pa: -100, glow: 0.6 },
  algStake: { hip: [0, -88], ln: 30, hd: -12, hF: [30, 48], hB: [14, 50], fF: [22, -22], fB: [-14, -40], pl: 120, pa: 84, glow: 1 },
  // costura: deitada rente ao chão, passando por baixo do braço dele
  algSew: { hip: [10, -40], ln: 66, hd: -24, hF: [48, 24], hB: [-46, 16], fF: [44, 0], fB: [-60, -10], pl: 60, pa: -60, glow: 0.6 },
  algSewPull: { hip: [-16, -74], ln: -20, hd: 6, hF: [-14, -14], hB: [-36, -2], fF: [34, 0], fB: [-44, 0], pl: 120, pa: -6, glow: 0.8 },
  algSewYank: { hip: [-24, -70], ln: -30, hd: 12, hF: [-30, -6], hB: [-40, 6], fF: [40, 0], fB: [-48, 0], pl: 150, pa: -2, glow: 1 },
  // dossel: chutes altos e a cabeleira batendo de cima
  algCanopyKick: { hip: [-6, -84], ln: -26, hd: 8, hF: [20, 6], hB: [-40, 6], fF: [84, -76], fB: [-14, 0], glow: 0.4 },
  algCanopyKickB: { hip: [6, -86], ln: 24, hd: 14, hF: [16, 20], hB: [-10, 26], fF: [24, 0], fB: [-94, -70], glow: 0.4 },
  algHairSlap: { hip: [6, -76], ln: 46, hd: 30, hF: [36, 30], hB: [-30, 20], fF: [44, 0], fB: [-40, 0], glow: 0.6 },
  // vela de folhas: o manto aberto atrás, as mãos segurando as pontas
  algSail: { hip: [12, -74], ln: 20, hd: -14, hF: [-30, -40], hB: [-46, -18], fF: [52, 0], fB: [-40, -6], glow: 0.6 },
  algSailSlap: { hip: [8, -74], ln: 30, hd: -10, hF: [50, -36], hB: [40, -24], fF: [48, 0], fB: [-42, 0], glow: 0.8 },
  // raiz exposta: as fitas erguem pelos pés; o calcanhar desce
  algExposeLift: { hip: [-6, -82], ln: -10, hd: -18, hF: [40, -44], hB: [24, -40], fF: [34, 0], fB: [-36, 0], pl: 100, pa: -40, glow: 0.7 },
  algAxeW: { hip: [0, -92], ln: -18, hd: 4, hF: [30, -20], hB: [-30, -10], fF: [30, -84], fB: [-16, 0], glow: 0.6 },
  algAxe: { hip: [6, -86], ln: 22, hd: -10, hF: [34, 14], hB: [-30, 12], fF: [70, -6], fB: [-16, 0], glow: 1 },
  // em direção à luz: a coluna de fitas, os dois subindo; os dois pés descendo
  algColumn: { hip: [0, -92], ln: -8, hd: -26, hF: [26, -58], hB: [-20, -54], fF: [14, -30], fB: [-12, -14], pl: 120, pa: -90, glow: 0.7 },
  algTwoFeet: { hip: [0, -88], ln: -6, hd: 6, hF: [30, -36], hB: [-28, -30], fF: [30, 4], fB: [10, 0], glow: 1 },
  // rede viva: o manto aberto em volta dele, os dois girando
  algNet: { hip: [6, -78], ln: 8, hd: -8, hF: [58, -18], hB: [50, -26], fF: [46, 0], fB: [-40, 0], glow: 0.6 },
  algNetSwing: { hip: [-8, -82], ln: -24, hd: 10, hF: [56, -24], hB: [52, -18], fF: [40, -20], fB: [-30, 0], glow: 0.8 },
  algNetRelease: { hip: [22, -66], ln: 30, hd: -12, hF: [60, -10], hB: [56, 2], fF: [66, 0], fB: [-44, 0], glow: 1 },
}));

Object.assign(MOVES.alga, {
  // ================= leve → =================
  LF2: {
    name: 'Correnteza que Volta', s: 6, a: 3, r: 15,
    anim: [[0, 'algDrift'], [2, { p: 'algDriftW', hF: [24, -6], gh: 0.3 }, 'o'], [6, { p: 'algDrift2', gh: 0.8 }, 'snap'], [9, { p: 'algDrift2', gh: 0.3 }], [16, { p: 'algDriftEnd', gh: 0 }, 'o'], [24, 'ready', 'sine']],
    vel: [[0, 0], [2, 640], [7, 240], [10, 0]],
    hits: [{ f: 6, n: 3, seg: ALG_ELB, pad: 22, dmg: 30, stun: 21, bstun: 11, kb: [200, 0], stop: 4, h: 'mid', fx: 'algLeaf', sfx: 'algLeaf' }],
    ev: [[2, 'algRootPush'], [6, 'algLeafSwipe']],
  },
  // correnteza de kelp: avança deitada na própria cabeleira, três chicotadas, a última arremessa
  LCF: {
    name: 'Correnteza de Kelp', s: 3, a: 23, r: 27, multi: true,
    anim: [
      [0, 'algDrift2'], [1, { p: 'algDash', gh: 0.5 }, 'o'], [3, { p: 'algRideWhipA', gh: 1 }, 'snap'], [7, { p: 'algRide', gh: 0.8 }, 'sine'],
      [11, { p: 'algRideWhipB', gh: 1 }, 'snap'], [15, { p: 'algRide', gh: 0.8 }, 'sine'], [18, { p: 'algLanceW', gh: 0.5 }, 'o'],
      [20, { p: 'algRideThrow', gh: 1 }, 'snap'], [26, 'algRideThrow'], [36, { p: 'algBrake', gh: 0 }, 'o'], [53, 'ready', 'sine'],
    ],
    hits: [
      { f: 3, n: 3, seg: ALG_RIBARM, pad: 24, dmg: 24, stun: 28, bstun: 10, kb: [40, 0], stop: 4, h: 'mid', fx: 'algWhip', sfx: 'algWhip' },
      { f: 11, n: 3, seg: ALG_RIBARM, pad: 24, dmg: 26, stun: 28, bstun: 10, kb: [40, 0], stop: 4, h: 'high', fx: 'algWhip', sfx: 'algWhip' },
      { f: 20, n: 4, seg: ALG_RIBARM, pad: 28, dmg: 70, stun: 36, bstun: 16, kb: [960, -300], akb: [960, -320], wb: true, stop: 10, h: 'mid', fx: 'algHeavy', sfx: 'algHeavy', big: 2 },
    ],
    noPush: [2, 20],
    ev: [[1, 'algCurrentFx'], [3, 'algSnapFx'], [9, 'algCurrentFx'], [11, 'algSnapFx'], [20, 'algLanceFx']],
    script(M, F, O, f) {
      if (f <= 2 && !(F.hitMask & 1)) chaseTo(F, O, 110, 620);
      if (!algCanHold(F, O)) return;
      if (f >= 3 && f <= 19) { algDragAlong(M, F, O, 108, 300); if (O.anim !== 'hitMid') playAnim(O, 'hitMid'); }
      if (f === 20) F.vx = F.face * 200;
    },
    cancel: ['X'], cw: [27, 46],
  },

  // ================= leve ↓ =================
  LD2: {
    name: 'Outro Tornozelo', s: 6, a: 3, r: 15,
    anim: [[0, 'algAnkle'], [3, { p: 'algAnkleW', gh: 0.3 }, 'o'], [6, { p: 'algAnkle2', gh: 0.8 }, 'snap'], [9, 'algAnkle2'], [16, { p: 'algAnkleW', gh: 0 }, 'o'], [24, 'ready', 'sine']],
    vel: [[0, 0], [2, 300], [7, 0]],
    hits: [{ f: 6, n: 3, seg: ALG_ELB, pad: 22, dmg: 28, stun: 21, bstun: 11, kb: [140, 0], stop: 4, h: 'low', fx: 'algLeaf', sfx: 'algLeaf' }],
    ev: [[6, 'algSweepFx']],
  },
  // jardim rasteiro: duas voltas nos tornozelos, vira o rival de cabeça para baixo e solta no chão
  LCD: {
    name: 'Jardim Rasteiro', s: 3, a: 25, r: 24, multi: true,
    anim: [
      [0, 'algAnkle2'], [1, { p: 'algSweepW', gh: 0.3 }, 'o'], [3, { p: 'algGarden', gh: 0.9 }, 'snap'], [6, 'algGardenB', 'sine'], [9, { p: 'algGarden', gh: 0.9 }, 'snap'], [11, 'algGardenB', 'sine'],
      [14, { p: 'algGardenLift', gh: 0.6 }, 'o'], [20, { p: 'algGardenLift', hip: [-14, -82], gh: 0.4 }, 'sine'], [23, { p: 'algStalkW', gh: 0.4 }, 'o'],
      [25, { p: 'algGardenSlam', gh: 1 }, 'snap'], [30, 'algGardenSlam'], [40, { p: 'algCrouch', gh: 0 }, 'o'], [52, 'ready', 'sine'],
    ],
    hits: [
      { f: 3, n: 3, seg: ALG_RIBARM, pad: 24, dmg: 22, stun: 28, bstun: 10, kb: [0, 0], stop: 4, h: 'low', fx: 'algWhip', sfx: 'algWrap' },
      { f: 9, n: 3, seg: ALG_RIBARM, pad: 24, dmg: 22, stun: 28, bstun: 10, kb: [0, 0], stop: 4, h: 'low', fx: 'algWhip', sfx: 'algWrap' },
      { f: 16, n: 2, box: [40, -260, 200, 260], dmg: 16, stun: 30, kb: [0, 0], akb: [0, -10], stop: 3, h: 'high', fx: 'algRoot', sfx: 'algWrap' },
      { f: 25, n: 3, box: [30, -260, 220, 270], dmg: 66, stun: 36, bstun: 16, kb: [180, 900], akb: [180, 1050], kd: true, gb: true, stop: 10, h: 'high', alg: 'trunk', fx: 'algHeavy', sfx: 'algHeavy', big: 2 },
    ],
    noPush: [3, 25],
    ev: [[3, 'algLassoFx'], [9, 'algLassoFx'], [14, 'algGardenFx'], [25, 'algSlamFx']],
    script(M, F, O, f) {
      if (f <= 2 && !(F.hitMask & 1)) chaseTo(F, O, 110, 620);
      if (!algCanHold(F, O)) return;
      algPin(M, F, O, f, 4, 13, 'hitLow');
      // as fitas o erguem pelos pés, de cabeça para baixo, na frente dela
      if (f >= 14 && f <= 24) {
        const u = Ease.o((f - 13) / 9);
        algHoldAt(O, F.x + F.face * 112, lerp(-10, -150, u), 0.45, 'algHung');
      }
      if (f >= 4 && f <= 24) F.vx = 0;
    },
    cancel: ['X'], cw: [27, 44],
  },

  // ================= leve ↑ =================
  LU2: {
    name: 'Folha que Persegue', s: 7, a: 4, r: 19, landEnds: true, landLag: 6,
    anim: [[0, 'algRiseTop'], [2, { p: 'algCrouch', gh: 0.2 }, 'o'], [4, { p: 'algTuck', gh: 0.6 }, 'o'], [7, { p: 'algUp2', gh: 0.8 }, 'snap'], [11, { p: 'algUp2', gh: 0.3 }], [20, { p: 'algFall', gh: 0 }, 'sine'], [30, 'algFall']],
    script(M, F, O, f) {
      if (f === 3) leapAfter(F, O, -800, 440);
      if (f >= 3 && f <= 10) chaseTo(F, O, 70, 520);
    },
    hits: [{ f: 7, n: 4, seg: ALG_RIBARM, pad: 26, dmg: 30, stun: 26, bstun: 12, kb: [60, -760], akb: [50, -780], stop: 4, h: 'high', fx: 'algWhip', sfx: 'algWhip' }],
    ev: [[3, 'algRootTouch']],
  },
  // flutuadores: as bolsas grudam nele e o sobem devagar; ela sobe pela fita e crava de cima
  LCU: {
    name: 'Flutuadores', s: 3, a: 26, r: 24, multi: true, landEnds: true, landLag: 10,
    anim: [
      [0, 'algUp2'], [1, { p: 'algAirFlickW', gh: 0.3 }, 'o'], [3, { p: 'algAirFlick', gh: 0.8 }, 'snap'], [6, { p: 'algClimb', gh: 0.4 }, 'o'], [9, 'algClimbB', 'sine'],
      [12, 'algClimb', 'sine'], [15, 'algClimbB', 'sine'], [18, 'algClimb', 'sine'], [21, { p: 'algStakeW', gh: 0.5 }, 'o'],
      [26, { p: 'algStake', gh: 1 }, 'snap'], [32, { p: 'algStake', gh: 0.4 }], [42, { p: 'algFall', gh: 0 }, 'sine'], [53, 'algFall'],
    ],
    hits: [
      { f: 3, n: 3, seg: ALG_RIBARM, pad: 30, dmg: 20, stun: 30, kb: [20, -300], akb: [20, -300], stop: 3, h: 'high', fx: 'algFloat', sfx: 'algFloat' },
      { f: 11, n: 3, box: [-60, -60, 220, 260], dmg: 18, stun: 30, kb: [0, 0], akb: [0, -10], stop: 3, h: 'mid', fx: 'algFloat', sfx: 'algFloat' },
      { f: 17, n: 3, box: [-60, -60, 220, 260], dmg: 20, stun: 30, kb: [0, 0], akb: [0, -10], stop: 4, h: 'mid', fx: 'algFloat', sfx: 'algFloat' },
      { f: 26, n: 4, box: [-70, -50, 230, 260], dmg: 64, stun: 36, kb: [120, 950], akb: [120, 1100], gb: true, stop: 10, h: 'high', alg: 'legs', fx: 'algHeavy', sfx: 'algHeavy', big: 2 },
    ],
    ev: [[3, 'algBladderStick'], [8, 'algClimbFx'], [14, 'algClimbFx'], [21, 'algRaiseFx'], [26, 'algStakeFx']],
    script(M, F, O, f) {
      if (f <= 2 && !(F.hitMask & 1)) chaseTo(F, O, 70, 520);
      if (!algCanHold(F, O)) return;
      if (f === 4) { F.algU0 = [F.x, F.y]; F.algUx = O.x; F.algUy = O.y; }
      if (!F.algU0) return;
      // ele sobe devagar, levado pelas bolsas
      if (f >= 4 && f <= 25) {
        const u = Ease.sine((f - 3) / 22);
        algHoldAt(O, F.algUx, lerp(Math.min(F.algUy, -40), -330, u), 0.4, 'algLifted');
      }
      // ela sobe pela fita, mão sobre mão, até ficar por cima dele
      if (f >= 5 && f <= 21) {
        const u = Ease.io((f - 4) / 17);
        algGoTo(F, lerp(F.algU0[0], F.algUx - F.face * 50, u), lerp(F.algU0[1], O.y - 150, u));
      } else if (f >= 22 && f <= 25) algGoTo(F, O.x - F.face * 16, O.y - 170);
      if (f === 26) { F.vy = 1300; F.vx = F.face * 60; }
    },
    cancel: ['X'], cw: [28, 44],
  },

  // ================= leve ← =================
  LB2: {
    name: 'Fita que Puxa', s: 8, a: 4, r: 17,
    anim: [[0, 'algLoopBack'], [3, { p: 'algLoopW', gh: 0.2 }, 'o'], [8, { p: 'algLoop2', gh: 0.8 }, 'snap'], [11, { p: 'algLoop2', gh: 0.3 }], [17, { p: 'algLoopBack', gh: 0.2 }, 'o'], [29, { p: 'ready', gh: 0 }, 'sine']],
    vel: [[0, 0], [3, 540], [8, 160], [10, 0], [14, -120], [18, 0]],
    hits: [{ f: 8, n: 4, seg: ALG_ELB, pad: 22, dmg: 28, stun: 26, bstun: 12, kb: [0, 0], pullTo: 84, stop: 4, h: 'mid', fx: 'algLeaf', sfx: 'algLeaf' }],
    ev: [[3, 'algLeafSwipe']],
  },
  // costura: passa por baixo do braço dele costurando, sai do outro lado e puxa a ponta: ele gira e voa
  LCB: {
    name: 'Costura', s: 3, a: 25, r: 26, multi: true,
    anim: [
      [0, 'algLoop2'], [1, { p: 'algFlickW', gh: 0.2 }, 'o'], [3, { p: 'algBraidHigh', gh: 0.8 }, 'snap'], [5, { p: 'algDash', gh: 0.6 }, 'o'],
      [8, { p: 'algSew', gh: 1 }, 'snap'], [12, { p: 'algSew', gh: 0.8 }], [14, { p: 'algBrake', gh: 0.4 }, 'o'], [16, { p: 'algSewPull', gh: 0.6 }, 'o'],
      [20, { p: 'algSewPull', ln: -26, gh: 0.6 }, 'sine'], [24, { p: 'algSewPull', gh: 0.6 }, 'sine'], [28, { p: 'algSewYank', gh: 1 }, 'snap'], [34, 'algSewYank'], [44, { p: 'algSway', gh: 0 }, 'o'], [54, 'ready', 'sine'],
    ],
    hits: [
      { f: 3, n: 3, seg: ALG_RIBARM, pad: 24, dmg: 20, stun: 30, bstun: 10, kb: [0, 0], stop: 3, h: 'high', fx: 'algWhip', sfx: 'algWrap' },
      { f: 10, n: 3, box: [-110, -160, 220, 160], dmg: 20, stun: 30, bstun: 10, kb: [0, 0], stop: 4, h: 'mid', fx: 'algWhip', sfx: 'algWrap' },
      { f: 20, n: 2, box: [20, -220, 260, 220], dmg: 18, stun: 30, bstun: 10, kb: [0, 0], stop: 3, h: 'mid', fx: 'algWhip', sfx: 'algWrap' },
      { f: 28, n: 4, box: [20, -220, 260, 220], dmg: 64, stun: 36, bstun: 16, kb: [940, -300], akb: [940, -320], wb: true, stop: 10, h: 'high', alg: 'arms', fx: 'algHeavy', sfx: 'algTangle', big: 2 },
    ],
    noPush: [4, 28],
    ev: [[3, 'algSnapFx'], [6, 'algSewFx'], [16, 'algSpoolFx'], [28, 'algYankFx']],
    script(M, F, O, f) {
      if (f <= 2 && !(F.hitMask & 1)) chaseTo(F, O, 100, 560);
      if (!algCanHold(F, O)) return;
      algPin(M, F, O, f, 4, 27, f >= 15 ? 'algSpool' : 'hitMid');
      algThrough(M, F, O, f, 5, 13, 96);
      if (f === 14 || f === 15) { algFaceO(F, O); F.vx = 0; }
      // puxa a ponta: ela recua um pouco e ele gira no lugar
      if (f >= 16 && f <= 26) { const d = Math.abs(O.x - F.x); F.vx = d < 150 ? -F.face * 120 : 0; }
    },
    cancel: ['X'], cw: [32, 50],
  },

  // ================= chute parado =================
  K2: {
    name: 'Segundo Joelho', s: 7, a: 4, r: 17,
    anim: [[0, 'algKnee'], [3, { p: 'algKneeW', fB: [20, -40], fF: [30, 0] }, 'o'], [7, { p: 'algKnee2', gh: 0.7 }, 'snap'], [11, { p: 'algKnee2', gh: 0.3 }], [18, { p: 'algKneeW', gh: 0 }, 'o'], [28, 'ready', 'sine']],
    vel: [[0, 0], [3, 300], [8, 140], [11, 0]],
    hits: [{ f: 7, n: 4, seg: ALG_HEEL_HIP, pad: 22, dmg: 40, stun: 23, bstun: 13, kb: [340, 0], stop: 5, h: 'mid', fx: 'algRoot', sfx: 'algLeaf' }],
    ev: [[7, 'algMudFx']],
  },
  // dossel: cinco chutes e a cabeleira batendo de cima entre eles, como o dossel da floresta no vento
  KC: {
    name: 'Dossel', s: 3, a: 28, r: 24, multi: true,
    anim: [
      [0, 'algKnee2'], [1, { p: 'algKneeW', gh: 0.2 }, 'o'], [3, { p: 'algCanopyKick', gh: 0.8 }, 'snap'], [5, { p: 'algHairSlap', gh: 0.5 }, 'o'], [7, { p: 'algCanopyKickB', turn: 1, gh: 0.8 }, 'snap'],
      [9, { p: 'algHairSlap', turn: 1, gh: 0.6 }, 'snap'], [11, { p: 'algCanopyKick', turn: 2, gh: 0.8 }, 'snap'], [13, { p: 'algHairSlap', turn: 2, gh: 0.5 }, 'o'], [15, { p: 'algCanopyKickB', turn: 3, gh: 0.8 }, 'snap'],
      [19, { p: 'algHairSlap', turn: 3, gh: 0.7 }, 'snap'], [22, { p: 'algKneeW', turn: 3.6, gh: 0.3 }, 'o'], [25, { p: 'algAxeW', turn: 4, gh: 0.5 }, 'o'], [28, { p: 'algCanopyKick', turn: 4, gh: 1, glow: 1 }, 'snap'],
      [34, { p: 'algCanopyKick', turn: 4 }], [42, { p: 'algKneeEnd', turn: 4, gh: 0 }, 'o'], [55, { p: 'ready', turn: 4 }, 'sine'],
    ],
    hits: [
      { f: 3, n: 2, seg: ALG_LEG, pad: 26, dmg: 18, stun: 24, bstun: 10, kb: [30, 0], stop: 3, h: 'mid', fx: 'algRoot', sfx: 'algLeaf' },
      { f: 7, n: 2, box: [-30, -200, 190, 220], dmg: 16, stun: 24, bstun: 10, kb: [0, 0], stop: 3, h: 'mid', fx: 'algRoot', sfx: 'algLeaf' },
      { f: 9, n: 2, box: [0, -220, 180, 130], dmg: 10, stun: 24, bstun: 9, kb: [0, 0], stop: 3, h: 'high', fx: 'algLeaf', sfx: 'algWhip' },
      { f: 11, n: 2, box: [-30, -200, 190, 220], dmg: 16, stun: 24, bstun: 10, kb: [0, 0], stop: 3, h: 'mid', fx: 'algRoot', sfx: 'algLeaf' },
      { f: 15, n: 2, box: [-30, -200, 190, 220], dmg: 16, stun: 26, bstun: 10, kb: [0, 0], stop: 3, h: 'mid', fx: 'algRoot', sfx: 'algLeaf' },
      { f: 19, n: 2, box: [0, -220, 180, 130], dmg: 12, stun: 28, bstun: 9, kb: [0, 0], stop: 3, h: 'high', fx: 'algLeaf', sfx: 'algWhip' },
      { f: 28, n: 4, seg: ALG_LEG_HIP, pad: 30, dmg: 54, stun: 36, bstun: 16, kb: [900, -380], akb: [900, -400], wb: true, stop: 10, h: 'mid', fx: 'algHeavy', sfx: 'algHeavy', big: 2 },
    ],
    noPush: [4, 27],
    ev: [[3, 'algMudFx'], [5, 'algHairFx'], [9, 'algHairFx'], [13, 'algHairFx'], [19, 'algHairFx'], [28, 'algMudFx']],
    script(M, F, O, f) {
      if (f <= 2 && !(F.hitMask & 1)) chaseTo(F, O, 92, 560);
      if (!algCanHold(F, O)) return;
      algPin(M, F, O, f, 4, 27, 'hitHigh');
      // as bolsas de ar a deixam leve: cada chute é um saltinho, como folha balançando
      if (f >= 4 && f <= 24) algGoTo(F, F.x + (Math.abs(O.x - F.x) > 96 ? F.face * 2 : 0), -Math.abs(Math.sin((f - 4) / 20 * Math.PI * 2)) * 34);
      if (f >= 25 && f <= 27) algGoTo(F, F.x, 0);
      if (f >= 27 && f <= 29) F.vx = F.face * 260;
    },
    cancel: ['X'], cw: [32, 50],
  },

  // ================= chute → =================
  KF2: {
    name: 'Raiz que Avança', s: 7, a: 5, r: 18,
    anim: [[0, 'algStamp'], [3, { p: 'algStampW', gh: 0.3 }, 'o'], [7, { p: 'algStamp2', gh: 0.8 }, 'snap'], [12, { p: 'algStamp2', gh: 0.3 }], [19, { p: 'algLand', gh: 0 }, 'o'], [30, 'ready', 'sine']],
    vel: [[0, 0], [3, 760], [10, 500], [14, 0]],
    impulse: [[4, -380]],
    hits: [{ f: 7, n: 5, seg: [ALG_LEG, ALG_HEEL], pad: 22, dmg: 40, stun: 22, bstun: 13, kb: [380, 0], akb: [380, -200], stop: 5, h: 'mid', fx: 'algRoot', sfx: 'algLeaf' }],
    ev: [[3, 'algRootPush'], [7, 'algMudFx']],
  },
  // vela de folhas: o manto abre como vela e a empurra; chute, o manto bate duas vezes atrás, chute
  KCF: {
    name: 'Vela de Folhas', s: 3, a: 25, r: 26, multi: true,
    anim: [
      [0, 'algStamp2'], [1, { p: 'algStampW', gh: 0.3 }, 'o'], [3, { p: 'algStamp', gh: 0.8 }, 'snap'], [6, { p: 'algSail', gh: 0.8 }, 'o'],
      [10, { p: 'algSailSlap', gh: 1 }, 'snap'], [12, { p: 'algSail', gh: 0.6 }, 'o'], [15, { p: 'algSailSlap', gh: 1 }, 'snap'], [18, { p: 'algSail', gh: 0.6 }, 'o'],
      [22, { p: 'algStampW', gh: 0.5 }, 'o'], [25, { p: 'algStamp2', gh: 1, glow: 1 }, 'snap'], [31, { p: 'algStamp2', gh: 0.4 }], [40, { p: 'algLand', gh: 0 }, 'o'], [54, 'ready', 'sine'],
    ],
    hits: [
      { f: 3, n: 3, seg: ALG_LEG_HIP, pad: 26, dmg: 22, stun: 30, bstun: 10, kb: [40, 0], stop: 4, h: 'mid', fx: 'algRoot', sfx: 'algLeaf' },
      { f: 10, n: 2, box: [-10, -210, 200, 210], dmg: 20, stun: 30, bstun: 10, kb: [0, 0], stop: 4, h: 'high', fx: 'algLeaf', sfx: 'algLeaf' },
      { f: 15, n: 2, box: [-10, -210, 200, 210], dmg: 20, stun: 30, bstun: 10, kb: [0, 0], stop: 4, h: 'mid', fx: 'algLeaf', sfx: 'algLeaf' },
      { f: 25, n: 4, seg: [ALG_LEG, ALG_HEEL], pad: 30, dmg: 68, stun: 36, bstun: 16, kb: [1000, -260], akb: [1000, -280], wb: true, stop: 10, h: 'mid', fx: 'algHeavy', sfx: 'algHeavy', big: 2 },
    ],
    noPush: [4, 24],
    ev: [[3, 'algMudFx'], [6, 'algSailFx'], [10, 'algMantleFx'], [15, 'algMantleFx'], [25, 'algMudFx']],
    script(M, F, O, f) {
      if (f <= 2 && !(F.hitMask & 1)) chaseTo(F, O, 92, 620);
      if (!algCanHold(F, O)) return;
      // o vento enche a vela: ela anda empurrando o rival à frente
      if (f >= 4 && f <= 22) { algDragAlong(M, F, O, 96, 240); if (O.anim !== 'hitMid') playAnim(O, 'hitMid'); }
      if (f >= 23 && f <= 25) F.vx = F.face * 420;
    },
    cancel: ['X'], cw: [30, 50],
  },

  // ================= chute ↓ =================
  KD2: {
    name: 'Raiz que Ergue', s: 5, a: 4, r: 17,
    anim: [[0, 'algSweep'], [2, { p: 'algScoopW', gh: 0.2 }, 'o'], [5, { p: 'algScoop', gh: 0.8 }, 'snap'], [9, { p: 'algScoop', gh: 0.3 }], [16, { p: 'algScoopW', gh: 0 }, 'o'], [26, 'ready', 'sine']],
    vel: [[0, 0], [2, 340], [6, 60], [8, 0]],
    hits: [{ f: 5, n: 4, seg: ALG_LEG, pad: 24, dmg: 38, stun: 26, bstun: 12, kb: [80, -460], akb: [70, -440], stop: 5, h: 'low', fx: 'algRoot', sfx: 'algLeaf' }],
    ev: [[5, 'algMudFx']],
  },
  // raiz exposta: rasteira; as fitas erguem o rival pelos pés e o calcanhar dela desce
  KCD: {
    name: 'Raiz Exposta', s: 3, a: 26, r: 26, multi: true,
    anim: [
      [0, 'algScoop'], [1, { p: 'algSweepW', gh: 0.3 }, 'o'], [3, { p: 'algSweep', gh: 0.8 }, 'snap'], [6, { p: 'algSweepW', gh: 0.2 }, 'o'],
      [9, { p: 'algExposeLift', gh: 0.6 }, 'o'], [13, { p: 'algExposeLift', hip: [-8, -84], gh: 0.4 }, 'sine'], [17, { p: 'algExposeLift', gh: 0.6 }, 'sine'],
      [21, { p: 'algAxeW', gh: 0.7 }, 'o'], [26, { p: 'algAxe', gh: 1 }, 'snap'], [32, 'algAxe'], [42, 'algLand', 'o'], [55, 'ready', 'sine'],
    ],
    hits: [
      { f: 3, n: 3, box: [0, -100, 170, 100], dmg: 24, stun: 32, bstun: 10, kb: [0, 0], akb: [0, -200], stop: 4, h: 'low', fx: 'algRoot', sfx: 'algLeaf' },
      { f: 11, n: 2, box: [20, -280, 200, 290], dmg: 20, stun: 30, bstun: 9, kb: [0, 0], akb: [0, -20], stop: 3, h: 'mid', fx: 'algWhip', sfx: 'algWrap' },
      { f: 16, n: 2, box: [20, -280, 200, 290], dmg: 18, stun: 30, bstun: 9, kb: [0, 0], akb: [0, -20], stop: 3, h: 'high', fx: 'algWhip', sfx: 'algWrap' },
      { f: 26, n: 4, box: [-20, -160, 200, 200], dmg: 66, stun: 36, bstun: 16, kb: [80, 950], akb: [80, 1050], kd: true, gb: true, stop: 10, h: 'high', alg: 'trunk', fx: 'algHeavy', sfx: 'algHeavy', big: 2 },
    ],
    ev: [[3, 'algSweepFx'], [9, 'algGardenFx'], [21, 'algRaiseFx'], [26, 'algSlamFx']],
    script(M, F, O, f) {
      if (f <= 2 && !(F.hitMask & 1)) chaseTo(F, O, 80, 620);
      if (!algCanHold(F, O)) return;
      if (f >= 4 && f <= 25) {
        const u = Ease.o(clamp((f - 4) / 12, 0, 1));
        algHoldAt(O, F.x + F.face * 96, lerp(-20, -170, u), 0.35, f >= 8 ? 'algHung' : 'hitLow');
      }
      // ela sobe um pouco nas bolsas para o calcanhar descer de cima
      if (f >= 20 && f <= 25) { const u = (f - 19) / 6; algGoTo(F, F.x, -Math.sin(Math.PI * u * 0.5) * 70); F.noPush = 1; }
      if (f === 26) { F.vy = 900; F.vx = 0; }
    },
    cancel: ['X'], cw: [31, 50],
  },

  // ================= chute ↑ =================
  KU2: {
    name: 'Subida no Kelp', s: 6, a: 4, r: 18, landEnds: true, landLag: 8,
    anim: [[0, 'algFloatKneeTop'], [2, { p: 'algTuck', gh: 0.3 }, 'o'], [6, { p: 'algAirUp', gh: 0.8 }, 'snap'], [10, { p: 'algAirUp', gh: 0.3 }], [18, { p: 'algFall', gh: 0 }, 'o'], [28, 'algFall']],
    script(M, F, O, f) { if (f === 2) leapAfter(F, O, -1150, 260); },
    hits: [{ f: 6, n: 4, seg: ALG_LEG, pad: 24, dmg: 38, stun: 30, kb: [60, -760], akb: [60, -820], stop: 5, h: 'mid', fx: 'algRoot', sfx: 'algLeaf' }],
    ev: [[2, 'algBladderPop']],
  },
  // em direção à luz: os dois sobem por uma coluna de fitas esticadas para o alto, e ela desce com os dois pés
  KCU: {
    name: 'Em Direção à Luz', s: 3, a: 25, r: 24, multi: true, landEnds: true, landLag: 10,
    anim: [
      [0, 'algAirUp'], [1, { p: 'algTuck', gh: 0.3 }, 'o'], [3, { p: 'algFloatKnee', gh: 0.8 }, 'snap'], [6, { p: 'algColumn', gh: 0.5 }, 'o'], [10, { p: 'algClimb', gh: 0.6 }, 'snap'],
      [13, 'algColumn', 'sine'], [16, { p: 'algClimbB', gh: 0.6 }, 'snap'], [19, 'algColumn', 'sine'], [22, { p: 'algTuck', gh: 0.6 }, 'o'],
      [25, { p: 'algTwoFeet', gh: 1, glow: 1 }, 'snap'], [31, { p: 'algTwoFeet', gh: 0.4 }], [40, { p: 'algFall', gh: 0 }, 'sine'], [52, 'algFall'],
    ],
    hits: [
      { f: 3, n: 3, seg: ALG_LEG_HIP, pad: 30, dmg: 24, stun: 30, kb: [20, -300], akb: [20, -300], stop: 4, h: 'mid', fx: 'algFloat', sfx: 'algFloat' },
      { f: 10, n: 2, box: [-80, -220, 260, 300], dmg: 18, stun: 30, kb: [0, 0], akb: [0, -10], stop: 3, h: 'mid', fx: 'algWhip', sfx: 'algWhip' },
      { f: 16, n: 2, box: [-80, -220, 260, 300], dmg: 18, stun: 30, kb: [0, 0], akb: [0, -10], stop: 3, h: 'high', fx: 'algWhip', sfx: 'algWhip' },
      { f: 25, n: 4, box: [-70, -40, 230, 250], dmg: 68, stun: 36, kb: [60, 1000], akb: [60, 1100], gb: true, stop: 10, h: 'high', alg: 'trunk', fx: 'algHeavy', sfx: 'algHeavy', big: 2 },
    ],
    ev: [[3, 'algBladderPop'], [6, 'algColumnFx'], [10, 'algClimbFx'], [16, 'algClimbFx'], [25, 'algStakeFx']],
    script(M, F, O, f) {
      if (!algCanHold(F, O)) return;
      if (f === 4) { F.algCx = clamp((F.x + O.x) / 2, -algLim() + 80, algLim() - 80); F.algCy = Math.min(O.y, -80); F.algUx = F.x; F.algUy = F.y; }
      if (!F.algCx && F.algCx !== 0) return;
      // a coluna: os dois sobem juntos, ele um pouco acima, ela agarrada na fita
      if (f >= 4 && f <= 21) {
        const u = Ease.sine((f - 3) / 18);
        algHoldAt(O, F.algCx + F.face * 44, lerp(F.algCy, -440, u), 0.45, 'airHit');
        algGoTo(F, lerp(F.algUx, F.algCx - F.face * 30, u), lerp(F.algUy, -340, u));
      } else if (f >= 22 && f <= 24) {
        algHoldAt(O, F.algCx + F.face * 44, -440, 0.4, 'airHit');
        algGoTo(F, F.algCx + F.face * 30, -620);
      }
      if (f === 25) { F.vy = 1400; F.vx = 0; }
    },
    cancel: ['X'], cw: [27, 44],
  },

  // ================= chute ← =================
  KB2: {
    name: 'Coice de Volta', s: 8, a: 4, r: 18,
    anim: [[0, { p: 'ready', turn: 2 }], [3, { p: 'algBuckW', turn: 2.5 }, 'i2'], [8, { p: 'algBuck2', turn: 3, gh: 0.7 }, 'snap'], [12, { p: 'algBuck2', turn: 3.1, gh: 0.3 }], [20, { p: 'ready', turn: 4, gh: 0 }, 'o'], [30, { p: 'ready', turn: 4 }]],
    vel: [[0, 0], [3, 620], [8, 120], [10, 0]],
    hits: [{ f: 8, n: 4, seg: [ALG_LEG, ALG_HEEL], pad: 26, dmg: 36, stun: 24, bstun: 15, kb: [60, 0], stop: 5, h: 'mid', fx: 'algLeaf', sfx: 'algLeaf' }],
    ev: [[8, 'algMantleFx']],
  },
  // rede viva: giro; o rival dá meia volta enrolado no manto e é solto do outro lado
  KCB: {
    name: 'Rede Viva', s: 3, a: 27, r: 26, multi: true,
    anim: [
      [0, { p: 'ready', turn: 0 }], [1, { p: 'algBuckW', gh: 0.2 }, 'o'], [3, { p: 'algBuck', turn: 1, gh: 0.8 }, 'snap'], [6, { p: 'algNet', turn: 2, gh: 0.4 }, 'o'], [8, { p: 'algNet', turn: 2, gh: 0.9 }, 'snap'],
      [12, { p: 'algNetSwing', turn: 2, gh: 0.7 }, 'sine'], [17, { p: 'algNetSwing', turn: 2, hip: [-12, -84], gh: 1 }, 'sine'], [22, { p: 'algNetSwing', turn: 2, gh: 0.7 }, 'sine'],
      [25, { p: 'algNet', turn: 2, gh: 0.4 }, 'o'], [30, { p: 'algNetRelease', turn: 2, gh: 1 }, 'snap'], [36, { p: 'algNetRelease', turn: 2 }], [46, { p: 'algSway', turn: 2, gh: 0 }, 'o'], [56, { p: 'ready', turn: 2 }, 'sine'],
    ],
    hits: [
      { f: 3, n: 3, seg: ALG_HEEL_HIP, pad: 24, dmg: 24, stun: 32, bstun: 12, kb: [0, 0], stop: 4, h: 'mid', fx: 'algLeaf', sfx: 'algLeaf' },
      { f: 8, n: 3, seg: [ALG_ARM, ALG_ELB], pad: 28, dmg: 16, stun: 34, bstun: 10, kb: [0, 0], stop: 3, h: 'high', fx: 'algLeaf', sfx: 'algWrap' },
      { f: 17, n: 3, box: [-60, -200, 220, 220], dmg: 20, stun: 34, bstun: 10, kb: [0, 0], akb: [0, -10], stop: 4, h: 'mid', fx: 'algLeaf', sfx: 'algWrap' },
      { f: 30, n: 4, box: [-20, -220, 230, 240], dmg: 70, stun: 36, bstun: 16, kb: [1000, -300], akb: [1000, -320], wb: true, stop: 10, h: 'mid', alg: 'legs', fx: 'algHeavy', sfx: 'algTangle', big: 2 },
    ],
    noPush: [6, 30],
    ev: [[3, 'algMantleFx'], [8, 'algNetFx'], [17, 'algNetFx'], [30, 'algNetRelFx']],
    script(M, F, O, f) {
      if (f <= 2 && !(F.hitMask & 1)) chaseTo(F, O, 84, 560);
      if (!algCanHold(F, O)) return;
      if (f >= 4 && f <= 8) algPin(M, F, O, f, 4, 8, 'hitMid');
      if (f === 9) {
        const lim = algLim(), d = clamp(Math.abs(O.x - F.x) / 2, 56, 80);
        F.algCx = clamp((F.x + O.x) / 2, -lim + d, lim - d); F.algCr = d; F.algCs = sgn(F.x - O.x) || -F.face;
      }
      if (f >= 9 && f <= 26 && F.algCs) {
        // meia volta dos dois em volta do ponto do meio: ela vai para o lugar dele e ele, enrolado no manto, para o dela
        const u = Ease.io((f - 8) / 18), a = Math.PI * u, c = Math.cos(a), hh = Math.sin(a) * 60;
        algGoTo(F, F.algCx + F.algCs * c * F.algCr, -hh * 0.3);
        F.noPush = 1;
        algHoldAt(O, F.algCx - F.algCs * c * F.algCr, -10 - hh, 0.6, 'algBound');
        if (Math.abs(O.x - F.x) > 10) algFaceO(F, O);
      }
      if (f >= 27 && f <= 29) { algFaceO(F, O); algHoldAt(O, F.x + F.face * 72, -40, 0.5, 'algBound'); }
    },
    cancel: ['X'], cw: [34, 52],
  },
});
