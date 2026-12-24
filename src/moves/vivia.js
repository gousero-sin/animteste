// Golpes da Vívia (dados) — a mecânica O JARDIM DO PRINCÍPIO e a base: a palma de broto, o galho cruzado, as palmas de
// casca, o galho longo, a flor que abre, o chute de raiz, a rasteira de folha e os aéreos. Os outros ficam em
// vivia-plus.js (direções, aéreos de ↓, o combo neutro e as etapas 2), vivia-special.js (especiais, ↓ e ← pesado, supremo
// e IA), vivia-combos.js (sequências) e vivia-extra.js (o mundo MoveGo das vinhas, o gerente e o cadastro).
//
// MECÂNICA DE ASSINATURA — O JARDIM. Tudo é estado da simulação (determinístico), no próprio lutador, com o prefixo `viv`:
//  - F.vivPl: até 3 plantas (objetos simples): x, idade, vida, lado da curva da vinha (f), recargas e a vaga da vinha no
//    mundo. A idade decide o estágio: semente (0–89), broto (90–239), muda (240–419), árvore (420+). Com a Vívia a até
//    120 u a planta cresce 1,5×. A semente do Semear corre por baixo da terra até o ponto (tx) antes de começar a contar.
//  - Broto: espinhos (6 de dano que não mata, −15% no andar por 30 quadros, uma vez a cada 60). Muda e árvore: a VINHA,
//    6 elos num MoveGoWorld em F.vivW, chicoteia quem entra a 140 u (24 de dano, recarga 120). A árvore segura até 2
//    projéteis do rival na copa (o segundo a derruba para muda). Golpes e projéteis do rival arrancam (+6 de barra).
//  - Quem anda o mundo, faz crescer, espeta, chicoteia e testa os acertos é o gerente PROJ.vivMestre, em projStep, depois
//    dos dois slots (vivia-extra.js). Aqui ficam o estado, o plantio e os ganchos do lutador.
'use strict';

const VIV_MAX_PL = 3;
const VIV_SEED = 0, VIV_SPROUT = 1, VIV_SAPLING = 2, VIV_TREE = 3;
const VIV_AGE = [0, 90, 240, 420], VIV_PL_HP = [1, 30, 60, 100];
const VIV_CARE_R = 120, VIV_CARE_K = 1.5;
const VIV_THORN_DMG = 6, VIV_THORN_SLOW = 0.85, VIV_THORN_T = 30, VIV_THORN_CD = 60, VIV_THORN_R = 26;
const VIV_LASH_R = 140, VIV_LASH_DMG = 24, VIV_LASH_CD = 120;
const VIV_HOLD_MAX = 2, VIV_UPROOT_METER = 6;
const VIV_REGA_R = 300, VIV_REGA_AGE = 120, VIV_REGA_CD = 360;
const VIV_LACO_R = 260, VIV_LACO_STRETCH = 1.35, VIV_LACO_SLIP = 20, VIV_LACO_MAX = 90;
const VIV_SEED_V = 18, VIV_PL_GAP = 46;
const VIV_SOW = [90, 180, 270];
// o bônus do supremo por árvore viva
const VIV_X_TREE = 10, VIV_X_TREE_MAX = 30;

// linhas de juntas dos acertos
const VIV_ARM_F = ['sh', 'eF', 'hF'];
const VIV_ARM_B = ['sh', 'eB', 'hB'];
const VIV_LEG = ['kF', 'fF'];
const VIV_LEG_HIP = ['hip', 'kF', 'fF'];
const VIV_HEEL_HIP = ['hip', 'kB', 'fB'];
const VIV_KNEE = ['hip', 'kF'];
const VIV_BODY = ['hip', 'chest', 'neck', 'sh'];
// caixas fixas dos combos (relativas ao lutador, x para a frente)
const VIV_BOX = [0, -170, 170, 170], VIV_BOX_LOW = [0, -90, 170, 90], VIV_BOX_FIN = [0, -190, 200, 190];
// o chicote da ramagem do cabelo: alcança à frente, na altura do peito e da cabeça
const VIV_HAIR_BOX = [10, -170, 150, 96];

