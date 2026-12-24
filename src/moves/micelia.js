// Golpes de Micélia (dados) — a mecânica A COLÔNIA e a base: os toques de palma, a orelha-de-pau, a haste, os pés de raiz
// e os aéreos. Os outros ficam em micelia-plus.js (direções e etapa 2), micelia-special.js (especiais, supremo e IA),
// micelia-combos.js (os dez combos fluidos) e micelia-extra.js (o gerente, os projéteis, a cinemática e o cadastro).
//
// MECÂNICA DE ASSINATURA — A COLÔNIA. Um Gray-Scott 1D de verdade no chão, estado da simulação, em cada Micélia:
//  - CAMPO: 80 células de 25 u (de −1000 a 1000). F.mclU é o alimento da terra, F.mclV o fungo (Float64Array). Um passo
//    por quadro vivo: U += h·(Du·∇²U − U·V² + F·(1 − U)); V += h·(Dv·∇²V + U·V² − (F + k)·V), bordas sem fluxo. O passo
//    escreve num segundo par de vetores e troca. A soma dos vizinhos (esquerda + direita) é uma só parcela: o espelho
//    sai igual bit a bit. Os números (MCL_GS) foram achados por varredura (ficha): um foco de 5 células chega a 10 em 5
//    a 6 s, a 15 em 12 s, e aos 14 s se DIVIDE em dois de 7. Esperar demais divide o foco: colher é uma questão de hora.
//  - VIVA é a célula com V ≥ 0,22; FOCO é um trecho seguido de vivas (mclRuns).
//  - MARCA (F.mclMk, até 3, 600 quadros cada): o rival 40 quadros seguidos parado ou andando sobre célula viva. Cada uma
//    soma 6% ao próximo Estouro e deixa os golpes `mclRoot` puxá-lo 20 u para a colônia.
//  - ESTOURO (SD): 20 quadros de aviso no foco mais perto do rival e a explosão, 34 + 5 por célula (até 14). Consome o
//    foco inteiro e as Marcas. A terra dali fica pobre (U baixo) e demora a sustentar outro foco grande.
//  - PODA: o pouso de um pulo e os golpes baixos do rival (KD, HD) zeram V em 45 u; fogo (MCL_FIRE), em 90 u.
//  - Quem anda o campo, poda e conta as Marcas é o gerente PROJ.mclMestre, em projStep, depois dos dois slots.
//  - Duas Micélias: dois campos que não se misturam; cada uma poda o da outra.
'use strict';

const MCL_N = 80, MCL_DX = 25, MCL_HALF = 1000;
const MCL_GS = { Du: 0.3, Dv: 0.12, F: 0.024, k: 0.053, h: 0.08 };
const MCL_LIVE = 0.22, MCL_SEED_U = 0.5, MCL_SEED_V = 0.4;
const MCL_FEED_T = 90, MCL_FEED_K = 2, MCL_FEED_STEPS = 4;
const MCL_MARK_AT = 40, MCL_MARK_LIFE = 600, MCL_MARK_MAX = 3, MCL_MARK_K = 0.06, MCL_PULL = 20;
const MCL_BURST_BASE = 34, MCL_BURST_CELL = 5, MCL_BURST_MAX = 14, MCL_WARN = 20;
const MCL_PRUNE_R = 45, MCL_FIRE_R = 90, MCL_WALK_K = 1.12;
// os impactos de fogo do elenco (o campo `fx` real dos golpes e projéteis): lava, brasa, chama, pólvora e plasma
const MCL_FIRE = new Set([
  'brsGushHit', 'brsBlobHit', 'brsCrateraHit', 'brsBolaHit', 'brsPulsoHit', 'brsRachaHit', 'brsFioHit',
  'pirFlame', 'trqIsqueiro', 'trqChama', 'trqBrasa', 'pavBlast', 'pavChargeBoom', 'pavGrandPop', 'pavBloom0',
  'drmFlame', 'flxFlare', 'flxCrown', 'dtnSunFx', 'dlrHeat', 'dlrBoil', 'smuLanternFlash', 'hulWispHit', 'hulFoxBurst',
  'smlFireHuge', 'trcFireHit',
]);
// estados em que o rival não pisa na colônia (caído, voando de um golpe, em cena)
const MCL_OUT_ST = new Set(['down', 'ko', 'koDown', 'tech', 'getup', 'juggle', 'cineVictim', 'cine', 'grabbed', 'frozen', 'intro', 'victory', 'timeLose', 'airRecover', 'hitstun']);

