// Nauta — especiais, aéreos com especial, o supremo e a IA.
//   especial        Jato de Manobra       (10) cone curto de gás para a frente que empurra o oponente
//   → especial      Empurrão de Reação    (15) investida de ombro com os jatos das costas
//   ↓ especial      Soltar / Travar as Botas  crava a âncora e flutua (ou trava de novo)
//   ↑ especial      Decolagem             (10) sobe reto no jato das botas; segurando, chega no alto já à deriva
//   ← especial      Recolher o Cabo       travada: lança o gancho e traz o oponente um passo; à deriva: volta à âncora
//   no ar           Jato em Oito Direções (12) o gás sai na direção segurada e ela vai para o lado contrário
//   no ar ↓         Botas Primeiro        liga os ímãs e despenca; trava ao pousar, com tremor
//   supremo         Reentrada
'use strict';

const NAU_JET_V = 560;              // velocidade do jato em oito direções
const NAU_REEL_V = 980;             // velocidade do recolhimento do cabo

Object.assign(CHAR_DEFS.nauta.poses, nauPoses({
  // jato de manobra: firma as botas, estende a luva aberta e o gás sai do pulso; o corpo deita para trás contra o empuxo
  nauJetW: { hip: [-6, -64], ln: -2, hd: 6, hF: [18, -4], hB: [-30, 10], fF: [40, 0], fB: [-46, 0], aux: 1, nk: 0 },
  nauJet: { hip: [-14, -60], ln: -12, hd: 2, hF: [62, -10], hB: [-34, 14], fF: [44, 0], fB: [-52, 0], aux: 0, nk: 0 },
  nauJetEnd: { hip: [-10, -62], ln: -6, hd: 4, hF: [50, -2], hB: [-30, 14], fF: [42, 0], fB: [-50, 0], aux: 0, nk: 0 },
  // empurrão de reação: agacha, os jatos das costas acendem e ela sai de ombro, quase deitada
  nauRushW: { hip: [-18, -54], ln: 10, hd: 10, hF: [18, 16], hB: [-26, 6], fF: [36, 0], fB: [-54, 0], aux: 1, nk: 1 },
  nauRush: { hip: [26, -56], ln: 42, hd: -10, hF: [26, 18], hB: [-30, 20], fF: [62, -6], fB: [-52, -12], aux: 1, nk: 1 },
  nauRushEnd: { hip: [20, -58], ln: 24, hd: 0, hF: [38, 10], hB: [-24, 16], fF: [64, 0], fB: [-46, 0], aux: 0, nk: 1 },
  // soltar as botas: o joelho sobe, o calcanhar bate (o ímã desliga) e ela sobe encolhida
  nauStompW: { hip: [-2, -80], ln: -4, hd: 4, hF: [36, -20], hB: [-30, -16], fF: [30, -40], fB: [-34, 0], aux: 0 },
  nauUnlock: { hip: [0, -78], ln: 4, hd: -6, hF: [36, -30], hB: [-32, -28], fF: [22, -10], fB: [-24, -6], aux: 0 },
  // decolagem: agacha, as botas acendem e ela sobe de punho para cima
  nauLiftW: { hip: [-2, -46], ln: 20, hd: 10, hF: [30, 24], hB: [-18, 26], fF: [40, 0], fB: [-40, 0], aux: 1, nk: 1 },
  nauLift: { hip: [0, -98], ln: -12, hd: -20, hF: [22, -60], hB: [-16, -44], fF: [12, -16], fB: [-12, -8], aux: 1, nk: 1 },
  nauLiftTop: { hip: [0, -96], ln: -6, hd: -12, hF: [26, -54], hB: [-24, -30], fF: [16, -26], fB: [-14, -16], aux: 1, nk: 0 },
  // gancho do cabo: gira o gancho por trás e lança; depois puxa com as duas luvas
  nauHookW: { hip: [-10, -66], ln: -6, hd: 4, hF: [-18, -34], hB: [24, -10], fF: [40, 0], fB: [-44, 0], aux: 4, nk: 0 },
  nauHook: { hip: [16, -62], ln: 18, hd: -2, hF: [62, -16], hB: [-22, 10], fF: [58, 0], fB: [-44, 0], aux: 3, nk: 0 },
  nauHookPull: { hip: [-16, -62], ln: -14, hd: 8, hF: [30, -6], hB: [12, -4], fF: [36, 0], fB: [-52, 0], aux: 4, nk: 4 },
  // recolhendo o cabo à deriva: encolhida, as duas luvas no cabo, puxando
  nauReelIn: { hip: [0, -92], ln: 22, hd: 4, hF: [40, 18], hB: [28, 24], fF: [12, -30], fB: [-14, -24], aux: 4, nk: 4 },
  nauReelPull: { hip: [0, -92], ln: 10, hd: 0, hF: [26, 26], hB: [12, 30], fF: [18, -22], fB: [-10, -30], aux: 4, nk: 4 },
  // no ar: o jato sai do pulso; botas primeiro, as pernas retas para baixo
  nauJetAirW: { hip: [0, -92], ln: 10, hd: 4, hF: [16, -6], hB: [-28, 4], fF: [18, -30], fB: [-14, -22], aux: 1 },
  nauJetAir: { hip: [0, -90], ln: -14, hd: 0, hF: [62, -6], hB: [-30, 12], fF: [24, -26], fB: [-16, -14], aux: 0 },
  nauBootsW: { hip: [0, -96], ln: -10, hd: -10, hF: [34, -40], hB: [-30, -40], fF: [16, -36], fB: [-10, -30] },
  nauBoots: { hip: [0, -86], ln: 4, hd: 10, hF: [38, -34], hB: [-34, -32], fF: [8, -2], fB: [-8, -2] },
  // supremo
  nauXLassoW: { hip: [-10, -66], ln: -8, hd: 0, hF: [-12, -50], hB: [24, -10], fF: [40, 0], fB: [-44, 0], aux: 4 },
  nauXLasso: { hip: [14, -62], ln: 16, hd: -6, hF: [62, -24], hB: [-24, 6], fF: [58, 0], fB: [-44, 0], aux: 4 },
  nauXHold: { hip: [0, -92], ln: -10, hd: -14, hF: [34, -40], hB: [20, -36], fF: [14, -12], fB: [-12, -6], aux: 4, nk: 4 },
  nauXPoint: { hip: [0, -92], ln: 26, hd: 18, hF: [44, 30], hB: [-26, -20], fF: [10, -30], fB: [-20, -22], aux: 3, nk: 4 },
  nauXDive: { hip: [0, -90], ln: 4, hd: 12, hF: [36, -44], hB: [-30, -44], fF: [6, -4], fB: [-10, -6], aux: 1, nk: 1 },
  nauXPunch: { hip: [0, -90], ln: 14, hd: 2, hF: [62, -2], hB: [-26, 12], fF: [18, -26], fB: [-16, -18], aux: 1, nk: 4 },
}));

