// Monge da Névoa — especiais, Fogo Interior (↓ pesado), Água Mole, Pedra Dura (← pesado), os especiais no ar e o supremo.
//   especial      Sacudir a Copa          abre a copa de lado num tranco: três gotas em leque raso (12 cada)
//   → especial    Passo de Bruma          o corpo vira bruma por um instante (tangível) e a haste sai um passo à frente
//   ↓ especial    Ferver                  estouro de vapor (24) e o Vapor (NVV, nevoa-extra.js); custa 25 (calor >= 35).
//                                         Corpo Frio: Bafo Frio, só o estouro (16)
//   ↑ especial    Subida do Vapor         o corpo sobe numa estocada reta; invulnerável de 1 a 7 (custa 10; sem calor, não)
//   ← especial    Sombrinha Aberta        a copa na frente segura o golpe e responde fechando (NSB); bebe o projétil de
//                                         frente (+10); sem nada, estoca no 24
//   ↓ pesado      Fogo Interior           senta e respira o calor de volta (+30 no 32); palma de vapor no 34; recarga 300
//   ← pesado      Água Mole, Pedra Dura   três pingos no mesmo lugar; o terceiro fura a guarda; +8 se os três acertarem
//   no ar         Pancada de Chuva        a copa vira de boca para baixo e despeja cinco gotas em cone
//   no ar ↓       Evaporar                estouro (20) e o Vapor; custa 30 (calor >= 40)
//   supremo       Monção                  CINE.nvoMonsoon
'use strict';

const NVO_X_LEN = 300, NVO_X_FINAL = 250, NVO_X_OPEN = 20;
const NVO_X_RAIN = [[100, 16], [118, 18], [136, 20], [154, 22], [172, 24]];
const NVO_X_FALL = [200, 50];
const NVO_X_PALM = 100, NVO_X_HEAT_DIV = 4, NVO_X_HEAT_MAX = 25, NVO_X_AFTER = 50;

