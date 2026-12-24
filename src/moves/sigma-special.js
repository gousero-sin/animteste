// Sigma — especiais, Dilatação Temporal (HD), Inversão Causal (HB), aéreos especiais (JS/JSD), supremo (X) e IA:
//   especial      Micro-Singularidade     lança um núcleo físico (MoveGo) que acerta no voo, quica e estabiliza no palco
//   → especial    Lança de Fótons         projétil relativístico; cruzando uma singularidade congela 10 q e dispara (+14)
//   ↓ especial    Poço de Curvatura       pinça baixa que planta uma Micro-Singularidade próxima
//   ↑ especial    Fenda Ascendente        antiaéreo invulnerável (1–6); sobe em arco de buraco branco e pulsa singularidades
//   ← especial    Salto do Buraco Branco  teleporte (recarga 75 q): irrompe numa Micro-Singularidade (44) ou atrás do rival (34)
//   ↓ pesado      Dilatação Temporal      abre o Domo Temporal (95 q): congela projéteis a 12% e freia o rival; pulso perto
//   ← pesado      Inversão Causal         estalo temporal (reflexo 4–16): inverte todos os projéteis dilatados e puxa
//   no ar         Semente Orbital         lança uma Micro-Singularidade em diagonal para baixo (quica e estabiliza)
//   no ar ↓       Queda de Fóton          dispara Lança de Fótons em diagonal para baixo
//   supremo       Horizonte do Big Crunch CINE.sgmBigCrunch (300 q, 290 de dano)
'use strict';

const SGM_X_LEN = 300, SGM_X_FINAL = 258, SGM_X_OPEN = 14, SGM_X_FINAL_DMG = 114;
// 6 rajadas das 12 lanças descongeladas (6 × 16 = 96) + 3 erupções de Buraco Branco (3 × 22 = 66)
const SGM_X_LANCES = [[116, 16], [124, 16], [132, 16], [140, 16], [148, 16], [156, 16]];
const SGM_X_WARPS = [[176, 22], [194, 22], [212, 22]];
const SGM_X_TOTAL = SGM_X_OPEN + [...SGM_X_LANCES, ...SGM_X_WARPS].reduce((s, e) => s + e[1], 0) + SGM_X_FINAL_DMG;

// bônus do Buraco Branco emergindo de uma Micro-Singularidade ativa (34 → 44)
function sgmModHit(M, A, D, h, p, P) {
  if (!P && A.st === 'attack' && A.mv === 'SB' && A.sgmTpUsedOrb) {
    return Object.assign({}, h, { dmg: h.dmg + 10, big: 2, kb: [460, -540], akb: [440, -520] });
  }
  return h;
}
SGM_DEF.modHit = sgmModHit;

