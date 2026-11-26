// Golpes do Monge da Névoa (dados) — a base: os pingos da ponta da sombrinha, a haste encharcada, a estocada que escorre,
// o gêiser, o pé de riacho, a rasteira de enxurrada e os aéreos. Os outros ficam em nevoa-special.js (especiais, Fogo
// Interior, Água Mole, supremo), nevoa-plus.js (direções, aéreos de ↓ e o combo neutro), nevoa-combos.js (sequências) e
// nevoa-extra.js (o Vapor, a Chuva, a IA e o cadastro em CHAR_DEFS).
//
// MECÂNICA DE ASSINATURA — O CICLO DA NÉVOA. Tudo é estado da simulação (determinístico, igual nos slots 0 e 1), com o
// prefixo `nvo`:
//  - CALOR (F.nvoHeat, 0 a 100, começa o round em 40) e FORMA (F.nvoForm: 'agua' | 'vapor' | 'chuva').
//  - ÁGUA (a forma de base, no chão): +4 por golpe dele que acerta (+2 se for gota de projétil), +2 por golpe do rival que
//    ele bloqueia. FERVURA entra com calor >= 70 e sai abaixo de 66: golpes de Água +12% de dano e +3 de atordoamento, e
//    perde 1 de calor a cada 20 quadros (fora dela não drena). A chaleira apita na entrada, no máximo uma vez em 120.
//    CORPO FRIO (calor < 35): não ferve; o ↓ + especial sai como Bafo Frio.
//  - FERVER (↓ + especial no chão, custa 25; no ar, custa 30; exige custo + 10): estouro de vapor e, no quadro 12, o
//    VAPOR (golpe NVV, nevoa-extra.js): a nuvem pilotada, intangível por absorção, que deixa a trilha.
//  - CONDENSAR (qualquer botão no Vapor): ele cai como CHUVA (NCL, NCK, NCH, NCS) e a trilha chove junto (F.nvoRainQ,
//    solta pelo onTick: sobrevive a acerto e interrupção e zera no fim do round).
//  - REDE DE SEGURANÇA (abre o afterState): a gravidade que o NVV zerou volta a 1 fora dele; forma que não é Água fora dos
//    golpes de Vapor e Chuva volta a Água e a trilha zera.
'use strict';

const NVO_MAX = 100, NVO_HEAT0 = 40, NVO_BOIL_ON = 70, NVO_BOIL_OFF = 66, NVO_COLD = 35;
const NVO_BOIL_DRAIN_T = 20, NVO_KETTLE_CD = 120, NVO_BOIL_DMG = 0.12, NVO_BOIL_STUN = 3;
const NVO_GAIN_HIT = 4, NVO_GAIN_PROJ = 2, NVO_GAIN_BLOCK = 2, NVO_GAIN_DROP = 4, NVO_GAIN_NCL = 6, NVO_GAIN_NCH = 10;
const NVO_GAIN_TRAIL = 1, NVO_GAIN_SHIELD = 10, NVO_GAIN_TUMMO = 30, NVO_GAIN_HB = 8;
const NVO_SD_COST = 25, NVO_JSD_COST = 30, NVO_MARGIN = 10, NVO_SU_COST = 10;
// o Vapor
const NVO_VAP_LEN = 164, NVO_VAP_RISE_F = 14, NVO_VAP_Y0 = -120, NVO_VAP_TOP = -300, NVO_VAP_BOT = -30;
const NVO_VAP_VX = 200, NVO_VAP_VY = 150, NVO_VAP_DRAIN = 0.3, NVO_ABS_BODY = 10, NVO_ABS_PROJ = 14;
const NVO_TRAIL_EVERY = 12, NVO_TRAIL_MAX = 6, NVO_SERENE_F = 150, NVO_RAIN_GAP = 3, NVO_RAIN2_GAP = 12;
const NVO_DISSIPATE_STUN = 36, NVO_CLOUD_DY = 70, NVO_BOIL_F = 12;
// golpes em que a forma pode não ser Água (o resto devolve a Água pela rede de segurança)
const NVO_FORM_MOVES = new Set(['NVV', 'NCL', 'NCK', 'NCH', 'NCS', 'NSE']);
const NVO_CONDENSE = new Set(['NCL', 'NCK', 'NCH', 'NCS']);

const NVO_TIP = ['sh', 'eF', 'hF', 'tip'];
const NVO_HASTE = ['butt', 'mid', 'tip'];
const NVO_HAND = ['sh', 'eF', 'hF'];
const NVO_PALM_B = ['sh', 'eB', 'hB'];
const NVO_LEG = ['kF', 'fF'];
const NVO_LEG_HIP = ['hip', 'kF', 'fF'];
const NVO_HEEL = ['kB', 'fB'];
const NVO_HEEL_HIP = ['hip', 'kB', 'fB'];

