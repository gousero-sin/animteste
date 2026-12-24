// Vendaval — golpes por direção, aéreos de ↓ e o combo neutro. O bambu trabalha nas duas mãos e o ar vai junto:
//   → leve   Passo na Corrente    avança de ponta (surfa a faixa dele, se houver)
//   ↑ leve   Fio que Sobe         a ponta sobe de baixo com um fio de ar: ergue
//   ↓ leve   Bambu Rente          a ponta rente ao chão, na canela
//   ← leve   Gomo que Puxa        engancha com a ponta e puxa, deslizando para trás
//   → chute  Chute que Voa        o ar o leva num chute de voo
//   ↑ chute  Salto com Vara       crava o bambu e salta chutando; dentro da coluna dele sobe o dobro
//   ← chute  Coice de Remoinho    de costas, o coice com o redemoinho curto
//   no ar ↓  Ponta que Desce · Bambu Martelo (desce cravando, quica) · Pisão de Rajada (pisão que quica)
//   LC       Três Sopros          dois toques e o sopro de flauta à queima-roupa
'use strict';

Object.assign(VDV_DEF.poses, vdvPoses({
  // passo na corrente: o corpo inteiro vai de ponta, o bambu reto na linha do ombro
  vdvStepW: { hip: [-8, -72], ln: 10, hd: -8, hF: [16, 0], hB: [-16, 16], fF: [32, 0], fB: [-46, 0], sa: -8, sg: 100, sb: 44 },
  vdvStep: { hip: [30, -64], ln: 32, hd: -16, hF: [60, -4], hB: [22, 4], fF: [76, 0], fB: [-36, -8], sa: -4, sg: 100, sb: 56, aux: 0.4 },
  vdvStepEnd: { hip: [24, -66], ln: 24, hd: -12, hF: [46, 10], hB: [12, 14], fF: [72, 0], fB: [-36, 0], sa: 6, sg: 100, sb: 52 },
  // fio que sobe: a ponta raspa o chão e sobe na frente do rosto
  vdvFlickW: { hip: [-4, -60], ln: 22, hd: -8, hF: [30, 24], hB: [-14, 30], fF: [38, 0], fB: [-40, 0], sa: 40, sg: 90, sb: 40 },
  vdvFlick: { hip: [10, -84], ln: 2, hd: -16, hF: [38, -26], hB: [4, -4], fF: [42, 0], fB: [-32, -6], sa: -70, sg: 90, sb: 44, aux: 0.5 },
  vdvFlickTop: { hip: [6, -90], ln: -10, hd: -22, hF: [30, -40], hB: [0, -16], fF: [40, 0], fB: [-26, -12], sa: -86, sg: 90, sb: 44 },
  // bambu rente: deita o corpo e a ponta corre rente ao chão
  vdvLowW: { hip: [-6, -54], ln: 26, hd: -8, hF: [16, 26], hB: [-18, 22], fF: [38, 0], fB: [-44, 0], sa: 24, sg: 100, sb: 44 },
  vdvLow: { hip: [16, -42], ln: 44, hd: -16, hF: [52, 34], hB: [14, 30], fF: [66, 0], fB: [-46, 0], sa: 22, sg: 100, sb: 54 },
  // gomo que puxa: a ponta engancha atrás da perna do rival e o corpo recua puxando
  vdvHookW: { hip: [-6, -74], ln: 4, hd: -6, hF: [20, -10], hB: [-12, 10], fF: [34, 0], fB: [-42, 0], sa: -40, sg: 100, sb: 44 },
  vdvHook: { hip: [12, -70], ln: 18, hd: -10, hF: [56, 28], hB: [22, 12], fF: [48, 0], fB: [-36, -4], sa: 30, sg: 100, sb: 56, aux: 0.4 },
  vdvHookBack: { hip: [-18, -74], ln: -8, hd: 2, hF: [30, 8], hB: [-8, 16], fF: [24, 0], fB: [-52, -8], sa: 14, sg: 100, sb: 50 },
  // chute que voa: o corpo deitado no ar, o bambu atrás como leme
  vdvFlyW: { hip: [-8, -82], ln: 14, hd: -4, hF: [18, 6], hB: [-30, 0], fF: [24, -28], fB: [-26, 0], sa: -150, sg: 70, sb: -1 },
  vdvFly: { hip: [8, -84], ln: -26, hd: 2, hF: [10, 6], hB: [-40, -6], fF: [94, -52], fB: [-30, 0], sa: 170, sg: 70, sb: -1, aux: 0.6 },
  vdvFlyEnd: { hip: [14, -80], ln: -8, hd: -6, hF: [18, 8], hB: [-34, 6], fF: [62, -16], fB: [-32, 0], sa: 160, sg: 70, sb: -1 },
  // salto com vara: a ponta crava no chão à frente, o corpo sobe por cima com o joelho
  vdvVaultW: { hip: [-4, -60], ln: 24, hd: -8, hF: [46, 14], hB: [16, 24], fF: [36, 0], fB: [-40, 0], sa: 66, sg: 80, sb: 40 },
  vdvVault: { hip: [10, -98], ln: -6, hd: -20, hF: [20, 30], hB: [4, 40], fF: [36, -60], fB: [-8, -6], sa: 84, sg: 60, sb: 30, aux: 0.6 },
  vdvVaultTop: { hip: [4, -98], ln: -14, hd: -24, hF: [24, -30], hB: [-20, -10], fF: [24, -60], fB: [-12, -24], sa: -100, sg: 80, sb: -1 },
  // coice de remoinho: de costas (sob turn 1), o pé de trás aponta para o oponente
  vdvMuleW: { hip: [-4, -82], ln: 20, hd: 4, hF: [42, 8], hB: [-30, 6], fF: [30, 0], fB: [-20, -30], sa: -110, sg: 70, sb: -1, pl: 1 },
  vdvMule: { hip: [6, -84], ln: 42, hd: 14, hF: [22, 30], hB: [-4, 34], fF: [26, 0], fB: [-102, -62], sa: 110, sg: 70, sb: -1, aux: 0.6, pl: 1 },
  // no ar ↓
  vdvDipW: { hip: [0, -90], ln: -6, hd: -2, hF: [16, -36], hB: [-12, -20], fF: [22, -40], fB: [-12, -22], sa: -80, sg: 98, sb: 40 },
  vdvDip: { hip: [0, -88], ln: 30, hd: -14, hF: [24, 30], hB: [4, 22], fF: [24, -36], fB: [-14, -16], sa: 52, sg: 98, sb: 50 },
  vdvHammerW: { hip: [0, -94], ln: -24, hd: 14, hF: [8, -58], hB: [-10, -50], fF: [16, -40], fB: [-16, -30], sa: -100, sg: 110, sb: 60 },
  vdvHammer: { hip: [0, -82], ln: 60, hd: -18, hF: [50, 22], hB: [20, 14], fF: [-46, -40], fB: [-60, -30], sa: 80, sg: 110, sb: 60, glow: 0.6, aux: 0.7 },
  vdvStompW: { hip: [0, -92], ln: 6, hd: -6, hF: [28, -24], hB: [-26, -6], fF: [20, -54], fB: [-12, -36], sa: -90, sg: 70, sb: -1 },
  vdvStomp: { hip: [0, -90], ln: -10, hd: 4, hF: [24, -22], hB: [-30, -6], fF: [58, -6], fB: [-14, -40], sa: -120, sg: 70, sb: -1 },
  // três sopros: dois toques e o bocal na boca para o terceiro, encostado
  vdvTapA: { hip: [12, -72], ln: 18, hd: -10, hF: [54, -6], hB: [16, 6], fF: [52, 0], fB: [-38, -2], sa: -10, sg: 98, sb: 52 },
  vdvTapBW: { hip: [6, -74], ln: 10, hd: -8, hF: [26, -24], hB: [2, -6], fF: [48, 0], fB: [-38, 0], sa: -50, sg: 98, sb: 44 },
  vdvTapB: { hip: [16, -70], ln: 22, hd: -12, hF: [56, 6], hB: [20, 12], fF: [56, 0], fB: [-38, -4], sa: 14, sg: 98, sb: 54 },
}));

