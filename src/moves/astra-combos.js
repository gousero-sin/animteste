// Astra — sequências de leve e de chute (etapa 2 e combo fluido de cada direção). Cada combo fluido desenha uma figura de
// linhas e pontos no ar, e o último golpe fecha a figura (`focal`: sai sempre nítido).
// Leve: → Linha de Visada (quatro toques avançando com a luneta no olho, o quinto abre os gomos e empurra até a parede);
// ↓ Horizonte (a linha de luz no chão, dois baixos, e a linha sobe); ↑ Estrela Polar (sobe apontando uma estrela fixa, os dois
// giram em volta dela e ela crava); ← Lado Oculto (a capa abre na frente dele, ela some atrás dela e sai pelas costas).
// Chute: parado Rosa dos Ventos (cinco chutes, um por ponto cardeal); → Trânsito (passa pela frente dele como um planeta
// diante do sol e chuta do outro lado); ↓ Nadir (rasteira, a luneta aponta para baixo e a estrela sobe do chão); ↑ Chuva de
// Perseidas (joelho que lança, riscos de luz em diagonal a cada chute, o último crava); ← Retrógrado (anda para trás em
// arco por cima dele, o laço do planeta retrógrado, e cai do outro lado).
'use strict';

Object.assign(CHAR_DEFS.astra.poses, astPoses({
  // ---------- etapas 2 ----------
  astButtStep: { hip: [24, -72], ln: 20, hd: -2, hF: [56, -30], hB: [-22, 8], fF: [72, 0], fB: [-46, 0], sa: 200, sg: 30, aux: 0.4, glow: 0.3 },
  astLowButt: { hip: [12, -46], ln: 32, hd: -4, hF: [56, 24], hB: [-30, 14], fF: [60, 0], fB: [-50, 0], sa: 190, sg: 34, aux: 0.4 },
  astAirBrim: { hip: [0, -92], ln: -14, hd: -20, hF: [44, -40], hB: [6, -54], fF: [22, -40], fB: [-14, -22], sa: -60, sg: 24, nk: 2, aux: 1, glow: 0.4 },
  astCapeReel: { hip: [-14, -78], ln: -12, hd: 6, hF: [26, -12], hB: [-30, 12], fF: [34, 0], fB: [-48, 0], sa: 30, sg: 34, aux: 0.4 },
  astSwitchKick: { hip: [-4, -84], ln: -20, hd: 10, hF: [20, 8], hB: [-30, -8], fF: [24, 0], fB: [92, -48], sa: 60, sg: 30, aux: 0.4 },
  astFlyKick: { hip: [10, -96], ln: -26, hd: 12, hF: [-4, 10], hB: [-36, -4], fF: [96, -62], fB: [40, -40], sa: 50, sg: 30, aux: 0.3 },
  astScoop: { hip: [2, -70], ln: -14, hd: 6, hF: [10, 18], hB: [-36, 4], fF: [90, -34], fB: [-24, 0], sa: 60, sg: 30, aux: 0.3 },
  astAirUp: { hip: [0, -92], ln: -26, hd: -10, hF: [12, -22], hB: [-30, 10], fF: [62, -84], fB: [-8, -20], sa: -50, sg: 30, aux: 0.4 },
  astHookKick: { hip: [6, -88], ln: 26, hd: 10, hF: [14, 12], hB: [-14, 18], fF: [24, 0], fB: [-102, -82], sa: 90, sg: 30, aux: 0.3 },
  // ---------- figuras ----------
  astVisorA: { hip: [16, -80], ln: 8, hd: 4, hF: [30, -36], hB: [36, -32], fF: [56, 0], fB: [-36, 0], sa: -2, sg: 6, sb: 50, sbw: 1, aux: 1.2, glow: 0.4 },
  astVisorB: { hip: [18, -80], ln: 10, hd: 4, hF: [40, -34], hB: [40, -30], fF: [58, 0], fB: [-36, 0], sa: 0, sg: 4, sb: 50, sbw: 1, aux: 1.3, glow: 0.4 },
  astLineDraw: { hip: [10, -44], ln: 34, hd: -4, hF: [58, 30], hB: [-28, 12], fF: [60, 0], fB: [-50, 0], sa: 8, sg: 16, aux: 1.2, glow: 0.8 },
  astLineRise: { hip: [8, -90], ln: -10, hd: -18, hF: [44, -50], hB: [-30, -10], fF: [44, 0], fB: [-34, 0], sa: -70, sg: 20, aux: 1.4, glow: 1 },
  astPolarPoint: { hip: [0, -92], ln: -12, hd: -24, hF: [30, -56], hB: [-34, -6], fF: [22, -40], fB: [-14, -24], sa: -84, sg: 20, aux: 1.2, glow: 1 },
  astPolarSpin: { hip: [0, -90], ln: 16, hd: -6, hF: [56, -8], hB: [-30, 10], fF: [26, -36], fB: [-16, -18], sa: 20, sg: 14, aux: 1, glow: 0.7 },
  astPolarStab: { hip: [0, -88], ln: 28, hd: 14, hF: [30, 44], hB: [-26, -16], fF: [14, -24], fB: [-14, -16], sa: 86, sg: 10, aux: 1.6, glow: 1 },
  astCapeOpen: { hip: [6, -88], ln: -4, hd: 2, hF: [58, -26], hB: [-56, -24], fF: [40, 0], fB: [-34, 0], sa: -50, sg: 40, aux: 0.2, glow: 0.6 },
  astCapeHide: { hip: [10, -66], ln: 30, hd: 16, hF: [24, 14], hB: [-14, 18], fF: [40, 0], fB: [-40, 0], sa: 40, sg: 40, aux: 0, vis: 0 },
  astCapeStab: { hip: [14, -76], ln: 16, hd: -2, hF: [62, -20], hB: [-30, 8], fF: [58, 0], fB: [-40, 0], sa: 0, sg: 8, aux: 1.5, glow: 0.8 },
  astRoseN: { hip: [-4, -88], ln: -26, hd: 10, hF: [18, 6], hB: [-36, -6], fF: [70, -110], fB: [-12, 0], sa: 70, sg: 30, aux: 0.3 },
  astRoseE: { hip: [6, -84], ln: -22, hd: 10, hF: [14, 10], hB: [-36, -2], fF: [100, -50], fB: [-14, 0], sa: 70, sg: 30, aux: 0.3 },
  astRoseS: { hip: [4, -42], ln: 32, hd: -6, hF: [40, 34], hB: [-30, 14], fF: [100, -4], fB: [-26, 0], sa: 20, sg: 30, aux: 0.3 },
  astRoseW: { hip: [6, -86], ln: 26, hd: 10, hF: [18, 22], hB: [-6, 26], fF: [24, 0], fB: [-100, -64], sa: 100, sg: 30, aux: 0.3 },
  astTransit: { hip: [10, -70], ln: 30, hd: -8, hF: [24, 20], hB: [-36, 10], fF: [50, -6], fB: [-52, -10], sa: 170, sg: 30, aux: 0, glow: 0.5 },
  astNadir: { hip: [10, -70], ln: 30, hd: 16, hF: [44, 36], hB: [-24, 10], fF: [50, 0], fB: [-44, 0], sa: 88, sg: 14, aux: 1.4, glow: 1 },
  astNadirUp: { hip: [6, -92], ln: -12, hd: -22, hF: [24, -58], hB: [-30, 2], fF: [40, 0], fB: [-32, 0], sa: -88, sg: 20, aux: 1.2, glow: 1 },
  astPerseid: { hip: [0, -90], ln: -20, hd: 10, hF: [20, -6], hB: [-34, 6], fF: [80, 10], fB: [-10, -40], sa: 40, sg: 30, aux: 0.4, glow: 0.6 },
  astPerseidB: { hip: [0, -90], ln: 22, hd: 10, hF: [16, 20], hB: [-12, 20], fF: [20, -10], fB: [-90, 14], sa: 80, sg: 30, aux: 0.4, glow: 0.6 },
  astPerseidDrop: { hip: [0, -86], ln: 10, hd: 12, hF: [30, 30], hB: [-26, -30], fF: [30, 6], fB: [-10, -2], sa: 70, sg: 30, aux: 0.4, glow: 1 },
  astRetroArc: { hip: [0, -88], ln: -40, hd: -20, hF: [30, -40], hB: [-40, -30], fF: [30, -60], fB: [-10, -50], sa: -40, sg: 34, aux: 0.4, glow: 0.6 },
  astRetroLand: { hip: [-6, -50], ln: 30, hd: 10, hF: [40, 28], hB: [-14, 32], fF: [44, 0], fB: [-46, 0], sa: 60, sg: 30, aux: 0.3, glow: 0.5 },
}));

