// Astra — especiais, a constelação, os pesados de recurso (Paralaxe e Gancho de Sextante), os aéreos com especial, o
// supremo e a IA.
//   especial        Estrela Guia          estrela reta e rápida que sai da lente; nítida se acertar na distância focal
//   → especial      Estocada de Luneta    os três gomos abrem até o fim: alcance 300, dois acertos
//   ↓ especial      Ajustar o Foco        troca a lente (→ afasta, ← aproxima, neutro gira)
//   ↑ especial      Zênite                risco vertical de luz, anti-aéreo, invulnerável nos quadros 1 a 6
//   ← especial      Traçar a Constelação  gasta a Exposição: 1 Cruzeiro do Sul, 2 Escorpião, 3 Órion; sem nada, Estrela Solta
//   ↓ pesado        Paralaxe              recua 90 e bate onde estava
//   ← pesado        Gancho de Sextante    o arco do sextante engancha e traz até o foco perto (140)
//   no ar           Estrela Cadente       estrela em diagonal para baixo
//   no ar ↓         Eclipse               abre a capa e desce devagar; a barra da capa acerta em volta
//   supremo         Carta Celeste
'use strict';

Object.assign(CHAR_DEFS.astra.poses, astPoses({
  // estrela guia: a luneta no olho, o tranco da lente para trás quando a estrela sai
  astShot: { hip: [-12, -84], ln: -8, hd: 6, hF: [26, -38], hB: [34, -34], fF: [34, 0], fB: [-36, 0], sa: -4, sg: 12, sb: 52, sbw: 1, aux: 1.1, glow: 1 },
  astShotEnd: { hip: [-8, -84], ln: -4, hd: 2, hF: [30, -30], hB: [30, -26], fF: [34, 0], fB: [-34, 0], sa: 4, sg: 16, sb: 50, sbw: 1, aux: 0.9 },
  // estocada de luneta: o corpo baixa e estica inteiro atrás da ponta, os três gomos abertos até o fim
  astStretchW: { hip: [-14, -76], ln: -6, hd: 6, hF: [16, -26], hB: [30, -24], fF: [36, 0], fB: [-44, 0], sa: 0, sg: 26, sb: 44, sbw: 1, aux: 0.4 },
  astStretch: { hip: [28, -66], ln: 26, hd: -2, hF: [62, -24], hB: [-34, 2], fF: [80, 0], fB: [-50, 0], sa: 0, sg: 6, aux: 2, glow: 0.6 },
  astStretchEnd: { hip: [22, -70], ln: 20, hd: 2, hF: [56, -18], hB: [-28, 6], fF: [76, 0], fB: [-50, 0], sa: 6, sg: 12, aux: 1.2 },
  // ajustar o foco: a luneta sobe na frente do peito e a mão de trás torce o anel; o corpo acompanha a lente
  astTwist: { hip: [-4, -82], ln: 2, hd: 10, hF: [24, -12], hB: [34, -8], fF: [32, 0], fB: [-28, 0], sa: -8, sg: 40, aux: 0.2 },
  astTwistB: { hip: [-4, -80], ln: 4, hd: 12, hF: [24, -10], hB: [36, -14], fF: [32, 0], fB: [-28, 0], sa: -8, sg: 40, aux: 1.2 },
  // zênite: agacha com a luneta no chão e risca uma linha de luz até o alto
  astZenW: { hip: [-4, -54], ln: 24, hd: 8, hF: [26, 24], hB: [-12, 22], fF: [40, 0], fB: [-40, 0], sa: 90, sg: 30, aux: 0.3 },
  astZen: { hip: [6, -96], ln: -10, hd: -22, hF: [22, -62], hB: [-30, -6], fF: [36, -6], fB: [-30, 0], sa: -90, sg: 16, aux: 1.6, glow: 1 },
  astZenTop: { hip: [4, -94], ln: -12, hd: -24, hF: [18, -60], hB: [-30, 0], fF: [36, 0], fB: [-30, 0], sa: -92, sg: 20, aux: 1.2, glow: 0.5 },
  // traçar a constelação: a ponta da luneta desenha no ar, ponto a ponto, e a mão de trás aponta
  astTraceW: { hip: [-6, -86], ln: -10, hd: -14, hF: [30, -40], hB: [-24, 10], fF: [34, 0], fB: [-30, 0], sa: -40, sg: 30, aux: 1, glow: 0.4 },
  astTraceA: { hip: [4, -88], ln: -6, hd: -12, hF: [56, -34], hB: [20, -50], fF: [40, 0], fB: [-30, 0], sa: -20, sg: 24, aux: 1, glow: 1 },
  astTraceB: { hip: [6, -86], ln: 0, hd: -6, hF: [58, -14], hB: [26, -40], fF: [42, 0], fB: [-30, 0], sa: 8, sg: 24, aux: 1, glow: 1 },
  // paralaxe: salta para trás encolhida, a luneta já apontada, e estica onde estava
  astHopBack: { hip: [-14, -78], ln: -18, hd: 8, hF: [34, -24], hB: [30, -20], fF: [26, -14], fB: [-30, -6], sa: 0, sg: 24, sb: 46, sbw: 1, aux: 0.6 },
  astParallax: { hip: [14, -72], ln: 20, hd: 0, hF: [62, -22], hB: [-30, 6], fF: [66, 0], fB: [-46, 0], sa: 2, sg: 6, aux: 2, glow: 0.6 },
  // gancho de sextante: a mão de trás arranca o sextante do cinto, o arco gira e volta puxando
  astHookW: { hip: [-6, -82], ln: -6, hd: 4, hF: [20, 10], hB: [-30, 10], fF: [34, 0], fB: [-34, 0], sa: 30, sg: 34, nk: 1, aux: 0.4 },
  astHook: { hip: [10, -80], ln: 14, hd: -2, hF: [-4, 18], hB: [62, -20], fF: [52, 0], fB: [-36, 0], sa: 60, sg: 34, nk: 1, aux: 0.4, glow: 0.6 },
  astHookPull: { hip: [-12, -80], ln: -10, hd: 4, hF: [24, 8], hB: [20, -14], fF: [34, 0], fB: [-44, 0], sa: 40, sg: 34, nk: 1, aux: 0.4 },
  // no ar
  astAirShot: { hip: [0, -88], ln: 18, hd: 10, hF: [40, 20], hB: [44, 14], fF: [24, -34], fB: [-12, -18], sa: 40, sg: 14, sb: 52, sbw: 1, aux: 1.1, glow: 1 },
  astEclipse: { hip: [0, -92], ln: -4, hd: 4, hF: [52, -30], hB: [-52, -30], fF: [14, -30], fB: [-14, -24], sa: -60, sg: 40, aux: 0.2, glow: 0.8 },
  astEclipseB: { hip: [0, -90], ln: 2, hd: 8, hF: [58, -10], hB: [-58, -12], fF: [16, -26], fB: [-16, -20], sa: -30, sg: 40, aux: 0.2, glow: 1 },
  // supremo: a luneta cravada como tripé, a capa aberta, o braço apontando estrela por estrela
  astXPlant: { hip: [-4, -60], ln: 24, hd: 10, hF: [36, 30], hB: [-16, 26], fF: [40, 0], fB: [-40, 0], sa: 88, sg: 10, aux: 1, glow: 0.6 },
  astXOpen: { hip: [-6, -86], ln: -10, hd: -18, hF: [50, -30], hB: [-54, -30], fF: [34, 0], fB: [-34, 0], sa: -70, sg: 50, aux: 0.4, glow: 1 },
  astXPointA: { hip: [-2, -88], ln: -6, hd: -16, hF: [26, 20], hB: [44, -44], fF: [34, 0], fB: [-32, 0], sa: 70, sg: 40, aux: 0.4, glow: 1 },
  astXPointB: { hip: [0, -88], ln: -2, hd: -8, hF: [26, 20], hB: [56, -22], fF: [34, 0], fB: [-32, 0], sa: 70, sg: 40, aux: 0.4, glow: 1 },
  astXCall: { hip: [2, -92], ln: -14, hd: -26, hF: [24, 16], hB: [24, -62], fF: [34, 0], fB: [-30, 0], sa: 70, sg: 40, aux: 0.4, glow: 1 },
  astXDrop: { hip: [10, -72], ln: 22, hd: 6, hF: [26, 20], hB: [60, 6], fF: [44, 0], fB: [-38, 0], sa: 70, sg: 40, aux: 0.4, glow: 1 },
}));

