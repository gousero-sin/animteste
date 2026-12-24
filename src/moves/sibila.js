// Sibila, o Oráculo dos Hábitos — o CADERNO e os golpes de base. Ficha: docs/fenomenos/ficha-sibila.md.
//
// O MODELO. Oito símbolos: leve, pesado, chute, especial, pulo, guarda, avanço, recuo. F.sblN guarda as contagens de
// n-gramas num único Float64Array: 8 da ordem 1, 64 da ordem 2 (a linha é a última ação) e 512 da ordem 3 (a linha são as
// duas últimas). F.sblK tem quantas observações cada linha já teve (1 + 8 + 64). Cada anotação multiplica por 0,92 as
// três linhas usadas e soma 1 na coluna do símbolo: hábito velho pesa menos. A previsão usa a maior ordem cuja linha tem
// pelo menos 3 observações e recua para a menor se não tiver. Confiança é a maior probabilidade da linha. Empate: o
// símbolo mais recente (F.sblSeq); depois, a ordem fixa. Só + − × ÷ e comparação.
//
// O QUE ELA LÊ. Só ações que o rival COMEÇA, vistas de fora: o estado dele, nunca os botões. O gerente único da partida
// (PROJ.sblCaderno) anda em projStep, depois dos dois slots, e por isso o espelho dá o mesmo resultado nos dois lados. A
// ação vista no quadro T é anotada no quadro T + 1. Contra-golpe automático do motor, bloqueio da guarda do Previsto e
// atordoamento não são ações.
//
// O SELO (↓ especial, quadro 10). A carta mostrada fica presa por 70 quadros vivos. A primeira ação começada depois do
// quadro do selo decide: a prevista é PREVISTO (+1 Leitura, até 3, e 10 quadros de guarda automática se ela estiver livre
// ou no próprio selo); outra é CONTRADIÇÃO (−1 Leitura e 12% a mais de dano por 60 quadros). Nenhuma: a carta cai.
//
// AS LEITURAS. SN, SF, SU e HB (sblRead) gastam uma no começo e saem na versão '~L', pré-compilada: a intenção fica no
// onStart e a troca de F.mv acontece uma vez, no afterState. Nenhum objeto compartilhado é editado.
//
// ENTRE ROUNDS as contagens caem pela metade e o resto zera. Partida nova (createFighter novo) começa em branco.
'use strict';

const SBL_SYMS = 8;
const SBL_LEVE = 0, SBL_PESADO = 1, SBL_CHUTE = 2, SBL_ESPECIAL = 3, SBL_PULO = 4, SBL_GUARDA = 5, SBL_AVANCO = 6, SBL_RECUO = 7;
const SBL_ROW2 = 1, SBL_ROW3 = 9, SBL_ROWS = 73;      // a linha r começa em r * 8: 0 é a ordem 1, 1–8 a ordem 2, 9–72 a ordem 3
const SBL_FORGET = 0.92, SBL_MIN_OBS = 3, SBL_EPS = 1e-9;
const SBL_GUARD_EVERY = 40;
const SBL_SEAL_LIFE = 70, SBL_SEAL_F = 10, SBL_SEAL_CD = 120, SBL_BLANK_CD = 40;
const SBL_AUTO = 10, SBL_TORN = 60, SBL_TORN_K = 0.12, SBL_READ_MAX = 3, SBL_SIGN = 90;

const sblLim = () => ARENA.half - ARENA.wallPad;
const sblLive = M => M.phase === 'fight' && !M.cine && !M.freeze;
// o rival como estava no fim do quadro anterior (igual para os dois slots)
const sblFoe = O => histAt(O, 0) || O;
// o lado de um empate: com d = 0 fica o lado de antes
const sblSide = (d, fb) => (d > 0 ? 1 : d < 0 ? -1 : fb);