// ← especial: travada lança o gancho; à deriva recolhe o cabo em linha reta até a âncora
function nauSbScript(M, F, O, f) {
  if (f === 1 && F.nauDrift) {
    F.nauReel = { ax: F.nauAnchor, v: NAU_REEL_V, end: 46 };
    playAnim(F, 'nauReelAnim');
    spawnProjectile(M, F, O, 'nauReelBody', {});
    emit(M, 'nauReelStart', F, { ax: F.nauAnchor });
  }
  if (f === 10 && !F.nauReel && F.anim !== 'nauReelAnim') spawnProjectile(M, F, O, 'nauHook', {});
}
// ↓ pesado à deriva troca a animação (gira e bate com as botas); a caixa do acerto é a mesma
function nauHdScript(M, F, O, f) {
  if (f === 1 && F.nauHdDrift) playAnim(F, 'nauHammerDrift');
}
// ↓ especial: troca de modo no quadro do estalo
function nauSdScript(M, F, O, f) {
  if (f !== 8) return;
  if (F.nauDrift) { nauLock(M, F, 'boots'); return; }
  F.y = Math.min(F.y, -1);
  nauRelease(M, F, -340);
}
// ↑ especial segurado: chega no alto já à deriva
function nauSuScript(M, F, O, f) {
  if (f === 16 && !F.nauDrift && held(F, IN.SPECIAL) && F.y < -40) nauRelease(M, F, Math.min(F.vy, -200));
}
// jato em oito direções: o empurrão sai no quadro 4
function nauJsScript(M, F, O, f) {
  if (f !== 4 || !F.nauJet) return;
  const [dx, dy] = F.nauJet, k = F.nauDrift ? 1 : 0.4;
  F.vx = F.vx * k - dx * F.face * NAU_JET_V;
  F.vy = F.vy * k - dy * NAU_JET_V;
  spawnProjectile(M, F, O, 'nauGas', { dx: dx * F.face, dy });
  emit(M, 'nauPuff', F, { dx: dx * F.face, dy, big: 1 });
}

