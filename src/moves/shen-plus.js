// ShenHuan — golpes por direção, o combo fluido neutro e a IA. Arte de guandao de verdade: a estocada que avança no passo,
// o corte que sobe pelo queixo, o corte nas canelas, o conto que empurra e o recuo; ↓ pesado (Raízes de Jade) crava a
// lâmina e os espinhos correm rente ao chão; ← pesado (Crescente Giratório) dá a volta inteira com o guandao e joga na
// parede (ou no pilar). O combo neutro é Três Luas: três cortes em oito deixam três meias-luas de jade paradas no ar, e o
// corte da lua cheia as fecha em cima dele.
'use strict';

Object.assign(CHAR_DEFS.shen.poses, shnPoses({
  // passo do crescente: o pé da frente estica e a ponta entra na linha da cintura
  shnLFW: { hip: [-14, -72], ln: -2, hd: 4, hF: [10, 14], hB: [-24, 20], fF: [36, 0], fB: [-52, 0], spear: 1, sa: -6, sg: 140, sb: 76, sbw: 1 },
  shnLF: { hip: [24, -66], ln: 24, hd: -4, hF: [62, 2], hB: [22, 12], fF: [74, 0], fB: [-48, 0], spear: 1, sa: 2, sg: 94, sb: 40, sbw: 1 },
  // corte ao céu: a lâmina vem rente de baixo e sobe pelo queixo
  shnLUW: { hip: [-4, -62], ln: 22, hd: 4, hF: [34, 26], hB: [-2, 38], fF: [42, 0], fB: [-42, 0], spear: 1, sa: 44, sg: 104, sb: 44, sbw: 1 },
  shnLU: { hip: [10, -82], ln: 0, hd: -14, hF: [46, -28], hB: [12, 8], fF: [46, 0], fB: [-36, 0], spear: 1, sa: -58, sg: 100, sb: 42, sbw: 1 },
  shnLUTop: { hip: [10, -86], ln: -8, hd: -18, hF: [34, -50], hB: [10, 0], fF: [44, 0], fB: [-34, 0], spear: 1, sa: -92, sg: 100, sb: 42, sbw: 1 },
  // corte nas canelas: afunda o corpo e a lâmina varre rente
  shnLDW: { hip: [-8, -58], ln: 24, hd: 4, hF: [16, 24], hB: [-16, 30], fF: [40, 0], fB: [-46, 0], spear: 1, sa: 140, sg: 100, sb: 44, sbw: 1 },
  shnLD: { hip: [14, -46], ln: 34, hd: -8, hF: [58, 32], hB: [22, 42], fF: [60, 0], fB: [-52, 0], spear: 1, sa: 24, sg: 92, sb: 40, sbw: 1 },
  // recuo da haste: um tapa de lâmina e o salto para trás com o guandao na frente
  shnLBW: { hip: [-4, -80], ln: 0, hd: 4, hF: [22, -22], hB: [-12, 16], fF: [38, 0], fB: [-40, 0], spear: 1, sa: -70, sg: 108, sb: 50, sbw: 1 },
  shnLB: { hip: [-2, -76], ln: 14, hd: 0, hF: [56, 4], hB: [16, 22], fF: [40, 0], fB: [-46, 0], spear: 1, sa: 14, sg: 100, sb: 44, sbw: 1 },
  shnLBHop: { hip: [-24, -88], ln: -14, hd: 6, hF: [36, 0], hB: [0, 24], fF: [20, -16], fB: [-40, -12], spear: 1, sa: -16, sg: 110, sb: 50, sbw: 1 },
  // raízes de jade: ergue o guandao e crava a lâmina no chão à frente; o jade corre pela terra
  shnHDW: { hip: [-4, -90], ln: -10, hd: -8, hF: [26, -52], hB: [10, -20], fF: [34, 0], fB: [-36, 0], spear: 1, sa: -70, sg: 120, sb: 60, sbw: 1, glow: 0.7 },
  shnHD: { hip: [12, -48], ln: 44, hd: 10, hF: [56, 36], hB: [30, 40], fF: [52, 0], fB: [-50, 0], spear: 1, sa: 50, sg: 96, sb: 50, sbw: 1, glow: 1 },
  shnHDPull: { hip: [4, -56], ln: 30, hd: 4, hF: [44, 30], hB: [16, 34], fF: [50, 0], fB: [-50, 0], spear: 1, sa: 40, sg: 100, sb: 50, sbw: 1, glow: 0.5 },
  // crescente giratório: o guandao vai para trás das costas e o corpo inteiro gira com ele estendido
  shnHBW: { hip: [-10, -76], ln: -6, hd: 4, hF: [-12, 6], hB: [-30, 20], fF: [36, 0], fB: [-46, 0], spear: 1, sa: 184, sg: 100, sb: 40, sbw: 1 },
  shnHBSpin: { hip: [4, -74], ln: 10, hd: -2, hF: [-56, -6], hB: [-30, 10], fF: [44, 0], fB: [-42, 0], spear: 1, sa: 180, sg: 46, sb: 14, sbw: 0, glow: 0.6 },
  shnHB: { hip: [12, -72], ln: 14, hd: -4, hF: [62, -8], hB: [26, 6], fF: [54, 0], fB: [-46, 0], spear: 1, sa: -4, sg: 56, sb: 20, sbw: 1, glow: 1 },
  // chutes: o guandao fica de pé atrás, como mastro
  shnKFW: { hip: [-6, -84], ln: -6, hd: 0, hF: [16, -10], hB: [-12, 20], fF: [26, -44], fB: [-14, 0], spear: 1, sa: -98, sg: 104, sb: 40, sbw: 1 },
  shnKF: { hip: [10, -88], ln: -32, hd: 14, hF: [-10, 4], hB: [-24, 20], fF: [104, -72], fB: [-16, -6], spear: 1, sa: -140, sg: 110, sb: 44, sbw: 1 },
  // chute da haste: finca o conto, sobe apoiado e chuta para o alto
  shnKUW: { hip: [-2, -66], ln: 16, hd: 0, hF: [34, 6], hB: [20, 24], fF: [38, 0], fB: [-36, 0], spear: 1, sa: -96, sg: 70, sb: 30, sbw: 1 },
  shnKU: { hip: [4, -96], ln: -24, hd: -12, hF: [24, 14], hB: [12, 28], fF: [86, -90], fB: [-10, -14], spear: 1, sa: -100, sg: 90, sb: 50, sbw: 1 },
  shnKUTop: { hip: [4, -96], ln: -24, hd: -12, hF: [24, 14], hB: [12, 28], fF: [40, -160], fB: [-10, -14], spear: 1, sa: -100, sg: 90, sb: 50, sbw: 1 },
  shnKBW: { hip: [-4, -88], ln: -6, hd: 0, hF: [24, 4], hB: [-10, 26], fF: [30, -50], fB: [-10, 0], spear: 1, sa: -60, sg: 110, sb: 50, sbw: 1 },
  shnKB: { hip: [6, -86], ln: 26, hd: 10, hF: [20, 18], hB: [-6, 24], fF: [24, 0], fB: [-102, -82], spear: 1, sa: -40, sg: 110, sb: 50, sbw: 1 },
  // ---- três luas: três cortes em oito, cada um deixa uma meia-lua parada; a lua cheia fecha as três ----
  shnLC1W: { hip: [-8, -80], ln: -8, hd: -2, hF: [14, -40], hB: [-6, 4], fF: [42, 0], fB: [-46, 0], spear: 1, sa: -120, sg: 110, sb: 50, sbw: 1, glow: 0.6 },
  shnLC1: { hip: [12, -74], ln: 16, hd: -2, hF: [54, 8], hB: [18, 24], fF: [56, 0], fB: [-44, 0], spear: 1, sa: 22, sg: 102, sb: 44, sbw: 1, glow: 0.8 },
  shnLC2W: { hip: [2, -64], ln: 24, hd: 4, hF: [34, 32], hB: [2, 36], fF: [50, 0], fB: [-46, 0], spear: 1, sa: 72, sg: 100, sb: 44, sbw: 1, glow: 0.6 },
  shnLC2: { hip: [10, -80], ln: -4, hd: -12, hF: [46, -30], hB: [14, 4], fF: [54, 0], fB: [-40, 0], spear: 1, sa: -58, sg: 100, sb: 44, sbw: 1, glow: 0.9 },
  shnLC3W: { hip: [-8, -76], ln: -6, hd: 4, hF: [-10, -14], hB: [-28, 6], fF: [44, 0], fB: [-46, 0], spear: 1, sa: 196, sg: 104, sb: 44, sbw: 1, glow: 0.7 },
  shnLC3: { hip: [14, -72], ln: 16, hd: -4, hF: [58, -6], hB: [22, 8], fF: [58, 0], fB: [-44, 0], spear: 1, sa: 4, sg: 96, sb: 40, sbw: 1, glow: 1 },
  shnLCHold: { hip: [-4, -78], ln: 0, hd: -4, hF: [30, 8], hB: [-8, 30], fF: [46, 0], fB: [-48, 0], spear: 1, sa: -44, sg: 116, sb: 54, sbw: 1, glow: 1 },
  shnLCUp: { hip: [-10, -90], ln: -16, hd: -10, hF: [8, -58], hB: [26, -10], fF: [40, 0], fB: [-48, 0], spear: 1, sa: -132, sg: 108, sb: 52, sbw: 1, glow: 1 },
  shnLCFin: { hip: [24, -60], ln: 34, hd: 8, hF: [60, 22], hB: [28, 36], fF: [70, 0], fB: [-54, 0], spear: 1, sa: 34, sg: 96, sb: 40, sbw: 1, glow: 1 },
}));