// arco por cima do oponente até `gap` do outro lado; vira para ele no topo do arco
function astVault(M, F, O, f, f0, n, gap, h) {
  if (f === f0) {
    const side = O.x >= F.x ? 1 : -1, lim = astLim();
    let x1 = O.x + side * gap;
    if (Math.abs(x1) > lim - 4) x1 = O.x - side * gap;
    F.astArc = { x0: F.x, x1, flipped: false };
    emit(M, 'astRetro', F, { x0: F.x, x1 });
  }
  const V = F.astArc;
  if (!V || f < f0) return;
  if (f >= f0 + n) { F.astArc = null; F.vy = 0; F.vx = 0; return; }
  const u = (f - f0 + 1) / n;
  const tx = lerp(V.x0, V.x1, Ease.sine(u)), ty = -Math.sin(u * Math.PI) * h;
  F.vx = (tx - F.x) / DT; F.vy = (ty - F.y) / DT;
  if (!V.flipped && u >= 0.5) { V.flipped = true; F.face = sgn(O.x - V.x1) || F.face; }
}
// segura de pé sem empurrar (rosa dos ventos e lado oculto)
function astStill(F, O, f, f0, f1, anim) {
  if (f < f0 || f > f1 || !astHeld(F, O)) return;
  O.vx = 0; O.noPush = 1; O.stunT = Math.max(O.stunT, O.sf + 8);
  if (anim && O.anim !== anim && O.y > -30) playAnim(O, anim);
  if (f === f1) O.noPush = 0;
}