const vivLim = () => ARENA.half - ARENA.wallPad;
// o rival como estava no fim do quadro anterior (igual para os dois slots)
const vivFoe = O => histAt(O, 0) || O;
// o lado de um empate: com d exatamente 0 fica o lado de antes (o sgn do motor dá 1 no zero)
const vivSide = (d, fb) => (d > 0 ? 1 : d < 0 ? -1 : fb);

// ---------- estado ----------
function vivInit(M, F) {
  if (F.vivRound === M.round && F.vivPl) return;
  F.vivRound = M.round; F.vivCd = F.cd;
  F.vivPl = []; F.vivSeq = 0;
  F.vivW = typeof vivWorldMake === 'function' ? vivWorldMake() : null;
  // as vinhas: modo (0 parada, 1 chicote, 2 laço, 3 presa ao rival), quadros no modo, acertou, radar, lado do alvo
  F.vivVm = [0, 0, 0]; F.vivVt = [0, 0, 0]; F.vivVh = [0, 0, 0]; F.vivVr = [0, 0, 0]; F.vivVg = [1, 1, 1]; F.vivVon = [0, 0, 0];
  // o laço: vaga da vinha (-1 = ninguém preso), quadros, quadros esticado, deslocamento do ponto preso no rival
  F.vivBs = -1; F.vivBt = 0; F.vivBslip = 0; F.vivBflee = 0; F.vivBox = 0; F.vivBoy = 0;
  F.vivRegaCd = 0; F.vivBark = 0; F.vivManhaBonus = 0; F.vivLacoAt = -1;
  // contadores (relatório e IA)
  F.vivPlanted = 0; F.vivTreesGrown = 0; F.vivLashHits = 0; F.vivThorns = 0; F.vivUprooted = 0; F.vivFlorada = 0;
  F.vivLacos = 0; F.vivLacoHits = 0; F.vivLacoCombo = 0; F.vivHeld = 0;
}
const vivStageOf = age => (age >= VIV_AGE[3] ? VIV_TREE : age >= VIV_AGE[2] ? VIV_SAPLING : age >= VIV_AGE[1] ? VIV_SPROUT : VIV_SEED);
// a planta ainda correndo por baixo da terra (o Semear)
const vivTraveling = p => p.tx !== p.x;
// o jardim do round anterior. O startRound troca o F.cd por um objeto novo (Object.assign com o createFighter) e o vivInit só
// roda no primeiro passo do round: até lá o F.vivPl e as vinhas ainda são os velhos, e câmera, HUD e efeitos não os mostram.
// Com a partida à mão (HUD e efeitos) vale o número do round; sem ela (câmera), a troca do F.cd
const vivStale = (F, M) => (M ? F.vivRound !== M.round : F.vivCd !== F.cd);
function vivTrees(F) {
  let n = 0;
  if (F.vivPl) for (const p of F.vivPl) if (!vivTraveling(p) && p.st === VIV_TREE) n++;
  return n;
}
// a vaga livre da vinha no mundo (0 a 2)
function vivFreeSlot(F) {
  for (let s = 0; s < VIV_MAX_PL; s++) if (!F.vivPl.some(p => p.slot === s)) return s;
  return -1;
}
// nenhuma planta colada em outra: o ponto livre mais perto de x (x mesmo, ou a VIV_PL_GAP de alguma planta, primeiro do
// lado de onde ela veio); a planta que vai ser substituída não conta
function vivFreeX(F, x, lim, skip) {
  const free = c => Math.abs(c) <= lim && !F.vivPl.some(p => p !== skip && Math.abs(p.tx - c) < VIV_PL_GAP);
  if (free(x)) return x;
  let best = x, bd = Infinity;
  for (const q of F.vivPl) {
    if (q === skip) continue;
    for (const sd of [-F.face, F.face]) {
      const c = q.tx + sd * VIV_PL_GAP, d = Math.abs(c - x);
      if (d < bd && free(c)) { best = c; bd = d; }
    }
  }
  return best;
}
// planta uma semente em x (ou a faz correr de x0 até x por baixo da terra); a quarta substitui a mais velha
function vivPlant(M, F, x, x0, why) {
  vivInit(M, F);
  const lim = vivLim() - 16;
  let old = -1;
  if (F.vivPl.length >= VIV_MAX_PL) {
    old = 0;
    for (let i = 1; i < F.vivPl.length; i++) if (F.vivPl[i].id < F.vivPl[old].id) old = i;
  }
  x = vivFreeX(F, clamp(x, -lim, lim), lim, old >= 0 ? F.vivPl[old] : null);
  if (old >= 0) vivKillPlant(M, F, old, 'replace', null);
  const slot = vivFreeSlot(F);
  const p = {
    id: ++F.vivSeq, x: x0 === undefined || x0 === null ? x : clamp(x0, -lim, lim), tx: x, age: 0, st: VIV_SEED, hp: VIV_PL_HP[0],
    f: F.face, cd: 30, thorn: 0, held: 0, hitMv: -1, hitSlot: -1, slot, grown: 0,
  };
  F.vivPl.push(p);
  F.vivPlanted++;
  emit(M, 'vivPlant', F, { px: p.tx, x0: p.x, why: why || 'sd', id: p.id });
  return p;
}
function vivKillPlant(M, F, i, why, O) {
  const p = F.vivPl[i];
  if (!p) return;
  if (F.vivBs === p.slot && typeof vivUnbind === 'function') vivUnbind(M, F, why === 'replace' ? 'replace' : 'uproot');
  if (typeof vivVinePark === 'function' && F.vivW) vivVinePark(F, p.slot);
  F.vivPl.splice(i, 1);
  emit(M, why === 'replace' ? 'vivWither' : 'vivUproot', F, { px: p.x, st: p.st, id: p.id });
  if (O && why !== 'replace') { O.meter = Math.min(100, O.meter + VIV_UPROOT_METER); F.vivUprooted++; }
}
// a planta viva mais perto de x com estágio mínimo st e até maxD de distância (null = nenhuma)
function vivNearestPlant(F, x, st, maxD) {
  let best = null, bd = maxD;
  if (!F.vivPl) return null;
  for (const p of F.vivPl) {
    if (vivTraveling(p) || p.st < st) continue;
    const d = Math.abs(p.x - x);
    if (d <= bd) { bd = d; best = p; }
  }
  return best;
}