Object.assign(MOVES.nauta, {
  SN: {
    name: 'Jato de Manobra', s: 10, a: 6, r: 20, special: true, fuel: 10,
    desc: 'Gasta 10 de combustível. Firma as botas e solta um cone curto de gás pelo pulso: empurra o oponente para longe. À deriva, o mesmo jato a joga para trás.',
    anim: [[0, 'ready'], [5, { p: 'nauJetW', gh: 0.2 }, 'o'], [10, { p: 'nauJet', gh: 0.8 }, 'snap'], [16, 'nauJet'], [24, 'nauJetEnd', 'o'], [36, 'ready', 'sine']],
    vel: [[0, 0], [10, -120], [16, 0]],
    hits: [{ f: 10, n: 6, box: [30, -150, 160, 120], dmg: 30, stun: 22, bstun: 12, kb: [780, 0], stop: 4, h: 'mid', fx: 'nauGas', sfx: 'nauJet', chip: 3 }],
    ev: [[5, 'nauBeepFx'], [10, 'nauJetCone']],
    cancel: ['X'], cw: [10, 26],
  },
  SF: {
    name: 'Empurrão de Reação', s: 12, a: 10, r: 20, special: true, fuel: 15,
    desc: 'Gasta 15 de combustível. Os jatos das costas acendem e ela sai de ombro pela tela, jogando quem pega contra a parede.',
    anim: [[0, 'ready'], [6, { p: 'nauRushW', gh: 0.2 }, 'o'], [12, { p: 'nauRush', gh: 1 }, 'snap'], [20, 'nauRush'], [28, 'nauRushEnd', 'o'], [42, 'ready', 'sine']],
    vel: [[0, 0], [10, 0], [11, 1400], [22, 1100], [28, 0]],
    armor: [8, 14],
    hits: [{ f: 12, n: 10, seg: NAU_SHOULDER, pad: 28, dmg: 72, stun: 26, bstun: 16, kb: [820, -160], wb: true, stop: 8, h: 'mid', fx: 'nauHeavy', sfx: 'nauHeavy', big: 1, chip: 5 }],
    ev: [[6, 'nauBackJets'], [12, 'nauRushFx']],
    cancel: ['X'], cw: [12, 30],
  },
  SD: {
    name: 'Soltar / Travar as Botas', s: 8, a: 2, r: 14, special: true,
    desc: 'Troca de modo. Travada: o calcanhar desliga o ímã, a âncora crava no chão e ela sobe à deriva, presa ao cabo. No ar, ↓ + especial (Botas Primeiro) trava de novo.',
    anim: [[0, 'ready'], [4, { p: 'nauStompW', gh: 0.2 }, 'o'], [8, { p: 'nauClunk', gh: 0.6 }, 'snap'], [12, { p: 'nauUnlock', gh: 0.3 }, 'o'], [24, { p: 'nauDrift', gh: 0 }, 'sine']],
    hits: [{ f: 8, n: 2, box: [-60, -40, 120, 40], dmg: 14, stun: 14, bstun: 8, kb: [140, -120], stop: 3, h: 'low', fx: 'nauBoot', sfx: 'nauAnchor', chip: 1 }],
    ev: [[4, 'nauBeepFx'], [8, 'nauAnchorFx']],
    script: nauSdScript,
    cancel: ['X'], cw: [8, 16],
  },
  SU: {
    name: 'Decolagem', s: 7, a: 8, r: 26, special: true, fuel: 10, landEnds: true, landLag: 8,
    desc: 'Gasta 10 de combustível. Anti-aéreo: sobe reto no jato das botas, invulnerável no começo. Segurando o especial, chega no alto já à deriva.',
    anim: [[0, 'ready'], [3, { p: 'nauLiftW', gh: 0.2 }, 'o'], [7, { p: 'nauLift', gh: 1 }, 'snap'], [15, { p: 'nauLiftTop', gh: 0.4 }], [26, { p: 'nauApex', gh: 0 }, 'o'], [40, 'nauFall', 'sine']],
    inv: [1, 6],
    vel: [[0, 0], [5, 0], [6, 200], [22, 60], [30, 0]],
    impulse: [[6, -1400]],
    hits: [{ f: 7, n: 8, seg: [NAU_ARM, NAU_HEAD], pad: 30, dmg: 66, stun: 34, bstun: 13, kb: [60, -940], akb: [60, -940], stop: 6, h: 'mid', fx: 'nauHelmet', sfx: 'nauJet', big: 1, chip: 3 }],
    ev: [[3, 'nauBeepFx'], [6, 'nauLiftJets']],
    script: nauSuScript,
    cancel: ['X'], cw: [7, 24],
  },
  SB: {
    name: 'Recolher o Cabo', s: 10, a: 4, r: 24, special: true, cd: 100, landEnds: true, landLag: 6,
    desc: 'Travada: lança o gancho do cabo e traz o oponente um passo para perto. À deriva: recolhe o cabo e volta em linha reta até a âncora, acertando o que estiver no caminho; no fim, as botas travam.',
    anim: [[0, 'ready'], [5, { p: 'nauHookW', gh: 0.2 }, 'o'], [10, { p: 'nauHook', gh: 0.7 }, 'snap'], [16, 'nauHook'], [24, { p: 'nauHookPull', gh: 0.3 }, 'o'], [38, 'ready', 'sine']],
    ev: [[5, 'nauCableSpin']],
    script: nauSbScript,
    cancel: ['X'], cw: [10, 30],
  },
  // ---------- no ar ----------
  JS: {
    name: 'Jato em Oito Direções', s: 4, a: 4, r: 16, air: true, special: true, fuel: 12, landLag: 6,
    desc: 'Gasta 12 de combustível. O gás sai do pulso na direção segurada e a empurra para o lado contrário (sem direção, o gás vai para a frente). O gás acerta quem estiver perto.',
    anim: [[0, 'nauFall'], [2, { p: 'nauJetAirW', gh: 0.2 }, 'o'], [4, { p: 'nauJetAir', gh: 0.8 }, 'snap'], [10, 'nauJetAir'], [20, { p: 'nauDrift', gh: 0 }, 'o']],
    script: nauJsScript,
  },
  JSD: {
    name: 'Botas Primeiro', s: 6, a: 14, r: 14, air: true, special: true, landEnds: true, landLag: 12,
    desc: 'Liga os ímãs no ar e despenca de botas primeiro. Ao pousar as botas travam com um tremor que acerta dos dois lados. À deriva, é assim que ela volta ao chão.',
    anim: [[0, 'nauFall'], [3, { p: 'nauBootsW', gh: 0.3 }, 'o'], [6, { p: 'nauBoots', gh: 1 }, 'snap'], [20, { p: 'nauBoots', gh: 0.6 }], [34, { p: 'nauFall', gh: 0 }, 'sine']],
    impulse: [[6, 1800, 0]],
    hits: [{ f: 6, n: 14, seg: NAU_FEET, pad: 24, dmg: 56, stun: 24, bstun: 14, kb: [160, -240], akb: [120, 1100], gb: true, stop: 8, h: 'high', fx: 'nauHeavy', sfx: 'nauClunk', big: 1, chip: 3 }],
    ev: [[3, 'nauMagnetOn']],
    onLand(M, F, O) {
      spawnProjectile(M, F, O, 'nauQuake', { r: 110 });
      emit(M, 'mvfx', F, { name: 'nauBootsLand', o: {}, mv: 'JSD' });
    },
  },

  // ---------- supremo ----------
  X: {
    name: 'Reentrada', super: true, special: true, freeze: 32,
    desc: 'Laça o oponente com o cabo e liga tudo: os dois saem pelo alto da tela até a curva do planeta, três socos no silêncio do capacete, e a volta é uma reentrada em fogo que abre uma cratera no palco. Termina travada e de tanque cheio.',
    s: 34, a: 8, r: 28,
    anim: [
      [0, 'ready'], [8, { p: 'nauXLassoW' }, 'o'], [26, { p: 'nauXLassoW', hF: [-24, -46], hd: -6 }, 'sine'], [32, { p: 'nauHookW', gh: 0.3 }, 'o'], [34, { p: 'nauXLasso', gh: 1 }, 'snap'], [42, 'nauXLasso'], [70, { p: 'ready', gh: 0 }, 'sine'],
    ],
    hits: [{ f: 34, n: 8, box: [0, -220, 330, 220], dmg: 10, stun: 40, bstun: 26, kb: [60, -200], stop: 10, h: 'mid', fx: 'nauHeavy', sfx: 'nauCable', chip: 30, g: 60, big: 2, cine: 'nauReentry' }],
    ev: [[6, 'nauXCall'], [34, 'nauXThrow']],
  },
});