Object.assign(MOVES.shen, {
  LF: {
    name: 'Passo do Crescente', s: 7, a: 3, r: 13,
    anim: [[0, 'ready'], [4, 'shnLFW', 'o'], [7, { p: 'shnLF', gh: 0.8 }, 'snap'], [10, { p: 'shnLF', gh: 0.3 }], [16, { p: 'shnLF', hip: [14, -70], gh: 0 }, 'o'], [23, 'ready', 'sine']],
    vel: [[0, 0], [4, 560], [9, 220], [12, 0]],
    hits: [{ f: 7, n: 3, seg: SHN_THRUST, pad: 16, dmg: 38, stun: 19, bstun: 11, kb: [230, 0], stop: 4, h: 'mid', fx: 'shnPierce', sfx: 'shnThrust' }],
    ev: [[4, 'shnStepFx']],
  },
  LU: {
    name: 'Corte ao Céu', s: 6, a: 4, r: 14,
    anim: [[0, 'ready'], [3, 'shnLUW', 'o'], [6, { p: 'shnLU', gh: 0.7 }, 'snap'], [9, { p: 'shnLUTop', gh: 0.6 }], [14, { p: 'shnLUTop', gh: 0 }], [24, 'ready', 'sine']],
    vel: [[0, 0], [3, 160], [7, 0]],
    hits: [{ f: 6, n: 4, seg: SHN_ARC, pad: 18, dmg: 36, stun: 22, bstun: 11, kb: [60, -560], akb: [60, -640], stop: 4, h: 'high', fx: 'shnCut', sfx: 'shnCut' }],
    ev: [[6, 'shnRiseArc']],
  },
  LD: {
    name: 'Corte nas Canelas', s: 6, a: 3, r: 13,
    anim: [[0, 'ready'], [3, 'shnLDW', 'o'], [6, { p: 'shnLD', gh: 0.7 }, 'snap'], [9, 'shnLD'], [15, 'shnLDW', 'o'], [22, 'ready', 'sine']],
    vel: [[0, 0], [3, 200], [7, 0]],
    hits: [{ f: 6, n: 3, seg: SHN_ARC, pad: 18, dmg: 34, stun: 18, bstun: 11, kb: [170, 0], stop: 4, h: 'low', fx: 'shnCut', sfx: 'shnCut' }],
    ev: [[6, 'shnLowArc']],
  },
  LB: {
    name: 'Recuo da Haste', s: 5, a: 4, r: 15,
    anim: [[0, 'ready'], [2, 'shnLBW', 'o'], [5, { p: 'shnLB', gh: 0.8 }, 'snap'], [9, { p: 'shnLB', gh: 0.3 }], [14, { p: 'shnLBHop', gh: 0 }, 'o'], [24, 'ready', 'sine']],
    vel: [[0, 0], [2, 320], [5, 100], [6, -80], [9, -420], [14, -120], [17, 0]],
    hits: [{ f: 5, n: 4, seg: SHN_ARC, pad: 18, dmg: 32, stun: 18, bstun: 12, kb: [280, 0], stop: 4, h: 'high', fx: 'shnCut', sfx: 'shnCut' }],
    ev: [[5, 'shnSlash'], [9, 'shnStepFx']],
  },
  // crava a lâmina no chão e os espinhos de jade correm à frente: baixo, derruba
  HD: {
    name: 'Raízes de Jade', s: 15, a: 2, r: 22,
    desc: 'Crava o guandao no chão: espinhos de jade correm rente à frente. Golpe baixo que derruba.',
    anim: [[0, 'ready'], [7, { p: 'shnHDW', gh: 0.2 }, 'o'], [12, { p: 'shnHDW', hip: [-4, -94] }], [15, { p: 'shnHD', gh: 1 }, 'snap'], [21, { p: 'shnHD', gh: 0.3 }], [29, 'shnHDPull', 'o'], [39, 'ready', 'sine']],
    proj: [[15, 'shnRoots']],
    ev: [[7, 'shnGather'], [15, 'shnRootsFx']],
  },
  // a volta inteira do guandao com o corpo: quica na parede ou no pilar
  HB: {
    name: 'Crescente Giratório', s: 16, a: 5, r: 18,
    desc: 'Gira o corpo inteiro com o guandao estendido: a lâmina dá a volta e joga o oponente na parede, ou num pilar.',
    anim: [
      [0, 'ready'], [6, { p: 'shnHBW', turn: 0 }, 'o'], [10, { p: 'shnHBSpin', turn: 0.6, gh: 0.5 }, 'i2'], [14, { p: 'shnHB', turn: 1.4, sa: 60, gh: 0.8 }],
      [16, { p: 'shnHB', turn: 2, gh: 1 }, 'o'], [21, { p: 'shnHB', turn: 2, sa: -36, gh: 0.4 }], [38, { p: 'ready', turn: 2 }, 'sine'],
    ],
    vel: [[0, 0], [8, 160], [18, 80], [22, 0]],
    hits: [{ f: 16, n: 5, seg: SHN_WHOLE, pad: 18, dmg: 84, stun: 26, bstun: 16, kb: [780, -260], wb: true, stop: 8, h: 'mid', fx: 'shnJadeBig', sfx: 'shnHeavy', big: 1 }],
    ev: [[10, 'shnSpinFx']],
  },
  KF: {
    name: 'Chute do Estribo', s: 7, a: 6, r: 17,
    anim: [[0, 'ready'], [3, 'shnKFW', 'o'], [7, { p: 'shnKF', gh: 0.8 }, 'snap'], [13, { p: 'shnKF', gh: 0.3 }], [21, { p: 'shnKFW', gh: 0 }, 'o'], [30, 'ready', 'sine']],
    vel: [[0, 0], [3, 0], [5, 720], [11, 400], [15, 0]],
    hits: [{ f: 7, n: 6, seg: SHN_KICK_HIP, pad: 20, dmg: 60, stun: 24, bstun: 14, kb: [560, 0], stop: 6, h: 'mid', fx: 'shnKick', sfx: 'shnBoot', big: 1 }],
    ev: [[4, 'shnStepFx']],
  },
  KU: {
    name: 'Chute da Haste', s: 8, a: 5, r: 22, landEnds: true, landLag: 8,
    anim: [[0, 'ready'], [4, 'shnKUW', 'o'], [8, { p: 'shnKU', gh: 0.8 }, 'snap'], [12, { p: 'shnKUTop', gh: 0.4 }], [20, { p: 'shnFall', gh: 0 }, 'o'], [35, 'ready', 'sine']],
    vel: [[0, 0], [3, 220], [8, 60]],
    impulse: [[8, -760, 60]],
    hits: [{ f: 8, n: 5, seg: SHN_KICK, pad: 22, dmg: 56, stun: 30, kb: [70, -1120], akb: [70, -1060], stop: 6, h: 'mid', fx: 'shnKick', sfx: 'shnBoot', big: 1 }],
    ev: [[4, 'shnPoleFx'], [8, 'shnFootArc']],
    jc: true, cw: [8, 26],
  },
  KB: {
    name: 'Coice do Cavalo de Guerra', s: 9, a: 5, r: 19,
    anim: [[0, 'ready'], [5, { p: 'shnKBW', turn: 0.5 }, 'i2'], [9, { p: 'shnKB', turn: 1, gh: 0.7 }, 'snap'], [14, { p: 'shnKB', turn: 1.15, gh: 0.3 }], [21, { p: 'ready', turn: 2, gh: 0 }, 'o'], [33, { p: 'ready', turn: 2 }, 'sine']],
    hits: [{ f: 9, n: 5, seg: SHN_HEEL, pad: 20, dmg: 60, stun: 24, bstun: 15, kb: [560, 0], stop: 6, h: 'high', fx: 'shnKick', sfx: 'shnBoot', big: 1 }],
    ev: [[9, 'shnFootArc']],
  },
  // Três Luas: três cortes em oito, cada um deixa uma meia-lua de jade parada no ar; a lua cheia as fecha nele
  LC: {
    name: 'Três Luas', s: 3, a: 31, r: 22, multi: true,
    anim: [
      [0, 'shnL2'], [1, { p: 'shnLC1W' }, 'o'], [3, { p: 'shnLC1', gh: 0.7 }, 'snap'], [6, 'shnLC1'],
      [8, { p: 'shnLC2W', gh: 0.2 }, 'o'], [10, { p: 'shnLC2', gh: 0.7 }, 'snap'], [13, 'shnLC2'],
      [15, { p: 'shnLC3W', gh: 0.2 }, 'o'], [17, { p: 'shnLC3', gh: 0.8 }, 'snap'], [22, { p: 'shnLCHold', gh: 0.2 }, 'o'],
      [29, { p: 'shnLCUp', gh: 0.4 }, 'o'], [31, { p: 'shnLCUp', hip: [-14, -92] }], [33, { p: 'shnLCFin', gh: 1 }, 'snap'], [38, 'shnLCFin'], [45, { p: 'shnHEnd', gh: 0.2 }, 'o'], [56, 'ready', 'sine'],
    ],
    vel: [[0, 0], [1, 120], [4, 40], [8, 110], [11, 30], [15, 90], [18, 0], [31, 0], [32, 420], [36, 120], [38, 0]],
    hits: [
      { f: 3, n: 3, seg: SHN_ARC, pad: 20, dmg: 18, stun: 22, bstun: 9, kb: [60, 0], stop: 3, h: 'mid', fx: 'shnCut', sfx: 'shnCut' },
      { f: 10, n: 3, seg: SHN_ARC, pad: 20, dmg: 18, stun: 22, bstun: 9, kb: [60, 0], stop: 3, h: 'mid', fx: 'shnCut', sfx: 'shnCut' },
      { f: 17, n: 3, seg: SHN_ARC, pad: 20, dmg: 22, stun: 34, bstun: 10, kb: [20, 0], stop: 4, h: 'mid', fx: 'shnCut', sfx: 'shnHeavy' },
      { f: 33, n: 4, seg: [SHN_CUT, SHN_ARC], pad: 26, dmg: 62, stun: 36, bstun: 16, kb: [840, -360], akb: [840, -380], wb: true, stop: 10, h: 'mid', fx: 'shnHuge', sfx: 'shnMoonClose', big: 2 },
    ],
    ev: [[3, 'shnMoonA'], [10, 'shnMoonB'], [17, 'shnMoonC'], [27, 'shnGather'], [33, 'shnMoonsClose']],
    script(M, F, O, f) { shnGrip(M, F, O, f, 17, 31, { gap: 122, k: 0.3, ground: true, anim: 'hitHigh' }); },
    cancel: ['X'], cw: [34, 50],
  },
});