Object.assign(SGM_DEF.poses, sgmPoses({
  // SN Micro-Singularidade: pinça próxima ao peito e projeta para a frente
  sgmOrbW: { hip: [-10, -82], ln: -6, hd: -2, hF: [14, -22], hB: [-18, 10], fF: [34, 0], fB: [-44, 0], aux: 2, nk: 0, glow: 0.5 },
  sgmOrbOut: { hip: [16, -76], ln: 18, hd: -8, hF: [64, -18], hB: [-28, 16], fF: [54, 0], fB: [-38, -4], aux: 2, nk: 0, glow: 1 },
  sgmOrbEnd: { hip: [10, -80], ln: 10, hd: -4, hF: [46, -10], hB: [-22, 16], fF: [48, 0], fB: [-38, 0], aux: 2, nk: 0 },
  // SF Lança de Fótons: estende dois dedos como mira e dispara o feixe
  sgmLanceW: { hip: [-10, -82], ln: -8, hd: 2, hF: [8, -28], hB: [20, -10], fF: [36, 0], fB: [-44, 0], aux: 3, nk: 2, glow: 0.6 },
  sgmLanceOut: { hip: [14, -78], ln: 16, hd: -8, hF: [64, -22], hB: [-24, 14], fF: [52, 0], fB: [-38, -2], aux: 4, nk: 0, glow: 1 },
  // SD Poço de Curvatura: abaixa a palma sobre o solo plantando a singularidade
  sgmWellW: { hip: [-6, -70], ln: 10, hd: 4, hF: [20, -28], hB: [-20, 8], fF: [36, 0], fB: [-42, 0], aux: 2, nk: 0, glow: 0.45 },
  sgmWellOut: { hip: [14, -48], ln: 40, hd: 8, hF: [60, 38], hB: [-28, 10], fF: [56, 0], fB: [-44, 0], aux: 3, nk: 0, glow: 0.95 },
  // SU Fenda Ascendente: sobe girando sobre a fenda branca
  sgmRiftW: { hip: [-4, -56], ln: 18, hd: -4, hF: [26, 26], hB: [-22, 24], fF: [36, 0], fB: [-36, 0], aux: 4, nk: 4, glow: 0.7 },
  sgmRiftUp: { hip: [4, -98], ln: -14, hd: -20, hF: [34, -58], hB: [-28, -36], fF: [24, -48], fB: [-12, -14], aux: 4, nk: 3, glow: 1 },
  // SB Salto do Buraco Branco: encolhe no ponto zero, some (vis: 0) e irrompe de braços abertos
  sgmWbIn: { hip: [-4, -82], ln: 18, hd: 16, hF: [12, 12], hB: [-8, 16], fF: [24, 0], fB: [-26, 0], aux: 2, nk: 2, glow: 1 },
  sgmWbHide: { hip: [0, -84], ln: 0, hd: 0, hF: [10, 0], hB: [-10, 0], fF: [14, 0], fB: [-14, 0], aux: 4, nk: 4, glow: 1, vis: 0.02 },
  sgmWbOut: { hip: [6, -86], ln: -10, hd: -12, hF: [60, -24], hB: [-54, -18], fF: [38, 0], fB: [-36, -6], aux: 4, nk: 4, glow: 1 },
  // HD Dilatação Temporal: ergue as duas palmas com o relógio brilhando
  sgmDomeW: { hip: [-6, -84], ln: -6, hd: -4, hF: [24, -34], hB: [16, -24], fF: [32, 0], fB: [-38, 0], aux: 3, nk: 3, glow: 0.6 },
  sgmDomeOut: { hip: [6, -88], ln: 4, hd: -8, hF: [56, -26], hB: [-42, -22], fF: [42, 0], fB: [-38, 0], aux: 3, nk: 3, glow: 1 },
  // HB Inversão Causal: palma aberta em guarda temporal e estalo que puxa
  sgmInvW: { hip: [-10, -82], ln: -8, hd: 2, hF: [34, -26], hB: [-14, 6], fF: [34, 0], fB: [-44, 0], aux: 3, nk: 2, glow: 0.65 },
  sgmInvSnap: { hip: [10, -78], ln: 12, hd: -6, hF: [58, -20], hB: [-30, 12], fF: [48, 0], fB: [-40, 0], aux: 4, nk: 3, glow: 1 },
  sgmInvPull: { hip: [-12, -80], ln: -10, hd: -2, hF: [18, -14], hB: [-32, 10], fF: [30, 0], fB: [-48, 0], aux: 2, nk: 0, glow: 0.7 },
  // JS / JSD no ar
  sgmAirOrbW: { hip: [0, -94], ln: -10, hd: 0, hF: [-8, -42], hB: [22, -6], fF: [20, -38], fB: [-12, -22], aux: 2, nk: 0, glow: 0.5 },
  sgmAirOrbOut: { hip: [0, -90], ln: 28, hd: -10, hF: [58, 28], hB: [-30, 6], fF: [22, -34], fB: [-14, -16], aux: 4, nk: 0, glow: 1 },
  // Supremo X
  sgmXOpenW: { hip: [-8, -86], ln: -12, hd: -8, hF: [20, -44], hB: [-20, -40], fF: [30, 0], fB: [-36, 0], aux: 3, nk: 3, glow: 0.8 },
  sgmXOpen: { hip: [12, -82], ln: 10, hd: -8, hF: [64, -20], hB: [-34, -14], fF: [48, 0], fB: [-38, 0], aux: 4, nk: 4, glow: 1 },
  sgmXLev: { hip: [0, -98], ln: -6, hd: -10, hF: [46, -34], hB: [-44, -30], fF: [14, -22], fB: [-14, -16], aux: 3, nk: 3, glow: 1 },
  sgmXSnap: { hip: [4, -96], ln: 6, hd: -8, hF: [56, -24], hB: [-28, 12], fF: [20, -18], fB: [-18, -12], aux: 4, nk: 2, glow: 1 },
  sgmXCrush: { hip: [0, -94], ln: 14, hd: 6, hF: [22, -16], hB: [18, -14], fF: [16, -20], fB: [-16, -20], aux: 2, nk: 2, glow: 1 },
}));