// ---------- projéteis ----------
// o gancho do cabo: sai reto e curto; quem pega vem um passo para perto
PROJ.nauHook = {
  life: 20, hits: 1, w: 50, h: 50, noReflect: true,
  hit: { dmg: 36, stun: 30, bstun: 12, kb: [0, 0], pullTo: 110, stop: 6, h: 'mid', fx: 'nauCable', sfx: 'nauReel', chip: 3 },
  init(M, P, F) { P.x = F.x + F.face * 70; P.y = F.y - 108; P.vx = F.face * 1300; P.x0 = F.x; },
  step(M, P) {
    const A = M.fighters[P.owner];
    P.x += P.vx * DT;
    if (Math.abs(P.x - A.x) > 400) killProj(M, P, 'range');
  },
};
// recolhendo o cabo: o corpo dela acerta o que estiver no caminho
PROJ.nauReelBody = {
  life: 46, hits: 1, noClash: true, noReflect: true, limit: 1,
  hit: { dmg: 58, stun: 26, bstun: 12, kb: [520, -320], akb: [480, -420], stop: 7, h: 'mid', fx: 'nauHeavy', sfx: 'nauReel', chip: 4, big: 1 },
  init(M, P, F) { P.x = F.x; P.y = F.y - 90; },
  step(M, P) {
    const A = M.fighters[P.owner];
    if (!A.nauReel && P.t > 2) { killProj(M, P, 'done'); return; }
    P.x = A.x; P.y = A.y - 90; P.face = sgn(A.vx) || A.face;
  },
  box(P) { return [P.x - 60, P.y - 70, 120, 140]; },
};
// o gás do jato: curto, na direção segurada
PROJ.nauGas = {
  life: 8, hits: 1, noClash: true, noReflect: true, limit: 2,
  hit: { dmg: 30, stun: 20, bstun: 10, kb: [420, -160], akb: [380, -260], stop: 4, h: 'mid', fx: 'nauGas', sfx: 'nauPuff', chip: 2 },
  init(M, P, F, O, o) {
    P.dx = o.dx || F.face; P.dy = o.dy || 0;
    P.x = F.x + P.dx * 80; P.y = F.y - 96 + P.dy * 80; P.face = sgn(P.dx) || F.face;
  },
  step(M, P) { const A = M.fighters[P.owner]; P.x = A.x + P.dx * (80 + P.t * 6); P.y = A.y - 96 + P.dy * (80 + P.t * 6); },
  box(P) { return [P.x - 56, P.y - 56, 112, 112]; },
};
// o tremor das botas travando: anel rente que acerta dos dois lados
PROJ.nauQuake = {
  life: 10, hits: 1, noClash: true, noReflect: true,
  hit: { dmg: 32, stun: 20, bstun: 10, kb: [320, -480], stop: 5, h: 'low', fx: 'nauQuake', sfx: 'nauClunk', chip: 4 },
  init(M, P, F, O, o) { P.x = F.x; P.y = 0; P.r0 = o.r || 100; },
  box(P) { const r = P.r0 + P.t * 10; return [P.x - r, -70, r * 2, 70]; },
};