// ↓ especial: a lente troca no quadro AST_FOCUS_F
function astFocusScript(M, F, O, f) {
  if (f !== AST_FOCUS_F) return;
  F.astFocus = F.astFocusTo;
  emit(M, 'astFocusSet', F, { focus: F.astFocus, dist: AST_FOCUS_D[F.astFocus] });
  void O;
}
// ← especial: a constelação do nível pago no começo do golpe
function astTraceScript(M, F, O, f) {
  const lv = F.astLevel || 0;
  if (f === 12) {
    emit(M, 'astConstellation', F, { lv, target: O.slot, px: O.x, py: O.y });
    if (lv === 0) spawnProjectile(M, F, O, 'astLoose', {});
    else if (lv === 1) spawnProjectile(M, F, O, 'astCross', {});
    else if (lv === 2) spawnProjectile(M, F, O, 'astScorpion', {});
  }
  if (lv === 3) {
    if (f === 12 || f === 16 || f === 20) spawnProjectile(M, F, O, 'astOrionStar', { i: (f - 12) / 4 });
    if (f === 30) spawnProjectile(M, F, O, 'astOrionArrow', {});
  }
}
// eclipse: a capa aberta segura a queda por um instante
function astEclipseScript(M, F, O, f) {
  if (f >= 4 && f <= 26 && F.vy > 90) F.vy = 90;
  if (f === 4) F.vx *= 0.4;
  void M; void O;
}