// linhas de juntas dos acertos
const MCL_ARM_F = ['sh', 'eF', 'hF'];
const MCL_ARM_B = ['sh', 'eB', 'hB'];
const MCL_LEG_F = ['kF', 'fF'];
const MCL_LEG_HIP_F = ['hip', 'kF', 'fF'];
const MCL_LEG_HIP_B = ['hip', 'kB', 'fB'];
const MCL_KNEE_F = ['hip', 'kF'];
const MCL_BODY = ['hip', 'chest', 'neck', 'sh'];

const mclIs = F => F.char === 'micelia';
const mclLim = () => ARENA.half - ARENA.wallPad;
// o rival como estava no fim do quadro anterior (igual para os dois slots)
const mclFoe = O => histAt(O, 0) || O;
const mclSide = (d, fb) => (d > 0 ? 1 : d < 0 ? -1 : fb);

// ---------- o campo ----------
// a célula de um ponto: contada do centro para fora, para o espelho cair na célula espelhada (x = 0: o lado da face)
function mclCellOf(x, face = 1) {
  const i = Math.floor(Math.abs(x) / MCL_DX);
  if (i >= MCL_N / 2) return -1;
  return x > 0 || (x === 0 && face > 0) ? MCL_N / 2 + i : MCL_N / 2 - 1 - i;
}
const mclCellX = i => (i - MCL_N / 2 + 0.5) * MCL_DX;
// um passo do campo, de (U, V) para (U2, V2); `food` multiplica F nas células vivas (o Alimentar)
function mclFieldStep(U, V, U2, V2, food = 1) {
  const { Du, Dv, F, k, h } = MCL_GS, fk = F + k, n = U.length;
  for (let i = 0; i < n; i++) {
    const l = i > 0 ? i - 1 : 0, r = i < n - 1 ? i + 1 : i, u = U[i], v = V[i], uvv = u * v * v;
    const f = v >= MCL_LIVE ? F * food : F;
    U2[i] = u + h * (Du * ((U[l] + U[r]) - 2 * u) - uvv + f * (1 - u));
    V2[i] = v + h * (Dv * ((V[l] + V[r]) - 2 * v) + uvv - fk * v);
    if (V2[i] < 1e-9) V2[i] = 0;
  }
}
// os focos: [primeira célula, última célula] de cada trecho seguido de vivas
function mclRuns(V) {
  const out = [];
  let a = -1;
  for (let i = 0; i <= V.length; i++) {
    const on = i < V.length && V[i] >= MCL_LIVE;
    if (on && a < 0) a = i;
    if (!on && a >= 0) { out.push([a, i - 1]); a = -1; }
  }
  return out;
}
const mclCount = V => { let n = 0; for (let i = 0; i < V.length; i++) if (V[i] >= MCL_LIVE) n++; return n; };
// a distância de um ponto a um foco (0 dentro dele)
function mclRunDist(run, x) {
  const a = mclCellX(run[0]) - MCL_DX / 2, b = mclCellX(run[1]) + MCL_DX / 2;
  return x < a ? a - x : x > b ? x - b : 0;
}
// o foco mais perto de x (empate exato: o do lado `side` de quem procura); null sem colônia
function mclNearRun(V, x, side = 1) {
  let best = null, bd = Infinity;
  for (const r of mclRuns(V)) {
    const d = mclRunDist(r, x);
    if (d < bd || (d === bd && side > 0)) { best = r; bd = d; }
  }
  return best;
}
const mclRunX = run => (mclCellX(run[0]) + mclCellX(run[1])) / 2;
const mclRunN = run => run[1] - run[0] + 1;

