// Golpes do Mestre do Compasso (dados) — base: as pancadas alternadas das baquetas, a pancada de odaiko nas
// duas mãos, o empurrão de surdo, o repique que sobe e os chutes de marcha. Os outros golpes ficam em
// drum-special.js (especiais, aéreos ↓ do especial, supremo), drum-plus.js (direções, aéreos e combo parado)
// e drum-combos.js (sequências).
//
// MECÂNICA DE ASSINATURA — O COMPASSO. Um relógio próprio (F.dcT, parado no impacto como todo o resto do
// corpo) bate a cada DC_BEAT quadros. Só o PRIMEIRO acerto de uma sequência é julgado: a FRASE que entra
// até DC_WIN quadros da batida canta inteira mais forte e sobe um nível; a que entra fora sai fraca e desce
// um. Combo fluido fechado numa frase na batida rende mais um nível.
// Níveis: 2 anda mais depressa; 3 acerto na batida solta o ECO, uma onda rasteira que só alcança quem já foi
// empurrado para longe; 4 é o TRANSE, em que cada batida sai do corpo dele como um anel que machuca. Tudo é
// estado da simulação (determinístico).
'use strict';

const DC_BEAT = 30, DC_WIN = 6;              // 120 BPM, ±6 quadros
const DC_VIR_BEAT = 20, DC_VIR_WIN = 5, DC_VIR_T = 300, DC_VIR_PHASE = 6, DC_VIR_BONUS = 0.10; // Virada
const DC_MAX = 4, DC_DECAY = 8;              // nível máximo e batidas sem acerto até perder um nível
const DC_ON_K = 1.12, DC_ON_LV = 0.06, DC_OFF_K = 0.82;
const DC_MOVE_K = 1.12;                      // nível 2: caminhada e corrida
const DC_ECHO_LV = 3, DC_TRANCE_LV = 4;
const DC_NOJUDGE = new Set(['dcEchoWave', 'dcPulse']); // ecos do próprio Compasso não são julgados
const DC_HURT_ST = new Set(['hitstun', 'juggle', 'down', 'getup', 'ko', 'koDown', 'cineVictim', 'gbreak', 'frozen', 'blockstun', 'parried']);

// linhas de acerto: do ombro à ponta (acerta mesmo colado)
const DC_FRONT = ['sh', 'eF', 'hF', 'swTip'];
const DC_BACK = ['sh', 'eB', 'hB', 'tip'];
const DC_BOTH = [DC_FRONT, DC_BACK];
const DC_LEG = ['hip', 'kF', 'fF'];
const DC_SHIN = ['kF', 'fF'];
const DC_HEEL = ['hip', 'kB', 'fB'];
const DC_FEET = [DC_LEG, DC_HEEL];

const dcLim = () => ARENA.half - ARENA.wallPad;

// ---------- o relógio ----------
// o estado vive no lutador, mas createFighter não o conhece: cada round começa do zero
function dcEnsure(M, F) {
  if (F.dcRound === M.round) return;
  F.dcRound = M.round;
  F.dcT = 0; F.dcN = 0; F.dcP = DC_BEAT; F.dcVirT = 0;
  F.dcLv = 0; F.dcMiss = 0;
  F.dcPhrase = null; F.dcJudge = null; F.dcForce = false; F.dcFinAt = -1; F.dcHurt = false;
}
function dcWindow(F) { return F.dcVirT > 0 ? DC_VIR_WIN : DC_WIN; }
// distância até a batida mais próxima, em quadros
function dcBeatDist(F) { const ph = F.dcT % F.dcP; return Math.min(ph, F.dcP - ph); }
function dcOnBeatNow(F) { return dcBeatDist(F) <= dcWindow(F); }
// quadros até a próxima batida (1..período)
function dcToBeat(F) { return F.dcP - (F.dcT % F.dcP); }
function dcSetLv(M, F, lv, why) {
  const old = F.dcLv, v = clamp(lv, 0, DC_MAX);
  if (v === old) return;
  F.dcLv = v;
  emit(M, 'drumLevel', F, { lv: v, old, why });
}
const dcMult = F => DC_ON_K + DC_ON_LV * F.dcLv + (F.dcVirT > 0 ? DC_VIR_BONUS : 0);