// ---------- estado ----------
function sblInit(M, F) {
  if (F.sblRound === M.round) return;
  if (F.sblRound === undefined) {
    F.sblN = new Float64Array(SBL_ROWS * SBL_SYMS); F.sblK = new Float64Array(SBL_ROWS);
    F.sblTally = new Float64Array(SBL_SYMS);        // quantas de cada na partida inteira (só o supremo usa)
    F.sblHits = 0; F.sblMiss = 0; F.sblNotes = 0; F.sblRight = 0; F.sblGuess = 0;
  } else {
    for (let i = 0; i < F.sblN.length; i++) F.sblN[i] /= 2;
    for (let i = 0; i < SBL_ROWS; i++) F.sblK[i] = Math.floor(F.sblK[i] / 2);
  }
  F.sblRound = M.round;
  F.sblSeq = [0, 0, 0, 0, 0, 0, 0, 0]; F.sblSeqN = 0;
  F.sblH = [-1, -1];                                 // a penúltima e a última ação do rival
  F.sblP = -1; F.sblQ = 0; F.sblO = 0;               // a carta: símbolo, confiança e a ordem que a deu
  F.sblReads = 0;
  F.sblClk = 0; F.sblAsk = 0; F.sblSealT = 0; F.sblSealS = -1; F.sblSealAt = 0;
  F.sblGuardT = 0; F.sblTornT = 0; F.sblPrevAt = -999;
  F.sblPend = -1; F.sblPendAt = 0;                   // a ação vista neste quadro, à espera da anotação
  F.sblW = { st: '', mvAt: -1, jumps: 0, aseq: -1, hold: 0, x: 0, y: 0 };   // o rival no quadro anterior
  F.sblSwapAt = -1; F.sblUse = 0; F.sblHpAt = 0;
  sblPredict(F);
}

// ---------- o modelo ----------
const sblRow2 = F => (F.sblH[1] < 0 ? -1 : SBL_ROW2 + F.sblH[1]);
const sblRow3 = F => (F.sblH[0] < 0 || F.sblH[1] < 0 ? -1 : SBL_ROW3 + F.sblH[0] * SBL_SYMS + F.sblH[1]);
function sblBump(F, row, s) {
  if (row < 0) return;
  const b = row * SBL_SYMS;
  for (let i = 0; i < SBL_SYMS; i++) F.sblN[b + i] *= SBL_FORGET;
  F.sblN[b + s] += 1;
  F.sblK[row] += 1;
}
// anota uma ação: as três linhas do contexto atual, e o contexto anda
function sblNote(F, s) {
  sblBump(F, 0, s); sblBump(F, sblRow2(F), s); sblBump(F, sblRow3(F), s);
  F.sblH[0] = F.sblH[1]; F.sblH[1] = s;
  F.sblSeq[s] = ++F.sblSeqN;
}
// a melhor coluna de uma linha; -1 se a linha está vazia. Escreve a confiança em F.sblQ
function sblBest(F, row) {
  const b = row * SBL_SYMS;
  let sum = 0, best = -1, v = 0;
  for (let i = 0; i < SBL_SYMS; i++) {
    const n = F.sblN[b + i];
    sum += n;
    if (n <= SBL_EPS) continue;
    if (best < 0 || n > v + SBL_EPS || (n > v - SBL_EPS && F.sblSeq[i] > F.sblSeq[best])) { best = i; v = n; }
  }
  F.sblQ = best < 0 ? 0 : v / sum;
  return best;
}
function sblPredict(F) {
  const rows = [sblRow3(F), sblRow2(F), 0];
  for (let k = 0; k < 3; k++) {
    if (rows[k] < 0 || F.sblK[rows[k]] < SBL_MIN_OBS) continue;
    const s = sblBest(F, rows[k]);
    if (s < 0) continue;
    F.sblP = s; F.sblO = 3 - k;
    return s;
  }
  F.sblP = -1; F.sblQ = 0; F.sblO = 0;
  return -1;
}
// risca uma ação do caderno: some como resposta de todas as linhas (a linha que fica vazia volta a zero observações)
function sblErase(F, s) {
  for (let r = 0; r < SBL_ROWS; r++) {
    const b = r * SBL_SYMS;
    if (F.sblN[b + s] === 0) continue;
    F.sblN[b + s] = 0;
    let sum = 0;
    for (let i = 0; i < SBL_SYMS; i++) sum += F.sblN[b + i];
    if (sum <= SBL_EPS) F.sblK[r] = 0;
  }
}
// 1 a 3 traços de confiança
const sblMarks = q => (q >= 0.7 ? 3 : q >= 0.45 ? 2 : 1);