// projétil Lança de Fótons (SF e JSD): acelera e ganha dano ao atravessar uma Micro-Singularidade!
PROJ.sgmFoton = {
  life: 52, hits: 1, w: 72, h: 28,
  hit: { dmg: 38, stun: 22, bstun: 13, kb: [320, 0], akb: [280, -320], stop: 6, h: 'mid', fx: 'sgmLanceHit', sfx: 'sgmLanceHit', chip: 4 },
  init(M, P, F, O, o) {
    P.x = F.x + F.face * 72; P.y = F.y - (o.air ? 92 : 112);
    P.vx = F.face * (o.vx || 740); P.vy = o.vy || 0;
    P.face = F.face; P.sgmWarp = 0; P.sgmWarpT = 0; P.sgmDil = 0; P.sgmDilMask = 0; P.sgmDilT = 0; P.sgmBy = F.slot;
    if (o.dmg) P.hitOverride = Object.assign({}, HIT_DEFAULTS, PROJ.sgmFoton.hit, { dmg: o.dmg, g: Math.round(o.dmg * 0.4), akb: [280, -320] });
  },
  step(M, P) {
    if (P.sgmWarp === 1) return; // congelada no horizonte carregando a lente relativística
    P.x += P.vx * DT; P.y += P.vy * DT;
    if (P.y >= -6 && P.vy > 0) killProj(M, P, 'ground');
  },
  box(P) { return [P.x - 36, P.y - 14, 72, 28]; },
};

// escolhe o destino do Buraco Branco (SB) usando só o passado do rival (100% simétrico)
function sgmPrepareWhiteHole(M, F, O) {
  const far = held(F, F.face > 0 ? IN.LEFT : IN.RIGHT);
  const orb = sgmPickTpOrb(F, O, far);
  const Q = sgmFoe(O), lim = sgmLim();
  if (orb >= 0) {
    const W = sgmWorld(F), p = sgmOrbAt(W, orb, SGM_PA);
    F.sgmTpOrb = orb; F.sgmTpTx = clamp(p[0], -lim, lim); F.sgmTpTy = p[1]; F.sgmTpUsedOrb = 1;
  } else {
    F.sgmTpOrb = -1; F.sgmTpUsedOrb = 0; F.sgmTpTy = 0;
    if (far) {
      F.sgmTpTx = clamp(F.x - F.face * 220, -lim, lim);
    } else if (Math.abs(Q.x - F.x) <= 440) {
      const side = sgmSide(Q.x - F.x, F.face);
      const behind = Q.x + side * 96;
      F.sgmTpTx = Math.abs(behind) <= lim - 10 ? behind : clamp(Q.x - side * 90, -lim, lim);
    } else {
      F.sgmTpTx = clamp(F.x + F.face * 240, -lim, lim);
    }
  }
  emit(M, 'sgmWbStart', F, { x0: F.x, y0: F.y - 95, tx: F.sgmTpTx, ty: F.sgmTpTy, orb: F.sgmTpUsedOrb });
}

function sgmDoWhiteHole(M, F, O) {
  const lim = sgmLim(), x0 = F.x, y0 = F.y - 95;
  let tx = F.sgmTpTx, ty = F.sgmTpTy;
  if (F.sgmTpOrb >= 0 && F.sgmS && F.sgmS[F.sgmTpOrb] !== SGM_OFF && F.sgmW) {
    const W = sgmWorld(F), p = sgmOrbAt(W, F.sgmTpOrb, SGM_PA);
    tx = clamp(p[0], -lim, lim); ty = p[1];
    sgmKillOrb(M, F, W, F.sgmTpOrb, 'whitehole');
  }
  F.x = clamp(tx, -lim, lim);
  F.y = Math.min(0, ty < -115 ? ty + 90 : 0);
  F.vx = 0; F.vy = F.y < -4 ? -140 : 0;
  F.face = sgmSide(sgmFoe(O).x - F.x, F.face);
  F.sgmTpAt = M.frame; F.sgmTpFlash = 38; F.sgmTps++;
  if (F.sgmTpUsedOrb) F.sgmOrbTps++;
  // a erupção do Buraco Branco pede Inversão Causal no gerente (simétrico nos dois slots!)
  F.sgmInvReq = 230;
  emit(M, 'sgmWhiteHole', F, { x0, y0, x1: F.x, y1: F.y - 95, orb: F.sgmTpUsedOrb });
}