// a batida: conta o abandono do ritmo e, em Transe, o corpo pulsa
function dcOnBeat(M, F, O) {
  F.dcN++;
  if (++F.dcMiss >= DC_DECAY) { F.dcMiss = 0; if (F.dcLv > 0) dcSetLv(M, F, F.dcLv - 1, 'silence'); }
  if (M.phase !== 'fight') return;
  emit(M, 'drumBeat', F, { n: F.dcN, lv: F.dcLv, vir: F.dcVirT > 0 });
  if (F.dcLv >= DC_TRANCE_LV && !DC_HURT_ST.has(F.st) && O.comboHits === 0 && !M.cine) spawnProjectile(M, F, O, 'dcPulse', {});
}

function dcOnTick(M, F, O) {
  dcEnsure(M, F);
  F.dcT++;
  if (F.dcVirT > 0 && --F.dcVirT === 0) { F.dcP = DC_BEAT; F.dcT = 0; emit(M, 'drumViradaEnd', F, {}); }
  if (F.dcT % F.dcP === 0) dcOnBeat(M, F, O);
  // a frase termina quando o combo termina
  if (O.comboHits === 0) F.dcPhrase = null;
  // tomar o primeiro acerto de um combo faz perder o compasso
  if (F.comboHits > 0) {
    if (!F.dcHurt) { F.dcHurt = true; if (F.dcLv > 0) dcSetLv(M, F, F.dcLv - 1, 'hurt'); }
  } else F.dcHurt = false;
  // nível 2: anda no tempo (não pisa em cima de uma lentidão imposta por outro lutador)
  if (F.dcLv >= 2 && F.moveT <= 2) { F.moveK = DC_MOVE_K; F.moveT = 2; }
}

// ---------- a frase ----------
// o primeiro acerto da frase é julgado; os outros herdam. Devolve uma cópia: os dados do golpe não mudam.
function dcModHit(M, A, D, h, p, P) {
  dcEnsure(M, A);
  A.dcJudge = null;
  if (P && DC_NOJUDGE.has(P.type)) return h;
  let on = A.dcPhrase;
  if (on === null) {
    on = !!((P && PROJ[P.type].onBeat) || A.dcForce || dcOnBeatNow(A));
    A.dcJudge = on;
  }
  const k = on ? dcMult(A) : DC_OFF_K;
  return Object.assign({}, h, { dmg: Math.max(1, Math.round(h.dmg * k)), chip: h.chip ? Math.round(h.chip * k) : 0 });
}

function dcSpawnEcho(M, A, D) {
  if (A.dcLv >= DC_ECHO_LV && !M.cine) spawnProjectile(M, A, D, 'dcEchoWave', {});
}

function dcOnContact(M, A, D, r, hit, p, P) {
  if (r !== 'hit') { A.dcJudge = null; return; }
  if (P && DC_NOJUDGE.has(P.type)) return;
  if (A.dcJudge !== null) {
    const on = A.dcJudge;
    A.dcPhrase = on; A.dcJudge = null; A.dcForce = false;
    if (on) { A.dcMiss = 0; dcSetLv(M, A, A.dcLv + 1, 'phrase'); dcSpawnEcho(M, A, D); } else dcSetLv(M, A, A.dcLv - 1, 'off');
    emit(M, 'drumPhrase', A, { on, lv: A.dcLv, px: p[0], py: p[1], target: D.slot });
  }
  // combo fluido fechado na batida: mais um nível e outro eco
  if (!P && A.dcPhrase === true && hit.big === 2 && FIN_IDS.has(A.mv) && A.dcFinAt !== A.mvAt) {
    A.dcFinAt = A.mvAt; A.dcMiss = 0;
    dcSetLv(M, A, A.dcLv + 1, 'flourish');
    dcSpawnEcho(M, A, D);
    emit(M, 'drumFlourish', A, { lv: A.dcLv, px: p[0], py: p[1] });
  }
}