// ---------- IA ----------
// usa a muralha como um jogador: levanta o pilar em quem está no meio do palco, fecha o combo jogando contra o pilar quando
// ele está atrás do oponente, passa pelo próprio pilar e vira o lado com os combos de ← quando o pilar está entre os dois,
// estilhaça quando o oponente encosta no pilar, o disco de longe, o dragão contra pulo, e guarda o supremo para quando há
// pilares de pé (cada um soma dano)
function shnAiHook(AI, M, F, O, dist) {
  if (F.shnRound !== M.round) return undefined;
  if (!aiFree(F)) return undefined;
  // tudo pesa pelo nível da IA (cfg): reação, combo e confirmação; o anti-aéreo fica com o plano normal (antiAir)
  const cfg = AI.cfg, R = () => aiRand(AI), jade = F.shnJade, toward = O.x > F.x ? IN.RIGHT : IN.LEFT, dir = sgn(O.x - F.x) || F.face;
  const q = 0.5 + 0.6 * (cfg.iq || 0), combo = Math.min(1, cfg.combo || 0), confirm = cfg.confirm || 0;
  const standing = shnStanding(M, F), count = shnPillars(M, F).length;
  // supremo: com pilar de pé vale mais (a gaiola absorve o pilar e soma dano)
  if (F.meter >= 100 && standing.length && dist < 320 && O.y > -140 && R() < 0.06 * (cfg.superUse || 0.6)) return IN.SUPER;
  // o oponente encostou no pilar: estilhaça
  for (const P of standing) if (Math.abs(O.x - P.x) < SHN_PILLAR_W / 2 + 64 && O.y > -60 && R() < 0.05 * confirm) return aiPress(AI, F, 'SB');
  // pilar logo atrás dele: o combo que joga contra a parede
  const behind = standing.find(P => sgn(P.x - O.x) === dir && Math.abs(P.x - O.x) < SHN_WALL_REACH);
  if (behind && dist < 170 && R() < 0.08 * combo) return aiStartCombo(AI, M, F, O, aiPick(AI, [['LF', 'LF2', 'LCF'], ['KF', 'KF2', 'KCF'], ['L1', 'L2', 'LC'], ['HB'], ['HF']]));
  // pilar entre os dois: atravessa o próprio pilar e vira o lado (o combo de ← o manda de volta contra o pilar)
  const between = standing.find(P => sgn(P.x - F.x) === dir && Math.abs(P.x - F.x) < dist);
  if (between && Math.abs(O.x - between.x) < 160) {
    if (dist < 150 && R() < 0.08 * combo) return aiStartCombo(AI, M, F, O, aiPick(AI, [['LB', 'LB2', 'LCB'], ['KB', 'KB2', 'KCB']]));
    if (dist >= 150 && R() < 0.1) { AI.plan = [{ bits: toward, n: 8 }]; return toward; }
  }
  // o pilar em quem está no meio do palco
  if (count < 2 && jade >= 35 && dist > 150 && dist < SHN_PILLAR_REACH && Math.abs(O.x) < shnLim() - 220 && O.y > -20 && R() < q * 0.03) return aiPress(AI, F, 'SD');
  // disco de longe e a meia-lua de média distância
  if (jade >= 20 && dist > 380 && dist < 820 && R() < q * 0.03) return aiPress(AI, F, 'SF');
  if (jade >= 10 && dist > 260 && dist < 700 && R() < q * 0.02) return aiPress(AI, F, 'SN');
  return undefined;
}