// ---------- cinemática do supremo: Reentrada ----------
const NAU_X_LEN = 330, NAU_X_FINAL = 262;
const NAU_X_DMG = [[118, 24], [142, 26], [166, 28]];

CHAR_DEFS.nauta.anims['cine.nauReentry'] = {
  k: [
    // o laço aperta; ela firma as botas e liga tudo
    [0, { p: 'nauXLasso' }], [14, { p: 'nauHookPull' }, 'o'], [26, { p: 'nauLiftW' }, 'o'], [36, { p: 'nauLift', gh: 1 }, 'snap'],
    // sobem; no alto, boiando, três socos no silêncio
    [70, { p: 'nauXHold', gh: 0.4 }, 'sine'], [100, { p: 'nauXHold', rot: 10 }, 'sine'],
    [112, { p: 'nauStrokeW' }, 'o'], [118, { p: 'nauXPunch', gh: 0.8 }, 'snap'], [128, { p: 'nauXHold' }, 'sine'],
    [136, { p: 'nauStrokeW' }, 'o'], [142, { p: 'nauXPunch', gh: 0.8 }, 'snap'], [152, { p: 'nauXHold' }, 'sine'],
    [160, { p: 'nauAxeW' }, 'o'], [166, { p: 'nauAxe', gh: 1 }, 'snap'], [176, { p: 'nauXHold' }, 'sine'],
    // aponta para baixo e a queda vira fogo, de botas primeiro
    [184, { p: 'nauXPoint' }, 'o'], [200, { p: 'nauXDive', gh: 0.8 }, 'o'], [NAU_X_FINAL - 4, { p: 'nauXDive', gh: 1 }], [NAU_X_FINAL, { p: 'nauLand', gh: 1, sq: 0.8 }, 'snap'],
    // levanta da cratera, bate a poeira do visor, polegar para cima
    [276, { p: 'nauClunk', gh: 0 }, 'o'], [292, 'nauDust', 'sine'], [304, { p: 'nauDust', hd: 18 }, 'sine'], [316, 'nauThumb', 'o'], [NAU_X_LEN, 'ready', 'sine'],
  ],
  blend: 2,
};
CHAR_DEFS.nauta.anims.nauReelAnim = { k: [[0, 'nauHookPull'], [4, 'nauReelIn', 'o'], [12, 'nauReelPull', 'sine'], [20, 'nauReelIn', 'sine'], [28, 'nauReelPull', 'sine'], [36, 'nauReelIn', 'sine'], [44, 'nauBoots', 'o']], blend: 2 };