// ---------- o que o rival começou neste quadro ----------
// o símbolo de um golpe, pela entrada que o produziu
function sblMoveSym(C, id) {
  const mv = C.moves[id];
  if (!mv || mv.hidden) return -1;                   // contra-golpe automático: ninguém o começou
  if (mv.special || mv.super) return SBL_ESPECIAL;
  const c = id[0] === 'J' && id.length > 1 ? id[1] : id[0];
  return c === 'L' ? SBL_LEVE : c === 'H' ? SBL_PESADO : c === 'K' ? SBL_CHUTE : SBL_ESPECIAL;
}
function sblSaw(O, W) {
  if (O.st === 'attack' && O.mvAt !== W.mvAt) return sblMoveSym(charOf(O), O.str.length ? O.str[O.str.length - 1] : O.mv);
  if (O.st === 'prejump' && W.st !== 'prejump') return SBL_PULO;
  if (O.st === 'air' && O.jumps > 1 && O.jumps > W.jumps) return SBL_PULO;
  if (O.st === 'dash' && W.st !== 'dash') return SBL_AVANCO;
  if (O.st === 'run' && W.st !== 'run' && W.st !== 'dash') return SBL_AVANCO;
  if (O.st === 'backdash' && W.st !== 'backdash') return SBL_RECUO;
  if (O.st === 'airdash' && O.aseq !== W.aseq) return O.adDir * O.face > 0 ? SBL_AVANCO : SBL_RECUO;
  if (O.st === 'block' && W.st !== 'block' && W.st !== 'blockstun') { W.hold = SBL_GUARD_EVERY; return SBL_GUARDA; }
  if ((O.st === 'block' || O.st === 'blockstun') && W.hold > 0 && --W.hold === 0) { W.hold = SBL_GUARD_EVERY; return SBL_GUARDA; }
  return -1;
}
function sblWatch(M, F, O) {
  const W = F.sblW, s = sblSaw(O, W);
  if (O.st !== 'block' && O.st !== 'blockstun') W.hold = 0;
  W.st = O.st; W.mvAt = O.mvAt; W.jumps = O.jumps; W.aseq = O.aseq;
  W.x = O.x; W.y = O.y;                              // só a câmera lê: enquadra a carta sobre a cabeça dele
  F.sblPend = s; F.sblPendAt = F.sblClk;
}

// ---------- o selo ----------
const SBL_FREE = new Set(['idle', 'walk', 'block', 'land', 'brake', 'run']);
// livre, no chão, ou no próprio selo
const sblCanAuto = F => F.y >= pisoY(F) - 2 && (SBL_FREE.has(F.st) || (F.st === 'attack' && F.mv === 'SD'));
function sblResolve(M, F, O, s) {
  const want = F.sblSealS;
  F.sblSealT = 0; F.sblSealS = -1;
  if (s === want) {
    F.sblReads = Math.min(SBL_READ_MAX, F.sblReads + 1);
    F.sblGuardT = sblCanAuto(F) ? SBL_AUTO : 0;
    F.sblPrevAt = F.sblClk; F.sblHits++;
    emit(M, 'sblPrev', F, { sym: s, reads: F.sblReads, guard: F.sblGuardT, target: O.slot });
    return;
  }
  F.sblReads = Math.max(0, F.sblReads - 1);
  F.sblTornT = SBL_TORN; F.sblMiss++;
  emit(M, 'sblContra', F, { sym: want, did: s, reads: F.sblReads, target: O.slot });
}
// um passo do caderno de F sobre o rival O
function sblStep(M, F, O) {
  F.sblClk++;
  if (F.sblGuardT > 0) F.sblGuardT--;
  if (F.sblTornT > 0) F.sblTornT--;
  const s = F.sblPend;
  if (s >= 0) {
    // a taxa de acerto da carta à vista (relatório e modo treino)
    if (F.sblP >= 0) { F.sblGuess++; if (F.sblP === s) F.sblRight++; }
    if (F.sblSealT > 0 && F.sblPendAt > F.sblSealAt) sblResolve(M, F, O, s);
    sblNote(F, s); F.sblTally[s]++; F.sblNotes++;
    emit(M, 'sblNote', F, { sym: s, target: O.slot });
  }
  // o selo cai no quadro seguinte ao 70º (a ação começada no 70º ainda foi lida acima)
  if (F.sblSealT > 0 && --F.sblSealT === 0) { emit(M, 'sblFall', F, { sym: F.sblSealS, target: O.slot }); F.sblSealS = -1; }
  if (s >= 0) sblPredict(F);
  if (F.sblAsk) sblClose(M, F, O);
  sblWatch(M, F, O);
}
// fecha o selo pedido pelo quadro 10 do ↓ especial sobre a carta que está à vista
function sblClose(M, F, O) {
  F.sblAsk = 0;
  if (F.sblP < 0) { F.cd.SD = Math.min(F.cd.SD || 0, SBL_BLANK_CD); emit(M, 'sblBlank', F, { target: O.slot }); return; }
  F.sblSealS = F.sblP; F.sblSealAt = F.sblClk; F.sblSealT = SBL_SEAL_LIFE + 1;
  emit(M, 'sblSeal', F, { sym: F.sblSealS, q: F.sblQ, target: O.slot });
}