const nvoLim = () => ARENA.half - ARENA.wallPad;

// ---------- estado ----------
function nvoInit(M, F) {
  if (F.nvoRound === M.round) return;
  // a gravidade que o Vapor zerou não atravessa o round
  if (F.nvoGravOwn) F.grav = 1;
  F.nvoRound = M.round;
  F.nvoHeat = NVO_HEAT0; F.nvoForm = 'agua'; F.nvoBoil = 0; F.nvoKettleT = 0; F.nvoDrainT = 0;
  F.nvoTrail = []; F.nvoRainQ = []; F.nvoGravOwn = 0; F.nvoHot = 0; F.nvoHbN = 0; F.nvoVapY0 = 0;
}
const nvoLive = M => M.phase === 'fight' && !M.cine;

// muda o calor; a Fervura entra em 70 e sai abaixo de 66; toda passagem sai como evento
function nvoSetHeat(M, F, v, why) {
  const before = F.nvoHeat;
  F.nvoHeat = clamp(v, 0, NVO_MAX);
  if (!F.nvoBoil && F.nvoHeat >= NVO_BOIL_ON) {
    F.nvoBoil = 1; F.nvoDrainT = 0;
    emit(M, 'nvoBoilOn', F, { heat: Math.round(F.nvoHeat), why: why || '' });
    if (F.nvoKettleT <= 0) { F.nvoKettleT = NVO_KETTLE_CD; emit(M, 'nvoKettle', F, {}); }
  } else if (F.nvoBoil && F.nvoHeat < NVO_BOIL_OFF) {
    F.nvoBoil = 0;
    emit(M, 'nvoBoilOff', F, { heat: Math.round(F.nvoHeat) });
  }
  if (before >= NVO_COLD && F.nvoHeat < NVO_COLD) emit(M, 'nvoColdOn', F, { heat: Math.round(F.nvoHeat) });
}
const nvoAdd = (M, F, d, why) => { if (d) nvoSetHeat(M, F, F.nvoHeat + d, why); };

// ---------- passo por quadro ----------
function nvoOnTick(M, F, O) {
  nvoInit(M, F);
  if (F.nvoKettleT > 0) F.nvoKettleT--;
  // a chuva da trilha: cai em ordem, 3 quadros entre as gotas (não cai com o tempo parado da cinemática)
  if (F.nvoRainQ.length && !M.cine && M.phase === 'fight') nvoRainStep(M, F, O);
  if (!nvoLive(M)) return;
  // Fervura em Água: perde 1 a cada 20 quadros
  if (F.nvoBoil && F.nvoForm === 'agua') {
    if (++F.nvoDrainT >= NVO_BOIL_DRAIN_T) { F.nvoDrainT = 0; nvoAdd(M, F, -1, 'boil'); }
  } else F.nvoDrainT = 0;
}
function nvoRainStep(M, F, O) {
  const next = [];
  for (const q of F.nvoRainQ) {
    const t = q[2] - 1;
    if (t > 0) { next.push([q[0], q[1], t, q[3]]); continue; }
    if (O) spawnProjectile(M, F, O, 'nvoDrop', { x: q[0], y: q[1], noHeat: q[3] });
  }
  F.nvoRainQ = next;
}

// ---------- rede de segurança e o Vapor (depois do estado, antes da física) ----------
function nvoAfterState(M, F, O) {
  nvoInit(M, F);
  const vapor = F.st === 'attack' && F.mv === 'NVV';
  // só o NVV mexe na gravidade: fora dele, a que ele zerou volta a 1
  if (F.nvoGravOwn && !vapor) { F.grav = 1; F.nvoGravOwn = 0; }
  // forma que não é Água fora dos golpes de Vapor e Chuva (cinemática, KO, acerto): volta a Água e a trilha zera
  if (F.nvoForm !== 'agua' && !(F.st === 'attack' && NVO_FORM_MOVES.has(F.mv))) { F.nvoForm = 'agua'; F.nvoTrail = []; }
  if (vapor) nvoVaporTick(M, F, O);
}
// o Vapor gasta 0,3 por quadro e grava a trilha a cada 12; sem calor, dissipa
function nvoVaporTick(M, F) {
  F.grav = 0;
  if (F.mf >= 1 && nvoLive(M)) nvoAdd(M, F, -NVO_VAP_DRAIN, 'vapor');
  if (F.mf > 0 && F.mf % NVO_TRAIL_EVERY === 0) {
    F.nvoTrail = F.nvoTrail.concat([[F.x, F.y - NVO_CLOUD_DY]]).slice(-NVO_TRAIL_MAX);
    emit(M, 'nvoTrailPt', F, { px: F.x, py: F.y - NVO_CLOUD_DY, n: F.nvoTrail.length });
  }
  if (F.nvoHeat <= 0) nvoDissipate(M, F);
}
// Dissipado: reaparece embaixo da nuvem, ajoelhado, sem trilha e sem chuva
function nvoDissipate(M, F) {
  const px = F.x, py = F.y - NVO_CLOUD_DY;
  F.y = 0; F.vy = 0; F.vx = 0; F.grav = 1; F.nvoGravOwn = 0;
  F.nvoForm = 'agua'; F.nvoTrail = []; F.nvoRainQ = [];
  F.mv = null; F.stunT = NVO_DISSIPATE_STUN;
  go(F, 'parried', 'nvoKneel');
  emit(M, 'nvoDissipate', F, { px, py });
}
// o golpe de cinemática (ou o agarrão) entra no Vapor: ele condensa à força, sem custo
function nvoForceCondense(M, F) {
  F.grav = 1; F.nvoGravOwn = 0; F.nvoForm = 'agua'; F.nvoTrail = [];
  emit(M, 'nvoForced', F, { px: F.x, py: F.y - NVO_CLOUD_DY });
}