Object.assign(MOVES.astra, {
  SN: {
    name: 'Estrela Guia', s: 12, a: 3, r: 22, special: true,
    desc: 'Leva a luneta ao olho e uma estrela sai reta e rápida pela lente. Acertando na distância focal, sai nítida.',
    anim: [[0, 'ready'], [4, { p: 'astSight', gh: 0 }, 'o'], [10, { p: 'astSight', hd: 6 }], [12, { p: 'astShot', gh: 0.6 }, 'snap'], [16, 'astShotEnd', 'o'], [34, 'ready', 'sine']],
    vel: [[0, 0], [11, 0], [12, -120], [16, 0]],
    proj: [[12, 'astGuide']],
    ev: [[4, 'astAim'], [12, 'astLensFlash']],
    cancel: ['X'], cw: [12, 26],
  },
  SF: {
    name: 'Estocada de Luneta', s: 12, a: 8, r: 26, special: true,
    desc: 'Os três gomos da luneta abrem até o fim e a ponta vai a 300 de distância: dois acertos, o segundo empurra.',
    anim: [
      [0, 'ready'], [4, { p: 'astSight', gh: 0 }, 'o'], [8, { p: 'astStretchW', gh: 0.2 }, 'o'], [12, { p: 'astStretch', gh: 1 }, 'snap'],
      [15, { p: 'astStretch', aux: 1.7 }, 'o'], [17, { p: 'astStretch', aux: 2 }, 'snap'], [22, 'astStretch'], [30, 'astStretchEnd', 'o'], [44, 'ready', 'sine'],
    ],
    vel: [[0, 0], [10, 0], [12, 260], [16, 0]],
    hits: [
      { f: 12, n: 3, box: [30, -140, 270, 56], dmg: 34, stun: 22, bstun: 12, kb: [80, 0], stop: 5, h: 'mid', fx: 'astTip', sfx: 'astExtend' },
      { f: 17, n: 3, box: [30, -140, 280, 56], dmg: 46, stun: 26, bstun: 14, kb: [520, -80], stop: 8, h: 'mid', fx: 'astHeavy', sfx: 'astBrass', big: 1, chip: 4 },
    ],
    ev: [[4, 'astAim'], [12, 'astExtendFx']],
    cancel: ['X'], cw: [17, 32],
  },
  SD: {
    name: 'Ajustar o Foco', s: 10, a: 0, r: 10, special: true,
    desc: 'Gira o anel da luneta e troca a distância focal: perto, médio, longe. Com → vai para o mais longe, com ← para o mais perto.',
    anim: [[0, 'ready'], [4, { p: 'astTwist' }, 'o'], [8, { p: 'astTwistB' }, 'sine'], [10, { p: 'astTwist', aux: 0.6 }, 'snap'], [20, 'ready', 'sine']],
    hits: [],
    ev: [[4, 'astLensTurn']],
    script: astFocusScript,
    cancel: ['X'], cw: [10, 20],
  },
  SU: {
    name: 'Zênite', s: 8, a: 6, r: 28, special: true,
    desc: 'Anti-aéreo invulnerável no começo: a luneta risca uma linha reta de luz do chão ao zênite e lança quem estiver nela.',
    anim: [[0, 'ready'], [3, { p: 'astZenW', gh: 0.2 }, 'o'], [8, { p: 'astZen', gh: 0.9 }, 'snap'], [14, { p: 'astZenTop', gh: 0.4 }], [24, { p: 'astZenTop', gh: 0 }], [36, 'ready', 'sine']],
    inv: [1, 6],
    vel: [[0, 0], [3, 140], [8, 0]],
    hits: [{ f: 8, n: 6, box: [-10, -340, 150, 300], dmg: 64, stun: 36, bstun: 13, kb: [60, -980], akb: [60, -900], stop: 7, h: 'mid', fx: 'astUp', sfx: 'astZenith', big: 1, chip: 3, jp: 0 }],
    ev: [[3, 'astZenithLine']],
    cancel: ['X'], cw: [8, 24],
  },
  SB: {
    name: 'Traçar a Constelação', s: 12, a: 0, r: 26, special: true,
    desc: 'Gasta toda a Exposição: 1 Cruzeiro do Sul (quatro estrelas prendem o oponente onde ele estiver), 2 Escorpião (a cauda sai do chão atrás dele e lança), 3 Órion (três estrelas e a flecha, quique na parede). Sem Exposição, sai a Estrela Solta.',
    anim: [[0, 'ready'], [4, { p: 'astTraceW', gh: 0.2 }, 'o'], [8, { p: 'astTraceA', gh: 0.4 }, 'o'], [12, { p: 'astTraceB', gh: 0.6 }, 'snap'], [18, { p: 'astTraceA' }, 'sine'], [24, { p: 'astTraceB' }, 'sine'], [38, 'ready', 'sine']],
    hits: [],
    ev: [[4, 'astTraceFx']],
    script: astTraceScript,
    cancel: ['X'], cw: [12, 30],
  },
  HD: {
    name: 'Paralaxe', s: 12, a: 4, r: 22,
    desc: 'Um salto curto para trás (90) e a luneta estica até onde ela estava: põe o oponente na distância focal.',
    anim: [[0, 'ready'], [2, { p: 'astHopBack', gh: 0.6 }, 'o'], [9, { p: 'astHopBack', gh: 0.3 }], [12, { p: 'astParallax', gh: 1 }, 'snap'], [17, 'astParallax'], [26, 'astStretchEnd', 'o'], [38, 'ready', 'sine']],
    vel: [[0, 0], [1, -900], [7, -500], [10, 0]],
    hits: [{ f: 12, n: 4, box: [20, -150, 250, 70], dmg: 58, stun: 24, bstun: 14, kb: [360, -40], stop: 7, h: 'mid', fx: 'astHeavy', sfx: 'astExtend', big: 1 }],
    ev: [[2, 'astHopDust'], [12, 'astExtendFx']],
    cancel: ['S', 'X'], cw: [12, 28],
  },
  HB: {
    name: 'Gancho de Sextante', s: 13, a: 4, r: 20,
    desc: 'Arranca o sextante do cinto e o arco engancha de longe: traz o oponente até 140, a distância do foco perto.',
    anim: [[0, 'ready'], [5, { p: 'astHookW', gh: 0.2 }, 'o'], [13, { p: 'astHook', gh: 0.8 }, 'snap'], [17, 'astHook'], [24, { p: 'astHookPull', gh: 0.2 }, 'o'], [36, 'ready', 'sine']],
    hits: [{ f: 13, n: 4, box: [40, -170, 240, 110], dmg: 50, stun: 30, bstun: 13, kb: [0, 0], pullTo: 140, stop: 7, h: 'mid', fx: 'astTip', sfx: 'astBrass' }],
    ev: [[5, 'astSextantOut'], [13, 'astSextantHook']],
    cancel: ['S', 'X'], cw: [13, 30],
  },
  // ---------- no ar ----------
  JS: {
    name: 'Estrela Cadente', s: 9, a: 3, r: 18, air: true, special: true, landLag: 8,
    desc: 'Do alto, aponta a luneta para baixo e uma estrela cai em diagonal, deixando o rastro.',
    anim: [[0, 'astFall'], [4, { p: 'astAirJabW', gh: 0.2 }, 'o'], [9, { p: 'astAirShot', gh: 0.7 }, 'snap'], [12, 'astAirShot'], [29, 'astFall', 'sine']],
    impulse: [[9, -150, 60]],
    proj: [[9, 'astFalling']],
    ev: [[9, 'astLensFlash']],
  },
  JSD: {
    name: 'Eclipse', s: 4, a: 22, r: 14, air: true, special: true, landLag: 8,
    desc: 'Abre a capa como um céu escuro e desce devagar por um instante; a barra da capa acerta em volta dela, dos dois lados.',
    anim: [[0, 'astFall'], [4, { p: 'astEclipse', gh: 0.5 }, 'o'], [12, { p: 'astEclipseB' }, 'sine'], [20, { p: 'astEclipse' }, 'sine'], [26, { p: 'astEclipseB', gh: 0 }, 'sine'], [40, 'astFall', 'sine']],
    hits: [
      { f: 6, n: 6, box: [-120, -170, 240, 170], dmg: 30, stun: 20, bstun: 11, kb: [180, -200], akb: [180, -260], stop: 4, h: 'high', fx: 'astKick', sfx: 'astCape' },
      { f: 18, n: 6, box: [-120, -170, 240, 170], dmg: 34, stun: 22, bstun: 12, kb: [300, -260], akb: [300, -320], stop: 6, h: 'high', fx: 'astKick', sfx: 'astCape' },
    ],
    ev: [[4, 'astEclipseFx']],
    script: astEclipseScript,
  },
  // ---------- supremo ----------
  X: {
    name: 'Carta Celeste', super: true, special: true, freeze: 38,
    desc: 'Crava a luneta como tripé e abre a capa: o céu vira mapa. Ela aponta cinco estrelas em volta do oponente, as linhas fecham a onça sobre o Cruzeiro e a onça desce. A Exposição volta cheia.',
    s: 36, a: 8, r: 26,
    anim: [
      [0, 'ready'], [8, { p: 'astSight' }, 'o'], [24, { p: 'astSight', hd: 0 }, 'sine'], [30, { p: 'astXPlant', gh: 0.3 }, 'o'], [36, { p: 'astXOpen', gh: 1 }, 'snap'], [44, 'astXOpen'], [70, { p: 'ready', gh: 0 }, 'sine'],
    ],
    hits: [{ f: 36, n: 8, box: [0, -270, 380, 270], dmg: 30, stun: 40, bstun: 26, kb: [60, -200], stop: 10, h: 'mid', fx: 'astStarHit', sfx: 'astXPlant', chip: 30, g: 60, big: 2, astNoFocus: 1, cine: 'astChart' }],
    ev: [[8, 'astAim'], [30, 'astXPlantFx']],
  },
});