Object.assign(NVO_DEF.poses, nvoPoses({
  // sacudir a copa: a sombrinha desce do ombro para o lado e abre num tranco
  nvoShakeW: { hip: [-4, -76], ln: -10, hd: 10, hF: [14, 6], hB: [24, 30], fF: [30, 0], fB: [-28, 0], sa: -62, sg: 30, aux: 0.08 },
  nvoShake: { hip: [12, -74], ln: 6, hd: 4, hF: [44, 10], hB: [-20, 24], fF: [42, 0], fB: [-28, 0], sa: 2, sg: 18, aux: 1, glow: 0.3 },
  nvoShakeEnd: { hip: [8, -76], ln: 2, hd: 6, hF: [36, 12], hB: [-12, 28], fF: [40, 0], fB: [-28, 0], sa: -8, sg: 18, aux: 0.7 },
  // passo de bruma: o corpo se espalha (a pose esticada para a frente) e a haste sai na ponta
  nvoMistW: { hip: [-8, -76], ln: -4, hd: 8, hF: [10, 10], hB: [-20, 18], fF: [30, 0], fB: [-34, 0], sa: -10, sg: 50 },
  nvoMist: { hip: [24, -70], ln: 16, hd: 0, hF: [46, -4], hB: [-34, 10], fF: [64, 0], fB: [-30, -6], sa: -4, sg: 30 },
  nvoMistThrust: { hip: [30, -66], ln: 20, hd: -2, hF: [60, -8], hB: [-38, 8], fF: [74, 0], fB: [-34, 0], sa: -4, sg: 14, glow: 0.4 },
  // subida do vapor: o corpo reto, a haste de ponta para cima, sem giro
  nvoAscendW: { hip: [0, -56], ln: 16, hd: 10, hF: [18, 28], hB: [-6, 32], fF: [28, 0], fB: [-30, 0], sa: -80, sg: 30 },
  nvoAscend: { hip: [2, -96], ln: -4, hd: -12, hF: [14, -60], hB: [-12, 20], fF: [8, -4], fB: [-6, -2], sa: -90, sg: 16, glow: 0.7 },
  nvoAscendTop: { hip: [0, -94], ln: 8, hd: -4, hF: [24, -40], hB: [-20, 10], fF: [12, -24], fB: [-8, -12], sa: -70, sg: 26 },
  // sombrinha aberta: a copa na frente, de escudo; depois fecha e espeta
  nvoShieldW: { hip: [-4, -76], ln: -6, hd: 8, hF: [18, 6], hB: [20, 20], fF: [30, 0], fB: [-32, 0], sa: -30, sg: 24, aux: 0.4 },
  nvoShield: { hip: [-8, -72], ln: -8, hd: 10, hF: [30, 2], hB: [22, 14], fF: [32, 0], fB: [-36, 0], sa: -4, sg: 16, aux: 1 },
  nvoShut: { hip: [-10, -74], ln: -10, hd: 8, hF: [10, 2], hB: [12, 18], fF: [30, 0], fB: [-36, 0], sa: -4, sg: 46, aux: 0 },
  nvoStab: { hip: [26, -66], ln: 18, hd: 0, hF: [56, -8], hB: [-30, 6], fF: [72, 0], fB: [-34, 0], sa: -4, sg: 16, glow: 0.4 },
  // fogo interior: a palma de vapor que sai do sentado
  nvoSteamPalmW: { hip: [-4, -60], ln: 12, hd: 8, hF: [10, 20], hB: [6, 12], fF: [30, 0], fB: [-30, 0], sa: 0, sg: 54, glow: 1 },
  nvoSteamPalm: { hip: [20, -70], ln: 14, hd: 2, hF: [-10, 30], hB: [58, -10], fF: [52, 0], fB: [-32, 0], sa: 30, sg: 54, glow: 1 },
  // água mole, pedra dura: três pingos da ponta, sempre no mesmo lugar
  nvoDripW: { hip: [2, -76], ln: 0, hd: 10, hF: [18, 0], hB: [-10, 22], fF: [36, 0], fB: [-30, 0], sa: -2, sg: 46 },
  nvoDrip: { hip: [12, -74], ln: 8, hd: 6, hF: [40, -4], hB: [-16, 20], fF: [44, 0], fB: [-30, 0], sa: -2, sg: 22 },
  nvoDripHard: { hip: [24, -68], ln: 16, hd: 2, hF: [58, -6], hB: [-30, 14], fF: [62, 0], fB: [-32, 0], sa: -2, sg: 12, glow: 0.6 },
  // pancada de chuva: a copa aberta embaixo dele, de boca para cima; vira e despeja
  nvoBowlAir: { hip: [0, -94], ln: 16, hd: 14, hF: [30, 30], hB: [12, 26], fF: [16, -40], fB: [-12, -24], sa: 100, sg: 12, aux: 1 },
  nvoPourAir: { hip: [0, -92], ln: 24, hd: 18, hF: [44, 30], hB: [16, 22], fF: [18, -38], fB: [-12, -22], sa: 14, sg: 12, aux: 1 },
  // supremo
  nvoXThrust: { hip: [30, -64], ln: 22, hd: -2, hF: [60, -10], hB: [-30, 8], fF: [80, 0], fB: [-34, 0], sa: -4, sg: 14, glow: 0.6 },
  nvoXPlant: { hip: [6, -70], ln: 10, hd: 12, hF: [28, 18], hB: [-14, 26], fF: [36, 0], fB: [-28, 0], sa: 70, sg: 30, aux: 1, glow: 0.6 },
  nvoXPalm: { hip: [24, -68], ln: 16, hd: 0, hF: [-12, 28], hB: [60, -14], fF: [56, 0], fB: [-34, 0], sa: 170, sg: 20, glow: 1 },
}));

// a fervura: no quadro 12, se o calor deu, paga e vira Vapor (nunca no último quadro)
function nvoBoilScript(cost) {
  return (M, F) => {
    if (F.mf !== NVO_BOIL_F || !F.nvoHot || F.nvoHeat < cost + NVO_MARGIN) return;
    nvoAdd(M, F, -cost, 'boil');
    startMove(M, F, 'NVV', 0);
  };
}