// ---------- ganchos ----------
function vivOnTick(M, F, O) {
  vivInit(M, F);
  if (typeof vivEnsureMestre === 'function' && !M.cine) vivEnsureMestre(M, F, O);
  if (F.vivRegaCd > 0) F.vivRegaCd--;
}
function vivOnStart(M, F, O, id) {
  vivInit(M, F);
  if (id === 'SB') F.vivBark = 0;
}
// a Casca: armadura de um golpe só (o segundo já entra)
function vivAfterState(M, F) {
  if (F.st === 'attack' && F.mv === 'SB' && F.vivBark) F.armorT = 0;
}
// o supremo: cada árvore viva soma ao golpe final (a conta entra pelo roteiro da cinemática, vivia-special.js)
function vivModHit(M, A, D, h) {
  return h;
}
function vivOnContact(M, A, D, r, h, p, P) {
  if (r !== 'hit' || !A.vivPl) return;
  // o laço que vira combo (a jogada assinatura): um golpe da Vívia acerta o rival preso
  if (!P && A.vivBs >= 0 && A.vivLacoAt >= 0 && M.frame - A.vivLacoAt < 120 && A.vivLacoCombo < A.vivLacoHits) A.vivLacoCombo++;
}
function vivOnDefend(M, D, A, r) {
  if (r === 'armor' && D.st === 'attack' && D.mv === 'SB') { D.vivBark = 1; emit(M, 'vivBarkCrack', D, { px: D.x, py: D.y - 90 }); }
}
Object.assign(VIV_DEF, { onTick: vivOnTick, onStart: vivOnStart, afterState: vivAfterState, modHit: vivModHit, onContact: vivOnContact, onDefend: vivOnDefend });