Object.assign(MOVES.sigma, {
  SN: {
    name: 'Micro-Singularidade', s: 11, a: 3, r: 19, special: true,
    desc: 'Pinça o espaço e lança uma Micro-Singularidade física (MoveGo) que causa dano no voo, quica nas paredes e estabiliza em órbita: puxa o rival de leve, dilata projéteis, serve de âncora ao Buraco Branco e funde com outra em Colapso Binário.',
    anim: [[0, 'ready'], [5, { p: 'sgmOrbW', gh: 0.25 }, 'o'], [11, { p: 'sgmOrbOut', gh: 0.9 }, 'snap'], [15, 'sgmOrbOut'], [22, 'sgmOrbEnd', 'o'], [33, 'ready', 'sine']],
    vel: [[0, 0], [9, 0], [11, 120], [14, 0]],
    ev: [[5, 'sgmChargeFx'], [11, 'sgmOrbCastFx']],
    script(M, F, O, f) {
      if (f === 11) sgmSpawnOrb(M, F, F.x + F.face * 72, F.y - 115, F.face * 700, -110, SGM_FLY, 1);
    },
    cancel: ['X'], cw: [12, 26],
  },
  SF: {
    name: 'Lança de Fótons', s: 11, a: 3, r: 19, special: true,
    desc: 'Dispara uma lança cristalina de luz dobrada. Ao atravessar uma Micro-Singularidade de Sigma, ela congela por 10 quadros no horizonte de eventos e então acelera em estilingue relativístico (+14 de dano e mira corrigida).',
    anim: [[0, 'ready'], [5, { p: 'sgmLanceW', gh: 0.25 }, 'o'], [11, { p: 'sgmLanceOut', gh: 0.95 }, 'snap'], [15, 'sgmLanceOut'], [22, 'sgmOrbEnd', 'o'], [33, 'ready', 'sine']],
    vel: [[0, 0], [10, 0], [11, -90], [14, 0]],
    proj: [[11, 'sgmFoton']],
    ev: [[5, 'sgmChargeFx'], [11, 'sgmLanceCastFx']],
    cancel: ['X'], cw: [12, 26],
  },
  SD: {
    name: 'Poço de Curvatura', s: 11, a: 4, r: 19, special: true,
    desc: 'Golpe baixo de pinça gravitacional que planta uma Micro-Singularidade estabilizada rente ao combate, pronta para dobrar Lanças de Fótons, congelar projéteis rivais, ancorar o Buraco Branco ou disparar um Colapso Binário.',
    anim: [[0, 'ready'], [5, { p: 'sgmWellW', gh: 0.2 }, 'o'], [11, { p: 'sgmWellOut', gh: 0.85 }, 'snap'], [15, 'sgmWellOut'], [23, 'sgmCrouch', 'o'], [34, 'ready', 'sine']],
    vel: [[0, 0], [8, 160], [12, 0]],
    hits: [{ f: 11, n: 4, box: [18, -96, 155, 96], dmg: 32, stun: 22, bstun: 12, kb: [160, 0], stop: 5, h: 'low', fx: 'sgmPinch', sfx: 'sgmPinch' }],
    ev: [[5, 'sgmChargeFx'], [11, 'sgmWellFx']],
    script(M, F, O, f) {
      if (f === 11) sgmSpawnOrb(M, F, F.x + F.face * 158, -92, F.face * 40, -10, SGM_ORBIT, 1);
    },
    cancel: ['X'], cw: [13, 27],
  },
  SU: {
    name: 'Fenda Ascendente', s: 6, a: 8, r: 22, special: true, landEnds: true, landLag: 9,
    desc: 'Antiaéreo invulnerável no início: abre uma micro-fenda de buraco branco sob os pés e sobe em arco gravitacional, lançando o rival e pulsando qualquer Micro-Singularidade próxima.',
    anim: [[0, 'ready'], [3, { p: 'sgmRiftW', gh: 0.3 }, 'o'], [6, { p: 'sgmRiftUp', gh: 1 }, 'snap'], [14, { p: 'sgmRiftUp', gh: 0.5 }], [24, { p: 'sgmFall', gh: 0 }, 'o'], [36, 'ready', 'sine']],
    inv: [1, 6],
    impulse: [[6, -1120, 140]],
    hits: [
      { f: 6, n: 4, box: [-20, -190, 150, 190], dmg: 24, stun: 28, bstun: 12, kb: [90, -760], akb: [90, -740], stop: 5, h: 'mid', fx: 'sgmUp', sfx: 'sgmLift' },
      { f: 10, n: 4, box: [-25, -240, 160, 220], dmg: 40, stun: 32, bstun: 14, kb: [140, -960], akb: [140, -920], stop: 8, h: 'mid', fx: 'sgmWhiteHit', sfx: 'sgmWhiteHole', big: 1 },
    ],
    ev: [[3, 'sgmChargeFx'], [6, 'sgmRiftFx']],
    script(M, F, O, f) {
      // pulsa singularidades próximas dando um leve empuxo ascendente
      if (f === 6 && F.sgmW && F.sgmS) {
        const W = sgmWorld(F);
        for (let i = 0; i < SGM_NB; i++) {
          if (F.sgmS[i] === SGM_OFF) continue;
          const p = sgmOrbAt(W, i, SGM_PA);
          if (Math.abs(p[0] - F.x) < 260) { W.bset(i, MG_B_VY, -260); emit(M, 'sgmOrbPulse', F, { i, px: p[0], py: p[1] }); }
        }
      }
    },
    cancel: ['X'], cw: [12, 26],
  },
  SB: {
    name: 'Salto do Buraco Branco', s: 13, a: 5, r: 17, special: true, cd: SGM_SB_CD,
    desc: 'Colapsa no Ponto Zero (intangível no salto) e irrompe em Buraco Branco! Com uma Micro-Singularidade no palco, converte-a em explosão branca (44 de dano, segure ← para a mais distante); sem nenhuma, surge atrás do rival (34) e inverte projéteis dilatados.',
    anim: [
      [0, 'ready'], [4, { p: 'sgmWbIn', gh: 0.4 }, 'o'], [7, 'sgmWbHide', 'snap'], [12, 'sgmWbHide'],
      [13, { p: 'sgmWbOut', gh: 1, vis: 1 }, 'snap'], [18, { p: 'sgmWbOut', gh: 0.4 }], [27, { p: 'sgmReady', gh: 0 }, 'o'], [35, 'ready', 'sine'],
    ],
    inv: [5, 13],
    hits: [{ f: 13, n: 5, box: [-115, -200, 230, 200], dmg: 34, stun: 30, bstun: 15, kb: [380, -480], akb: [360, -460], stop: 8, h: 'mid', fx: 'sgmWhiteHit', sfx: 'sgmWhiteHole', big: 1, chip: 5 }],
    ev: [[4, 'sgmWbPrepFx'], [13, 'sgmWbBurstFx']],
    script(M, F, O, f) {
      if (f === 5) sgmPrepareWhiteHole(M, F, O);
      if (f === 13) sgmDoWhiteHole(M, F, O);
    },
    cancel: ['X'], cw: [15, 29],
  },
  HD: {
    name: 'Dilatação Temporal', s: 12, a: 5, r: 20,
    desc: 'Expande um Domo de Horizonte Temporal por 95 quadros: todos os projéteis que entram ficam congelados a 12% da velocidade (prontos para Inversão Causal) e o rival anda mais devagar dentro dele. De perto, libera um pulso de pressão.',
    anim: [[0, 'ready'], [6, { p: 'sgmDomeW', gh: 0.25 }, 'o'], [12, { p: 'sgmDomeOut', gh: 0.85 }, 'snap'], [17, 'sgmDomeOut'], [26, 'sgmReady', 'o'], [37, 'ready', 'sine']],
    hits: [{ f: 12, n: 5, box: [0, -185, 195, 185], dmg: 42, stun: 26, bstun: 14, kb: [240, 0], stop: 7, h: 'mid', fx: 'sgmTimeHit', sfx: 'sgmDome', big: 1, chip: 4 }],
    ev: [[6, 'sgmChargeFx'], [12, 'sgmDomeFx']],
    script(M, F, O, f) {
      if (f === 12) {
        const lim = sgmLim();
        F.sgmDomeX = clamp(F.x + F.face * 150, -lim, lim);
        F.sgmDomeY = F.y - 105;
        F.sgmDomeT = SGM_DOME_LIFE;
        F.sgmDomes++;
        emit(M, 'sgmDomeOpen', F, { px: F.sgmDomeX, py: F.sgmDomeY, r: SGM_DOME_R });
      }
    },
    cancel: ['S', 'X'], cw: [14, 29],
  },
  HB: {
    name: 'Inversão Causal', s: 14, a: 4, r: 19,
    desc: 'Estala os dedos invertendo a flecha do tempo: reflete projéteis na guarda (4–16), reverte instantaneamente todo projétil dilatado no palco contra o rival em velocidade relativística (+25% dano) e puxa quem estiver à frente.',
    anim: [[0, 'ready'], [4, { p: 'sgmInvW', gh: 0.3 }, 'o'], [10, { p: 'sgmInvSnap', gh: 0.85 }, 'snap'], [14, { p: 'sgmInvPull', gh: 0.9 }, 'snap'], [18, 'sgmInvPull'], [27, 'sgmReady', 'o'], [37, 'ready', 'sine']],
    reflect: [4, 16], reflectBox: [-20, -210, 155, 210],
    hits: [{ f: 14, n: 4, box: [0, -180, 185, 180], dmg: 50, stun: 26, bstun: 14, kb: [-200, 0], stop: 7, h: 'mid', fx: 'sgmTimeHit', sfx: 'sgmInvert', big: 1 }],
    ev: [[4, 'sgmChargeFx'], [10, 'sgmInvertFx']],
    script(M, F, O, f) {
      if (f === 10) F.sgmInvReq = -1;
    },
    cancel: ['S', 'X'], cw: [15, 29],
  },
  // ---------- no ar ----------
  JS: {
    name: 'Semente Orbital', s: 8, a: 3, r: 16, air: true, special: true, landLag: 6,
    desc: 'No ar, arremessa uma Micro-Singularidade em diagonal para baixo: acerta quem estiver embaixo, quica no chão da arena e estabiliza em órbita.',
    anim: [[0, 'sgmFall'], [4, { p: 'sgmAirOrbW', gh: 0.25 }, 'o'], [8, { p: 'sgmAirOrbOut', gh: 0.85 }, 'snap'], [13, { p: 'sgmAirOrbOut', gh: 0.3 }], [27, { p: 'sgmFall', gh: 0 }, 'sine']],
    impulse: [[8, -180, -110]],
    ev: [[8, 'sgmOrbCastFx']],
    script(M, F, O, f) {
      if (f === 8) sgmSpawnOrb(M, F, F.x + F.face * 54, F.y - 86, F.face * 540, 480, SGM_FLY, 2);
    },
  },
  JSD: {
    name: 'Queda de Fóton', s: 8, a: 3, r: 16, air: true, special: true, landLag: 6,
    desc: 'No ar, dispara uma Lança de Fótons em diagonal para baixo com leve recuo no ar. Se atravessar uma Micro-Singularidade no caminho, congela e acelera em direção ao rival.',
    anim: [[0, 'sgmFall'], [4, { p: 'sgmAirOrbW', gh: 0.25 }, 'o'], [8, { p: 'sgmAirOrbOut', gh: 0.9 }, 'snap'], [13, { p: 'sgmAirOrbOut', gh: 0.3 }], [27, { p: 'sgmFall', gh: 0 }, 'sine']],
    impulse: [[8, -240, -140]],
    ev: [[8, 'sgmLanceCastFx']],
    script(M, F, O, f) {
      if (f === 8) spawnProjectile(M, F, O, 'sgmFoton', { air: true, vx: 580, vy: 490, dmg: 36 });
    },
  },
  // ---------- supremo ----------
  X: {
    name: 'Horizonte do Big Crunch', super: true, special: true, freeze: 18,
    desc: 'Abre uma singularidade de captura que dobra o céu em anéis de Einstein: três singularidades cercam o rival, doze Lanças de Fótons congelam no tempo antes de perfurá-lo, Sigma salta em três Buracos Brancos e tudo colapsa no Big Crunch.',
    s: 14, a: 8, r: 24,
    anim: [[0, 'ready'], [6, { p: 'sgmXOpenW', gh: 0.4 }, 'o'], [14, { p: 'sgmXOpen', gh: 1 }, 'snap'], [22, 'sgmXOpen'], [34, { p: 'sgmReady', gh: 0 }, 'o'], [46, 'ready', 'sine']],
    hits: [{ f: 14, n: 8, box: [-50, -200, 290, 200], dmg: SGM_X_OPEN, stun: 40, bstun: 26, kb: [60, -220], stop: 10, h: 'mid', fx: 'sgmWhiteHit', sfx: 'sgmXCall', chip: 24, g: 60, big: 2, cine: 'sgmBigCrunch' }],
    ev: [[2, 'sgmXCallFx'], [14, 'sgmXOpenFx']],
  },
});