// ---------- ganchos de contato ----------
// Fervura: golpes de Água batem 12% mais forte e atordoam 3 quadros a mais (a gota de chuva não ferve)
function nvoModHit(M, A, D, h, p, P) {
  if (!A.nvoBoil || A.nvoForm !== 'agua' || (P && P.type === 'nvoDrop') || h.cine) return h;
  return Object.assign({}, h, { dmg: Math.round(h.dmg * (1 + NVO_BOIL_DMG)), stun: h.stun + NVO_BOIL_STUN, nvoScald: 1 });
}
// quanto um acerto rende de calor (acerto marcado com nvoNoHeat não rende: as gotas que estouram em cadeia contam uma vez)
function nvoGainOf(A, P, h) {
  if (h && h.nvoNoHeat) return 0;
  if (P) {
    if (P.type === 'nvoDrop') return P.noHeat ? 0 : NVO_GAIN_DROP;
    return A.nvoForm === 'agua' ? NVO_GAIN_PROJ : 0;
  }
  if (A.mv === 'NCL') return NVO_GAIN_NCL;
  if (A.mv === 'NCH') return NVO_GAIN_NCH;
  if (A.mv === 'X') return 0;
  return A.nvoForm === 'agua' ? NVO_GAIN_HIT : 0;
}
function nvoOnContact(M, A, D, r, h, p, P) {
  nvoInit(M, A);
  if (r !== 'hit' || !nvoLive(M)) return;
  nvoAdd(M, A, nvoGainOf(A, P, h), P ? P.type : A.mv);
  // escaldado: o rival abana o corpo
  if (h.nvoScald && D.st === 'hitstun' && D.hp > 0) playAnim(D, 'nvoScald');
  // Água Mole, Pedra Dura: os três pingos no mesmo lugar devolvem +8
  if (!P && A.mv === 'HB' && ++A.nvoHbN === 3) { nvoAdd(M, A, NVO_GAIN_HB, 'HB'); emit(M, 'nvoStone', A, { px: p[0], py: p[1] }); }
}
// Água: bloquear o golpe do rival esquenta
function nvoOnDefend(M, D, A, r) {
  nvoInit(M, D);
  if (r === 'block' && D.nvoForm === 'agua' && nvoLive(M)) nvoAdd(M, D, NVO_GAIN_BLOCK, 'block');
}
// a copa aberta do ← + especial bebe o projétil de frente; o Vapor absorve golpe e projétil pagando calor
function nvoAbsorbHit(M, D, A, hit, p, P) {
  nvoInit(M, D);
  if (D.st !== 'attack') return false;
  if (D.mv === 'SB' && P && D.mf >= 4 && D.mf <= 20 && (sgn(P.x - D.x) === D.face || sgn(P.vx) === -D.face)) {
    killProj(M, P, 'nvoShield');
    if (nvoLive(M)) nvoAdd(M, D, NVO_GAIN_SHIELD, 'shield');
    emit(M, 'nvoShieldDrink', D, { px: P.x, py: P.y });
    return true;
  }
  if (D.mv !== 'NVV') return false;
  // o supremo condensa o vapor à força e entra; o agarrão passa sem custo
  if (hit.cine || hit.grab) { nvoForceCondense(M, D); return false; }
  if (P) killProj(M, P, 'nvoMist');
  else A.hitMask |= 1 << hit.idx;
  nvoAdd(M, D, -(P ? NVO_ABS_PROJ : NVO_ABS_BODY), 'absorb');
  emit(M, 'nvoAbsorb', D, { px: p ? p[0] : D.x, py: p ? p[1] : D.y - NVO_CLOUD_DY, proj: !!P, heat: Math.round(D.nvoHeat) });
  if (D.nvoHeat <= 0) nvoDissipate(M, D);
  return true;
}
// no começo do golpe: o custo e a versão (quente ou fria) de quem depende do calor; a condensação; as máscaras
function nvoOnStart(M, F, O, id, mv) {
  nvoInit(M, F);
  F.nvoHbN = 0;
  if (id === 'SD') F.nvoHot = F.nvoHeat >= NVO_SD_COST + NVO_MARGIN ? 1 : 0;
  else if (id === 'JSD') F.nvoHot = F.nvoHeat >= NVO_JSD_COST + NVO_MARGIN ? 1 : 0;
  else if (id === 'SU') { F.nvoHot = F.nvoHeat >= NVO_SU_COST ? 1 : 0; if (F.nvoHot) nvoAdd(M, F, -NVO_SU_COST, 'SU'); }
  else F.nvoHot = 0;
  if (id === 'NVV') { F.nvoForm = 'vapor'; F.grav = 0; F.nvoGravOwn = 1; F.nvoVapY0 = F.y; emit(M, 'nvoVaporIn', F, { heat: Math.round(F.nvoHeat) }); }
  if (NVO_CONDENSE.has(id)) nvoCondense(M, F, O, id);
  if (id === 'NSE') { F.grav = 1; F.nvoGravOwn = 0; F.nvoTrail = []; F.nvoForm = 'chuva'; emit(M, 'nvoSerene', F, {}); }
  for (const h of mv.hits) {
    if ((h.nvoHot && !F.nvoHot) || (h.nvoCold && F.nvoHot) || (h.nvoBoilOnly && !F.nvoBoil)) F.hitMask |= 1 << h.idx;
  }
}
// condensar: vira chuva; +1 por ponto da trilha; a trilha passa para a fila da chuva (a Garoa chove duas vezes, e a
// segunda não esquenta)
function nvoCondense(M, F, O, id) {
  F.grav = 1; F.nvoGravOwn = 0; F.nvoForm = 'chuva';
  const tr = F.nvoTrail, n = tr.length;
  if (n && nvoLive(M)) nvoAdd(M, F, n * NVO_GAIN_TRAIL, 'trail');
  const q = F.nvoRainQ.slice();
  tr.forEach((pt, i) => q.push([pt[0], pt[1], 1 + i * NVO_RAIN_GAP, 0]));
  if (id === 'NCS') tr.forEach((pt, i) => q.push([pt[0], pt[1], 1 + n * NVO_RAIN_GAP + NVO_RAIN2_GAP + i * NVO_RAIN_GAP, 1]));
  F.nvoRainQ = q; F.nvoTrail = [];
  if (id === 'NCK' && O) F.face = sgn(O.x - F.x) || F.face;
  emit(M, 'nvoCondense', F, { id, n, px: F.x, py: F.y - NVO_CLOUD_DY });
}
Object.assign(NVO_DEF, {
  onTick: nvoOnTick, afterState: nvoAfterState, modHit: nvoModHit, onContact: nvoOnContact, onDefend: nvoOnDefend,
  absorbHit: nvoAbsorbHit, onStart: nvoOnStart,
});