// ---------- o gerente: um por partida, sem corpo, depois dos dois slots ----------
PROJ.sblCaderno = {
  life: 1e9, hits: 1, solid: true, noClash: true, noReflect: true,
  hit: { dmg: 1, stun: 1, kb: [0, 0] },
  init(M, P) { P.x = 1e6; P.y = -9000; P.t = 1000; },
  active() { return false; },
  box: () => [1e6, -9000, 1, 1],
  step(M, P) {
    P.x = 1e6; P.y = -9000; P.t = 1000;
    if (!sblLive(M)) return;
    for (let i = 0; i < 2; i++) {
      const F = M.fighters[i];
      if (charOf(F).id === 'sibila' && F.sblRound === M.round) sblStep(M, F, M.fighters[1 - i]);
    }
  },
};
function sblEnsure(M, F, O) {
  for (const P of M.projectiles) if (!P.dead && P.type === 'sblCaderno') return;
  const P = spawnProjectile(M, F, O, 'sblCaderno', {});
  P.owner = 1 - F.slot; P.x = 1e6; P.y = -9000; P.vx = 0; P.vy = 0;
  M.projectiles.splice(M.projectiles.indexOf(P), 1); M.projectiles.unshift(P);
}

// ---------- ganchos ----------
function sblOnTick(M, F, O) { sblInit(M, F); if (M.phase === 'fight') sblEnsure(M, F, O); }
function sblOnStart(M, F, O, id, mv) {
  sblInit(M, F);
  F.sblUse = 0;
  if (!mv.sblRead || F.sblReads <= 0) return;
  F.sblReads--; F.sblUse = 1;
  emit(M, 'sblSpend', F, { id, reads: F.sblReads });
  if (F.sblClk - F.sblPrevAt <= SBL_SIGN) { F.sblPrevAt = -999; emit(M, 'sblSign', F, { id }); }
}
function sblAfterState(M, F) {
  if (F.sblRound !== M.round || F.st !== 'attack' || !F.mv || F.sblSwapAt === F.mvAt) return;
  F.sblSwapAt = F.mvAt;
  if (!F.sblUse) return;
  const vid = F.mv + '~L', mv = charOf(F).moves[vid];
  if (!mv) return;
  F.mv = vid;
  playAnim(F, mv.animId);
}
// a guarda do Previsto: põe o corpo em bloqueio e deixa o motor resolver (estamina, faísca, recuo: tudo do bloqueio comum)
function sblAbsorb(M, D, A, h) {
  D.sblHpAt = D.hp;
  if (D.sblGuardT > 0 && !h.unblock && !h.grab && sblCanAuto(D)) {
    D.sblGuardT = 0;
    if (D.st !== 'block') { D.mv = null; go(D, 'block'); }
    emit(M, 'sblAuto', D, { target: A.slot });
  }
  return false;
}
// os 12% da Contradição, sobre o dano que entrou de verdade (nunca nocauteia sozinho)
function sblOnDefend(M, D, A, r) {
  if (r !== 'hit' || !(D.sblTornT > 0) || D.hp <= 0) return;
  const extra = Math.min(D.hp - 1, Math.round((D.sblHpAt - D.hp) * SBL_TORN_K));
  if (extra <= 0) return;
  D.hp -= extra; D.comboDmg += extra;
  emit(M, 'sblTornHit', D, { dmg: extra, by: A.slot });
}
function sblOnContact(M, A, D, r, h) {
  if (r === 'hit' && h.react && D.hp > 0 && (D.st === 'juggle' || D.st === 'hitstun')) playAnim(D, h.react);
}
Object.assign(SBL_DEF, { onTick: sblOnTick, onStart: sblOnStart, afterState: sblAfterState, absorbHit: sblAbsorb, onDefend: sblOnDefend, onContact: sblOnContact });