Object.assign(MOVES.vendaval, {
  LF: {
    name: 'Passo na Corrente', s: 6, a: 3, r: 13,
    desc: 'Risca uma faixa curta sob os pés e desce nela como numa onda; a ponta da faixa bate à frente do bambu.',
    anim: [[0, 'ready'], [3, 'vdvStepW', 'o'], [6, { p: 'vdvStep', gh: 0.6 }, 'snap'], [9, { p: 'vdvStep', gh: 0.3 }], [15, { p: 'vdvStepEnd', gh: 0 }, 'o'], [22, 'ready', 'sine']],
    vel: [[0, 0], [3, 540], [8, 200], [11, 0]],
    hits: [{ f: 6, n: 3, box: [10, -170, 200, 130], dmg: 32, stun: 19, bstun: 11, kb: [220, 0], stop: 4, h: 'mid', fx: 'vdvTap', sfx: 'vdvKnock' }],
    ev: [[3, 'vdvMiniBandFx'], [6, 'vdvTipFx']],
  },
  LU: {
    name: 'Fio que Sobe', s: 6, a: 4, r: 14,
    anim: [[0, 'ready'], [3, 'vdvFlickW', 'o'], [6, { p: 'vdvFlick', gh: 0.6 }, 'snap'], [9, { p: 'vdvFlickTop', gh: 0.5 }], [14, { p: 'vdvFlickTop', gh: 0 }], [24, 'ready', 'sine']],
    vel: [[0, 0], [3, 200], [7, 0]],
    hits: [{ f: 6, n: 4, seg: VDV_STAFF, pad: 22, dmg: 32, stun: 22, bstun: 11, kb: [60, -560], akb: [60, -640], stop: 4, h: 'high', fx: 'vdvUp', sfx: 'vdvWhistle' }],
    ev: [[6, 'vdvThreadFx']],
  },
  LD: {
    name: 'Bambu Rente', s: 6, a: 3, r: 13,
    anim: [[0, 'ready'], [3, 'vdvLowW', 'o'], [6, { p: 'vdvLow', gh: 0.6 }, 'snap'], [9, 'vdvLow'], [15, 'vdvLowW', 'o'], [22, 'ready', 'sine']],
    vel: [[0, 0], [3, 240], [7, 0]],
    hits: [{ f: 6, n: 3, seg: VDV_TIP, pad: 18, dmg: 30, stun: 18, bstun: 11, kb: [170, 0], stop: 4, h: 'low', fx: 'vdvTap', sfx: 'vdvKnock' }],
    ev: [[6, 'vdvDustFx']],
  },
  // gomo que puxa: a ponta engancha e puxa; ele já desliza para trás
  LB: {
    name: 'Gomo que Puxa', s: 5, a: 4, r: 15,
    anim: [[0, 'ready'], [2, 'vdvHookW', 'o'], [5, { p: 'vdvHook', gh: 0.7 }, 'snap'], [9, { p: 'vdvHook', gh: 0.3 }], [14, { p: 'vdvHookBack', gh: 0 }, 'o'], [24, 'ready', 'sine']],
    vel: [[0, 0], [2, 300], [5, 100], [6, -80], [9, -400], [14, -120], [17, 0]],
    hits: [{ f: 5, n: 4, seg: VDV_STAFF, pad: 20, dmg: 30, stun: 20, bstun: 12, kb: [-160, 0], stop: 4, h: 'mid', fx: 'vdvPull', sfx: 'vdvWhistle' }],
    ev: [[5, 'vdvPullFx']],
  },
  KF: {
    name: 'Chute que Voa', s: 7, a: 6, r: 17,
    anim: [[0, 'ready'], [3, 'vdvFlyW', 'o'], [7, { p: 'vdvFly', gh: 0.7 }, 'snap'], [13, { p: 'vdvFly', gh: 0.3 }], [21, { p: 'vdvFlyEnd', gh: 0 }, 'o'], [30, 'ready', 'sine']],
    vel: [[0, 0], [3, 120], [6, 600], [12, 220], [16, 0]],
    hits: [{ f: 7, n: 6, seg: VDV_LEG_HIP, pad: 22, dmg: 54, stun: 24, bstun: 14, kb: [520, 0], stop: 6, h: 'mid', fx: 'vdvKick', sfx: 'vdvGust', big: 1 }],
    ev: [[3, 'vdvSurfFx'], [7, 'vdvKickArc']],
  },
  // salto com vara: dentro da coluna dele, o salto sobe o dobro
  KU: {
    name: 'Salto com Vara', s: 8, a: 5, r: 22, landEnds: true, landLag: 8,
    desc: 'Crava o bambu e uma coluna de ar pequena o ergue junto com quem estiver em cima; dentro da coluna dele, sobe o dobro.',
    anim: [[0, 'ready'], [4, 'vdvVaultW', 'o'], [8, { p: 'vdvVault', gh: 0.7 }, 'snap'], [12, { p: 'vdvVaultTop', gh: 0.4 }], [20, { p: 'vdvFall', gh: 0 }, 'o'], [35, 'ready', 'sine']],
    vel: [[0, 0], [3, 240], [8, 60]],
    script(M, F, O, f) { if (f === 8) F.vy = vdvInOwn(M, F, 'sobe') ? -1500 : -760; },
    hits: [{ f: 8, n: 5, box: [-40, -260, 180, 260], dmg: 52, stun: 30, kb: [70, -1100], akb: [70, -1060], stop: 6, h: 'mid', fx: 'vdvUp', sfx: 'vdvGust', big: 1 }],
    ev: [[4, 'vdvPlantFx'], [8, 'vdvMiniColFx']],
    jc: true, cw: [8, 26],
  },
  KB: {
    name: 'Coice de Remoinho', s: 9, a: 5, r: 19,
    anim: [[0, 'ready'], [5, { p: 'vdvMuleW', turn: 0.5 }, 'i2'], [9, { p: 'vdvMule', turn: 1, gh: 0.7 }, 'snap'], [14, { p: 'vdvMule', turn: 1.1, gh: 0.3 }], [21, { p: 'ready', turn: 0.4, gh: 0 }, 'o'], [33, { p: 'ready', turn: 0 }, 'sine']],
    vel: [[0, 0], [4, 160], [9, 40], [11, 0]],
    hits: [{ f: 9, n: 5, seg: VDV_HEEL_HIP, pad: 22, dmg: 56, stun: 24, bstun: 15, kb: [560, 0], stop: 6, h: 'high', fx: 'vdvKick', sfx: 'vdvSwirl', big: 1 }],
    ev: [[9, 'vdvSwirlFx']],
  },
  // ---------- no ar ↓ ----------
  JLD: {
    name: 'Ponta que Desce', s: 5, a: 4, r: 11, air: true, landLag: 5,
    desc: 'No ar, aponta o bambu para baixo e solta uma rajada que desce até o chão: quem está embaixo vai junto para o chão.',
    anim: [[0, 'vdvFall'], [3, 'vdvDipW', 'o'], [5, { p: 'vdvDip', gh: 0.5 }, 'snap'], [9, 'vdvDip'], [20, 'vdvFall', 'sine']],
    hits: [{ f: 5, n: 4, box: [-10, -110, 170, 220], dmg: 34, stun: 18, kb: [150, -100], akb: [150, 320], stop: 4, h: 'high', fx: 'vdvTap', sfx: 'vdvKnock' }],
    ev: [[5, 'vdvMiniDownFx'], [5, 'vdvTipFx']],
    cancel: ['JK', 'JH', 'JS', 'JKD', 'JHD', 'JSD'], cw: [5, 16],
  },
  // bambu martelo: desce cravando o bambu; quica quem está embaixo
  JHD: {
    name: 'Bambu Martelo', s: 8, a: 14, r: 12, air: true, landEnds: true, landLag: 12,
    anim: [[0, 'vdvFall'], [5, { p: 'vdvHammerW', gh: 0.3 }, 'o'], [8, { p: 'vdvHammer', gh: 1 }, 'snap'], [22, { p: 'vdvHammer', gh: 0.5 }], [34, { p: 'vdvFall', gh: 0 }, 'sine']],
    impulse: [[8, 1500, 160]],
    hits: [{ f: 8, n: 14, seg: VDV_STAFF, pad: 24, dmg: 60, stun: 24, bstun: 16, kb: [200, -300], akb: [120, 1080], gb: true, stop: 8, h: 'high', fx: 'vdvHeavy', sfx: 'vdvKnockHeavy', big: 1 }],
    ev: [[5, 'vdvBreathFx'], [8, 'vdvSmashFx']],
    onLand(M, F) { emit(M, 'mvfx', F, { name: 'vdvGroundFx', o: { r: 90 }, mv: 'JHD' }); },
  },
  JKD: {
    name: 'Pisão de Rajada', s: 6, a: 16, r: 10, air: true, landEnds: true, landLag: 8,
    anim: [[0, 'vdvFall'], [4, { p: 'vdvStompW' }, 'o'], [6, { p: 'vdvStomp', gh: 0.7 }, 'snap'], [22, { p: 'vdvStomp', gh: 0.4 }], [32, 'vdvFall', 'sine']],
    impulse: [[6, 1150, 860]],
    hitBounce: [240, 780],
    hits: [{ f: 6, n: 16, seg: VDV_LEG, pad: 22, dmg: 46, stun: 22, bstun: 14, kb: [300, -160], akb: [260, 600], stop: 5, h: 'high', fx: 'vdvKick', sfx: 'vdvGust' }],
    ev: [[6, 'vdvKickArc']],
  },
  // ---------- combo fluido neutro: Três Sopros ----------
  // dois toques da ponta e o terceiro é o bocal na boca, encostado: o sopro estoura no peito e arremessa
  LC: {
    name: 'Três Sopros', s: 3, a: 22, r: 24, multi: true,
    anim: [
      [0, 'vdvRev'], [1, { p: 'vdvJabW', gh: 0.2 }, 'o'], [3, { p: 'vdvTapA', gh: 0.7 }, 'snap'], [6, 'vdvTapA'],
      [8, { p: 'vdvTapBW', gh: 0.3 }, 'o'], [11, { p: 'vdvTapB', gh: 0.8 }, 'snap'], [14, 'vdvTapB'],
      [17, { p: 'vdvBlowW', gh: 0.5, glow: 0.8 }, 'o'], [21, { p: 'vdvBlow', gh: 1 }, 'snap'], [27, { p: 'vdvBlow', gh: 0.4 }], [36, { p: 'vdvBlowEnd', gh: 0 }, 'o'], [48, 'ready', 'sine'],
    ],
    hits: [
      { f: 3, n: 3, seg: VDV_TIP, pad: 22, dmg: 24, stun: 26, bstun: 9, kb: [40, 0], stop: 3, h: 'mid', fx: 'vdvTap', sfx: 'vdvKnock' },
      { f: 11, n: 3, seg: VDV_TIP, pad: 24, dmg: 26, stun: 26, bstun: 10, kb: [0, 0], stop: 4, h: 'mid', fx: 'vdvTap', sfx: 'vdvWhistle' },
      { f: 21, n: 4, box: [10, -190, 200, 170], dmg: 68, stun: 36, bstun: 16, kb: [880, -340], akb: [880, -360], wb: true, stop: 10, h: 'mid', fx: 'vdvBlast', sfx: 'vdvBlow', big: 2 },
    ],
    ev: [[3, 'vdvTipFx'], [11, 'vdvTipFx'], [17, 'vdvBreathFx'], [21, 'vdvBlowFx']],
    script(M, F, O, f) {
      if (f <= 2 && !(F.hitMask & 1)) vdvChase(F, O, 96, 560);
      if (!vdvCanHold(F, O)) return;
      vdvPin(M, F, O, f, 4, 20, 'hitMid');
      if (f >= 4 && f <= 18) vdvChase(F, O, 96, 260);
    },
    cancel: ['X'], cw: [25, 44],
  },
});

// o monge está dentro de uma corrente dele daquele tipo? (os roteiros só leem as correntes dele, que não dependem do rival)
function vdvInOwn(M, F, kind) {
  for (const P of M.projectiles) if (!P.dead && P.type === 'vdvCorrente' && P.vdv === F.slot && P.kind === kind && vdvIn(P, F)) return true;
  return false;
}