// ---------- estado ----------
function mclInit(M, F) {
  if (F.mclRound === M.round && F.mclV) return;
  F.mclRound = M.round; F.mclCd = F.cd;
  F.mclU = new Float64Array(MCL_N).fill(1); F.mclV = new Float64Array(MCL_N);
  F.mclU2 = new Float64Array(MCL_N); F.mclV2 = new Float64Array(MCL_N);
  F.mclN = 0; F.mclFeed = 0; F.mclMk = [0, 0, 0]; F.mclStand = 0;
  F.mclAir = 0; F.mclPrAt = -1; F.mclPrM = 0; F.mclSwapAt = -1; F.mclPf = -1;
  F.mclPlT = 0; F.mclPlD = 0; F.mclWarnT = 0;
  // as contagens são da partida inteira (a IA e o equilíbrio leem no fim)
  if (!F.mclCnt) F.mclCnt = { seed: 0, burst: 0, big: 0, cells: 0, fizz: 0, prune: 0, mark: 0, feed: 0, pull: 0 };
}
// o campo do round anterior ainda está em F entre o fim do round e o primeiro passo do novo: ninguém o mostra
const mclStale = (F, M) => !F.mclV || (M ? F.mclRound !== M.round : F.mclCd !== F.cd);
const mclMarks = F => { let n = 0; if (F.mclMk) for (const t of F.mclMk) if (t > 0) n++; return n; };
const mclOnLive = (V, x, face) => { const i = mclCellOf(x, face); return i >= 0 && V[i] >= MCL_LIVE; };

// planta um foco de n células (ímpar) com o centro em x; perto da parede, encosta nela
function mclPlant(M, F, x, n, how) {
  mclInit(M, F);
  const face = F.face || 1, lim = MCL_HALF - 1, c = mclCellOf(clamp(x, -lim, lim), face), h = (n - 1) / 2;
  const a = Math.max(0, Math.min(MCL_N - n, c - h));
  for (let i = a; i < a + n; i++) { F.mclU[i] = MCL_SEED_U; F.mclV[i] = Math.max(F.mclV[i], MCL_SEED_V); }
  F.mclCnt.seed++;
  F.mclN = mclCount(F.mclV);
  emit(M, 'mclPlant', F, { px: (mclCellX(a) + mclCellX(a + n - 1)) / 2, py: 0, n, how });
}
// zera V num raio de r em volta de x; devolve quantas células vivas morreram
function mclPrune(M, F, x, r, why) {
  let dead = 0;
  for (let i = 0; i < MCL_N; i++) {
    if (Math.abs(mclCellX(i) - x) > r) continue;
    if (F.mclV[i] >= MCL_LIVE) dead++;
    F.mclV[i] = 0;
  }
  if (!dead) return 0;
  F.mclCnt.prune++;
  F.mclN = mclCount(F.mclV);
  emit(M, 'mclPrune', F, { px: x, py: 0, n: dead, why, r });
  return dead;
}
// tira o foco inteiro, com a franja que ainda não era viva (senão ela rebrotaria no quadro seguinte)
function mclConsume(F, run) {
  const V = F.mclV;
  for (let i = run[0]; i <= run[1]; i++) V[i] = 0;
  for (const d of [-1, 1]) {
    let prev = MCL_LIVE;
    for (let i = d < 0 ? run[0] - 1 : run[1] + 1; i >= 0 && i < MCL_N && V[i] > 0 && V[i] <= prev; i += d) { prev = V[i]; V[i] = 0; }
  }
  F.mclN = mclCount(V);
}
const mclBurstDmg = (n, marks) => Math.round((MCL_BURST_BASE + MCL_BURST_CELL * Math.min(n, MCL_BURST_MAX)) * (1 + MCL_MARK_K * marks));

// ---------- ganchos ----------
function mclOnTick(M, F, O) {
  mclInit(M, F);
  mclEnsureMestre(M, F, O);
  // em célula viva ela anda a 112% (a lentidão que vier de fora manda)
  if (F.moveK === 1 || F.moveK === MCL_WALK_K) F.moveK = F.y >= -2 && mclOnLive(F.mclV, F.x, F.face) ? MCL_WALK_K : 1;
}
const mclOnStart = (M, F) => mclInit(M, F);
// a Estipe sobre a colônia vira a versão alta no mesmo quadro em que sai
function mclAfterState(M, F) {
  if (F.st !== 'attack' || !F.mv || F.mclSwapAt === F.mvAt || !F.mclV) return;
  F.mclSwapAt = F.mvAt;
  if (F.mv !== 'SU' || !mclOnLive(F.mclV, F.x + F.face * 56, F.face)) return;
  F.mv = 'SU~C';
  playAnim(F, charOf(F).moves['SU~C'].animId);
  emit(M, 'mclTall', F, {});
}
// golpe `mclRoot` que acerta quem tem Marca: as hifas o puxam 20 u para a colônia, em 5 quadros (o gerente move)
function mclOnContact(M, A, D, r, h, p, P) {
  void h; void p;
  if (r !== 'hit' || !A.mclV || D.hp <= 0) return;
  const src = P ? projDef(P) : A.mv ? charOf(A).moves[A.mv] : null;
  if (!src || !src.mclRoot || src.super || !mclMarks(A)) return;
  const run = mclNearRun(A.mclV, D.x, -A.face), d = (run ? mclRunX(run) : A.x) - D.x;
  if (d === 0) return;
  A.mclPlT = MCL_PULL_T; A.mclPlD = clamp(d, -MCL_PULL, MCL_PULL) / MCL_PULL_T;
  A.mclCnt.pull++;
  emit(M, 'mclPull', A, { target: D.slot, to: D.x + clamp(d, -160, 160), px: D.x, py: D.y });
}
// fogo que a atinge queima o chão em volta dela
function mclOnDefend(M, D, A, r, h) {
  if (!D.mclV || r === 'absorbed' || !MCL_FIRE.has(h.fx) || D.y < -30) return;
  mclPrune(M, D, D.x, MCL_FIRE_R, 'fire');
}
Object.assign(MCL_DEF, { onTick: mclOnTick, onStart: mclOnStart, afterState: mclAfterState, onContact: mclOnContact, onDefend: mclOnDefend });