// ---------- projéteis ----------
const AST_STAR_Y = -118;
// estrela guia: reta e rápida, sai da lente
PROJ.astGuide = {
  life: 56, hits: 1, w: 44, h: 40,
  hit: { dmg: 38, stun: 20, bstun: 11, kb: [240, -40], akb: [220, -300], stop: 5, h: 'mid', fx: 'astStarHit', sfx: 'astStar', chip: 5 },
  init(M, P, F) { P.x = F.x + F.face * 96; P.y = F.y + AST_STAR_Y; P.vx = F.face * 980; P.seed = 5 + (P.id % 11); },
};
// estrela solta: o ponto fraco e reto da constelação sem Exposição
PROJ.astLoose = {
  life: 60, hits: 1, w: 30, h: 30,
  hit: { dmg: 24, stun: 16, bstun: 9, kb: [160, 0], akb: [160, -260], stop: 3, h: 'mid', fx: 'astTip', sfx: 'astLoose', chip: 3, astNoFocus: 1 },
  init(M, P, F) { P.x = F.x + F.face * 84; P.y = F.y - 128; P.vx = F.face * 720; P.seed = 3 + (P.id % 7); },
};
// estrela cadente: diagonal para baixo, apaga no chão
PROJ.astFalling = {
  life: 44, hits: 1, w: 46, h: 46,
  hit: { dmg: 40, stun: 18, bstun: 11, kb: [220, -180], akb: [200, 520], stop: 5, h: 'high', fx: 'astStarHit', sfx: 'astStar', chip: 5 },
  init(M, P, F) { P.x = F.x + F.face * 70; P.y = F.y - 56; P.vx = F.face * 700; P.vy = 700; P.seed = 9 + (P.id % 11); },
  step(M, P) {
    P.x += P.vx * DT; P.y += P.vy * DT;
    if (P.y >= -20) { killProj(M, P, 'ground'); emit(M, 'astStarLand', M.fighters[P.owner], { px: P.x }); }
  },
};
// cruzeiro do sul: quatro estrelas acendem em cruz sobre o oponente onde ele estiver; quatro acertos curtos que seguram
PROJ.astCross = {
  life: 40, hits: 4, rehit: 5, pierce: true, noClash: true, noReflect: true, worldOut: true,
  hit: { dmg: 18, stun: 20, bstun: 9, kb: [20, 0], akb: [20, -120], stop: 4, h: 'mid', fx: 'astStarHit', sfx: 'astCross', chip: 3, g: 10, astNoFocus: 1 },
  init(M, P, F, O) { P.target = O.slot; P.x = O.x; P.y = O.y - 100; P.got = 0; },
  step(M, P) {
    const D = M.fighters[P.target];
    if (P.t <= 10) { P.x = lerp(P.x, D.x, 0.5); P.y = lerp(P.y, D.y - 100, 0.5); }
    if (P.got && AST_HELD_ST.has(D.st) && D.hp > 0) {
      if (D.y < -4) astHoldAt(D, P.x, P.y + 100, 0.5, 'astCrossPin');
      else astPinGround(D, P.x, 0.5, 'astCrossPin');
      if (P.t >= 38) D.noPush = 0;
    }
  },
  onContact(M, P, r) { if (r === 'hit') P.got = 1; },
  box(P) { return [P.x - 54, P.y - 84, 108, 168]; },
  active(P) { return P.t >= 12; },
};
// escorpião: a cauda sai do chão atrás do oponente, curva por cima e ferroa de baixo: lança
PROJ.astScorpion = {
  life: 30, hits: 1, noClash: true, noReflect: true, worldOut: true,
  hit: { dmg: 84, stun: 40, bstun: 16, kb: [140, -1080], akb: [140, -1000], stop: 9, h: 'mid', fx: 'astBig', sfx: 'astScorpion', chip: 6, big: 1, g: 30, astNoFocus: 1 },
  init(M, P, F, O) {
    const side = sgn(O.x - F.x) || F.face, lim = astLim();
    P.target = O.slot; P.side = side; P.x = clamp(O.x + side * 80, -lim, lim); P.y = 0;
    P.face = -side;       // a ferroada empurra o oponente para o lado dela
  },
  step(M, P) {
    const D = M.fighters[P.target], lim = astLim();
    if (P.t <= 12) P.x = clamp(lerp(P.x, D.x + P.side * 80, 0.4), -lim, lim);
  },
  box(P) { const cx = P.x - P.side * 50; return [cx - 80, -230, 160, 230]; },
  active(P) { return P.t >= 16 && P.t <= 21; },
};
// órion: três estrelas em linha atravessam o palco na altura do peito; a flecha vem depois e joga na parede
PROJ.astOrionStar = {
  life: 70, hits: 1, w: 40, h: 40, noClash: true, noReflect: true,
  hit: { dmg: 22, stun: 24, bstun: 10, kb: [40, 0], akb: [40, -160], stop: 4, h: 'mid', fx: 'astStarHit', sfx: 'astOrion', chip: 3, astNoFocus: 1 },
  init(M, P, F, O, o) { P.x = F.x + F.face * 70; P.y = F.y - 116; P.vx = F.face * 1250; P.i = o.i || 0; },
};
PROJ.astOrionArrow = {
  life: 60, hits: 1, w: 120, h: 34, noClash: true, noReflect: true,
  hit: { dmg: 74, stun: 30, bstun: 16, kb: [920, -160], akb: [900, -240], wb: true, stop: 11, h: 'mid', fx: 'astBig', sfx: 'astOrion', chip: 8, big: 2, g: 34, astNoFocus: 1 },
  init(M, P, F) { P.x = F.x + F.face * 60; P.y = F.y - 116; P.vx = F.face * 1500; },
};