function dcOnStart(M, F, O, id) {
  dcEnsure(M, F);
  F.dcForce = false;
  // contra-golpe do Contratempo: se o ataque chegou na batida, ele entra no tempo com um nível de presente
  if (id === 'SDX' && dcOnBeatNow(F)) {
    F.dcForce = true; F.dcMiss = 0;
    dcSetLv(M, F, F.dcLv + 1, 'counter');
    emit(M, 'drumCounterBeat', F, { lv: F.dcLv });
  }
}
function dcCanStart(M, F, id) {
  if (id === 'SB') return (F.dcLv || 0) >= 1; // a Virada gasta um nível
  return true;
}

Object.assign(CHAR_DEFS.drum, { onTick: dcOnTick, onStart: dcOnStart, canStart: dcCanStart, modHit: dcModHit, onContact: dcOnContact });

// ---------- poses de base ----------
Object.assign(CHAR_DEFS.drum.poses, dcPoses({
  // toque seco: a baqueta da frente desce de cima, reta
  dcJabW: { hip: [-6, -72], ln: -2, hd: -6, hF: [26, -52], hB: [-22, -40], fF: [40, 0], fB: [-44, 0], swa: -120, ba: -120 },
  dcJab: { hip: [10, -68], ln: 14, hd: -4, hF: [60, -16], hB: [-22, -30], fF: [56, 0], fB: [-44, 0], swa: 12, ba: -136, glow: 0.2 },
  dcJabEnd: { hip: [6, -70], ln: 8, hd: -2, hF: [50, -2], hB: [-20, -36], fF: [50, 0], fB: [-44, 0], swa: 44, ba: -126 },
  // contratoque: a baqueta de trás cruza por cima
  dcJab2W: { hip: [-2, -70], ln: 2, hd: -4, hF: [34, 0], hB: [-30, -48], fF: [46, 0], fB: [-44, 0], swa: 60, ba: -152 },
  dcJab2: { hip: [14, -66], ln: 20, hd: -6, hF: [18, -30], hB: [58, -14], fF: [58, 0], fB: [-44, 0], swa: -110, ba: 10, glow: 0.3 },
  dcJab2End: { hip: [8, -68], ln: 12, hd: -2, hF: [24, -36], hB: [48, 6], fF: [52, 0], fB: [-44, 0], swa: -100, ba: 48 },
  // pancada de odaiko: as duas mãos lá em cima e o corpo inteiro desce
  dcHeavyW: { hip: [-8, -80], ln: -14, hd: -14, hF: [16, -58], hB: [-2, -60], fF: [40, 0], fB: [-46, 0], swa: -152, ba: -128, glow: 0.6 },
  dcHeavy: { hip: [16, -52], ln: 32, hd: 6, hF: [56, 14], hB: [46, 22], fF: [58, 0], fB: [-48, 0], swa: 26, ba: 36, glow: 1 },
  dcHeavyEnd: { hip: [10, -56], ln: 26, hd: 8, hF: [50, 22], hB: [38, 28], fF: [58, 0], fB: [-48, 0], swa: 58, ba: 66, glow: 0.3 },
  // empurrão de surdo: recua o corpo e as duas pontas entram juntas, com o ombro atrás
  dcShoveW: { hip: [-18, -68], ln: -10, hd: 2, hF: [-6, -22], hB: [-22, -14], fF: [36, 0], fB: [-52, 0], swa: 170, ba: 176, glow: 0.5 },
  dcShove: { hip: [26, -60], ln: 28, hd: -8, hF: [62, -8], hB: [54, 4], fF: [80, 0], fB: [-52, 0], swa: -2, ba: 4, glow: 1 },
  // repique ascendente: agacha com as baquetas rente ao chão e sobe batendo
  dcRiseW: { hip: [-4, -46], ln: 24, hd: 2, hF: [36, 22], hB: [14, 28], fF: [44, 0], fB: [-44, 0], swa: 74, ba: 96 },
  dcRise1: { hip: [8, -74], ln: 4, hd: -12, hF: [52, -22], hB: [-6, 12], fF: [44, 0], fB: [-36, 0], swa: -40, ba: 60, glow: 0.7 },
  dcRise2: { hip: [8, -88], ln: -10, hd: -20, hF: [32, -54], hB: [24, -48], fF: [38, 0], fB: [-28, 0], swa: -82, ba: -74, glow: 1 },
  // pisada de marcha: o joelho sobe alto e o pé sai reto
  dcKickW: { hip: [-6, -80], ln: -6, hd: -2, hF: [34, -36], hB: [-22, -34], fF: [34, -56], fB: [-20, 0], swa: -60, ba: -120 },
  dcKick: { hip: [-8, -82], ln: -24, hd: 8, hF: [30, -44], hB: [-26, -30], fF: [94, -62], fB: [-16, 0], swa: -50, ba: -130, glow: 0.2 },
  dcKickEnd: { hip: [-4, -80], ln: -10, hd: 4, hF: [36, -36], hB: [-24, -34], fF: [40, -30], fB: [-18, 0], swa: -60, ba: -120 },
  // rasteira do bumbo: cai sobre a perna de trás e o pé varre o chão, as baquetas de ponta para baixo
  dcSweepW: { hip: [-6, -48], ln: 20, hd: 2, hF: [34, 18], hB: [-14, 24], fF: [38, 0], fB: [-44, 0], swa: 70, ba: 110 },
  dcSweep: { hip: [0, -38], ln: 26, hd: -8, hF: [30, 26], hB: [-26, 18], fF: [96, -4], fB: [-36, 0], swa: 86, ba: 120, glow: 0.3 },
  // no ar
  dcAirTapW: { hip: [0, -88], ln: -8, hd: -2, hF: [20, -44], hB: [-20, -34], fF: [20, -30], fB: [-18, -18], swa: -130, ba: -120 },
  dcAirTap: { hip: [0, -88], ln: 12, hd: 0, hF: [56, -6], hB: [-24, -24], fF: [22, -28], fB: [-22, -14], swa: 18, ba: -140, glow: 0.3 },
  dcAirKickW: { hip: [0, -88], ln: 6, hd: 2, hF: [24, -30], hB: [-20, -24], fF: [18, -52], fB: [-16, -18], swa: -60, ba: -120 },
  dcAirKick: { hip: [0, -88], ln: -22, hd: 12, hF: [20, -36], hB: [-28, -22], fF: [92, -36], fB: [-22, -20], swa: -50, ba: -130, glow: 0.3 },
  dcAirSlamW: { hip: [0, -90], ln: -16, hd: -10, hF: [12, -58], hB: [-6, -58], fF: [14, -30], fB: [-16, -14], swa: -150, ba: -128, glow: 0.6 },
  dcAirSlam: { hip: [0, -86], ln: 24, hd: 8, hF: [50, 16], hB: [40, 22], fF: [20, -40], fB: [-24, -8], swa: 40, ba: 52, glow: 1 },
}));