// ---------- ajudas de combo (segurar o rival enquanto ela trabalha em volta dele) ----------
function vivGoTo(F, tx, ty) {
  const lim = vivLim();
  tx = clamp(tx, -lim, lim); ty = Math.min(0, ty);
  F.vx = (tx - F.x) / DT;
  F.vy = (ty - F.y) / DT - statsOf(F).gravity * F.grav * DT;
}
// segura o rival num ponto do mundo (atordoado, sem deslizar); a base do lerp é o fim do quadro anterior
function vivHoldAt(O, x, y, k, anim) {
  const Q = vivFoe(O);
  if (O.st === 'hitstun') { setState(O, 'juggle'); O.stunT = 12; }
  O.x = lerp(Q.x, clamp(x, -vivLim(), vivLim()), k); O.y = Math.min(-2, lerp(Q.y, y, k));
  O.vx = 0; O.grav = 1; O.noPush = 1;
  O.vy = O.slot === 1 ? -statsOf(O).gravity * (O.st === 'juggle' ? 0.92 + O.juggle * 0.045 : 1) * DT : 0;
  O.stunT = Math.max(O.stunT, O.sf + 8);
  if (anim && O.anim !== anim) playAnim(O, anim);
}
const VIV_HELD_ST = new Set(['hitstun', 'juggle']);
const vivCanHold = (F, O) => (F.hitMask & 1) && VIV_HELD_ST.has(O.st) && O.hp > 0 && F.connected && F.confirmed;
function vivPin(M, F, O, f, f0, f1, anim) {
  if (f < f0 || f > f1 || !vivCanHold(F, O)) return false;
  const Q = vivFoe(O);
  if (Q.y < -2) { vivHoldAt(O, Q.x, Q.y, 0.4, 'airHit'); return true; }
  O.x = Q.x; O.vx = 0; O.noPush = 1;
  O.stunT = Math.max(O.stunT, O.sf + 8);
  if (anim && O.anim !== anim) playAnim(O, anim);
  if (f === f1) O.noPush = 0;
  return true;
}
function vivCarryAhead(F, O, gap, k) {
  O.x = lerp(vivFoe(O).x, clamp(F.x + F.face * gap, -vivLim(), vivLim()), k);
  O.vx = 0; O.noPush = 1;
  O.stunT = Math.max(O.stunT, O.sf + 8);
}