CINE.nauReentry = {
  len: NAU_X_LEN, aAnim: 'cine.nauReentry',
  vAnim: [[0, 'cineHit'], [14, 'nauLassoed'], [86, 'nauAdrift'], [196, 'nauTumble'], [NAU_X_FINAL - 2, 'airHit']],
  setup(M, A, D) {
    nauInit(M, A);
    const f = A.face, lim = ARENA.half - ARENA.wallPad - 60;
    const ax = clamp(A.x, -lim + 220, lim - 220), vx = ax + f * 120;
    // termina travada e de tanque cheio
    A.nauDrift = false; A.nauReel = null; A.nauTaut = false; A.nauFuel = NAU_FUEL_MAX;
    emit(M, 'nauXStart', A, { target: D.slot, ax, vx });
    return {
      a: [[0, A.x, 0], [14, ax, 0, 'o'], [30, ax, 0], [70, ax, -640, 'i2'], [90, ax, -700, 'o'], [180, ax, -720, 'sine'], [196, ax, -760, 'sine'], [NAU_X_FINAL, ax + f * 40, 0, 'i2'], [NAU_X_LEN, ax + f * 40, 0]],
      v: [[0, D.x, D.y], [14, vx, -40, 'o'], [30, vx - f * 10, -70, 'sine'], [70, vx, -700, 'i2'], [90, vx + f * 20, -740, 'o'], [118, vx + f * 50, -760, 'o'], [142, vx + f * 90, -780, 'o'], [166, vx + f * 120, -800, 'o'], [196, vx + f * 110, -790, 'sine'], [NAU_X_FINAL - 1, vx + f * 110, -30, 'i2']],
    };
  },
  events: [
    [2, 'nauXCinch'], [26, 'nauXIgnite'], [36, 'nauXLaunch'], [70, 'nauXExit'], [86, 'nauXOrbit'], [100, 'nauXBreath'],
    ...NAU_X_DMG.map(([f]) => [f - 4, 'nauXWind']),
    ...NAU_X_DMG.map(([f, dmg]) => [f, 'dmg', { dmg, fx: 'nauGlove', sfx: 'nauGlove', big: 1 }]),
    [184, 'nauXPoint'], [196, 'nauXBurn'], [230, 'nauXPlasma'], [NAU_X_FINAL, 'nauXCrater'], [280, 'nauXSmoke'], [292, 'nauXDust'], [316, 'nauXThumb'],
  ],
  final: { f: NAU_X_FINAL, hit: { dmg: 192, stun: 44, kb: [180, -560], akb: [160, -620], stop: 20, h: 'high', fx: 'nauXHit', sfx: 'nauXCrater', big: 2 } },
  cam: [[0, 'mid', 1.05], [20, 'attacker', 1.3], [36, 'mid', 0.9], [70, 'mid', 0.62], [90, 'mid', 0.8], [114, 'victim', 1.2], [176, 'mid', 0.9], [190, 'attacker', 1.25], [200, 'mid', 0.7], [NAU_X_FINAL, 'mid', 1.1], [286, 'mid', 0.7], [NAU_X_LEN, 'mid', 1.0]],
};