// ---------- ajudas dos roteiros ----------
// leva o monge até (tx, ty) neste quadro, compensando a gravidade (caminho desenhado à mão)
function nvoGoTo(F, tx, ty) {
  const lim = nvoLim();
  tx = clamp(tx, -lim, lim); ty = Math.min(0, ty);
  F.vx = (tx - F.x) / DT;
  F.vy = (ty - F.y) / DT - statsOf(F).gravity * F.grav * DT;
}
// segura o oponente num ponto do mundo (atordoado, sem deslizar)
function nvoHoldAt(O, x, y, k, anim) {
  if (O.st === 'hitstun') { setState(O, 'juggle'); O.stunT = 12; }
  O.x = lerp(O.x, clamp(x, -nvoLim(), nvoLim()), k); O.y = Math.min(-2, lerp(O.y, y, k));
  O.vx = 0; O.vy = 0; O.grav = 1; O.noPush = 1;
  O.stunT = Math.max(O.stunT, O.sf + 8);
  if (anim && O.anim !== anim) playAnim(O, anim);
}
const NVO_HELD_ST = new Set(['hitstun', 'juggle']);
const nvoCanHold = (F, O) => (F.hitMask & 1) && NVO_HELD_ST.has(O.st) && O.hp > 0 && F.connected && F.confirmed;
// segura o oponente de pé onde está enquanto ele trabalha em volta
function nvoPin(M, F, O, f, f0, f1, anim) {
  if (f < f0 || f > f1 || !nvoCanHold(F, O)) return false;
  if (O.y < -2) { nvoHoldAt(O, O.x, O.y, 0.4, 'airHit'); return true; }
  O.vx = 0; O.noPush = 1;
  O.stunT = Math.max(O.stunT, O.sf + 8);
  if (anim && O.anim !== anim) playAnim(O, anim);
  if (f === f1) O.noPush = 0;
  return true;
}
const nvoFaceO = (F, O) => { F.face = sgn(O.x - F.x) || F.face; };