// ---------- cinemática do supremo: Horizonte do Big Crunch ----------
SGM_DEF.anims['cine.sgmBigCrunch'] = {
  k: [
    [0, { p: 'sgmXOpen', gh: 0.5 }], [18, { p: 'sgmXLev', sq: 1.02 }, 'o'], [78, 'sgmXLev', 'sine'],
    [104, { p: 'sgmDomeW', glow: 1 }, 'o'], [114, { p: 'sgmXSnap', gh: 1 }, 'snap'], [158, 'sgmXLev', 'sine'],
    // 3 saltos de Buraco Branco ao redor da vítima
    [168, 'sgmWbHide', 'snap'], [176, { p: 'sgmWbOut', gh: 1, vis: 1 }, 'snap'],
    [186, 'sgmWbHide', 'snap'], [194, { p: 'sgmWbOut', gh: 1, vis: 1 }, 'snap'],
    [204, 'sgmWbHide', 'snap'], [212, { p: 'sgmWbOut', gh: 1, vis: 1 }, 'snap'],
    [224, { p: 'sgmXCrush', gh: 0.5 }, 'o'], [248, { p: 'sgmXCrush', sq: 0.94 }, 'sine'],
    [SGM_X_FINAL, { p: 'sgmWbOut', gh: 1, sq: 1.06 }, 'snap'], [278, { p: 'sgmXLev', gh: 0.2 }, 'o'], [SGM_X_LEN, 'ready', 'sine'],
  ],
  blend: 2,
};