Object.assign(MOVES.nevoa, {
  SN: {
    name: 'Sacudir a Copa', s: 10, a: 3, r: 18, special: true,
    desc: 'Abre a sombrinha de lado num tranco e as gotas da borda voam: três gotas em leque raso, até uns 300.',
    anim: [[0, 'ready'], [5, { p: 'nvoShakeW', gh: 0.2 }, 'o'], [8, { p: 'nvoShakeW', hip: [-6, -76] }], [10, { p: 'nvoShake', gh: 0.6 }, 'snap'], [14, 'nvoShake'], [20, 'nvoShakeEnd', 'o'], [31, 'ready', 'sine']],
    proj: [[10, 'nvoSpray', { a: -12, dy: -6 }], [10, 'nvoSpray', { a: -3, dy: 4 }], [10, 'nvoSpray', { a: 6, dy: 14 }]],
    ev: [[5, 'nvoShakeFx'], [10, 'nvoOpenFx']],
    cancel: ['X'], cw: [10, 24],
  },
  SF: {
    name: 'Passo de Bruma', s: 10, a: 8, r: 16, special: true, lateHits: 2,
    desc: 'O corpo vira bruma por um instante e a haste sai dela um passo à frente. Continua tangível. Em Fervura, um acerto de vapor a mais.',
    anim: [[0, 'ready'], [3, { p: 'nvoMistW', gh: 0.4, vis: 0.7 }, 'o'], [6, { p: 'nvoMist', gh: 1, vis: 0.45 }, 'sine'], [9, { p: 'nvoMist', gh: 0.8, vis: 0.6 }], [10, { p: 'nvoMistThrust', gh: 0.6, vis: 1 }, 'snap'],
      [13, { p: 'nvoMist', gh: 0.3 }, 'o'], [14, { p: 'nvoMistThrust', gh: 0.5 }, 'snap'], [18, 'nvoMistThrust'], [24, 'nvoLungeEnd', 'o'], [34, 'ready', 'sine']],
    vel: [[0, 0], [3, 900], [9, 900], [10, 120], [12, 0]],
    hits: [
      { f: 10, n: 3, seg: NVO_HAND, pad: 22, dmg: 22, stun: 26, bstun: 10, kb: [60, 0], stop: 4, h: 'mid', fx: 'nvoTap', sfx: 'nvoTap' },
      { f: 14, n: 3, seg: NVO_TIP, pad: 22, dmg: 30, stun: 24, bstun: 13, kb: [460, 0], stop: 6, h: 'mid', fx: 'nvoHeavy', sfx: 'nvoStaff', big: 1 },
      { f: 17, n: 2, box: [20, -170, 150, 150], dmg: 10, stun: 22, bstun: 8, kb: [300, -60], stop: 3, h: 'mid', fx: 'nvoSteam', sfx: 'nvoHiss', nvoBoilOnly: 1 },
    ],
    ev: [[3, 'nvoMistStep'], [10, 'nvoTipFx'], [14, 'nvoTipFx'], [17, 'nvoSteamPuff']],
    cancel: ['X'], cw: [14, 28],
  },
  SD: {
    name: 'Ferver', s: 8, a: 4, r: 14, special: true,
    desc: 'Ferve o corpo e vira nuvem (custa 25; precisa de 35). Qualquer botão condensa: ele cai de cima como chuva. Corpo Frio: Bafo Frio, só o estouro.',
    anim: [[0, 'ready'], [4, { p: 'nvoBoil', glow: 0.6 }, 'o'], [8, { p: 'nvoBoil', glow: 1, sq: 0.94 }, 'snap'], [11, { p: 'nvoBoil', hd: 24 }], [14, { p: 'nvoCrouch', glow: 0.3 }, 'o'], [26, 'ready', 'sine']],
    hits: [
      { f: 8, n: 4, box: [-90, -190, 180, 190], dmg: 24, stun: 22, bstun: 12, kb: [320, -260], akb: [320, -420], stop: 6, h: 'mid', fx: 'nvoSteam', sfx: 'nvoBoil', big: 1, nvoHot: 1 },
      { f: 8, n: 4, box: [-70, -170, 140, 170], dmg: 16, stun: 18, bstun: 10, kb: [240, 0], stop: 4, h: 'mid', fx: 'nvoCold', sfx: 'nvoCold', nvoCold: 1 },
    ],
    script: nvoBoilScript(NVO_SD_COST),
    ev: [[4, 'nvoBoilUp'], [8, 'nvoBurstFx']],
    cancel: ['X'], cw: [8, 20],
  },
  SU: {
    name: 'Subida do Vapor', s: 5, a: 10, r: 18, special: true, landEnds: true, landLag: 10,
    desc: 'Sobe junto com o vapor numa estocada reta, a sombrinha fechada de ponta para cima: invulnerável no começo (custa 10). Sem calor, a mesma estocada sem a proteção.',
    anim: [[0, 'ready'], [3, { p: 'nvoAscendW', gh: 0.2 }, 'o'], [5, { p: 'nvoAscend', gh: 1 }, 'snap'], [12, { p: 'nvoAscend', gh: 0.8 }], [16, { p: 'nvoAscendTop', gh: 0.4 }, 'o'], [24, { p: 'nvoFall', gh: 0 }, 'sine'], [33, 'nvoFall']],
    vel: [[0, 0], [2, 300], [5, 120]],
    impulse: [[5, -1480, 80]],
    hits: [
      { f: 5, n: 4, seg: [NVO_TIP, ['hip', 'neck', 'head']], pad: 30, dmg: 30, stun: 30, bstun: 13, kb: [60, -760], akb: [60, -820], stop: 6, h: 'mid', fx: 'nvoSteam', sfx: 'nvoGeyser' },
      { f: 9, n: 6, seg: [NVO_TIP, ['neck', 'head']], pad: 32, dmg: 40, stun: 34, kb: [220, -900], akb: [240, -940], stop: 8, h: 'mid', fx: 'nvoHeavy', sfx: 'nvoStaff', big: 1 },
    ],
    script(M, F, O, f) { if (F.nvoHot && f >= 1 && f <= 7) F.inv = Math.max(F.inv, 1); },
    ev: [[3, 'nvoFloorTouch'], [5, 'nvoAscendFx']],
    cancel: ['X'], cw: [9, 24],
  },
  SB: {
    name: 'Sombrinha Aberta', s: 24, a: 4, r: 16, special: true, cd: 90,
    counter: [4, 20], counterStay: true, counterMove: 'NSB', counterInv: 10,
    desc: 'Abre a copa na frente: segura o golpe e responde fechando e espetando. Projétil de frente é bebido pela copa (+10 de calor). Sem nada, estoca no fim. Recarga.',
    anim: [[0, 'ready'], [3, { p: 'nvoShieldW', gh: 0.2 }, 'o'], [5, { p: 'nvoShield', sq: 0.96 }, 'snap'], [12, 'nvoShield', 'sine'], [20, { p: 'nvoShield', hd: 6 }, 'sine'],
      [22, 'nvoShut', 'o'], [24, { p: 'nvoStab', gh: 0.7 }, 'snap'], [28, 'nvoStab'], [34, 'nvoLungeEnd', 'o'], [44, 'ready', 'sine']],
    vel: [[0, 0], [21, 0], [23, 420], [27, 0]],
    hits: [{ f: 24, n: 4, seg: NVO_TIP, pad: 22, dmg: 26, stun: 22, bstun: 12, kb: [360, 0], stop: 5, h: 'mid', fx: 'nvoTap', sfx: 'nvoStaff' }],
    ev: [[3, 'nvoOpenFx'], [22, 'nvoShutFx']],
    cancel: ['X'], cw: [24, 34],
  },
  // a resposta da Sombrinha Aberta: fecha a copa na cara do golpe e espeta
  NSB: {
    name: 'Fecha e Espeta', s: 5, a: 4, r: 18, special: true,
    desc: 'A copa que segurou o golpe fecha num estalo e a ponta entra.',
    anim: [[0, { p: 'nvoShield', aux: 1 }], [3, { p: 'nvoShut', gh: 0.4 }, 'snap'], [5, { p: 'nvoStab', gh: 1 }, 'snap'], [9, 'nvoStab'], [16, 'nvoLungeEnd', 'o'], [27, 'ready', 'sine']],
    vel: [[0, 0], [3, 520], [7, 0]],
    hits: [{ f: 5, n: 4, seg: NVO_TIP, pad: 26, dmg: 56, stun: 28, bstun: 14, kb: [560, -120], stop: 9, h: 'mid', fx: 'nvoHeavy', sfx: 'nvoStaff', big: 1, unblock: true }],
    ev: [[3, 'nvoShutFx'], [5, 'nvoTipFx']],
    cancel: ['X'], cw: [5, 20],
  },
  HD: {
    name: 'Fogo Interior', s: 34, a: 4, r: 18, cd: 300,
    desc: 'Senta e respira o calor de volta para o corpo: 32 quadros sem defesa e +30 de calor. Levanta numa palma de vapor. Recarga longa.',
    anim: [[0, 'ready'], [6, { p: 'nvoMeditate', sq: 0.94 }, 'o'], [10, 'nvoMeditate', 'o'], [20, { p: 'nvoMeditate', ln: -4, glow: 1 }, 'sine'], [30, { p: 'nvoMeditate', ln: 4, glow: 1 }, 'sine'],
      [32, { p: 'nvoSteamPalmW', gh: 0.3 }, 'o'], [34, { p: 'nvoSteamPalm', gh: 1 }, 'snap'], [38, 'nvoSteamPalm'], [44, { p: 'nvoSteamPalm', glow: 0.4 }, 'o'], [56, 'ready', 'sine']],
    vel: [[0, 0], [32, 0], [34, 420], [37, 0]],
    hits: [{ f: 34, n: 4, seg: NVO_PALM_B, pad: 30, dmg: 34, stun: 26, bstun: 14, kb: [480, -200], akb: [480, -320], stop: 7, h: 'mid', fx: 'nvoSteam', sfx: 'nvoHiss', big: 1 }],
    script(M, F, O, f) {
      if (f !== 32) return;
      if (nvoLive(M)) nvoAdd(M, F, NVO_GAIN_TUMMO, 'tummo');
      emit(M, 'nvoTummo', F, { heat: Math.round(F.nvoHeat) });
    },
    ev: [[6, 'nvoSitFx'], [34, 'nvoSteamPalmFx']],
    cancel: ['X'], cw: [34, 44],
  },
  HB: {
    name: 'Água Mole, Pedra Dura', s: 9, a: 14, r: 16,
    desc: 'Três pingos da ponta no mesmo lugar; o terceiro fura a guarda. Se os três acertarem, +8 de calor.',
    anim: [[0, 'ready'], [5, 'nvoDripW', 'o'], [9, { p: 'nvoDrip', gh: 0.4 }, 'snap'], [12, 'nvoDripW', 'o'], [15, { p: 'nvoDrip', gh: 0.4 }, 'snap'], [18, { p: 'nvoDripW', hip: [-2, -76] }, 'o'],
      [21, { p: 'nvoDripHard', gh: 1 }, 'snap'], [25, 'nvoDripHard'], [31, 'nvoPokeEnd', 'o'], [39, 'ready', 'sine']],
    vel: [[0, 0], [5, 160], [9, 0], [18, 0], [20, 380], [23, 0]],
    hits: [
      { f: 9, n: 2, seg: NVO_TIP, pad: 22, dmg: 14, stun: 22, bstun: 14, kb: [40, 0], stop: 3, h: 'mid', fx: 'nvoTap', sfx: 'nvoTap' },
      { f: 15, n: 2, seg: NVO_TIP, pad: 22, dmg: 14, stun: 22, bstun: 14, kb: [40, 0], stop: 3, h: 'mid', fx: 'nvoTap', sfx: 'nvoTap' },
      { f: 21, n: 2, seg: NVO_TIP, pad: 24, dmg: 22, stun: 26, bstun: 16, kb: [380, 0], stop: 8, h: 'mid', fx: 'nvoHeavy', sfx: 'nvoStaff', big: 1, gbreak: true },
    ],
    ev: [[9, 'nvoTipFx'], [15, 'nvoTipFx'], [21, 'nvoStoneFx']],
    cancel: ['S', 'X'], cw: [21, 31],
  },
  // ---------- no ar ----------
  JS: {
    name: 'Pancada de Chuva', s: 8, a: 6, r: 12, air: true, special: true, landLag: 8,
    desc: 'No ar, vira a copa de boca para baixo e despeja: cinco gotas em cone, de cima.',
    anim: [[0, 'nvoFall'], [4, { p: 'nvoBowlAir', gh: 0.2 }, 'o'], [7, { p: 'nvoBowlAir', ln: 10 }], [8, { p: 'nvoPourAir', gh: 0.6 }, 'snap'], [14, 'nvoPourAir'], [26, { p: 'nvoFall', gh: 0 }, 'sine']],
    impulse: [[4, -260]],
    proj: [[8, 'nvoPour', { i: 0 }], [8, 'nvoPour', { i: 1 }], [9, 'nvoPour', { i: 2 }], [9, 'nvoPour', { i: 3 }], [10, 'nvoPour', { i: 4 }]],
    ev: [[4, 'nvoOpenFx'], [8, 'nvoPourFx']],
  },
  JSD: {
    name: 'Evaporar', s: 8, a: 4, r: 16, air: true, special: true, landLag: 8,
    desc: 'Ferve no ar: estouro de vapor e vira nuvem (custa 30; precisa de 40). Sem calor, só o estouro.',
    anim: [[0, 'nvoFall'], [4, { p: 'nvoBoil', glow: 0.6, fF: [20, -30], fB: [-16, -24], hip: [0, -92] }, 'o'], [8, { p: 'nvoCloud', glow: 1, gh: 0.6 }, 'snap'], [12, { p: 'nvoCloud', glow: 0.6 }], [20, { p: 'nvoFall', glow: 0 }, 'o'], [28, 'nvoFall']],
    hits: [{ f: 8, n: 4, box: [-90, -200, 180, 200], dmg: 20, stun: 22, bstun: 12, kb: [300, -260], akb: [300, -400], stop: 6, h: 'high', fx: 'nvoSteam', sfx: 'nvoBoil', big: 1 }],
    script: nvoBoilScript(NVO_JSD_COST),
    ev: [[4, 'nvoBoilUp'], [8, 'nvoBurstFx']],
  },
  // ---------- supremo ----------
  X: {
    name: 'Monção', super: true, special: true, freeze: 20,
    desc: 'A chuva inteira do céu cai num lugar só: crava a sombrinha aberta, ferve o corpo em nuvens que fecham o céu, cinco cortinas de chuva, a coluna d\'água e a palma que solta todo o vapor (mais forte quanto mais calor).',
    s: 18, a: 8, r: 22,
    anim: [[0, 'ready'], [5, { p: 'nvoLungeW', gh: 0.3, glow: 0.6 }, 'o'], [16, { p: 'nvoLungeW', hip: [-18, -70], glow: 1 }], [18, { p: 'nvoXThrust', gh: 1 }, 'snap'], [26, 'nvoXThrust'], [34, { p: 'nvoLungeEnd', gh: 0 }, 'o'], [48, 'ready', 'sine']],
    // agacha no flash e dispara ainda com o tempo parado; para rente ao rival
    script(M, F, O, f) {
      if (f < 8) F.vx = 0;
      else if (f <= 25) chaseTo(F, O, 70, 1400);
      else F.vx *= 0.8;
    },
    hits: [{ f: 18, n: 8, seg: NVO_TIP, pad: 30, dmg: NVO_X_OPEN, stun: 40, bstun: 26, kb: [60, -120], stop: 10, h: 'mid', fx: 'nvoHeavy', sfx: 'nvoStaff', chip: 20, g: 60, big: 2, cine: 'nvoMonsoon' }],
    ev: [[2, 'nvoXCall'], [18, 'nvoTipFx']],
  },
});