// ---------- IA ----------
// à deriva a IA não passa pelo gancho (ela está no ar): um plano com uma função decide a cada quadro
function nauAiDrift(AI, M, F, O) {
  if (!F.nauDrift) { AI.plan.length = 0; return 0; }
  if (F.st !== 'air' || F.sf < 2) return 0;
  const R = () => aiRand(AI);
  if (R() > 0.3) return 0;
  const dx = O.x - F.x, adx = Math.abs(dx), dy = (O.y - 40) - F.y, away = dx > 0 ? IN.LEFT : IN.RIGHT;
  const fuel = F.nauFuel;
  if (adx < 160 && Math.abs(dy) < 150) return aiPick(AI, [IN.LIGHT, IN.KICK, IN.HEAVY, IN.HEAVY | IN.DOWN]);
  if (fuel < 12) {
    if (Math.abs(F.x - F.nauAnchor) > 260 && !(F.cd.SB > 0)) return IN.SPECIAL | backBit(F);
    return IN.SPECIAL | IN.DOWN;
  }
  // o jato para trás a leva para a frente; a diagonal escolhe subir ou descer
  if (adx > 140) return IN.SPECIAL | away | (F.y < O.y - 160 ? IN.UP : IN.DOWN);
  return 0;
}
function nauAiLock(AI, M, F) {
  if (!F.nauDrift) { AI.plan.length = 0; return 0; }
  return F.st === 'air' && M.frame % 2 === 0 ? IN.SPECIAL | IN.DOWN : 0;
}
// botas travadas: gancho de longe, jato de perto, investida no meio; solta as botas quando tem tanque e distância
function nauAiHook(AI, M, F, O, dist) {
  if (F.nauRound !== M.round || !aiFree(F)) return undefined;
  const R = () => aiRand(AI), fuel = F.nauFuel;
  if (F.meter >= 100 && dist < 300 && R() < 0.06) return IN.SUPER;
  if (O.y < -90 && O.vy < 400 && dist < 220 && fuel >= 10 && R() < 0.12) return aiPress(AI, F, 'SU');
  if (fuel >= 70 && dist > 200 && dist < 520 && R() < 0.022) {
    AI.plan = [{ bits: IN.SPECIAL | IN.DOWN, n: 2 }, { bits: 0, n: 18 }, { bits: (F2, O2) => nauAiDrift(AI, M, F2, O2), n: 200 }, { bits: F2 => nauAiLock(AI, M, F2), n: 40 }];
    return 0;
  }
  if (dist > 280 && dist < 460 && !(F.cd.SB > 0) && R() < 0.03) return aiPress(AI, F, 'SB');
  if (dist > 220 && dist < 480 && fuel >= 15 && R() < 0.025) return aiPress(AI, F, 'SF');
  if (dist > 100 && dist < 230 && fuel >= 10 && R() < 0.03) return aiPress(AI, F, 'SN');
  return undefined;
}

AI_PLUS.nauta = {
  plan: 'poke', range: 160, keep: 240,
  poke: ['L1', 'LF', 'LD', 'K', 'KD', 'KF'], far: ['SB', 'SF'], mid: ['SN', 'HF', 'SF', 'SB'], approach: ['HF', 'LF', 'KF', 'SF'],
  antiAir: ['SU', 'HU', 'LU', 'KU'],
  combos: [['L1', 'L2', 'LC'], ['LF', 'LF2', 'LCF'], ['LD', 'LD2', 'LCD'], ['LU', 'LU2', 'LCU'], ['LB', 'LB2', 'LCB'], ['K', 'K2', 'KC'], ['KF', 'KF2', 'KCF'], ['KD', 'KD2', 'KCD'], ['KU', 'KU2', 'KCU'], ['KB', 'KB2', 'KCB'], ['L1', 'L2', 'H'], ['L1', 'L2', 'SN'], ['L1', 'L2', 'HU', 'J', 'JL', 'JK', 'JH'], ['K', 'HF'], ['HD'], ['HB']],
  punish: [['L1', 'L2', 'LC'], ['K', 'K2', 'KC'], ['HF'], ['L1', 'L2', 'H'], ['L1', 'L2', 'HU', 'J', 'JL', 'JK', 'JH']],
  aiHook: nauAiHook,
};