MOVES.drum = {
  // toque seco: rápido, de cima para a frente
  L1: {
    name: 'Toque Seco', s: 5, a: 3, r: 12,
    anim: [[0, 'ready'], [3, 'dcJabW', 'o'], [5, { p: 'dcJab', gh: 0.5 }, 'snap'], [8, 'dcJab'], [13, 'dcJabEnd', 'o'], [20, 'ready', 'sine']],
    vel: [[0, 0], [3, 190], [6, 0]],
    hits: [{ f: 5, n: 3, seg: DC_FRONT, pad: 16, dmg: 34, stun: 18, bstun: 11, kb: [190, 0], stop: 4, h: 'mid', fx: 'dcTok', sfx: 'dcRim' }],
    ev: [[3, 'dcWhoosh']],
    cancel: ['L2', 'K', 'HF', 'HU', 'S', 'X'], cw: [5, 15],
  },
  // contratoque: a baqueta de trás entra por cima, a outra já volta
  L2: {
    name: 'Contratoque', s: 6, a: 3, r: 13,
    anim: [[0, 'dcJab'], [3, 'dcJab2W', 'o'], [6, { p: 'dcJab2', gh: 0.7 }, 'snap'], [9, 'dcJab2'], [15, 'dcJab2End', 'o'], [22, 'ready', 'sine']],
    vel: [[0, 0], [3, 220], [7, 0]],
    hits: [{ f: 6, n: 3, seg: DC_BACK, pad: 16, dmg: 38, stun: 20, bstun: 12, kb: [220, 0], stop: 5, h: 'mid', fx: 'dcTok', sfx: 'dcRim' }],
    ev: [[3, 'dcWhoosh']],
    cancel: ['K', 'H', 'HF', 'HU', 'S', 'X'], cw: [6, 17],
  },
  // pancada de odaiko: as duas baquetas sobem até o alto e o corpo inteiro desce
  H: {
    name: 'Pancada de Odaiko', s: 14, a: 4, r: 22,
    anim: [[0, 'ready'], [8, { p: 'dcHeavyW', gh: 0.2 }, 'o'], [12, { p: 'dcHeavyW', hd: -18, hip: [-10, -82] }], [14, { p: 'dcHeavy', gh: 1 }, 'snap'], [18, 'dcHeavy'], [28, 'dcHeavyEnd', 'o'], [40, 'ready', 'sine']],
    vel: [[0, 0], [10, 0], [14, 260], [17, 0]],
    hits: [{ f: 14, n: 4, seg: DC_BOTH, pad: 22, dmg: 88, stun: 26, bstun: 17, kb: [380, 0], stop: 8, h: 'high', fx: 'dcBum', sfx: 'dcTaiko', big: 1, g: 36, chip: 4 }],
    ev: [[6, 'dcWhoosh'], [14, 'dcFloorRing']],
    cancel: ['S', 'X'], cw: [14, 28],
  },
  // empurrão de surdo: as duas pontas entram juntas e o oponente voa até a parede
  HF: {
    name: 'Empurrão de Surdo', s: 14, a: 5, r: 23,
    anim: [[0, 'ready'], [8, { p: 'dcShoveW', gh: 0.2 }, 'o'], [12, { p: 'dcShoveW', hip: [-22, -66] }], [14, { p: 'dcShove', gh: 1 }, 'snap'], [19, 'dcShove'], [28, { p: 'dcJabEnd', gh: 0.2 }, 'o'], [42, 'ready', 'sine']],
    vel: [[0, 0], [10, 0], [12, 720], [18, 300], [22, 0]],
    hits: [{ f: 14, n: 5, seg: DC_BOTH, pad: 18, dmg: 84, stun: 28, bstun: 17, kb: [860, -160], wb: true, stop: 9, h: 'mid', fx: 'dcBum', sfx: 'dcTaiko', big: 1, g: 30, chip: 4 }],
    ev: [[8, 'dcWhoosh'], [13, 'dcStep'], [14, 'dcAirRing']],
    cancel: ['S', 'X'], cw: [14, 30],
  },
  // repique ascendente: sobe batendo com as duas e leva o oponente (pule para perseguir)
  HU: {
    name: 'Repique Ascendente', s: 9, a: 5, r: 21, jc: true,
    anim: [[0, 'ready'], [5, { p: 'dcRiseW', gh: 0.2 }, 'o'], [9, { p: 'dcRise1', gh: 0.9 }, 'snap'], [12, { p: 'dcRise2', gh: 0.8 }], [16, { p: 'dcRise2', gh: 0.3 }], [26, { p: 'dcFall', gh: 0 }, 'o'], [35, 'ready', 'sine']],
    vel: [[0, 0], [5, 150], [10, 0]],
    hits: [{ f: 9, n: 5, seg: DC_BOTH, pad: 22, dmg: 66, stun: 30, bstun: 15, kb: [70, -1160], akb: [70, -1020], stop: 8, h: 'mid', fx: 'dcBum', sfx: 'dcTaiko', big: 1, jp: 0, chip: 3 }],
    ev: [[5, 'dcWhoosh']],
    cancel: ['S', 'X'], cw: [9, 26],
  },
  // pisada de marcha: o joelho sobe e o pé sai reto
  K: {
    name: 'Pisada de Marcha', s: 7, a: 4, r: 14,
    anim: [[0, 'ready'], [4, 'dcKickW', 'o'], [7, { p: 'dcKick', gh: 0.5 }, 'snap'], [11, 'dcKick'], [17, 'dcKickEnd', 'o'], [25, 'ready', 'sine']],
    vel: [[0, 0], [4, 170], [8, 0]],
    hits: [{ f: 7, n: 4, seg: DC_SHIN, pad: 22, dmg: 54, stun: 19, bstun: 13, kb: [320, 0], stop: 6, h: 'mid', fx: 'dcKick', sfx: 'K' }],
    cancel: ['H', 'HF', 'HU', 'S', 'X'], cw: [7, 19],
  },
  // rasteira do bumbo: varre o chão e levanta poeira
  KD: {
    name: 'Rasteira do Bumbo', s: 8, a: 5, r: 18,
    anim: [[0, 'ready'], [4, 'dcSweepW', 'o'], [8, { p: 'dcSweep', gh: 0.6 }, 'snap'], [13, 'dcSweep'], [22, 'dcSweepW', 'o'], [31, 'ready', 'sine']],
    vel: [[0, 0], [4, 170], [9, 0]],
    hits: [{ f: 8, n: 5, seg: DC_LEG, pad: 20, dmg: 54, stun: 24, bstun: 12, kb: [140, 0], kd: true, stop: 6, h: 'low', fx: 'dcKick', sfx: 'K' }],
    ev: [[8, 'dcDust']],
    cancel: ['S', 'X'], cw: [8, 21],
  },
  // toque no ar
  JL: {
    name: 'Toque no Ar', s: 5, a: 4, r: 11, air: true, landLag: 5,
    anim: [[0, 'dcFall'], [3, 'dcAirTapW', 'o'], [5, { p: 'dcAirTap', gh: 0.5 }, 'snap'], [9, 'dcAirTap'], [20, 'dcFall', 'sine']],
    hits: [{ f: 5, n: 4, seg: DC_FRONT, pad: 18, dmg: 34, stun: 18, kb: [150, -80], akb: [150, -120], stop: 4, h: 'high', fx: 'dcTok', sfx: 'dcRim' }],
    cancel: ['JK', 'JH', 'JS', 'JSD'], cw: [5, 16],
  },
  // pisada no ar
  JK: {
    name: 'Pisada no Ar', s: 6, a: 5, r: 12, air: true, landLag: 6,
    anim: [[0, 'dcFall'], [3, 'dcAirKickW', 'o'], [6, { p: 'dcAirKick', gh: 0.5 }, 'snap'], [11, 'dcAirKick'], [23, 'dcFall', 'sine']],
    hits: [{ f: 6, n: 5, seg: DC_LEG, pad: 20, dmg: 50, stun: 20, kb: [240, -100], akb: [240, -160], stop: 5, h: 'high', fx: 'dcKick', sfx: 'K' }],
    cancel: ['JH', 'JS', 'JSD'], cw: [6, 18],
  },
  // pancada no ar: as duas baquetas descem em diagonal
  JH: {
    name: 'Pancada no Ar', s: 9, a: 5, r: 15, air: true, landLag: 8,
    anim: [[0, 'dcFall'], [5, 'dcAirSlamW', 'o'], [9, { p: 'dcAirSlam', gh: 0.8 }, 'snap'], [14, 'dcAirSlam'], [29, 'dcFall', 'sine']],
    hits: [{ f: 9, n: 5, seg: DC_BOTH, pad: 22, dmg: 74, stun: 24, kb: [240, 260], akb: [220, 520], stop: 7, h: 'high', fx: 'dcBum', sfx: 'dcTaiko', big: 1 }],
    ev: [[4, 'dcWhoosh']],
    cancel: ['JS', 'JSD'], cw: [9, 22],
  },
};