// ---------- ajudas dos roteiros ----------
// corre até ficar a `gap` do rival (posição do fim do quadro anterior)
function mclChase(F, O, gap, maxV) {
  const d = (mclFoe(O).x - F.x) * F.face - gap;
  F.vx = F.face * clamp(d * 14, -maxV * 0.3, maxV);
}
const MCL_HELD = new Set(['hitstun', 'juggle']);
const mclCanHold = (F, O) => (F.hitMask & 1) && MCL_HELD.has(O.st) && O.hp > 0 && F.connected && F.confirmed;
// segura o rival de pé onde está enquanto ela trabalha em volta dele
function mclPin(F, O, f, f0, f1, anim) {
  if (f < f0 || f > f1 || !mclCanHold(F, O)) return false;
  const Q = mclFoe(O);
  if (Q.y < -2) return false;
  O.x = Q.x; O.vx = 0; O.noPush = 1;
  O.stunT = Math.max(O.stunT, O.sf + 8);
  if (anim && O.anim !== anim) playAnim(O, anim);
  if (f === f1) O.noPush = 0;
  return true;
}
// leva o rival junto, à frente, a `gap`
function mclCarry(F, O, gap, k) {
  const lim = mclLim();
  O.x = lerp(mclFoe(O).x, clamp(F.x + F.face * gap, -lim, lim), k);
  O.vx = 0; O.noPush = 1;
  O.stunT = Math.max(O.stunT, O.sf + 8);
}
// contorna o rival de f0 a f1 e chega do outro lado a `gap`, virada para ele (peak: a altura do arco; 0 = pelo chão)
function mclRound(M, F, O, f, f0, f1, gap, peak) {
  if (f < f0 || f > f1) return;
  const lim = mclLim();
  if (f === f0 || F.mclPf !== f - 1) {
    const Q = mclFoe(O), side = mclSide(Q.x - F.x, F.face);
    let tx = Q.x + side * gap;
    if (Math.abs(tx) > lim) tx = Q.x - side * gap;
    F.mclPx0 = F.x; F.mclPtx = clamp(tx, -lim, lim);
    emit(M, 'mvfx', F, { name: 'mclRoundFx', o: { x0: F.x, x1: F.mclPtx }, mv: F.mv });
  }
  F.mclPf = f;
  const u = (f - f0 + 1) / (f1 - f0 + 1), tx = lerp(F.mclPx0, F.mclPtx, Ease.sine(u)), ty = -peak * 4 * u * (1 - u);
  F.vx = (tx - F.x) / DT;
  if (peak > 0) F.vy = (Math.min(0, ty) - F.y) / DT - statsOf(F).gravity * F.grav * DT;
  if (f === f1) F.face = mclSide(mclFoe(O).x - F.x, -F.face);
}