// ---------- cinemática do supremo: Monção ----------
NVO_DEF.anims['cine.nvoMonsoon'] = {
  k: [
    [0, { p: 'nvoXThrust', gh: 0.6 }], [10, { p: 'nvoShakeEnd', gh: 0 }, 'o'],
    // 16: finca a sombrinha aberta de lado no chão; 20: o corpo ferve inteiro, o cabelo primeiro
    [16, { p: 'nvoXPlant', sq: 0.95 }, 'snap'], [22, { p: 'nvoBoil', glow: 1 }, 'o'], [34, { p: 'nvoBoil', glow: 1, hd: 26, vis: 0.85 }, 'sine'],
    [48, { p: 'nvoCloud', glow: 1, vis: 0.4, gh: 0.6 }, 'sine'], [58, { p: 'nvoCloud', vis: 0 }, 'sine'],
    // 60 a 240: ele é a nuvem e a chuva (o corpo não aparece)
    [240, { p: 'nvoCloud', vis: 0 }],
    // 244: condensa dentro da coluna; 250: a palma no peito
    [244, { p: 'nvoCloud', vis: 0.6, gh: 1, glow: 1 }, 'o'], [247, { p: 'nvoSteamPalmW', vis: 1, glow: 1 }, 'o'], [250, { p: 'nvoXPalm', gh: 1 }, 'snap'], [262, 'nvoXPalm'],
    [276, { p: 'nvoSteamPalm', glow: 0.4, gh: 0 }, 'o'], [NVO_X_LEN, 'ready', 'sine'],
  ],
  blend: 2,
};