// ---------- poses de base ----------
Object.assign(VIV_DEF.poses, vivPoses({
  // a palma de broto: a palma da frente sai aberta na altura do peito
  vivPalmW: { hip: [-8, -80], ln: 2, hd: -2, hF: [18, -16], hB: [12, 16], fF: [38, 0], fB: [-44, 0] },
  vivPalm: { hip: [8, -76], ln: 14, hd: -8, hF: [62, -20], hB: [-12, 22], fF: [52, 0], fB: [-40, -2], aux: 0.8 },
  vivPalmEnd: { hip: [6, -78], ln: 10, hd: -6, hF: [46, -12], hB: [-10, 20], fF: [50, 0], fB: [-40, 0], aux: 0.5 },
  // o galho cruzado: a mão de trás cruza o corpo em diagonal
  vivCrossW: { hip: [-4, -78], ln: 4, hd: -2, hF: [30, -6], hB: [6, -14], fF: [38, 0], fB: [-44, 0] },
  vivCross: { hip: [12, -74], ln: 18, hd: -10, hF: [14, 8], hB: [58, -14], fF: [54, 0], fB: [-38, -4], aux: 0.8 },
  vivCrossEnd: { hip: [10, -76], ln: 14, hd: -8, hF: [18, 6], hB: [44, -4], fF: [52, 0], fB: [-38, -2] },
  // as palmas de casca: as duas mãos juntas empurram com o corpo inteiro, na altura do peito (o rosto fica livre acima)
  vivShoveW: { hip: [-12, -80], ln: -8, hd: 2, hF: [18, 4], hB: [10, 8], fF: [36, 0], fB: [-48, 0], glow: 0.3 },
  vivShove: { hip: [20, -72], ln: 18, hd: -14, hF: [60, 6], hB: [54, 14], fF: [64, 0], fB: [-38, -4], glow: 0.9, aux: 1 },
  vivShoveEnd: { hip: [16, -74], ln: 6, hd: -12, hF: [48, 16], hB: [42, 20], fF: [60, 0], fB: [-38, 0], aux: 0.6 },
  // o galho longo: o braço recolhe atrás e estoca reto, o corpo atrás dele
  vivBranchW: { hip: [-14, -78], ln: -6, hd: 2, hF: [-8, -4], hB: [16, -10], fF: [34, 0], fB: [-50, 0], glow: 0.2 },
  vivBranch: { hip: [24, -70], ln: 22, hd: -14, hF: [64, 0], hB: [-24, 14], fF: [74, 0], fB: [-36, -8], glow: 0.8, aux: 1 },
  vivBranchEnd: { hip: [20, -72], ln: 12, hd: -10, hF: [54, 6], hB: [-18, 14], fF: [70, 0], fB: [-36, 0] },
  // a flor que abre: agacha e as duas palmas sobem juntas
  vivBloomW: { hip: [-2, -56], ln: 22, hd: -2, hF: [26, 30], hB: [16, 32], fF: [40, 0], fB: [-40, 0], glow: 0.3 },
  vivBloom: { hip: [8, -92], ln: -6, hd: -18, hF: [30, -58], hB: [18, -60], fF: [40, 0], fB: [-30, -6], glow: 1, aux: 1 },
  vivBloomTop: { hip: [4, -92], ln: -10, hd: -20, hF: [22, -60], hB: [10, -60], fF: [38, 0], fB: [-26, -10], glow: 0.6, aux: 1 },
  // o chute de raiz: reto, o vestido abre em leque
  vivKickW: { hip: [-8, -82], ln: 2, hd: -4, hF: [32, 4], hB: [-22, 8], fF: [22, -30], fB: [-30, 0] },
  vivKick: { hip: [6, -84], ln: -16, hd: 2, hF: [36, 8], hB: [-34, -2], fF: [86, -50], fB: [-28, 0], aux: 0.8 },
  vivKickEnd: { hip: [8, -82], ln: -6, hd: -2, hF: [32, 4], hB: [-30, 4], fF: [58, -18], fB: [-30, 0] },
  // a rasteira de folha
  vivSweepW: { hip: [-6, -54], ln: 22, hd: -6, hF: [34, 16], hB: [-12, 22], fF: [36, 0], fB: [-42, 0] },
  vivSweep: { hip: [6, -36], ln: 36, hd: -10, hF: [36, 28], hB: [-26, 12], fF: [98, -4], fB: [-30, 0], aux: 0.8 },
  // no ar
  vivAirPalmW: { hip: [0, -90], ln: 4, hd: -4, hF: [14, -22], hB: [-24, 6], fF: [22, -38], fB: [-10, -22] },
  vivAirPalm: { hip: [0, -88], ln: 22, hd: -10, hF: [58, 14], hB: [-30, 8], fF: [24, -36], fB: [-12, -16], aux: 0.8 },
  vivAirKneeW: { hip: [0, -92], ln: 10, hd: -2, hF: [26, -16], hB: [-26, -4], fF: [6, -46], fB: [-16, -30] },
  vivAirKnee: { hip: [0, -88], ln: -10, hd: 2, hF: [22, -20], hB: [-30, -8], fF: [46, -52], fB: [-20, -28] },
  vivAirFruitW: { hip: [0, -92], ln: -20, hd: 14, hF: [12, -58], hB: [4, -56], fF: [20, -36], fB: [-14, -22], glow: 0.3 },
  vivAirFruit: { hip: [0, -88], ln: 40, hd: -14, hF: [52, 30], hB: [46, 34], fF: [-20, -46], fB: [-36, -32], glow: 0.8, aux: 1 },
}));