// ---------- poses de base ----------
Object.assign(MCL_DEF.poses, mclPoses({
  // toque de chapéu: a palma aberta sai reta e pousa no peito do rival, os dedos por último
  mclTouchW: { hip: [-8, -79], ln: -2, hd: 2, hF: [18, 4], hB: [-18, 28], fF: [26, 0], fB: [-32, 0] },
  mclTouch: { hip: [6, -76], ln: 13, hd: -4, hF: [62, -12], hB: [-22, 26], fF: [44, 0], fB: [-32, 0], aux: 0.6 },
  mclTouchEnd: { hip: [4, -78], ln: 8, hd: -2, hF: [46, 6], hB: [-20, 28], fF: [40, 0], fB: [-32, 0] },
  // as costas da mão: o braço de trás cruza por baixo do véu e o dorso estala
  mclBackW: { hip: [-4, -76], ln: 6, hd: 0, hF: [30, 12], hB: [10, 14], fF: [38, 0], fB: [-34, 0] },
  mclBack: { hip: [10, -74], ln: 16, hd: -8, hF: [16, 26], hB: [62, -14], fF: [50, 0], fB: [-32, -2], aux: 0.6 },
  mclBackEnd: { hip: [8, -76], ln: 10, hd: -4, hF: [22, 22], hB: [40, 4], fF: [46, 0], fB: [-32, 0] },
  // orelha-de-pau: a prateleira cresce no antebraço (nk -1) e corta de fora para dentro, na horizontal
  mclShelfW: { hip: [-12, -76], ln: -14, hd: 6, hF: [-20, -30], hB: [18, 14], fF: [30, 0], fB: [-42, 0], nk: -1 },
  mclShelf: { hip: [14, -72], ln: 22, hd: -10, hF: [60, -10], hB: [-24, 24], fF: [54, 0], fB: [-34, -4], nk: -1, aux: 0.8 },
  mclShelfEnd: { hip: [12, -74], ln: 16, hd: -4, hF: [30, 32], hB: [-20, 26], fF: [52, 0], fB: [-34, 0], nk: -1 },
  // passo de estação: desliza de lado com o quadril e a saia de prateleiras na frente
  mclHipW: { hip: [-14, -72], ln: 12, hd: -4, hF: [16, -8], hB: [-16, -14], fF: [28, 0], fB: [-50, 0] },
  mclHip: { hip: [30, -70], ln: -16, hd: 8, hF: [-14, -26], hB: [-32, -16], fF: [70, 0], fB: [-26, -8], aux: 0.8 },
  mclHipEnd: { hip: [22, -72], ln: -4, hd: 4, hF: [18, 6], hB: [-24, 8], fF: [62, 0], fB: [-30, 0] },
  // haste da palma: agacha e a palma sobe com o corpo inteiro, como um cogumelo rompendo a terra
  mclStemW: { hip: [-2, -50], ln: 22, hd: 6, hF: [22, 32], hB: [-20, 28], fF: [36, 0], fB: [-36, 0], aux: 0, pl: 0.8 },
  mclStem: { hip: [8, -92], ln: -4, hd: -20, hF: [24, -58], hB: [-20, 30], fF: [36, 0], fB: [-26, -8], aux: 1, pl: -0.6 },
  mclStemTop: { hip: [6, -94], ln: -8, hd: -22, hF: [14, -62], hB: [-24, 28], fF: [34, 0], fB: [-22, -10], aux: 1, pl: -0.8 },
  // raiz descalça: a sola empurra devagar e estica no fim
  mclFootW: { hip: [-8, -80], ln: 4, hd: 0, hF: [30, 8], hB: [-26, 20], fF: [20, -32], fB: [-28, 0] },
  mclFoot: { hip: [6, -82], ln: -14, hd: 4, hF: [20, 10], hB: [-36, 12], fF: [88, -46], fB: [-26, 0], aux: 0.6 },
  mclFootEnd: { hip: [6, -80], ln: -4, hd: 0, hF: [28, 10], hB: [-30, 18], fF: [56, -18], fB: [-28, 0] },
  // ceifa de raiz: as duas palmas na terra, a perna de trás faz a volta rente
  mclReapW: { hip: [-6, -48], ln: 30, hd: 0, hF: [34, 34], hB: [14, 36], fF: [32, 0], fB: [-42, 0], pl: 0.6 },
  mclReap: { hip: [0, -34], ln: 24, hd: -10, hF: [16, 40], hB: [-18, 38], fF: [100, -4], fB: [-28, 0], aux: 0.5 },
  // ---- no ar ----
  mclAirTouchW: { hip: [0, -92], ln: 0, hd: 0, hF: [18, -10], hB: [-28, 4], fF: [16, -34], fB: [-14, -20], aux: 1 },
  mclAirTouch: { hip: [0, -90], ln: 18, hd: -6, hF: [58, 18], hB: [-34, 0], fF: [18, -32], fB: [-18, -14], aux: 1 },
  mclAirKneeW: { hip: [0, -92], ln: 10, hd: 2, hF: [28, 0], hB: [-30, 0], fF: [6, -42], fB: [-14, -26], aux: 0.6 },
  mclAirKnee: { hip: [0, -90], ln: -12, hd: 4, hF: [26, -8], hB: [-36, -6], fF: [46, -52], fB: [-18, -24], aux: 1 },
  // a aba que desce: as mãos seguram a aba e a cabeça desce com o chapéu, de cima para baixo
  mclBrimW: { hip: [0, -94], ln: -22, hd: -16, hF: [14, -54], hB: [-10, -56], fF: [18, -34], fB: [-10, -24], pl: -1 },
  mclBrimCut: { hip: [0, -88], ln: 46, hd: 24, hF: [40, -24], hB: [18, -30], fF: [-14, -44], fB: [-34, -30], pl: 1, aux: 0.8 },
  // palma de húmus: a palma aberta na frente do mergulho
  mclHumusW: { hip: [0, -94], ln: -6, hd: 8, hF: [14, -36], hB: [-26, -22], fF: [14, -42], fB: [-14, -28], aux: 0.8 },
  mclHumus: { hip: [0, -96], ln: 26, hd: 0, hF: [34, 48], hB: [-34, -20], fF: [-14, -46], fB: [-28, -34], aux: 1 },
  // chapéu fechado: fecha as lamelas, encolhe e cai com o peso inteiro da copa
  mclShutW: { hip: [0, -92], ln: -10, hd: -10, hF: [28, -20], hB: [-28, -20], fF: [14, -44], fB: [-10, -36], aux: 1, pl: -0.6 },
  mclShut: { hip: [0, -84], ln: 30, hd: 36, hF: [10, 30], hB: [-6, 32], fF: [18, -34], fB: [-8, -28], aux: 0, pl: 1 },
  mclTreadW: { hip: [0, -98], ln: 2, hd: 0, hF: [36, -20], hB: [-34, -18], fF: [10, -48], fB: [-12, -36], aux: 1 },
  mclTread: { hip: [0, -98], ln: -6, hd: 8, hF: [40, -30], hB: [-38, -28], fF: [14, -10], fB: [-14, -44], aux: 1 },
}));