// ---------- poses de base ----------
Object.assign(NVO_DEF.poses, nvoPoses({
  // pingo: a sombrinha desce do ombro e a ponta pica, rápida, como gota
  nvoPokeW: { hip: [2, -78], ln: -8, hd: 10, hF: [14, 2], hB: [22, 30], fF: [32, 0], fB: [-26, 0], sa: -24, sg: 40 },
  nvoPoke: { hip: [16, -74], ln: 8, hd: 4, hF: [48, -14], hB: [-18, 26], fF: [46, 0], fB: [-28, 0], sa: -8, sg: 20 },
  nvoPokeEnd: { hip: [12, -76], ln: 4, hd: 6, hF: [36, -6], hB: [-10, 28], fF: [44, 0], fB: [-28, 0], sa: -2, sg: 30 },
  nvoPoke2W: { hip: [8, -76], ln: 0, hd: 8, hF: [20, 10], hB: [-14, 26], fF: [42, 0], fB: [-28, 0], sa: 10, sg: 46 },
  nvoPoke2: { hip: [20, -72], ln: 14, hd: 2, hF: [52, -2], hB: [-24, 20], fF: [52, 0], fB: [-28, -2], sa: 4, sg: 18 },
  // haste encharcada: as duas mãos, a haste sobe atrás do ombro e desce em arco pesado
  nvoSwingW: { hip: [-8, -80], ln: -16, hd: 6, hF: [-6, -40], hB: [-18, -30], fF: [32, 0], fB: [-32, 0], sa: -150, sg: 40, sb: 70 },
  nvoSwing: { hip: [18, -70], ln: 22, hd: 2, hF: [46, 4], hB: [24, 10], fF: [52, 0], fB: [-32, -2], sa: 24, sg: 44, sb: 74, glow: 0.3 },
  nvoSwingEnd: { hip: [14, -72], ln: 16, hd: 6, hF: [36, 22], hB: [16, 24], fF: [50, 0], fB: [-32, 0], sa: 60, sg: 44, sb: 74 },
  // estocada que escorre: recolhe e solta o corpo inteiro atrás da ponta, rente
  nvoLungeW: { hip: [-14, -72], ln: -8, hd: 8, hF: [4, 8], hB: [-26, 6], fF: [30, 0], fB: [-36, 0], sa: -4, sg: 52 },
  nvoLunge: { hip: [30, -62], ln: 22, hd: -4, hF: [60, -6], hB: [-36, 4], fF: [84, 0], fB: [-36, 0], sa: -2, sg: 16 },
  nvoLungeEnd: { hip: [24, -64], ln: 16, hd: 2, hF: [48, 4], hB: [-30, 12], fF: [80, 0], fB: [-36, 0], sa: 8, sg: 24 },
  // gêiser da haste: agacha e a haste sobe reta, de ponta, com o corpo atrás
  nvoGeyserW: { hip: [-2, -54], ln: 22, hd: 10, hF: [26, 30], hB: [-4, 34], fF: [30, 0], fB: [-32, 0], sa: -60, sg: 24 },
  nvoGeyser: { hip: [14, -94], ln: -8, hd: -16, hF: [34, -46], hB: [-26, 6], fF: [30, 0], fB: [-18, -12], sa: -78, sg: 18, glow: 0.4 },
  nvoGeyserTop: { hip: [4, -96], ln: -14, hd: -18, hF: [16, -58], hB: [-28, 0], fF: [26, 0], fB: [-16, -16], sa: -86, sg: 24 },
  // pé de riacho: o pé enfaixado escorre para a frente, baixo
  nvoKickW: { hip: [-4, -80], ln: -10, hd: 8, hF: [-4, 18], hB: [26, 20], fF: [24, -26], fB: [-24, 0] },
  nvoKick: { hip: [10, -82], ln: -18, hd: 8, hF: [-6, 20], hB: [20, 14], fF: [80, -38], fB: [-24, 0] },
  nvoKickEnd: { hip: [12, -80], ln: -10, hd: 8, hF: [-4, 18], hB: [24, 22], fF: [52, -14], fB: [-24, 0] },
  // rasteira de enxurrada: desce rente e a perna varre como água no chão
  nvoSweepW: { hip: [-4, -56], ln: 20, hd: 10, hF: [8, 28], hB: [26, 28], fF: [34, 0], fB: [-36, 0], sa: 120 },
  nvoSweep: { hip: [6, -36], ln: 34, hd: 2, hF: [12, 40], hB: [-22, 22], fF: [102, -4], fB: [-30, 0], sa: 150, sg: 30 },
  // no ar
  nvoAirPokeW: { hip: [0, -92], ln: 0, hd: 6, hF: [8, 4], hB: [-22, 10], fF: [16, -40], fB: [-12, -22], sa: 20, sg: 40 },
  nvoAirPoke: { hip: [0, -90], ln: 22, hd: 4, hF: [48, 18], hB: [-28, 6], fF: [20, -38], fB: [-14, -16], sa: 36, sg: 18 },
  nvoAirKickW: { hip: [0, -92], ln: 20, hd: 6, hF: [10, 14], hB: [-22, 4], fF: [-4, -50], fB: [-20, -40] },
  nvoAirKick: { hip: [0, -88], ln: -20, hd: 8, hF: [-8, 16], hB: [-30, 2], fF: [78, -18], fB: [-10, -40] },
  nvoAirChopW: { hip: [0, -94], ln: -16, hd: 4, hF: [0, -48], hB: [-14, -40], fF: [16, -38], fB: [-12, -24], sa: -150, sg: 36, sb: 70 },
  nvoAirChop: { hip: [0, -88], ln: 28, hd: 6, hF: [44, 24], hB: [28, 28], fF: [22, -38], fB: [-14, -18], sa: 50, sg: 38, sb: 70, glow: 0.3 },
}));