// ---------- cinemática do supremo: Carta Celeste ----------
const AST_X_LEN = 320, AST_X_FINAL = 262;
const AST_X_DMG = [[112, 20], [132, 22], [152, 24], [172, 26], [192, 28]];

CHAR_DEFS.astra.anims['cine.astChart'] = {
  k: [
    // crava a luneta como tripé e abre a capa: o céu escurece
    [0, { p: 'astXPlant' }], [16, { p: 'astXPlant', hd: -10 }, 'sine'], [34, { p: 'astXOpen' }, 'o'], [70, { p: 'astXOpen', hd: -24 }, 'sine'],
    [92, { p: 'astXOpen', hd: -16 }, 'sine'],
    // aponta, uma a uma, as cinco estrelas
    ...AST_X_DMG.flatMap(([f], i) => [[f - 8, { p: i % 2 ? 'astXPointB' : 'astXPointA', glow: 0.6 }, 'o'], [f, { p: i % 2 ? 'astXPointA' : 'astXPointB', glow: 1 }, 'snap'], [f + 8, { p: i % 2 ? 'astXPointA' : 'astXPointB', hd: -10 }, 'sine']]),
    // as linhas fecham a onça; ela chama do céu e a onça desce
    [210, { p: 'astXOpen' }, 'o'], [236, { p: 'astXCall' }, 'o'], [254, { p: 'astXCall', hip: [2, -96] }, 'sine'], [AST_X_FINAL, { p: 'astXDrop', gh: 1 }, 'snap'],
    [280, { p: 'astXDrop', gh: 0 }], [300, 'astHatTip', 'sine'], [AST_X_LEN, 'ready', 'sine'],
  ],
  blend: 2,
};