// ---------- ajudas de roteiro (simétricas: a base é o fim do quadro anterior) ----------
function sblGoTo(F, tx, ty) {
  tx = clamp(tx, -sblLim(), sblLim()); ty = Math.min(0, ty);
  F.vx = (tx - F.x) / DT;
  F.vy = (ty - F.y) / DT - statsOf(F).gravity * F.grav * DT;
}
function sblHoldAt(O, x, y, k, anim) {
  const Q = sblFoe(O);
  if (O.st === 'hitstun') { setState(O, 'juggle'); O.stunT = 12; }
  O.x = lerp(Q.x, clamp(x, -sblLim(), sblLim()), k); O.y = Math.min(-2, lerp(Q.y, y, k));
  O.vx = 0; O.grav = 1; O.noPush = 1;
  O.vy = O.slot === 1 ? -statsOf(O).gravity * (O.st === 'juggle' ? 0.92 + O.juggle * 0.045 : 1) * DT : 0;
  O.stunT = Math.max(O.stunT, O.sf + 8);
  if (anim && O.anim !== anim) playAnim(O, anim);
}
const SBL_HELD_ST = new Set(['hitstun', 'juggle']);
const sblCanHold = (F, O) => (F.hitMask & 1) && SBL_HELD_ST.has(O.st) && O.hp > 0 && F.connected && F.confirmed;
function sblPin(M, F, O, f, f0, f1, anim) {
  if (f < f0 || f > f1 || !sblCanHold(F, O)) return false;
  const Q = sblFoe(O);
  if (Q.y < -2) { sblHoldAt(O, Q.x, Q.y, 0.4, 'airHit'); return true; }
  O.x = Q.x; O.vx = 0; O.noPush = 1;
  O.stunT = Math.max(O.stunT, O.sf + 8);
  if (anim && O.anim !== anim) playAnim(O, anim);
  if (f === f1) O.noPush = 0;
  return true;
}
function sblCarry(F, O, gap, k) {
  O.x = lerp(sblFoe(O).x, clamp(F.x + F.face * gap, -sblLim(), sblLim()), k);
  O.vx = 0; O.noPush = 1;
  O.stunT = Math.max(O.stunT, O.sf + 8);
}

// ---------- juntas ----------
const SBL_ARM_F = ['sh', 'eF', 'hF'];
const SBL_ARM_B = ['sh', 'eB', 'hB'];
const SBL_LEG = ['hip', 'kF', 'fF'];
const SBL_LEG_B = ['hip', 'kB', 'fB'];
const SBL_KNEE = ['hip', 'kF'];