CINE.nvoMonsoon = {
  len: NVO_X_LEN, aAnim: 'cine.nvoMonsoon',
  vAnim: [[0, 'cineHit'], [22, 'cineHitLoop'], [196, 'cineHit'], [204, 'cineHitLoop'], [NVO_X_FINAL - 4, 'cineHit']],
  setup(M, A, D) {
    nvoInit(M, A);
    const f = A.face, lim = ARENA.half - ARENA.wallPad - 40;
    const vx = clamp(D.x, -lim + 220, lim - 220);
    emit(M, 'nvoXSetup', A, { target: D.slot, cx: vx, side: f, ux: vx - f * 150 });
    return {
      a: [[0, A.x, 0], [16, vx - f * 150, 0, 'o'], [240, vx - f * 150, 0], [246, vx - f * 56, -20, 'o'], [NVO_X_FINAL, vx - f * 48, 0, 'i2'], [272, vx - f * 60, 0, 'o'], [NVO_X_LEN, vx - f * 60, 0]],
      v: [[0, D.x, D.y], [22, vx, -10, 'o'], [196, vx, -14, 'sine'], [204, vx, 0, 'i2'], [NVO_X_FINAL - 1, vx, -4]],
    };
  },
  events: [
    [20, 'nvoXBoil'], [60, 'nvoXCloud'],
    ...NVO_X_RAIN.map(([f]) => [f - 6, 'nvoXRain']),
    ...NVO_X_RAIN.map(([f, dmg]) => [f, 'dmg', { dmg, fx: 'nvoRain', sfx: 'nvoXRain' }]),
    [NVO_X_FALL[0] - 8, 'nvoXFall'],
    [NVO_X_FALL[0], 'dmg', { dmg: NVO_X_FALL[1], fx: 'nvoHeavy', sfx: 'nvoXFall', big: 1 }],
    [NVO_X_FINAL - 8, 'nvoXCondense'], [NVO_X_FINAL + 2, 'nvoXPalm'], [282, 'nvoXClear'],
  ],
  step(M, A, D, f) {
    // a palma solta o calor que ele tinha: +1 a cada 4 de calor, até 25 (antes do golpe final, no mesmo quadro)
    if (f === NVO_X_FINAL && D.hp > 1) {
      const extra = Math.min(NVO_X_HEAT_MAX, Math.floor(A.nvoHeat / NVO_X_HEAT_DIV));
      if (extra > 0) {
        D.hp = Math.max(1, D.hp - extra); D.comboDmg += extra;
        emit(M, 'nvoXHeat', A, { target: D.slot, dmg: extra, px: D.x, py: D.y - 110 });
      }
    }
    // depois: calor 50, Água, trilha e chuva zeradas
    if (f === NVO_X_LEN - 2) {
      nvoSetHeat(M, A, NVO_X_AFTER, 'super');
      A.nvoForm = 'agua'; A.nvoTrail = []; A.nvoRainQ = [];
    }
  },
  final: { f: NVO_X_FINAL, hit: { dmg: NVO_X_PALM, stun: 44, kb: [1300, -320], akb: [1300, -360], wb: true, stop: 20, h: 'mid', fx: 'nvoXHit', sfx: 'nvoXPalm', big: 2 } },
  cam: [[0, 'mid', 1.05], [18, 'victim', 0.95], [56, 'mid', 0.8], [100, 'victim', 0.84], [172, 'victim', 0.9], [200, 'victim', 1.05], [NVO_X_FINAL, 'victim', 1.25], [262, 'mid', 0.85], [NVO_X_LEN, 'mid', 1.0]],
};