Object.assign(MOVES.astra, {
  // ---------- leve → ----------
  LF2: {
    name: 'Segunda Mira', s: 6, a: 3, r: 15,
    anim: [[0, 'astAimStep'], [2, { p: 'astButtW', gh: 0.3 }, 'o'], [6, { p: 'astButtStep', gh: 0.8 }, 'snap'], [9, { p: 'astButtStep', gh: 0.3 }], [16, { p: 'astAimStepEnd', gh: 0 }, 'o'], [24, 'ready', 'sine']],
    vel: [[0, 0], [2, 640], [7, 240], [10, 0]],
    // a luneta virada (sa 200): quem bate é a ocular, à frente da mão, como no Cabo de Luneta (L2); a objetiva fica atrás
    hits: [{ f: 6, n: 3, seg: AST_BUTT, pad: 20, dmg: 28, stun: 21, bstun: 11, kb: [200, 0], stop: 4, h: 'mid', fx: 'astTip', sfx: 'astBrass' }],
    ev: [[2, 'astAim']],
  },
  LCF: {
    name: 'Linha de Visada', s: 3, a: 31, r: 26, multi: true,
    anim: [
      [0, 'astButtStep'], [1, { p: 'astSight', gh: 0.2 }, 'o'], [3, { p: 'astVisorA', gh: 0.6 }, 'snap'], [7, 'astVisorB', 'sine'], [10, { p: 'astVisorA', gh: 0.6 }, 'snap'],
      [14, 'astVisorB', 'sine'], [17, { p: 'astVisorA', gh: 0.6 }, 'snap'], [21, 'astVisorB', 'sine'], [24, { p: 'astVisorA', gh: 0.6 }, 'snap'],
      [28, { p: 'astStretchW', gh: 0.2 }, 'o'], [33, { p: 'astStretch', gh: 1 }, 'snap'], [40, 'astStretch'], [48, { p: 'astStretchEnd', gh: 0 }, 'o'], [60, 'ready', 'sine'],
    ],
    vel: [[0, 0], [1, 220], [26, 220], [28, 0], [32, 0], [33, 360], [37, 0]],
    hits: [
      { f: 3, n: 2, seg: AST_THRUST, pad: 22, dmg: 14, stun: 24, bstun: 9, kb: [70, 0], stop: 3, h: 'mid', fx: 'astTip', sfx: 'astTap' },
      { f: 10, n: 2, seg: AST_THRUST, pad: 22, dmg: 14, stun: 24, bstun: 9, kb: [60, 0], stop: 3, h: 'mid', fx: 'astTip', sfx: 'astTap' },
      { f: 17, n: 2, seg: AST_THRUST, pad: 22, dmg: 16, stun: 24, bstun: 9, kb: [60, 0], stop: 3, h: 'mid', fx: 'astTip', sfx: 'astTap' },
      { f: 24, n: 2, seg: AST_THRUST, pad: 22, dmg: 16, stun: 28, bstun: 10, kb: [40, 0], stop: 4, h: 'mid', fx: 'astTip', sfx: 'astLens' },
      { f: 33, n: 4, box: [20, -150, 300, 70], dmg: 60, stun: 36, bstun: 16, kb: [1080, -240], akb: [1080, -260], wb: true, stop: 10, h: 'mid', fx: 'astBig', sfx: 'astSharp', big: 2, focal: 1 },
    ],
    ev: [[1, 'astAim'], [3, 'astTipFx'], [17, 'astTipFx'], [28, 'astAim'], [33, 'astExtendFx']],
    script(M, F, O, f) { astKeep(F, O, f, 4, 32, 104, 0.55); },
    cancel: ['X'], cw: [34, 52],
  },
  // ---------- leve ↓ ----------
  LD2: {
    name: 'Segundo Horizonte', s: 6, a: 3, r: 15,
    anim: [[0, 'astLow'], [3, { p: 'astLowW', gh: 0.3 }, 'o'], [6, { p: 'astLowButt', gh: 0.8 }, 'snap'], [9, { p: 'astLowButt', gh: 0.3 }], [16, { p: 'astLowW', gh: 0 }, 'o'], [24, 'ready', 'sine']],
    vel: [[0, 0], [2, 260], [7, 0]],
    hits: [{ f: 6, n: 3, seg: AST_BUTT, pad: 20, dmg: 26, stun: 21, bstun: 11, kb: [140, 0], stop: 4, h: 'low', fx: 'astTip', sfx: 'astTap' }],
    ev: [[6, 'astHorizonLine']],
  },
  LCD: {
    name: 'Horizonte', s: 3, a: 31, r: 24, multi: true,
    anim: [
      [0, 'astLowButt'], [1, { p: 'astLowW', gh: 0.2 }, 'o'], [3, { p: 'astLineDraw', gh: 0.7 }, 'snap'], [8, { p: 'astLineDraw', hF: [50, 30] }, 'sine'],
      [12, { p: 'astLow', gh: 0.5 }, 'snap'], [15, 'astLineDraw', 'sine'], [18, { p: 'astLow', gh: 0.5 }, 'snap'], [24, { p: 'astRiseW', gh: 0.2 }, 'o'],
      [33, { p: 'astLineRise', gh: 1 }, 'snap'], [40, 'astLineRise'], [48, { p: 'astRiseTop', gh: 0 }, 'o'], [58, 'ready', 'sine'],
    ],
    vel: [[0, 0], [1, 240], [5, 40], [8, 0]],
    hits: [
      { f: 3, n: 4, seg: AST_THRUST, pad: 22, dmg: 18, stun: 26, bstun: 9, kb: [40, 0], stop: 3, h: 'low', fx: 'astTip', sfx: 'astTap' },
      { f: 12, n: 2, box: [20, -60, 200, 60], dmg: 20, stun: 26, bstun: 9, kb: [10, 0], stop: 4, h: 'low', fx: 'astStarHit', sfx: 'astLens' },
      { f: 18, n: 2, box: [20, -60, 200, 60], dmg: 22, stun: 28, bstun: 10, kb: [10, 0], stop: 4, h: 'low', fx: 'astStarHit', sfx: 'astLens' },
      { f: 33, n: 4, box: [20, -260, 200, 260], dmg: 60, stun: 36, bstun: 16, kb: [220, -820], akb: [220, -860], stop: 10, h: 'mid', fx: 'astBig', sfx: 'astSharp', big: 2, focal: 1 },
    ],
    ev: [[3, 'astHorizonLine'], [27, 'astAim'], [33, 'astHorizonRise']],
    script(M, F, O, f) {
      if (f <= 6 && !(F.hitMask & 1)) chaseTo(F, O, 80, 720);
      astKeep(F, O, f, 4, 32, 120, 0.36, undefined, 'hitLow');
    },
    cancel: ['X'], cw: [34, 52],
  },
  // ---------- leve ↑ ----------
  LU2: {
    name: 'Segunda Aba', s: 7, a: 4, r: 19, landEnds: true, landLag: 6,
    anim: [[0, 'astBrimTop'], [2, { p: 'astCrouch', gh: 0.2 }, 'o'], [4, { p: 'astTuck', gh: 0.6 }, 'o'], [7, { p: 'astAirBrim', gh: 0.8 }, 'snap'], [11, { p: 'astAirBrim', gh: 0.3 }], [20, { p: 'astFall', gh: 0 }, 'sine'], [30, 'astFall']],
    script(M, F, O, f) {
      if (f === 3) leapAfter(F, O, -780, 420);
      if (f >= 3 && f <= 10) chaseTo(F, O, 70, 520);
    },
    hits: [{ f: 7, n: 4, seg: [AST_ARM_TUBE, ['neck', 'head']], pad: 24, dmg: 28, stun: 26, bstun: 12, kb: [60, -760], akb: [50, -780], stop: 4, h: 'mid', fx: 'astUp', sfx: 'astTap' }],
    ev: [[3, 'astBrimFlip']],
  },
  LCU: {
    name: 'Estrela Polar', s: 3, a: 24, r: 24, multi: true, landEnds: true, landLag: 10,
    anim: [
      [0, 'astAirBrim'], [1, { p: 'astPolarPoint', gh: 0.2 }, 'o'], [3, { p: 'astPolarPoint', gh: 0.7 }, 'snap'], [7, 'astPolarPoint'],
      [9, { p: 'astPolarSpin', rot: 120, gh: 0.5 }, 'snap'], [12, { p: 'astPolarSpin', rot: 240 }, 'sine'], [14, { p: 'astPolarSpin', rot: 360, gh: 0.5 }, 'snap'],
      [19, { p: 'astPolarPoint', rot: 360 }, 'o'], [23, { p: 'astPolarStab', rot: 360, gh: 1 }, 'snap'], [30, { p: 'astPolarStab', rot: 360 }], [40, { p: 'astFall', rot: 360, gh: 0 }, 'sine'], [51, { p: 'astFall', rot: 360 }]],
    impulse: [[1, -640, 40], [14, -420, 30], [26, 1100, 20]],
    hits: [
      { f: 3, n: 3, seg: AST_ARM_TUBE, pad: 28, dmg: 20, stun: 28, kb: [30, -500], akb: [30, -500], stop: 3, h: 'mid', fx: 'astUp', sfx: 'astStar' },
      { f: 9, n: 2, seg: AST_THRUST, pad: 26, dmg: 22, stun: 28, kb: [30, -480], akb: [30, -480], stop: 3, h: 'mid', fx: 'astTip', sfx: 'astTap' },
      { f: 14, n: 2, seg: AST_THRUST, pad: 26, dmg: 22, stun: 28, kb: [30, -460], akb: [30, -460], stop: 3, h: 'mid', fx: 'astTip', sfx: 'astTap' },
      { f: 23, n: 4, seg: [AST_THRUST, AST_TUBE], pad: 30, dmg: 60, stun: 40, kb: [140, 1150], akb: [140, 1150], gb: true, stop: 10, h: 'high', fx: 'astBig', sfx: 'astSharp', big: 2, focal: 1 },
    ],
    ev: [[3, 'astPolarStar'], [20, 'astAim'], [23, 'astPolarDrop']],
    script(M, F, O, f) {
      if (f < 4 || f > 22 || !astHeld(F, O)) return;
      const th = (f - 4) / 18 * TAU;
      astHoldAt(O, F.x + F.face * (90 + Math.cos(th) * 20), F.y - 30 + Math.sin(th) * 30, 0.45, 'astDazzle');
      if (f === 22) O.noPush = 0;
    },
    cancel: ['X'], cw: [24, 38],
  },
  // ---------- leve ← ----------
  LB2: {
    name: 'Segunda Volta', s: 8, a: 4, r: 17,
    anim: [[0, 'astDrift'], [3, { p: 'astCapeTurnW', gh: 0.2 }, 'o'], [8, { p: 'astCapeTurn', gh: 0.8 }, 'snap'], [11, { p: 'astCapeTurn', gh: 0.3 }], [16, { p: 'astCapeReel', gh: 0.5 }, 'o'], [29, { p: 'ready', gh: 0 }, 'sine']],
    vel: [[0, 0], [3, 420], [8, 140], [10, 0], [14, -120], [18, 0]],
    hits: [{ f: 8, n: 4, seg: AST_BACK, pad: 24, dmg: 28, stun: 26, bstun: 12, kb: [0, 0], pullTo: 86, stop: 4, h: 'mid', fx: 'astKick', sfx: 'astCape' }],
    ev: [[3, 'astCapeSwirl']],
  },
  LCB: {
    name: 'Lado Oculto', s: 3, a: 33, r: 24, multi: true,
    anim: [
      [0, 'astCapeReel'], [1, { p: 'astCapeTurnW', gh: 0.2 }, 'o'], [3, { p: 'astCapeOpen', gh: 0.8 }, 'snap'], [8, 'astCapeOpen', 'sine'],
      [10, { p: 'astCapeHide', gh: 0.4 }, 'o'], [18, { p: 'astCapeHide', gh: 0.2 }], [21, { p: 'astCapeStab', vis: 1, gh: 0.8 }, 'snap'], [25, 'astCapeStab'],
      [28, { p: 'astSight', gh: 0.2 }, 'o'], [34, { p: 'astStretch', gh: 1 }, 'snap'], [40, 'astStretch'], [48, { p: 'astStretchEnd', gh: 0 }, 'o'], [60, 'ready', 'sine'],
    ],
    noPush: [4, 30],
    vel: [[0, 0], [1, 160], [4, 0]],
    hits: [
      { f: 3, n: 3, seg: [AST_ARM_TUBE, AST_BACK], pad: 26, dmg: 20, stun: 40, bstun: 12, kb: [0, 0], stop: 4, h: 'mid', fx: 'astKick', sfx: 'astCape' },
      { f: 21, n: 3, seg: AST_THRUST, pad: 28, dmg: 24, stun: 36, bstun: 10, kb: [0, 0], stop: 4, h: 'mid', fx: 'astTip', sfx: 'astTap' },
      { f: 26, n: 2, seg: AST_THRUST, pad: 28, dmg: 22, stun: 34, bstun: 10, kb: [0, 0], stop: 4, h: 'mid', fx: 'astTip', sfx: 'astTap' },
      { f: 34, n: 4, box: [10, -160, 280, 80], dmg: 58, stun: 34, bstun: 16, kb: [960, -240], akb: [960, -260], wb: true, stop: 10, h: 'mid', fx: 'astBig', sfx: 'astSharp', big: 2, focal: 1 },
    ],
    ev: [[3, 'astCapeSwirl'], [14, 'astHidden'], [28, 'astAim'], [34, 'astExtendFx']],
    script(M, F, O, f) {
      if (f === 14 && (F.hitMask & 1)) crossUp(M, F, O, 86, 'astCrossUp');
      astStill(F, O, f, 4, 33, 'astDazzle');
    },
    cancel: ['X'], cw: [35, 52],
  },
  // ---------- chute parado ----------
  K2: {
    name: 'Compasso Aberto', s: 7, a: 4, r: 17,
    anim: [[0, 'astCompass'], [3, { p: 'astCompassW', fB: [20, -40], fF: [30, 0] }, 'o'], [7, { p: 'astSwitchKick', gh: 0.7 }, 'snap'], [11, { p: 'astSwitchKick', gh: 0.3 }], [18, { p: 'astCompassW', gh: 0 }, 'o'], [28, 'ready', 'sine']],
    vel: [[0, 0], [3, 300], [8, 140], [11, 0]],
    hits: [{ f: 7, n: 4, seg: AST_HEEL, pad: 22, dmg: 38, stun: 23, bstun: 13, kb: [320, 0], stop: 5, h: 'mid', fx: 'astKick', sfx: 'astCape' }],
    ev: [[7, 'astCompassFx']],
  },
  KC: {
    name: 'Rosa dos Ventos', s: 3, a: 33, r: 22, multi: true,
    anim: [
      [0, 'astSwitchKick'], [1, { p: 'astCompassW', gh: 0.2 }, 'o'], [3, { p: 'astRoseN', gh: 0.7 }, 'snap'], [6, { p: 'astCompassW', gh: 0.2 }, 'o'],
      [9, { p: 'astRoseE', gh: 0.7 }, 'snap'], [12, { p: 'astSweepW', gh: 0.2 }, 'o'], [15, { p: 'astRoseS', gh: 0.7 }, 'snap'], [18, { p: 'astHeelW', turn: 0.5 }, 'o'],
      [21, { p: 'astRoseW', turn: 1, gh: 0.7 }, 'snap'], [26, { p: 'astCompassW', turn: 2, gh: 0.2 }, 'o'], [31, { p: 'astCompassW', turn: 2, hip: [-10, -90] }],
      [34, { p: 'astSquare', turn: 2, gh: 1 }, 'snap'], [40, { p: 'astSquare', turn: 2 }], [48, { p: 'astCompassW', turn: 2, gh: 0 }, 'o'], [58, { p: 'ready', turn: 2 }, 'sine'],
    ],
    vel: [[0, 0], [1, 200], [5, 60], [9, 120], [12, 0], [31, 0], [33, 420], [37, 100], [39, 0]],
    hits: [
      { f: 3, n: 2, seg: AST_LEG, pad: 24, dmg: 20, stun: 24, bstun: 10, kb: [60, 0], stop: 3, h: 'mid', fx: 'astKick', sfx: 'astCape' },
      { f: 9, n: 2, seg: AST_LEG_HIP, pad: 24, dmg: 22, stun: 24, bstun: 10, kb: [60, 0], stop: 3, h: 'mid', fx: 'astKick', sfx: 'astCape' },
      { f: 15, n: 2, seg: AST_LEG, pad: 24, dmg: 22, stun: 26, bstun: 10, kb: [30, 0], stop: 3, h: 'low', fx: 'astKick', sfx: 'astCape' },
      { f: 21, n: 2, seg: AST_HEEL_HIP, pad: 26, dmg: 24, stun: 30, bstun: 10, kb: [20, 0], stop: 4, h: 'mid', fx: 'astKick', sfx: 'astCape' },
      { f: 34, n: 4, seg: AST_LEG_HIP, pad: 28, dmg: 56, stun: 36, bstun: 16, kb: [920, -380], akb: [920, -400], wb: true, stop: 10, h: 'mid', fx: 'astBig', sfx: 'astSharp', big: 2, focal: 1 },
    ],
    ev: [[3, 'astRosePoint'], [9, 'astRosePoint'], [15, 'astRosePoint'], [21, 'astRosePoint'], [34, 'astRoseBlast']],
    script(M, F, O, f) {
      if (f <= 4 && !(F.hitMask & 1)) chaseTo(F, O, 90, 600);
      astKeep(F, O, f, 4, 33, 100, 0.4, undefined, 'hitMid');
    },
    cancel: ['X'], cw: [35, 50],
  },
  // ---------- chute → ----------
  KF2: {
    name: 'Segundo Esquadro', s: 7, a: 5, r: 18,
    anim: [[0, 'astSquare'], [3, { p: 'astSquareW', gh: 0.3 }, 'o'], [7, { p: 'astFlyKick', gh: 0.8 }, 'snap'], [12, { p: 'astFlyKick', gh: 0.3 }], [19, { p: 'astLand', gh: 0 }, 'o'], [30, 'ready', 'sine']],
    vel: [[0, 0], [3, 780], [10, 520], [14, 0]],
    impulse: [[4, -420]],
    hits: [{ f: 7, n: 5, seg: [AST_LEG, AST_HEEL], pad: 22, dmg: 40, stun: 22, bstun: 13, kb: [360, 0], akb: [360, -200], stop: 5, h: 'mid', fx: 'astKick', sfx: 'astCape' }],
    ev: [[7, 'astSquareFx']],
  },
  KCF: {
    name: 'Trânsito', s: 3, a: 31, r: 26, multi: true,
    anim: [
      [0, 'astFlyKick'], [1, { p: 'astSquareW', gh: 0.2 }, 'o'], [3, { p: 'astSquare', gh: 0.7 }, 'snap'], [7, 'astSquare'],
      [10, { p: 'astTransit', gh: 0.9 }, 'o'], [14, { p: 'astTransit', gh: 0.9, vis: 0.6 }], [17, { p: 'astTransit', vis: 1, gh: 0.6 }],
      [19, { p: 'astRoseE', gh: 0.7 }, 'snap'], [24, { p: 'astCompassW', gh: 0.2 }, 'o'], [29, { p: 'astCompassW', hip: [-10, -90] }],
      [34, { p: 'astSquare', gh: 1 }, 'snap'], [41, 'astSquare'], [49, { p: 'astSquareW', gh: 0 }, 'o'], [60, 'ready', 'sine'],
    ],
    noPush: [8, 22],
    vel: [[0, 0], [1, 260], [6, 60], [9, 0], [31, 0], [33, 420], [37, 0]],
    hits: [
      { f: 3, n: 3, seg: AST_LEG_HIP, pad: 24, dmg: 24, stun: 30, bstun: 10, kb: [60, 0], stop: 4, h: 'mid', fx: 'astKick', sfx: 'astCape' },
      { f: 12, n: 3, seg: ['hip', 'neck'], pad: 36, dmg: 22, stun: 30, bstun: 10, kb: [0, 0], stop: 4, h: 'mid', fx: 'astStarHit', sfx: 'astLens' },
      { f: 19, n: 3, seg: AST_LEG_HIP, pad: 26, dmg: 26, stun: 30, bstun: 10, kb: [30, 0], stop: 4, h: 'mid', fx: 'astKick', sfx: 'astCape' },
      { f: 34, n: 4, seg: AST_LEG_HIP, pad: 28, dmg: 64, stun: 36, bstun: 16, kb: [1100, -260], akb: [1100, -280], wb: true, stop: 10, h: 'mid', fx: 'astBig', sfx: 'astSharp', big: 2, focal: 1 },
    ],
    ev: [[3, 'astSquareFx'], [10, 'astTransitFx'], [34, 'astRoseBlast']],
    script(M, F, O, f) {
      if (f >= 10 && f <= 16 && (F.hitMask & 1)) {
        // a passagem: ela atravessa por dentro dele, como a sombra de um planeta diante do sol
        if (f === 10) F.astTrans = { x0: F.x, x1: clamp(O.x + (O.x - F.x >= 0 ? 1 : -1) * 92, -astLim(), astLim()) };
        const T = F.astTrans;
        if (T) { const u = (f - 9) / 7; F.vx = (lerp(T.x0, T.x1, Ease.io(u)) - F.x) / DT; }
        if (f === 16) { F.vx = 0; F.face = sgn(O.x - F.x) || -F.face; F.astTrans = null; emit(M, 'astCrossUp', F, { x0: T ? T.x0 : F.x, x1: F.x }); }
      }
      astStill(F, O, f, 4, 33, 'hitMid');
    },
    cancel: ['X'], cw: [35, 52],
  },
  // ---------- chute ↓ ----------
  KD2: {
    name: 'Segunda Rasteira', s: 5, a: 4, r: 17,
    anim: [[0, 'astSweep'], [2, { p: 'astSweepW', gh: 0.2 }, 'o'], [5, { p: 'astScoop', gh: 0.8 }, 'snap'], [9, { p: 'astScoop', gh: 0.3 }], [16, { p: 'astSweepW', gh: 0 }, 'o'], [26, 'ready', 'sine']],
    vel: [[0, 0], [2, 340], [6, 60], [8, 0]],
    hits: [{ f: 5, n: 4, seg: AST_LEG, pad: 24, dmg: 36, stun: 26, bstun: 12, kb: [80, -460], akb: [70, -440], stop: 5, h: 'low', fx: 'astKick', sfx: 'astCape' }],
    ev: [[5, 'astCapeSweep']],
  },
  KCD: {
    name: 'Nadir', s: 3, a: 31, r: 26, multi: true,
    anim: [
      [0, 'astScoop'], [1, { p: 'astSweepW', gh: 0.2 }, 'o'], [3, { p: 'astRoseS', gh: 0.8 }, 'snap'], [7, 'astSweepW', 'o'],
      [10, { p: 'astRoseS', fF: [96, -14], gh: 0.7 }, 'snap'], [14, { p: 'astNadir', gh: 0.4 }, 'o'], [17, { p: 'astNadir', gh: 0.8 }, 'snap'], [21, 'astNadir'],
      [27, { p: 'astNadir', hd: 20, aux: 1.8 }, 'sine'], [33, { p: 'astNadirUp', gh: 1 }, 'snap'], [40, 'astNadirUp'], [48, { p: 'astRiseTop', gh: 0 }, 'o'], [60, 'ready', 'sine'],
    ],
    vel: [[0, 0], [1, 260], [4, 0], [9, 80], [12, 0]],
    hits: [
      { f: 3, n: 4, seg: AST_LEG, pad: 24, dmg: 24, stun: 32, bstun: 10, kb: [0, 0], stop: 4, h: 'low', fx: 'astKick', sfx: 'astCape' },
      { f: 10, n: 2, seg: AST_LEG, pad: 24, dmg: 24, stun: 30, bstun: 10, kb: [10, 0], stop: 4, h: 'low', fx: 'astKick', sfx: 'astCape' },
      { f: 17, n: 3, box: [30, -80, 190, 80], dmg: 24, stun: 32, bstun: 10, kb: [10, 0], stop: 4, h: 'low', fx: 'astStarHit', sfx: 'astLens' },
      { f: 33, n: 4, box: [30, -280, 200, 280], dmg: 64, stun: 36, bstun: 16, kb: [120, -1000], akb: [120, -1000], stop: 10, h: 'mid', fx: 'astBig', sfx: 'astSharp', big: 2, focal: 1 },
    ],
    ev: [[3, 'astCapeSweep'], [17, 'astNadirStar'], [33, 'astNadirRise']],
    script(M, F, O, f) {
      if (f <= 6 && !(F.hitMask & 1)) chaseTo(F, O, 80, 720);
      astKeep(F, O, f, 4, 32, 118, 0.34, undefined, 'hitLow');
    },
    cancel: ['X'], cw: [34, 52],
  },
  // ---------- chute ↑ ----------
  KU2: {
    name: 'Segundo Azimute', s: 6, a: 4, r: 18, landEnds: true, landLag: 8,
    anim: [[0, 'astKneeTop'], [2, { p: 'astTuck', gh: 0.3 }, 'o'], [6, { p: 'astAirUp', gh: 0.8 }, 'snap'], [10, { p: 'astAirUp', gh: 0.3 }], [18, { p: 'astFall', gh: 0 }, 'o'], [28, 'astFall']],
    script(M, F, O, f) { if (f === 2) leapAfter(F, O, -1150, 260); },
    hits: [{ f: 6, n: 4, seg: AST_LEG, pad: 24, dmg: 38, stun: 30, kb: [60, -760], akb: [60, -820], stop: 5, h: 'mid', fx: 'astKick', sfx: 'astCape' }],
    ev: [[6, 'astRiseFx']],
  },
  KCU: {
    name: 'Chuva de Perseidas', s: 3, a: 27, r: 22, multi: true, landEnds: true, landLag: 10,
    anim: [
      [0, 'astAirUp'], [1, { p: 'astTuck' }, 'o'], [3, { p: 'astPerseid', gh: 0.7 }, 'snap'], [7, { p: 'astTuck', rot: -60 }, 'o'],
      [10, { p: 'astPerseidB', gh: 0.7 }, 'snap'], [14, { p: 'astTuck', rot: 0 }, 'o'], [17, { p: 'astPerseid', gh: 0.7 }, 'snap'],
      [22, { p: 'astPolarPoint', gh: 0.2 }, 'o'], [30, { p: 'astPerseidDrop', gh: 1 }, 'snap'], [36, 'astPerseidDrop'], [44, { p: 'astFall', gh: 0 }, 'sine'], [52, 'astFall']],
    impulse: [[1, -700, 30], [10, -420, 10], [17, -360, 10], [24, -300, 0], [32, 1000, 0]],
    hits: [
      { f: 3, n: 3, seg: AST_LEG_HIP, pad: 30, dmg: 24, stun: 28, kb: [20, -460], akb: [20, -460], stop: 3, h: 'mid', fx: 'astKick', sfx: 'astStar' },
      { f: 10, n: 2, seg: [AST_LEG, AST_HEEL], pad: 28, dmg: 26, stun: 28, kb: [10, -420], akb: [10, -420], stop: 4, h: 'mid', fx: 'astKick', sfx: 'astStar' },
      { f: 17, n: 2, seg: AST_LEG_HIP, pad: 28, dmg: 28, stun: 28, kb: [10, -400], akb: [10, -400], stop: 4, h: 'mid', fx: 'astKick', sfx: 'astStar' },
      { f: 30, n: 4, seg: [AST_LEG, AST_HEEL], pad: 30, dmg: 62, stun: 36, kb: [80, 950], akb: [80, 1150], gb: true, stop: 10, h: 'high', fx: 'astBig', sfx: 'astSharp', big: 2, focal: 1 },
    ],
    ev: [[3, 'astPerseidFx'], [10, 'astPerseidFx'], [17, 'astPerseidFx'], [30, 'astPerseidDropFx']],
    script(M, F, O, f) {
      if (f < 4 || f > 29 || !astHeld(F, O)) return;
      astHoldAt(O, F.x + F.face * 76, F.y - 50, 0.5, 'astDazzle');
      if (f === 29) O.noPush = 0;
    },
    cancel: ['X'], cw: [31, 44],
  },
  // ---------- chute ← ----------
  KB2: {
    name: 'Calcanhar de Retorno', s: 8, a: 4, r: 18,
    anim: [[0, { p: 'ready', turn: 2 }], [3, { p: 'astHeelW', turn: 2.5 }, 'i2'], [8, { p: 'astHookKick', turn: 3, gh: 0.7 }, 'snap'], [12, { p: 'astHookKick', turn: 3.1, gh: 0.3 }], [20, { p: 'ready', turn: 4, gh: 0 }, 'o'], [30, { p: 'ready', turn: 4 }]],
    vel: [[0, 0], [3, 640], [8, 120], [10, 0]],
    hits: [{ f: 8, n: 4, seg: [AST_LEG, AST_HEEL], pad: 26, dmg: 36, stun: 24, bstun: 15, kb: [0, 0], pullTo: 86, stop: 5, h: 'mid', fx: 'astKick', sfx: 'astCape' }],
    ev: [[3, 'astCapeSwirl']],
  },
  KCB: {
    name: 'Retrógrado', s: 3, a: 32, r: 26, multi: true,
    anim: [
      [0, { p: 'astHookKick', turn: 4 }], [1, { p: 'astSweepW', turn: 4, gh: 0.2 }, 'o'], [5, { p: 'astRoseS', turn: 4, gh: 0.7 }, 'snap'], [8, { p: 'astTuck', turn: 4 }, 'o'],
      [12, { p: 'astRetroArc', turn: 4, rot: -150 }, 'sine'], [16, { p: 'astRetroArc', turn: 4, rot: -300 }, 'sine'], [18, { p: 'astRetroLand', turn: 4, rot: -360, gh: 0.5 }, 'snap'],
      [21, { p: 'astRoseE', turn: 4, rot: -360, gh: 0.7 }, 'snap'], [26, { p: 'astCompassW', turn: 4, rot: -360, gh: 0.2 }, 'o'], [31, { p: 'astCompassW', turn: 4, rot: -360, hip: [-10, -90] }],
      [34, { p: 'astSquare', turn: 4, rot: -360, gh: 1 }, 'snap'], [41, { p: 'astSquare', turn: 4, rot: -360 }], [49, { p: 'astSquareW', turn: 4, rot: -360, gh: 0 }, 'o'], [61, { p: 'ready', turn: 4, rot: -360 }, 'sine'],
    ],
    vel: [[0, 0], [30, 0], [31, 240], [35, 0]],
    noPush: [3, 20],
    script(M, F, O, f) {
      if (F.hitMask & 1) astVault(M, F, O, f, 6, 12, 80, 170);
      astStill(F, O, f, 5, 33, 'hitMid');
    },
    hits: [
      { f: 5, n: 4, seg: AST_LEG_HIP, pad: 24, dmg: 26, stun: 44, bstun: 12, kb: [0, 0], stop: 4, h: 'low', fx: 'astKick', sfx: 'astCape' },
      { f: 12, n: 3, box: [-70, -20, 140, 190], dmg: 22, stun: 36, bstun: 12, kb: [0, 0], stop: 4, h: 'high', fx: 'astStarHit', sfx: 'astStar' },
      { f: 21, n: 3, seg: AST_LEG_HIP, pad: 28, dmg: 30, stun: 34, bstun: 12, kb: [0, 0], stop: 5, h: 'mid', fx: 'astKick', sfx: 'astCape' },
      { f: 34, n: 4, seg: AST_LEG_HIP, pad: 28, dmg: 62, stun: 34, bstun: 16, kb: [980, -260], akb: [980, -280], wb: true, stop: 10, h: 'mid', fx: 'astBig', sfx: 'astSharp', big: 2, focal: 1 },
    ],
    ev: [[5, 'astCapeSweep'], [12, 'astRetroLoop'], [34, 'astRoseBlast']],
    cancel: ['X'], cw: [35, 52],
  },
});