CINE.astChart = {
  len: AST_X_LEN, aAnim: 'cine.astChart',
  vAnim: [[0, 'cineHit'], [30, 'astDazzle'], [100, 'astCrossPin'], [AST_X_FINAL - 2, 'airHit']],
  setup(M, A, D) {
    astInit(M, A);
    const f = A.face, lim = ARENA.half - ARENA.wallPad - 60;
    const ax = clamp(A.x, -lim + 240, lim - 240), sx = ax + f * 200;
    // a carta inteira devolve a Exposição cheia
    A.astExpo = AST_EXPO_MAX; A.astDecay = 0; A.astHalf = 0;
    return {
      a: [[0, A.x, 0], [12, ax, 0, 'o'], [AST_X_LEN, ax, 0]],
      v: [[0, D.x, D.y], [30, sx, -70, 'o'], [96, sx, -150, 'sine'], [200, sx, -170, 'sine'], [250, sx, -190, 'sine'], [AST_X_FINAL - 1, sx, -180, 'sine']],
    };
  },
  events: [
    [2, 'astXPlant'], [20, 'astXCape'], [44, 'astXSky'],
    ...AST_X_DMG.map(([f]) => [f - 6, 'astXPoint']),
    ...AST_X_DMG.map(([f, dmg]) => [f, 'dmg', { dmg, fx: 'astStarHit', sfx: 'astXPoint', big: 1 }]),
    [200, 'astXLink'], [222, 'astXJaguar'], [244, 'astXLeap'], [AST_X_FINAL, 'astXStrike'], [290, 'astXFade'],
  ],
  final: { f: AST_X_FINAL, hit: { dmg: 150, stun: 44, kb: [520, -620], akb: [520, -640], stop: 20, h: 'high', fx: 'astXHit', sfx: 'astXJaguar', big: 2, astNoFocus: 1 } },
  cam: [[0, 'mid', 1.05], [16, 'attacker', 1.35], [40, 'mid', 0.8], [100, 'victim', 1.1], [196, 'victim', 1.25], [210, 'mid', 0.72], [222, 'victim', 0.62], [252, 'victim', 0.7], [AST_X_FINAL, 'victim', 1.2], [284, 'mid', 0.7], [AST_X_LEN, 'mid', 1.0]],
};