MOVES.nevoa = {
  L1: {
    name: 'Pingo', s: 4, a: 2, r: 8,
    anim: [[0, 'ready'], [2, 'nvoPokeW', 'o'], [4, { p: 'nvoPoke', gh: 0.4 }, 'snap'], [6, 'nvoPoke'], [9, 'nvoPokeEnd', 'o'], [14, 'ready', 'sine']],
    vel: [[0, 0], [2, 220], [5, 0]],
    hits: [{ f: 4, n: 2, seg: NVO_TIP, pad: 18, dmg: 30, stun: 17, bstun: 10, kb: [180, 0], stop: 4, h: 'high', fx: 'nvoTap', sfx: 'nvoTap' }],
    ev: [[4, 'nvoTipFx']],
    cancel: ['L2', 'K', 'HF', 'HU', 'S', 'X'], cw: [4, 13],
  },
  L2: {
    name: 'Segundo Pingo', s: 5, a: 2, r: 10,
    anim: [[0, 'nvoPoke'], [3, { p: 'nvoPoke2W', gh: 0.2 }, 'o'], [5, { p: 'nvoPoke2', gh: 0.5 }, 'snap'], [7, 'nvoPoke2'], [11, 'nvoPokeEnd', 'o'], [17, 'ready', 'sine']],
    vel: [[0, 0], [3, 260], [6, 0]],
    hits: [{ f: 5, n: 2, seg: NVO_TIP, pad: 19, dmg: 32, stun: 20, bstun: 11, kb: [220, 0], stop: 5, h: 'high', fx: 'nvoTap', sfx: 'nvoTap' }],
    ev: [[5, 'nvoTipFx']],
    cancel: ['H', 'HF', 'HU', 'K', 'S', 'X'], cw: [5, 15],
  },
  // a haste encharcada desce em arco com as duas mãos: a água da copa fechada respinga no rival
  H: {
    name: 'Haste Encharcada', s: 11, a: 4, r: 19,
    anim: [[0, 'ready'], [5, { p: 'nvoSwingW', gh: 0.1 }, 'o'], [9, { p: 'nvoSwingW', hip: [-10, -82] }, 'sine'], [11, { p: 'nvoSwing', gh: 0.9 }, 'snap'], [15, 'nvoSwing'], [23, 'nvoSwingEnd', 'o'], [34, 'ready', 'sine']],
    vel: [[0, 0], [8, -40], [10, 380], [14, 100], [16, 0]],
    hits: [{ f: 11, n: 4, seg: [NVO_HASTE, NVO_HAND], pad: 24, dmg: 66, stun: 25, bstun: 16, kb: [420, 0], stop: 8, h: 'mid', fx: 'nvoHeavy', sfx: 'nvoStaff', big: 1 }],
    ev: [[5, 'nvoShakeFx'], [11, 'nvoSwingFx']],
    cancel: ['S', 'X'], cw: [11, 28],
  },
  // a estocada que escorre: o corpo inteiro desliza atrás da ponta, rente ao chão
  HF: {
    name: 'Estocada que Escorre', s: 12, a: 3, r: 20, lateHits: 3,
    anim: [[0, 'ready'], [6, { p: 'nvoLungeW', gh: 0.2 }, 'o'], [10, { p: 'nvoLungeW', hip: [-16, -70] }], [12, { p: 'nvoLunge', gh: 1 }, 'snap'], [17, 'nvoLunge'], [24, 'nvoLungeEnd', 'o'], [35, 'ready', 'sine']],
    vel: [[0, 0], [9, 0], [11, 860], [15, 360], [19, 0]],
    hits: [{ f: 12, n: 5, seg: NVO_TIP, pad: 22, dmg: 64, stun: 26, bstun: 15, kb: [700, -120], stop: 8, wb: true, h: 'mid', fx: 'nvoHeavy', sfx: 'nvoStaff', big: 1, chip: 3 }],
    ev: [[10, 'nvoSlideFx'], [12, 'nvoTipFx']],
    cancel: ['S', 'X'], cw: [12, 28],
  },
  // o gêiser: agacha e a haste sobe de ponta, levando o rival para o alto
  HU: {
    name: 'Gêiser da Haste', s: 9, a: 4, r: 22,
    anim: [[0, 'ready'], [5, { p: 'nvoGeyserW', gh: 0.2 }, 'o'], [9, { p: 'nvoGeyser', gh: 0.9 }, 'snap'], [13, 'nvoGeyserTop'], [18, { p: 'nvoGeyserTop', gh: 0.2 }], [26, { p: 'nvoFall', gh: 0 }, 'o'], [35, 'ready', 'sine']],
    vel: [[0, 0], [4, 460], [9, 80], [11, 0]],
    hits: [{ f: 9, n: 4, seg: [NVO_TIP, ['hip', 'neck']], pad: 24, dmg: 58, stun: 34, bstun: 14, kb: [50, -1060], stop: 7, h: 'mid', fx: 'nvoSteam', sfx: 'nvoGeyser', big: 1, jp: 0 }],
    ev: [[5, 'nvoFloorTouch'], [9, 'nvoGeyserFx']],
    jc: true, cancel: ['S', 'X'], cw: [9, 26],
  },
  K: {
    name: 'Pé de Riacho', s: 7, a: 3, r: 12,
    anim: [[0, 'ready'], [4, 'nvoKickW', 'o'], [7, { p: 'nvoKick', gh: 0.5 }, 'snap'], [10, 'nvoKick'], [14, { p: 'nvoKickEnd', gh: 0 }, 'o'], [22, 'ready', 'sine']],
    vel: [[0, 0], [3, 360], [8, 100], [10, 0]],
    hits: [{ f: 7, n: 3, seg: NVO_LEG_HIP, pad: 22, dmg: 46, stun: 18, bstun: 13, kb: [360, 0], stop: 6, h: 'mid', fx: 'nvoSplash', sfx: 'nvoKickHit' }],
    ev: [[7, 'nvoKickArc']],
    cancel: ['H', 'HF', 'HU', 'S', 'X'], cw: [7, 18],
  },
  KD: {
    name: 'Rasteira de Enxurrada', s: 8, a: 3, r: 16,
    anim: [[0, 'ready'], [4, 'nvoSweepW', 'o'], [8, { p: 'nvoSweep', gh: 0.6 }, 'snap'], [11, 'nvoSweep'], [18, 'nvoSweepW', 'o'], [27, 'ready', 'sine']],
    vel: [[0, 0], [4, 160], [9, 0]],
    hits: [{ f: 8, n: 3, seg: NVO_LEG, pad: 21, dmg: 50, stun: 20, bstun: 12, kb: [190, 0], kd: true, stop: 6, h: 'low', fx: 'nvoSplash', sfx: 'nvoSweep' }],
    ev: [[8, 'nvoSweepFx']],
    cancel: ['S', 'X'], cw: [8, 19],
  },
  JL: {
    name: 'Gota no Ar', s: 5, a: 3, r: 11, air: true, landLag: 4,
    anim: [[0, 'nvoFall'], [3, 'nvoAirPokeW', 'o'], [5, { p: 'nvoAirPoke', gh: 0.6 }, 'snap'], [8, { p: 'nvoAirPoke', gh: 0.3 }], [19, { p: 'nvoFall', gh: 0 }, 'sine']],
    hits: [{ f: 5, n: 3, seg: NVO_TIP, pad: 22, dmg: 34, stun: 18, kb: [220, -160], akb: [200, -320], stop: 4, h: 'high', fx: 'nvoTap', sfx: 'nvoTap' }],
    ev: [[5, 'nvoTipFx']],
    cancel: ['JK', 'JH', 'JS'], cw: [5, 15],
  },
  JK: {
    name: 'Pé de Garoa', s: 6, a: 4, r: 11, air: true, landLag: 5,
    anim: [[0, 'nvoFall'], [3, 'nvoAirKickW', 'o'], [6, { p: 'nvoAirKick', gh: 0.6 }, 'snap'], [10, { p: 'nvoAirKick', gh: 0.3 }], [21, { p: 'nvoFall', gh: 0 }, 'sine']],
    hits: [{ f: 6, n: 4, seg: NVO_LEG_HIP, pad: 22, dmg: 42, stun: 20, kb: [300, -120], akb: [280, -320], stop: 5, h: 'mid', fx: 'nvoSplash', sfx: 'nvoKickHit' }],
    ev: [[6, 'nvoKickArc']],
    cancel: ['JH', 'JS'], cw: [6, 16],
  },
  // de cima, a sombrinha fechada desce como um cano de calha
  JH: {
    name: 'Sombrinha que Cai', s: 9, a: 4, r: 13, air: true, landLag: 9,
    anim: [[0, 'nvoFall'], [4, { p: 'nvoAirChopW', gh: 0.2 }, 'o'], [9, { p: 'nvoAirChop', gh: 0.9 }, 'snap'], [13, { p: 'nvoAirChop', gh: 0.4 }], [26, { p: 'nvoFall', gh: 0 }, 'sine']],
    hits: [{ f: 9, n: 4, seg: [NVO_HASTE, NVO_HAND], pad: 26, dmg: 60, stun: 22, kb: [260, -200], akb: [180, 860], gb: true, stop: 8, h: 'high', fx: 'nvoHeavy', sfx: 'nvoStaff', big: 1 }],
    ev: [[4, 'nvoShakeFx'], [9, 'nvoSwingFx']],
  },
};