MOVES.vivia = {
  L1: {
    name: 'Ponta de Broto', s: 5, a: 3, r: 12,
    anim: [[0, 'ready'], [3, 'vivPalmW', 'o'], [5, { p: 'vivPalm' }, 'snap'], [8, 'vivPalm'], [12, 'vivPalmEnd', 'o'], [20, 'ready', 'sine']],
    vel: [[0, 0], [2, 240], [6, 0]],
    hits: [{ f: 5, n: 3, seg: VIV_ARM_F, pad: 18, dmg: 32, stun: 18, bstun: 11, kb: [210, 0], stop: 5, h: 'mid', fx: 'vivLeaf', sfx: 'vivSnap' }],
    ev: [[5, 'vivPalmFx']],
    cancel: ['L2', 'K', 'HF', 'HU', 'S', 'X'], cw: [5, 15],
  },
  L2: {
    name: 'Galho Cruzado', s: 6, a: 3, r: 13,
    anim: [[0, 'vivPalm'], [3, { p: 'vivCrossW' }, 'o'], [6, { p: 'vivCross' }, 'snap'], [9, 'vivCross'], [13, 'vivCrossEnd', 'o'], [22, 'ready', 'sine']],
    vel: [[0, 0], [3, 260], [7, 0]],
    hits: [{ f: 6, n: 3, seg: VIV_ARM_B, pad: 20, dmg: 34, stun: 21, bstun: 12, kb: [240, 0], stop: 5, h: 'mid', fx: 'vivLeaf', sfx: 'vivSnap' }],
    ev: [[6, 'vivPalmFx']],
    cancel: ['H', 'HF', 'HU', 'K', 'S', 'X'], cw: [6, 16],
  },
  // as palmas de casca: a casca cobre os antebraços e as duas mãos empurram juntas
  H: {
    name: 'Palmas de Casca', s: 10, a: 4, r: 20,
    anim: [[0, 'ready'], [5, { p: 'vivShoveW' }, 'o'], [9, { p: 'vivShoveW', hip: [-14, -82] }, 'sine'], [10, { p: 'vivShove' }, 'snap'], [14, 'vivShove'], [22, 'vivShoveEnd', 'o'], [34, 'ready', 'sine']],
    vel: [[0, 0], [8, -30], [9, 460], [13, 100], [16, 0]],
    hits: [{ f: 10, n: 4, seg: [VIV_ARM_F, VIV_ARM_B], pad: 24, dmg: 76, stun: 26, bstun: 17, kb: [500, 0], stop: 9, h: 'mid', fx: 'vivBark', sfx: 'vivWood', big: 1, chip: 5 }],
    ev: [[5, 'vivBarkFx'], [10, 'vivShoveFx']],
    cancel: ['S', 'X'], cw: [10, 28],
  },
  // o galho longo: o braço vira galho e estoca longe
  HF: {
    name: 'Galho Longo', s: 12, a: 4, r: 20,
    anim: [[0, 'ready'], [6, { p: 'vivBranchW' }, 'o'], [11, { p: 'vivBranchW', hip: [-18, -76] }], [12, { p: 'vivBranch' }, 'snap'], [16, 'vivBranch'], [24, 'vivBranchEnd', 'o'], [36, 'ready', 'sine']],
    vel: [[0, 0], [10, 0], [11, 760], [16, 300], [20, 0]],
    hits: [{ f: 12, n: 4, seg: VIV_ARM_F, pad: 30, dmg: 74, stun: 28, bstun: 16, kb: [620, 0], stop: 9, h: 'mid', fx: 'vivBark', sfx: 'vivWood', big: 1, chip: 5 }],
    ev: [[9, 'vivBranchFx']],
    cancel: ['S', 'X'], cw: [12, 30],
  },
  // a flor que abre: as palmas sobem juntas e a flor abre acima — lança
  HU: {
    name: 'Flor que Abre', s: 9, a: 5, r: 22,
    anim: [[0, 'ready'], [4, { p: 'vivBloomW' }, 'o'], [9, { p: 'vivBloom' }, 'snap'], [12, 'vivBloomTop'], [15, { p: 'vivBloomTop' }], [25, { p: 'vivFall' }, 'o'], [36, 'ready', 'sine']],
    vel: [[0, 0], [4, 320], [9, 60], [11, 0]],
    hits: [{ f: 9, n: 5, seg: [VIV_ARM_F, VIV_ARM_B], pad: 26, dmg: 72, stun: 34, bstun: 14, kb: [60, -1050], akb: [60, -1000], stop: 8, h: 'mid', fx: 'vivBloom', sfx: 'vivRustle', big: 1, jp: 0 }],
    ev: [[9, 'vivBloomFx']],
    jc: true, cancel: ['S', 'X'], cw: [9, 26],
  },
  K: {
    name: 'Chute de Raiz', s: 8, a: 4, r: 14,
    anim: [[0, 'ready'], [4, 'vivKickW', 'o'], [8, { p: 'vivKick' }, 'o'], [12, 'vivKick'], [17, { p: 'vivKickEnd' }, 'o'], [26, 'ready', 'sine']],
    vel: [[0, 0], [3, 360], [8, 90], [10, 0]],
    hits: [{ f: 8, n: 4, seg: VIV_LEG_HIP, pad: 22, dmg: 50, stun: 19, bstun: 13, kb: [400, 0], stop: 6, h: 'mid', fx: 'vivLeaf', sfx: 'vivThud' }],
    ev: [[8, 'vivKickFx']],
    cancel: ['H', 'HF', 'HU', 'S', 'X'], cw: [8, 20],
  },
  KD: {
    name: 'Rasteira de Folha', s: 8, a: 5, r: 20,
    anim: [[0, 'ready'], [4, 'vivSweepW', 'o'], [8, { p: 'vivSweep' }, 'snap'], [13, 'vivSweep'], [21, 'vivSweepW', 'o'], [33, 'ready', 'sine']],
    vel: [[0, 0], [4, 170], [8, 0]],
    hits: [{ f: 8, n: 5, seg: VIV_LEG, pad: 20, dmg: 52, stun: 20, bstun: 12, kb: [200, 0], kd: true, stop: 6, h: 'low', fx: 'vivLeaf', sfx: 'vivRustle' }],
    ev: [[8, 'vivSweepFx']],
    cancel: ['S', 'X'], cw: [8, 22],
  },
  JL: {
    name: 'Folha Caindo', s: 5, a: 4, r: 11, air: true, landLag: 5,
    anim: [[0, 'vivFall'], [3, 'vivAirPalmW', 'o'], [5, { p: 'vivAirPalm' }, 'snap'], [9, { p: 'vivAirPalm' }], [20, { p: 'vivFall' }, 'sine']],
    hits: [{ f: 5, n: 4, seg: VIV_ARM_F, pad: 22, dmg: 34, stun: 18, kb: [220, -180], akb: [200, -320], stop: 5, h: 'high', fx: 'vivLeaf', sfx: 'vivSnap' }],
    ev: [[5, 'vivPalmFx']],
    cancel: ['JK', 'JH', 'JS'], cw: [5, 16],
  },
  JK: {
    name: 'Joelho de Raiz', s: 6, a: 5, r: 12, air: true, landLag: 5,
    anim: [[0, 'vivFall'], [3, 'vivAirKneeW', 'o'], [6, { p: 'vivAirKnee' }, 'snap'], [11, { p: 'vivAirKnee' }], [23, { p: 'vivFall' }, 'sine']],
    hits: [{ f: 6, n: 5, seg: [VIV_KNEE], pad: 26, dmg: 46, stun: 20, kb: [320, -120], akb: [300, -320], stop: 6, h: 'high', fx: 'vivLeaf', sfx: 'vivThud' }],
    ev: [[6, 'vivKickFx']],
    cancel: ['JH', 'JS'], cw: [6, 17],
  },
  JH: {
    name: 'Fruto que Cai', s: 9, a: 5, r: 16, air: true, landLag: 9,
    anim: [[0, 'vivFall'], [4, { p: 'vivAirFruitW' }, 'o'], [9, { p: 'vivAirFruit' }, 'snap'], [14, 'vivAirFruit'], [30, { p: 'vivFall' }, 'sine']],
    hits: [{ f: 9, n: 5, seg: [VIV_ARM_F, VIV_ARM_B], pad: 26, dmg: 68, stun: 24, kb: [260, 420], akb: [220, 520], stop: 8, h: 'high', fx: 'vivBark', sfx: 'vivWood', big: 1 }],
    ev: [[9, 'vivShoveFx']],
    cancel: ['JS'], cw: [9, 22],
  },
};