// ---------- IA ----------
// mede antes de bater: põe a lente na distância em que o oponente costuma ficar, atira de longe no foco, gasta a Exposição
// assim que ela rende, e quem pula perto leva o Zênite
function astFocusFor(dist) {
  let best = 0;
  for (let i = 1; i < 3; i++) if (Math.abs(AST_FOCUS_D[i] - dist) < Math.abs(AST_FOCUS_D[best] - dist)) best = i;
  return best;
}
function astAiHook(AI, M, F, O, dist) {
  if (F.astRound !== M.round || !aiFree(F)) return undefined;
  const R = () => aiRand(AI), want = astFocusFor(dist), aim = AST_FOCUS_D[F.astFocus];
  const sharp = Math.abs(dist - aim) <= AST_TOL;
  if (F.meter >= 100 && dist < 360 && R() < 0.05) return IN.SUPER;
  // Exposição: com 3 e de longe é Órion; com 1 ou 2, quando ele está parado na frente
  if (F.astExpo >= 3 && dist > 200 && R() < 0.2) return aiPress(AI, F, 'SB');
  if (F.astExpo >= 1 && F.astExpo < 3 && R() < 0.03) return aiPress(AI, F, 'SB');
  if (O.y < -90 && O.vy < 400 && dist < 220 && R() < 0.12) return aiPress(AI, F, 'SU');
  // a lente errada para a distância de agora: troca
  if (want !== F.astFocus && !sharp && R() < 0.035) {
    const dir = want > F.astFocus ? fwdBit(F) : backBit(F);
    const bits = aiPress(AI, F, 'SD') | dir;
    AI.plan[0].bits = bits;
    return bits;
  }
  // no foco: atira ou estica
  if (sharp && dist > 380 && R() < 0.06) return aiPress(AI, F, 'SN');
  if (sharp && dist > 200 && dist < 320 && R() < 0.05) return aiPress(AI, F, 'SF');
  // perto demais para a lente: recua com a paralaxe ou puxa com o gancho
  if (F.astFocus >= 1 && dist < 120 && R() < 0.03) return aiPress(AI, F, 'HD');
  if (F.astFocus === 0 && dist > 220 && dist < 300 && R() < 0.025) return aiPress(AI, F, 'HB');
  return undefined;
}