// ---------- projéteis ----------
// a gota da chuva (a trilha que chove): nasce no ponto do mundo da trilha e cai reta; some no chão com respingo (nunca
// vira poça). Gota que acerta: +4 de calor (a segunda chuva da Garoa não esquenta)
PROJ.nvoDrop = {
  life: 80, hits: 1, w: 26, h: 34, worldOut: true, noReflect: true,
  hit: { dmg: 9, stun: 12, bstun: 8, kb: [60, 0], akb: [40, 320], stop: 2, h: 'high', chip: 1, fx: 'nvoRain', sfx: 'nvoDrop' },
  init(M, P, F, O, o) { P.x = o.x; P.y = o.y; P.vx = 0; P.vy = 900; P.noHeat = o.noHeat ? 1 : 0; P.face = F.face; },
  step(M, P) {
    P.y += P.vy * DT;
    if (P.y >= -6) { emit(M, 'nvoSplash', M.fighters[P.owner], { px: P.x, py: 0 }); killProj(M, P, 'ground'); }
  },
};
// a gota da borda da copa (Sacudir a Copa): leque raso, ~300 u
PROJ.nvoSpray = {
  life: 22, hits: 1, w: 30, h: 26, noReflect: false,
  hit: { dmg: 12, stun: 16, bstun: 10, kb: [160, 0], akb: [160, -300], stop: 3, h: 'mid', chip: 1, fx: 'nvoSpray', sfx: 'nvoSpray' },
  init(M, P, F, O, o) {
    const a = (o.a || 0) * DEG;
    P.x = F.x + F.face * 66; P.y = F.y - 118 + (o.dy || 0);
    P.vx = F.face * Math.cos(a) * 820; P.vy = Math.sin(a) * 820; P.face = F.face;
  },
  step(M, P) { P.vy += 700 * DT; P.x += P.vx * DT; P.y += P.vy * DT; if (P.y >= -4) { emit(M, 'nvoSplash', M.fighters[P.owner], { px: P.x, py: 0 }); killProj(M, P, 'ground'); } },
};
// a copa virada de boca para baixo (Pancada de Chuva): cinco gotas em cone para baixo
PROJ.nvoPour = {
  life: 40, hits: 1, w: 24, h: 30, noReflect: true,
  hit: { dmg: 10, stun: 14, bstun: 8, kb: [80, 0], akb: [60, 420], stop: 2, h: 'high', chip: 1, fx: 'nvoRain', sfx: 'nvoDrop' },
  init(M, P, F, O, o) {
    const a = (90 - (o.i - 2) * 14) * DEG;
    P.x = F.x + F.face * (34 + (o.i - 2) * 8); P.y = F.y - 70;
    P.vx = F.face * Math.cos(a) * 760 + F.vx * 0.3; P.vy = Math.sin(a) * 760; P.face = F.face;
  },
  step(M, P) { P.x += P.vx * DT; P.y += P.vy * DT; if (P.y >= -6) { emit(M, 'nvoSplash', M.fighters[P.owner], { px: P.x, py: 0 }); killProj(M, P, 'ground'); } },
};