CINE.sgmBigCrunch = {
  len: SGM_X_LEN, aAnim: 'cine.sgmBigCrunch',
  vAnim: [[0, 'cineHit'], [24, 'sgmDilated'], [114, 'cineHitLoop'], [172, 'cineSpin'], [228, 'sgmCollapsed'], [SGM_X_FINAL - 4, 'airHit']],
  setup(M, A, D) {
    sgmInit(M, A);
    sgmClearAll(M, A);
    const f = A.face, lim = ARENA.half - ARENA.wallPad - 60;
    const vx = clamp(D.x, -lim + 290, lim - 290), ax = vx - f * 255;
    emit(M, 'sgmXSetup', A, { target: D.slot, cx: vx, side: f, ax });
    return {
      a: [
        [0, A.x, 0], [18, ax, -45, 'o'], [166, ax, -55, 'sine'],
        [176, vx - f * 150, -120, 'snap'], [194, vx + f * 150, -145, 'snap'], [212, vx - f * 10, -255, 'snap'],
        [228, ax, -40, 'o'], [274, ax, 0, 'o'], [SGM_X_LEN, ax, 0],
      ],
      v: [
        [0, D.x, D.y], [26, vx, -145, 'o'], [112, vx, -165, 'sine'],
        ...SGM_X_LANCES.map(([g], k) => [g, vx + (k % 2 ? 12 : -12), -165 + (k % 3 - 1) * 10, 'o']),
        [176, vx + f * 35, -175, 'o'], [194, vx - f * 35, -185, 'o'], [212, vx, -150, 'o'],
        [244, vx, -165, 'sine'], [SGM_X_FINAL - 1, vx, -165, 'sine'],
      ],
    };
  },
  events: [
    [2, 'sgmXSky'], [26, 'sgmXOrbs'], [66, 'sgmXLancesFreeze'], [112, 'sgmXUnfreeze'],
    ...SGM_X_LANCES.map(([f, dmg]) => [f, 'dmg', { dmg, fx: 'sgmLanceHit', sfx: 'sgmLanceHit', big: 0 }]),
    ...SGM_X_WARPS.map(([f], k) => [f - 2, 'sgmXWb', { k }]),
    ...SGM_X_WARPS.map(([f, dmg]) => [f, 'dmg', { dmg, fx: 'sgmWhiteHit', sfx: 'sgmWhiteHole', big: 1 }]),
    [228, 'sgmXCompress'], [SGM_X_FINAL + 24, 'sgmXSettle'],
  ],
  final: { f: SGM_X_FINAL, hit: { dmg: SGM_X_FINAL_DMG, stun: 44, kb: [880, -580], akb: [880, -600], wb: true, stop: 20, h: 'high', fx: 'sgmXFinal', sfx: 'sgmXFinal', big: 2 } },
  cam: [
    [0, 'mid', 1.05], [24, 'mid', 0.78], [68, 'victim', 0.94], [114, 'victim', 1.06],
    [172, 'victim', 0.88], [228, 'victim', 1.15], [SGM_X_FINAL, 'victim', 1.24], [282, 'mid', 0.88], [SGM_X_LEN, 'mid', 1.0],
  ],
};