// ---------- poses dos golpes de base ----------
Object.assign(SBL_DEF.poses, sblPoses({
  // primeira nota: a carta recua até a orelha e sai de quina
  sblJabW: { hip: [-6, -86], ln: -6, hd: 6, hF: [6, -20], hB: [-20, 26], fF: [24, 0], fB: [-26, 0] },
  sblJab: { hip: [10, -83], ln: 12, hd: -4, hF: [64, -6], hB: [-36, 22], fF: [42, 0], fB: [-28, 0] },
  sblJabEnd: { hip: [4, -85], ln: 4, hd: 2, hF: [46, 0], hB: [-32, 26], fF: [34, 0], fB: [-26, 0] },
  // segunda nota: a outra mão, do quadril para o alto, o tronco gira junto
  sblTwoW: { hip: [-2, -84], ln: 6, hd: 0, hF: [20, 10], hB: [-40, 22], fF: [36, 0], fB: [-28, 0] },
  sblTwo: { hip: [16, -80], ln: 20, hd: -8, hF: [-8, 26], hB: [62, -16], fF: [50, 0], fB: [-28, -4], bl: 0.2 },
  // carimbo: na ponta do pé com a palma no alto, e o peso inteiro desce
  sblStampW: { hip: [-4, -88], ln: -14, hd: 6, hF: [6, -62], hB: [-34, 6], fF: [20, 0], fB: [-24, -4], bl: 0.35 },
  sblStamp: { hip: [18, -72], ln: 28, hd: -8, hF: [58, 16], hB: [-46, -14], fF: [54, 0], fB: [-34, 0], bl: 0.6 },
  sblStampEnd: { hip: [12, -76], ln: 18, hd: -4, hF: [48, 24], hB: [-38, 6], fF: [50, 0], fB: [-32, 0], bl: 0.2 },
  // vinco longo: passo de esgrima, as oito cartas em régua saindo da mão
  sblFoldW: { hip: [-14, -80], ln: -10, hd: 8, hF: [2, 4], hB: [-30, -20], fF: [26, 0], fB: [-38, 0], aux: 0.8 },
  sblFold: { hip: [28, -66], ln: 20, hd: -8, hF: [63, -2], hB: [-54, -22], fF: [74, 0], fB: [-44, 0], aux: 1, bl: 0.4 },
  sblFoldEnd: { hip: [18, -74], ln: 10, hd: -2, hF: [52, 4], hB: [-44, 0], fF: [62, 0], fB: [-38, 0], aux: 0.5 },
  // cabeçalho: agacha com a mão rente ao joelho e escreve de baixo até o alto
  sblHeadW: { hip: [-4, -62], ln: 24, hd: -6, hF: [36, 42], hB: [-36, 4], fF: [34, 0], fB: [-32, 0] },
  sblHeadMid: { hip: [8, -80], ln: 6, hd: -10, hF: [60, 0], hB: [-34, 18], fF: [40, 0], fB: [-30, 0], bl: 0.3 },
  sblHead: { hip: [8, -92], ln: -12, hd: -14, hF: [22, -60], hB: [-30, 32], fF: [30, 0], fB: [-26, -8], bl: 0.6 },
  // salto medido: o joelho sobe, a perna estica e o salto da bota acerta reto
  sblKickW: { hip: [-6, -87], ln: -10, hd: 8, hF: [30, -10], hB: [-34, 18], fF: [20, -44], fB: [-14, 0] },
  sblKick: { hip: [0, -87], ln: -20, hd: 14, hF: [20, 4], hB: [-46, 4], fF: [86, -70], fB: [-14, 0], bl: 0.3 },
  sblKickEnd: { hip: [-2, -87], ln: -8, hd: 6, hF: [32, -4], hB: [-34, 18], fF: [38, -30], fB: [-16, 0] },
  // margem inferior: senta sobre o calcanhar e risca o chão num arco com a ponta do pé
  sblMarginW: { hip: [-8, -52], ln: 14, hd: 4, hF: [34, 10], hB: [-40, 30], fF: [14, -8], fB: [-26, 0] },
  sblMargin: { hip: [-4, -46], ln: -6, hd: 14, hF: [24, 4], hB: [-34, 42], fF: [82, -4], fB: [-24, 0], bl: 0.3 },
  // ---- no ar ----
  sblAirCutW: { hip: [0, -90], ln: -10, hd: 6, hF: [6, -40], hB: [-36, 0], fF: [18, -34], fB: [-14, -30], bl: 0.3 },
  sblAirCut: { hip: [0, -88], ln: 16, hd: -4, hF: [58, 22], hB: [-44, -8], fF: [14, -30], fB: [-24, -34], bl: 0.4 },
  sblAirLegW: { hip: [0, -92], ln: 6, hd: 0, hF: [30, -10], hB: [-34, 6], fF: [20, -56], fB: [-10, -40], bl: 0.2 },
  sblAirLeg: { hip: [0, -90], ln: -26, hd: 18, hF: [18, -8], hB: [-46, -10], fF: [82, -74], fB: [4, -48], bl: 0.6 },
  sblTableW: { hip: [0, -92], ln: -18, hd: 8, hF: [6, -60], hB: [-8, -60], fF: [16, -40], fB: [-18, -40], bl: 0.5 },
  sblTable: { hip: [0, -88], ln: 34, hd: -8, hF: [50, 36], hB: [40, 42], fF: [6, -42], fB: [-30, -46], bl: 0.8 },
}));