AI_PLUS.shen = {
  plan: 'poke', range: 196, keep: 290,
  poke: ['L1', 'LF', 'LD', 'K', 'KD', 'KF', 'HF'], far: ['SF', 'SN'], mid: ['HF', 'LF', 'SN', 'KF'], approach: ['HF', 'LF', 'KF'],
  antiAir: ['SU', 'SU', 'HU', 'LU', 'KU'],
  combos: [['L1', 'L2', 'LC'], ['LF', 'LF2', 'LCF'], ['LD', 'LD2', 'LCD'], ['L1', 'L2', 'L3', 'SN'], ['L1', 'L2', 'HF'], ['L1', 'L2', 'SU'], ['K', 'K2', 'KC'], ['KF', 'KF2', 'KCF'], ['KD', 'KD2', 'KCD'], ['K', 'KU', 'J', 'JL', 'JK'], ['LB', 'SF'], ['HD'], ['HB'], ['L1', 'K', 'H'], ['L1', 'L2', 'HU', 'J', 'JL', 'JK', 'JH']],
  punish: [['L1', 'L2', 'LC'], ['L1', 'L2', 'L3'], ['HF'], ['K', 'K2', 'KC'], ['L1', 'L2', 'HU', 'J', 'JL', 'JK', 'JH']],
  aiHook: shnAiHook,
};