// ---------- IA de Sigma ----------
// detecta projétil real do rival vindo em direção a Sigma (filtra gerentes, sólidos, parados e fora de altura)
function sgmThreatProj(M, F) {
  for (const P of M.projectiles) {
    if (!sgmIsRealProj(P) || P.owner === F.slot) continue;
    const dx = F.x - P.x;
    if (Math.abs(dx) > 360 || Math.abs(P.y - (F.y - 100)) > 140) continue;
    if (dx * P.vx > 0 || P.sgmDil > 0) return P;
  }
  return null;
}

// há uma Micro-Singularidade de Sigma perto do rival (para a jogada assinatura do Buraco Branco!)
function sgmOrbNearFoe(F, O, maxD) {
  if (!F.sgmW || !F.sgmS) return false;
  const W = sgmWorld(F);
  for (let i = 0; i < SGM_NB; i++) {
    if (F.sgmS[i] === SGM_OFF) continue;
    const p = sgmOrbAt(W, i, SGM_PA);
    if (Math.abs(p[0] - O.x) < maxD && Math.abs(p[1] - (O.y - 95)) < 170) return true;
  }
  return false;
}

// há uma Micro-Singularidade entre Sigma e o rival (para disparar a Lança de Fótons em estilingue!)
function sgmOrbBetween(F, O) {
  if (!F.sgmW || !F.sgmS) return false;
  const W = sgmWorld(F);
  for (let i = 0; i < SGM_NB; i++) {
    if (F.sgmS[i] !== SGM_ORBIT) continue;
    const p = sgmOrbAt(W, i, SGM_PA);
    if ((p[0] - F.x) * (O.x - p[0]) > 0 && Math.abs(p[1] - (F.y - 110)) < 90) return true;
  }
  return false;
}