MOVES.sibila = {
  L1: {
    name: 'Primeira Nota', s: 5, a: 3, r: 9,
    anim: [[0, 'ready'], [2, 'sblJabW', 'o'], [5, { p: 'sblJab', gh: 0.3 }, 'snap'], [8, 'sblJab'], [12, 'sblJabEnd', 'o'], [17, 'ready', 'sine']],
    vel: [[0, 0], [2, 420], [6, 0]],
    hits: [{ f: 5, n: 3, seg: SBL_ARM_F, pad: 24, dmg: 30, stun: 19, bstun: 13, kb: [200, 0], stop: 5, h: 'mid', fx: 'sblCut', sfx: 'sblCard' }],
    ev: [[2, 'sblStepFx'], [5, 'sblCutFx']],
    cancel: ['L2', 'K', 'HF', 'HU', 'S', 'X'], cw: [5, 16],
  },
  L2: {
    name: 'Segunda Nota', s: 6, a: 3, r: 11,
    anim: [[0, 'sblJab'], [3, { p: 'sblTwoW', gh: 0.2 }, 'o'], [6, { p: 'sblTwo', gh: 0.5 }, 'snap'], [9, 'sblTwo'], [14, 'sblJabEnd', 'o'], [20, 'ready', 'sine']],
    vel: [[0, 0], [3, 460], [7, 0]],
    hits: [{ f: 6, n: 3, seg: SBL_ARM_B, pad: 26, dmg: 32, stun: 22, bstun: 14, kb: [240, 0], stop: 5, h: 'high', fx: 'sblCut', sfx: 'sblCard' }],
    ev: [[3, 'sblStepFx'], [6, 'sblCutBFx']],
    cancel: ['H', 'HF', 'HU', 'K', 'S', 'X'], cw: [6, 17],
  },
  H: {
    name: 'Carimbo', s: 14, a: 4, r: 18,
    anim: [[0, 'ready'], [7, { p: 'sblStampW', gh: 0.1 }, 'o'], [12, { p: 'sblStampW', hip: [-6, -90], hd: 8 }, 'sine'], [14, { p: 'sblStamp', gh: 0.9 }, 'snap'], [18, 'sblStamp'], [27, 'sblStampEnd', 'o'], [36, 'ready', 'sine']],
    vel: [[0, 0], [11, -20], [13, 380], [17, 80], [20, 0]],
    hits: [{ f: 14, n: 4, seg: SBL_ARM_F, pad: 26, dmg: 72, stun: 27, bstun: 19, kb: [460, 0], stop: 9, h: 'high', fx: 'sblStampHit', sfx: 'sblStamp', big: 1, chip: 5 }],
    ev: [[7, 'sblCoatFx'], [14, 'sblStampFx']],
    cancel: ['S', 'X'], cw: [14, 32],
  },
  HF: {
    name: 'Vinco Longo', s: 13, a: 4, r: 18,
    anim: [[0, 'ready'], [6, { p: 'sblFoldW', gh: 0.1 }, 'o'], [11, { p: 'sblFoldW', hip: [-18, -78] }, 'sine'], [13, { p: 'sblFold', gh: 0.9 }, 'snap'], [17, 'sblFold'], [26, 'sblFoldEnd', 'o'], [35, 'ready', 'sine']],
    vel: [[0, 0], [10, -40], [12, 560], [16, 120], [19, 0]],
    // a régua de oito cartas sai 92 u além da mão
    hits: [{ f: 13, n: 4, box: [10, -152, 188, 44], dmg: 68, stun: 27, bstun: 18, kb: [620, 0], stop: 8, h: 'mid', fx: 'sblRuler', sfx: 'sblRuler', big: 1, chip: 4 }],
    ev: [[6, 'sblAlignFx'], [13, 'sblRulerFx']],
    cancel: ['S', 'X'], cw: [13, 30],
  },
  HU: {
    name: 'Cabeçalho', s: 11, a: 5, r: 19,
    anim: [[0, 'ready'], [6, { p: 'sblHeadW', gh: 0.2 }, 'o'], [11, { p: 'sblHeadMid', gh: 0.8 }, 'snap'], [14, { p: 'sblHead', gh: 0.6 }, 'o'], [17, 'sblHead'], [27, { p: 'sblHead', hF: [30, -40], bl: 0.2 }, 'o'], [35, 'ready', 'sine']],
    vel: [[0, 0], [5, 280], [11, 60], [13, 0]],
    hits: [{ f: 11, n: 5, seg: SBL_ARM_F, pad: 28, dmg: 60, stun: 35, bstun: 16, kb: [60, -1040], akb: [60, -1000], stop: 8, h: 'mid', fx: 'sblUp', sfx: 'sblSlash', big: 1, jp: 0 }],
    ev: [[6, 'sblStepFx'], [11, 'sblUpFx']],
    jc: true, cancel: ['S', 'X'], cw: [11, 27],
  },
  K: {
    name: 'Salto Medido', s: 7, a: 4, r: 12,
    anim: [[0, 'ready'], [3, 'sblKickW', 'o'], [7, { p: 'sblKick', gh: 0.4 }, 'o'], [11, 'sblKick'], [16, 'sblKickEnd', 'o'], [23, 'ready', 'sine']],
    vel: [[0, 0], [3, 480], [7, 130], [9, 0]],
    hits: [{ f: 7, n: 4, seg: SBL_LEG, pad: 28, dmg: 46, stun: 20, bstun: 15, kb: [380, 0], stop: 6, h: 'mid', fx: 'sblHeel', sfx: 'sblHeel' }],
    ev: [[3, 'sblStepFx'], [7, 'sblFootFx']],
    cancel: ['H', 'HF', 'HU', 'S', 'X'], cw: [7, 19],
  },
  KD: {
    name: 'Margem Inferior', s: 9, a: 5, r: 15,
    anim: [[0, 'ready'], [4, 'sblMarginW', 'o'], [9, { p: 'sblMargin', gh: 0.5 }, 'snap'], [14, 'sblMargin'], [22, 'sblMarginW', 'o'], [29, 'ready', 'sine']],
    vel: [[0, 0], [4, 320], [9, 0]],
    hits: [{ f: 9, n: 5, seg: SBL_LEG, pad: 28, dmg: 46, stun: 21, bstun: 14, kb: [200, 0], kd: true, stop: 6, h: 'low', fx: 'sblLow', sfx: 'sblHeel' }],
    ev: [[4, 'sblStepFx'], [9, 'sblMarginFx']],
    cancel: ['S', 'X'], cw: [9, 22],
  },
  JL: {
    name: 'Recorte', s: 5, a: 4, r: 11, air: true, landLag: 5,
    anim: [[0, 'sblFall'], [3, 'sblAirCutW', 'o'], [5, { p: 'sblAirCut', gh: 0.5 }, 'snap'], [9, 'sblAirCut'], [20, 'sblFall', 'sine']],
    hits: [{ f: 5, n: 4, seg: SBL_ARM_F, pad: 22, dmg: 32, stun: 18, kb: [220, -180], akb: [200, -320], stop: 5, h: 'high', fx: 'sblCut', sfx: 'sblCard' }],
    ev: [[5, 'sblCutFx']],
    cancel: ['JK', 'JH', 'JS'], cw: [5, 16],
  },
  JK: {
    name: 'Parágrafo', s: 6, a: 5, r: 12, air: true, landLag: 5,
    anim: [[0, 'sblFall'], [3, 'sblAirLegW', 'o'], [6, { p: 'sblAirLeg', gh: 0.6 }, 'snap'], [11, 'sblAirLeg'], [23, 'sblFall', 'sine']],
    hits: [{ f: 6, n: 5, seg: SBL_LEG, pad: 24, dmg: 44, stun: 20, kb: [320, -120], akb: [300, -320], stop: 6, h: 'high', fx: 'sblHeel', sfx: 'sblHeel' }],
    ev: [[6, 'sblFootFx']],
    cancel: ['JH', 'JS'], cw: [6, 17],
  },
  JH: {
    name: 'Virar a Mesa', s: 9, a: 7, r: 13, air: true, landLag: 9,
    anim: [[0, 'sblFall'], [4, { p: 'sblTableW', gh: 0.2 }, 'o'], [9, { p: 'sblTable', gh: 0.9 }, 'snap'], [16, 'sblTable'], [29, 'sblFall', 'sine']],
    impulse: [[9, 600, 120]],
    hits: [{ f: 9, n: 7, seg: [SBL_ARM_F, SBL_ARM_B], pad: 26, dmg: 60, stun: 22, kb: [240, -200], akb: [200, 820], gb: true, stop: 8, h: 'high', fx: 'sblStampHit', sfx: 'sblStamp', big: 1 }],
    ev: [[4, 'sblCoatFx'], [9, 'sblTableFx']],
  },
};