AI_PLUS.astra = {
  plan: 'zoner', range: 180, keep: 300,
  poke: ['L1', 'LF', 'LD', 'K', 'KD', 'KF'], far: ['SN', 'SF'], mid: ['SN', 'SF', 'HF', 'HB'], approach: ['HF', 'LF', 'KF', 'SF'],
  antiAir: ['SU', 'HU', 'LU', 'KU'],
  combos: [['L1', 'L2', 'LC'], ['LF', 'LF2', 'LCF'], ['LD', 'LD2', 'LCD'], ['LU', 'LU2', 'LCU'], ['LB', 'LB2', 'LCB'], ['K', 'K2', 'KC'], ['KF', 'KF2', 'KCF'], ['KD', 'KD2', 'KCD'], ['KU', 'KU2', 'KCU'], ['KB', 'KB2', 'KCB'], ['L1', 'L2', 'H'], ['L1', 'L2', 'SF'], ['L1', 'L2', 'HU', 'J', 'JL', 'JK', 'JH'], ['K', 'HF'], ['HD'], ['HB', 'L1', 'L2', 'LC']],
  punish: [['L1', 'L2', 'LC'], ['K', 'K2', 'KC'], ['HF'], ['L1', 'L2', 'H'], ['L1', 'L2', 'HU', 'J', 'JL', 'JK', 'JH']],
  aiHook: astAiHook,
};