const SGM_AI = { orb: 0.04, well: 0.025, lance: 0.08, tpOrb: 0.14, tpRaw: 0.015, dome: 0.18, inv: 0.28, aa: 0.12 };

function sgmAiHook(AI, M, F, O, dist) {
  if (!F.sgmS || !aiFree(F)) return undefined;
  const R = () => aiRand(AI), n = sgmActiveCount(F), sbReady = !(F.cd.SB > 0);
  // supremo com barra cheia e rival ao alcance no chão
  if (F.meter >= 100 && dist < 230 && O.y > -40 && R() < 0.07) return IN.SUPER;
  // projétil dilatado no palco: Inversão Causal!
  if (F.sgmDilCount > 0 && R() < SGM_AI.inv) return aiPress(AI, F, 'HB');
  // projétil real do rival chegando: Domo Temporal (HD) ou Inversão Causal (HB)
  const threat = sgmThreatProj(M, F);
  if (threat) {
    if (F.sgmDomeT === 0 && Math.abs(threat.x - F.x) < 280 && R() < SGM_AI.dome) return aiPress(AI, F, 'HD');
    if (Math.abs(threat.x - F.x) < 160 && R() < SGM_AI.inv) return aiPress(AI, F, 'HB');
  }
  // antiaéreo contra rival pulando perto
  if (O.y < -85 && dist < 150 && R() < SGM_AI.aa) return aiPress(AI, F, 'SU');
  // JOGADA ASSINATURA 1: teleporte com Buraco Branco sobre uma Micro-Singularidade perto do rival!
  if (n > 0 && sbReady && sgmOrbNearFoe(F, O, 165) && R() < SGM_AI.tpOrb) return aiPress(AI, F, 'SB');
  // JOGADA ASSINATURA 2: Lança de Fótons atravessando Micro-Singularidade entre os dois (estilingue temporal!)
  if (n > 0 && dist > 170 && dist < 640 && sgmOrbBetween(F, O) && R() < SGM_AI.lance) return aiPress(AI, F, 'SF');
  // plantar Micro-Singularidades no controle de espaço
  if (n < 2 && dist > 180 && dist < 560 && R() < SGM_AI.orb) return aiPress(AI, F, 'SN');
  if (n < 2 && dist > 110 && dist < 240 && O.y > -20 && R() < SGM_AI.well) return aiPress(AI, F, 'SD');
  // abrir Domo Temporal para congelar a própria Lança de Fótons ou travar avanço
  if (F.sgmDomeT === 0 && dist > 160 && dist < 290 && R() < 0.012) return aiPress(AI, F, 'HD');
  // teleporte surpresa de Buraco Branco a média distância
  if (sbReady && dist > 230 && dist < 400 && R() < SGM_AI.tpRaw) return aiPress(AI, F, 'SB');
  return undefined;
}

AI_PLUS.sigma = {
  plan: 'zoner', range: 155, keep: 270,
  poke: ['L1', 'LF', 'K', 'KD', 'LD'], far: ['SN', 'SF'], mid: ['SN', 'SF', 'HF', 'SD', 'HD'],
  approach: ['HF', 'LF', 'KF', 'SB'],
  antiAir: ['SU', 'HU', 'LU', 'KU'],
  reflect: 'HB', reflectK: 0.45,
  combos: [
    ['L1', 'L2', 'LC'], ['LF', 'LF2', 'LCF'], ['LD', 'LD2', 'LCD'], ['LU', 'LU2', 'LCU'], ['LB', 'LB2', 'LCB'],
    ['K', 'K2', 'KC'], ['KF', 'KF2', 'KCF'], ['KD', 'KD2', 'KCD'], ['KU', 'KU2', 'KCU'], ['KB', 'KB2', 'KCB'],
    ['L1', 'L2', 'H'], ['L1', 'L2', 'SF'], ['L1', 'L2', 'SD'], ['L1', 'L2', 'HU', 'J', 'JL', 'JK'], ['K', 'HF'],
  ],
  punish: [['L1', 'L2', 'LC'], ['K', 'K2', 'KC'], ['LF', 'LF2', 'LCF'], ['L1', 'L2', 'H'], ['HF']],
  aiHook: sgmAiHook,
};