MOVES.micelia = {
  L1: {
    name: 'Toque de Chapéu', s: 6, a: 3, r: 9,
    anim: [[0, 'ready'], [3, 'mclTouchW', 'o'], [6, { p: 'mclTouch', gh: 0.3 }, 'snap'], [9, 'mclTouch'], [12, 'mclTouchEnd', 'o'], [18, 'ready', 'sine']],
    vel: [[0, 0], [2, 80], [6, 0]],
    hits: [{ f: 6, n: 3, seg: MCL_ARM_F, pad: 18, dmg: 34, stun: 17, bstun: 11, kb: [200, 0], stop: 5, h: 'mid', fx: 'mclPalm', sfx: 'mclPalm' }],
    ev: [[6, 'mclPalmFx']],
    cancel: ['S', 'X'], cw: [6, 15],
  },
  L2: {
    name: 'Costas da Mão Fria', s: 5, a: 3, r: 11,
    anim: [[0, 'mclTouch'], [2, { p: 'mclBackW', gh: 0.2 }, 'o'], [5, { p: 'mclBack', gh: 0.4 }, 'snap'], [8, 'mclBack'], [12, 'mclBackEnd', 'o'], [19, 'ready', 'sine']],
    vel: [[0, 0], [2, 60], [6, 0]],
    hits: [{ f: 5, n: 3, seg: MCL_ARM_B, pad: 19, dmg: 34, stun: 20, bstun: 12, kb: [230, 0], stop: 5, h: 'mid', fx: 'mclPalm', sfx: 'mclPalm' }],
    ev: [[5, 'mclPalmFx']],
    cancel: ['S', 'X'], cw: [5, 15],
  },
  // a prateleira de orelha-de-pau brota no antebraço e corta: a caixa cobre a prateleira, não só o braço
  H: {
    name: 'Orelha-de-Pau', s: 11, a: 4, r: 18,
    anim: [[0, 'ready'], [6, { p: 'mclShelfW', gh: 0.1 }, 'o'], [9, { p: 'mclShelfW', ln: -17 }, 'sine'], [11, { p: 'mclShelf', gh: 0.9 }, 'snap'], [15, 'mclShelf'], [22, 'mclShelfEnd', 'o'], [33, 'ready', 'sine']],
    vel: [[0, 0], [7, -20], [10, 120], [14, 0]],
    hits: [{ f: 11, n: 4, box: [10, -156, 138, 96], dmg: 82, stun: 26, bstun: 16, kb: [470, 0], stop: 9, h: 'mid', fx: 'mclEdge', sfx: 'mclWood', big: 1, chip: 5 }],
    ev: [[5, 'mclShelfGrowFx'], [11, 'mclShelfFx']],
    cancel: ['S', 'X'], cw: [11, 28],
  },
  HF: {
    name: 'Passo de Estação', s: 12, a: 4, r: 18,
    anim: [[0, 'ready'], [7, { p: 'mclHipW', gh: 0.2 }, 'o'], [11, { p: 'mclHipW', hip: [-18, -70] }], [12, { p: 'mclHip', gh: 1 }, 'snap'], [16, 'mclHip'], [23, 'mclHipEnd', 'o'], [34, 'ready', 'sine']],
    vel: [[0, 0], [6, 0], [7, 860], [12, 740], [15, 240], [17, 0]],
    hits: [{ f: 12, n: 4, seg: MCL_BODY, pad: 26, dmg: 74, stun: 26, bstun: 16, kb: [600, 0], stop: 9, h: 'mid', fx: 'mclCap', sfx: 'mclSkirt', big: 1, chip: 5 }],
    ev: [[7, 'mclGlideFx'], [12, 'mclSkirtFx']],
    cancel: ['S', 'X'], cw: [12, 28],
  },
  HU: {
    name: 'Haste da Palma', s: 8, a: 5, r: 20,
    anim: [[0, 'ready'], [4, { p: 'mclStemW', gh: 0.2 }, 'o'], [8, { p: 'mclStem', gh: 0.9 }, 'snap'], [11, 'mclStemTop'], [14, { p: 'mclStemTop', gh: 0.3 }], [23, { p: 'mclAlert', gh: 0 }, 'o'], [33, 'ready', 'sine']],
    vel: [[0, 0], [3, 420], [9, 80], [11, 0]],
    hits: [{ f: 8, n: 5, seg: MCL_ARM_F, pad: 27, dmg: 64, stun: 34, bstun: 14, kb: [60, -1040], akb: [60, -1000], stop: 8, h: 'mid', fx: 'mclCap', sfx: 'mclPalmHeavy', big: 1 }],
    ev: [[4, 'mclPushFx'], [8, 'mclStemFx']],
    jc: true, cancel: ['S', 'X'], cw: [8, 23],
  },
  K: {
    name: 'Raiz Descalça', s: 8, a: 3, r: 13,
    anim: [[0, 'ready'], [4, 'mclFootW', 'o'], [8, { p: 'mclFoot', gh: 0.4 }, 'o'], [11, 'mclFoot'], [16, { p: 'mclFootEnd', gh: 0 }, 'o'], [24, 'ready', 'sine']],
    vel: [[0, 0], [4, 300], [8, 80], [10, 0]],
    hits: [{ f: 8, n: 3, seg: MCL_LEG_HIP_F, pad: 20, dmg: 52, stun: 19, bstun: 13, kb: [380, 0], stop: 6, h: 'mid', fx: 'mclRootHit', sfx: 'mclKick' }],
    ev: [[4, 'mclPushFx'], [8, 'mclFootFx']],
    cancel: ['S', 'X'], cw: [8, 18],
  },
  KD: {
    name: 'Ceifa de Raiz', s: 9, a: 4, r: 16,
    anim: [[0, 'ready'], [5, 'mclReapW', 'o'], [9, { p: 'mclReap', gh: 0.5 }, 'snap'], [13, 'mclReap'], [20, 'mclReapW', 'o'], [29, 'ready', 'sine']],
    vel: [[0, 0], [5, 380], [9, 0]],
    hits: [{ f: 9, n: 4, seg: MCL_LEG_F, pad: 24, dmg: 48, stun: 20, bstun: 12, kb: [200, 0], kd: true, stop: 6, h: 'low', fx: 'mclRootHit', sfx: 'mclSweep' }],
    ev: [[5, 'mclPushFx'], [9, 'mclSweepFx']],
    cancel: ['S', 'X'], cw: [9, 21],
  },
  // ---- aéreos ----
  JL: {
    name: 'Dedo de Esporo', s: 5, a: 4, r: 10, air: true, landLag: 5,
    anim: [[0, 'mclFall'], [3, 'mclAirTouchW', 'o'], [5, { p: 'mclAirTouch', gh: 0.5 }, 'snap'], [9, { p: 'mclAirTouch', gh: 0.2 }], [19, { p: 'mclFall', gh: 0 }, 'sine']],
    hits: [{ f: 5, n: 4, seg: MCL_ARM_F, pad: 22, dmg: 34, stun: 18, kb: [220, -160], akb: [200, -320], stop: 5, h: 'high', fx: 'mclPalm', sfx: 'mclPalm' }],
    ev: [[5, 'mclPalmFx']],
  },
  JK: {
    name: 'Joelho de Volva', s: 6, a: 5, r: 12, air: true, landLag: 6,
    anim: [[0, 'mclFall'], [3, 'mclAirKneeW', 'o'], [6, { p: 'mclAirKnee', gh: 0.6 }, 'snap'], [11, { p: 'mclAirKnee', gh: 0.2 }], [23, { p: 'mclFall', gh: 0 }, 'sine']],
    hits: [{ f: 6, n: 5, seg: MCL_KNEE_F, pad: 26, dmg: 46, stun: 20, kb: [320, -120], akb: [300, -320], stop: 6, h: 'high', fx: 'mclRootHit', sfx: 'mclKick' }],
    ev: [[6, 'mclFootFx']],
  },
  JH: {
    name: 'Aba que Desce', s: 8, a: 4, r: 14, air: true, landLag: 8,
    anim: [[0, 'mclFall'], [4, { p: 'mclBrimW', gh: 0.2 }, 'o'], [8, { p: 'mclBrimCut', gh: 0.9 }, 'snap'], [12, { p: 'mclBrimCut', gh: 0.4 }], [26, { p: 'mclFall', gh: 0 }, 'sine']],
    hits: [{ f: 8, n: 4, box: [0, -160, 118, 150], dmg: 64, stun: 22, kb: [300, -160], akb: [260, -300], stop: 8, h: 'high', fx: 'mclCap', sfx: 'mclWood', big: 1 }],
    ev: [[8, 'mclBrimFx']],
  },
  JLD: {
    name: 'Palma de Húmus', s: 6, a: 14, r: 4, air: true, landLag: 8,
    anim: [[0, 'mclFall'], [4, 'mclHumusW', 'o'], [6, { p: 'mclHumus', gh: 0.7 }, 'snap'], [20, { p: 'mclHumus', gh: 0.4 }], [24, 'mclHumus']],
    impulse: [[6, 880, 130]],
    hits: [{ f: 6, n: 14, seg: MCL_ARM_F, pad: 22, dmg: 44, stun: 18, kb: [200, 0], akb: [160, 300], stop: 5, h: 'high', fx: 'mclPalm', sfx: 'mclPalm' }],
    ev: [[6, 'mclDiveFx']],
  },
  JHD: {
    name: 'Chapéu Fechado', s: 9, a: 8, r: 14, air: true, landLag: 10,
    anim: [[0, 'mclFall'], [5, { p: 'mclShutW', gh: 0.2 }, 'o'], [9, { p: 'mclShut', gh: 0.9 }, 'snap'], [17, { p: 'mclShut', gh: 0.4 }], [31, { p: 'mclFall', gh: 0 }, 'sine']],
    impulse: [[9, 820, 60]],
    hits: [{ f: 9, n: 8, box: [-64, -176, 144, 156], dmg: 66, stun: 22, kb: [240, -200], akb: [200, 820], gb: true, stop: 8, h: 'high', fx: 'mclCap', sfx: 'mclCapHeavy', big: 1 }],
    ev: [[5, 'mclPushFx'], [9, 'mclShutFx']],
  },
  JKD: {
    name: 'Pisada de Micélio', s: 6, a: 6, r: 14, air: true, landLag: 6, hitBounce: [190, 760],
    anim: [[0, 'mclFall'], [3, 'mclTreadW', 'o'], [6, { p: 'mclTread', gh: 0.6 }, 'snap'], [12, { p: 'mclTread', gh: 0.2 }], [26, { p: 'mclFall', gh: 0 }, 'sine']],
    impulse: [[6, 520, 60]],
    hits: [{ f: 6, n: 6, seg: MCL_LEG_HIP_F, pad: 22, dmg: 48, stun: 20, kb: [160, -120], akb: [140, 380], stop: 6, h: 'high', fx: 'mclRootHit', sfx: 'mclKick' }],
    ev: [[6, 'mclFootFx']],
  },
};
