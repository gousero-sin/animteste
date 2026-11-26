// Golpes do Ipupiara (dados) — a base: a mão espalmada, o dorso da mão, o braço comprido, o empurrão de peito, o
// arremesso de ombro, o joelho de foca, a rasteira lisa e os aéreos. Os outros ficam em ipu-plus.js (direções, aéreos
// de ↓ e o combo neutro), ipu-special.js (especiais, agarrões, supremo e IA) e ipu-combos.js (sequências).
//
// MECÂNICA DE ASSINATURA — O AFOGAMENTO. Tudo é estado da simulação (determinístico), guardado no Ipupiara, prefixo `ipu`:
//  - AR DO RIVAL (F.ipuAir, 100 no começo do round) e BOLHA (F.ipuBubT, quadros que faltam). Dois Ipupiaras: cada um
//    guarda o Ar do outro.
//  - QUEM PÕE A BOLHA: agarrão (240 quadros), Golfada (150), golpe marcado com `bub` (90). Bolha nova renova o tempo,
//    não acumula. Fôlego Fundo completo: a próxima bolha drena o dobro até estourar.
//  - COM BOLHA o Ar desce 14 por segundo (28 com o Fôlego Fundo). A bolha estoura quando o tempo acaba, quando o rival
//    acerta o Ipupiara (qualquer golpe que tire vida dele) ou quando o rival usa o supremo.
//  - SEM BOLHA, depois de 60 quadros, o Ar volta 9 por segundo.
//  - AR EM 40 OU MENOS: a estamina de defesa do rival volta 40% mais devagar (FALTA DE AR).
//  - AR EM ZERO: AFOGADO. A bolha estoura e o rival fica tonto por 100 quadros (o estado da quebra de guarda, `gbreak`,
//    com a animação ipuDrowned) assim que estiver de pé; o Ar volta a 60 e ele fica 180 quadros sem receber bolha.
//  - O Afogamento não tira vida: quem tira é o agarrão que vem depois. Também não mexe na estamina de defesa do rival:
//    a quebra de guarda do motor devolve 60 ao sair, e o Ipupiara devolve o que o rival tinha (com a recuperação natural).
//  - TROCA (os dois acertam no mesmo quadro): o golpe que acerta o Ipupiara vence, nos dois slots. A bolha que ele poria
//    nesse quadro não entra, e a que já estava estoura. A ordem fixa do motor (slot 0 primeiro) não decide nada: a bolha
//    de golpe (e da Golfada) fica pendente no quadro do acerto e só entra no próximo passo dele, quando os dois contatos
//    do quadro já foram resolvidos. Nada do estado (Fôlego Fundo, espera do Ar) nem dos eventos muda antes disso.
'use strict';

const IPU_AIR_MAX = 100;
const IPU_DRAIN = 14, IPU_DRAIN_DEEP = 28;   // Ar por segundo com bolha (normal e com o Fôlego Fundo)
const IPU_REGEN = 9, IPU_REGEN_WAIT = 60;     // Ar por segundo sem bolha, depois de 60 quadros
const IPU_LOW = 40, IPU_LOW_OFF = 45;         // falta de ar (e a volta, com folga para o aviso não piscar)
const IPU_STAM_K = 0.4;                       // a estamina de defesa volta 40% mais devagar
const IPU_DROWN_STUN = 100, IPU_DROWN_AIR = 60, IPU_LOCK = 180;
const IPU_BUB_GRAB = 240, IPU_BUB_GLOB = 150, IPU_BUB_HIT = 90;
const IPU_INHALE_F = 50;                      // quadros do Fôlego Fundo
// onde o afogamento pode entrar: de pé, fora de atordoamento e de cinemática
const IPU_DROWN_OK = new Set(['idle', 'walk', 'run', 'dash', 'backdash', 'brake', 'land', 'block', 'blockstun', 'attack', 'parry', 'prejump']);
const IPU_HELD_ST = new Set(['hitstun', 'juggle']);
const IPU_FREE_ST = new Set(['idle', 'walk', 'run', 'block', 'land', 'brake']);

const IPU_HAND = ['sh', 'eF', 'hF'];
const IPU_PALM = ['eF', 'hF'];
const IPU_BACKHAND = ['sh', 'eB', 'hB'];
const IPU_ARMS = [IPU_HAND, IPU_BACKHAND];
const IPU_BODY = ['hip', 'chest', 'neck'];
const IPU_CHEST = ['chest', 'neck', 'head'];
const IPU_KNEE = ['hip', 'kF'];
const IPU_LEG = ['hip', 'kF', 'fF'];
const IPU_HEEL = ['hip', 'kB', 'fB'];
const IPU_LEGS = [IPU_LEG, IPU_HEEL];

const ipuLim = () => ARENA.half - ARENA.wallPad;
const ipuFoe = (M, F) => M.fighters[1 - F.slot];

// ---------- estado ----------
function ipuInit(M, F) {
  if (F.ipuRound === M.round) return;
  F.ipuRound = M.round;
  F.ipuAir = IPU_AIR_MAX; F.ipuBubT = 0; F.ipuBubMax = 0; F.ipuDryT = 0; F.ipuLock = 0;
  F.ipuDeep = 0; F.ipuBubDeep = 0; F.ipuDrownP = 0; F.ipuLowOn = 0; F.ipuStam = -1; F.ipuDenyT = 0;
  F.ipuHitF = -1; F.ipuStamKeep = -1; F.ipuPend = null;
}
// o estado como a apresentação deve ver: no primeiro quadro de um round novo (antes do onTick zerar), o que sobrou do
// round anterior não aparece — a HUD e a bolha leem um estado limpo. Só leitura.
const IPU_FRESH = Object.freeze({ ipuAir: IPU_AIR_MAX, ipuBubT: 0, ipuBubMax: 0, ipuBubDeep: 0, ipuDeep: 0, ipuDrownP: 0, ipuLock: 0 });
// A bolha pendente (do acerto deste quadro, que entra no próximo passo) já aparece, a não ser que seja troca — depois do
// passo de combate isso já está decidido nos dois slots.
function ipuSeen(M, F) {
  if (F.ipuRound !== M.round) return IPU_FRESH;
  const p = F.ipuPend;
  if (!p || F.ipuHitF === p.f || F.ipuLock > 0 || F.ipuDrownP) return F;
  const t = Math.max(F.ipuBubT, p.t);
  return Object.assign({}, F, { ipuBubT: t, ipuBubMax: t, ipuBubDeep: F.ipuBubDeep || F.ipuDeep, ipuDeep: 0 });
}
// a bolha estoura (o tempo acabou, o rival bateu nele, o rival usou o supremo, ou o Ar acabou)
function ipuPop(M, F, why) {
  if (!(F.ipuBubT > 0)) return;
  F.ipuBubT = 0; F.ipuBubDeep = 0; F.ipuDryT = 0;
  emit(M, 'ipuBubblePop', ipuFoe(M, F), { why, by: F.slot, air: Math.round(F.ipuAir) });
}
// põe (ou renova) a bolha na cabeça do rival: não acumula, e não entra nos 180 quadros depois de um afogamento.
// A do agarrão entra na hora (agarrão não troca); a de golpe fica pendente até o próximo passo (ver TROCA no topo).
function ipuBubble(M, F, O, t, why) {
  ipuInit(M, F);
  if (!O || O.hp <= 0) return false;
  if (why === 'grab') return ipuBubbleSet(M, F, O, t, why);
  const p = F.ipuPend;
  F.ipuPend = { t: p && p.f === M.frame ? Math.max(p.t, t) : t, why, f: M.frame };
  return true;
}
function ipuBubbleSet(M, F, O, t, why) {
  if (F.ipuLock > 0 || F.ipuDrownP) { emit(M, 'ipuNoBubble', O, { by: F.slot, lock: F.ipuLock }); return false; }
  const renew = F.ipuBubT > 0;
  F.ipuBubT = Math.max(F.ipuBubT, t); F.ipuBubMax = F.ipuBubT; F.ipuDryT = 0;
  if (F.ipuDeep) { F.ipuBubDeep = 1; F.ipuDeep = 0; }
  emit(M, 'ipuBubbleOn', O, { t: F.ipuBubT, why, renew, deep: F.ipuBubDeep, by: F.slot });
  return true;
}
// a bolha pendente entra agora — ou não entra, se ele apanhou no mesmo quadro do acerto (troca)
function ipuPendStep(M, F, O) {
  const p = F.ipuPend;
  if (!p) return;
  F.ipuPend = null;
  if (!O || O.hp <= 0) return;
  if (F.ipuHitF === p.f) { emit(M, 'ipuNoBubble', O, { by: F.slot, trade: 1 }); return; }
  ipuBubbleSet(M, F, O, p.t, p.why);
}
// afogado: tonto no estado da quebra de guarda (sem estado novo), a bolha já estourou
function ipuCanDrown(O) { return O.hp > 0 && O.y >= -1 && IPU_DROWN_OK.has(O.st); }
function ipuDrown(M, F, O) {
  O.mv = null; O.vx = 0; O.inv = 0; O.stunT = IPU_DROWN_STUN;
  F.ipuStamKeep = O.stamina;
  go(O, 'gbreak', 'ipuDrowned');
  F.ipuAir = IPU_DROWN_AIR; F.ipuLock = IPU_LOCK; F.ipuDrownP = 0; F.ipuDryT = 0; F.ipuLowOn = 0;
  emit(M, 'ipuDrown', O, { by: F.slot, t: IPU_DROWN_STUN });
}
// rival que usa o supremo estoura a bolha
function ipuFoeSuper(M, O) {
  if (O.st === 'cine') return true;
  const mv = O.st === 'attack' ? moveOf(O) : null;
  return !!(mv && mv.super);
}
// o Ar: desce com bolha, volta sem ela; em zero, afoga
function ipuAirStep(M, F, O) {
  if (F.ipuBubT > 0) {
    F.ipuAir = Math.max(0, F.ipuAir - (F.ipuBubDeep ? IPU_DRAIN_DEEP : IPU_DRAIN) * DT);
    if (F.ipuAir <= 0) { ipuPop(M, F, 'drown'); F.ipuDrownP = 1; emit(M, 'ipuAirOut', O, { by: F.slot }); }
    else if (F.ipuBubT === 1) ipuPop(M, F, 'time');
    else F.ipuBubT--;
    return;
  }
  F.ipuDryT++;
  if (F.ipuDryT > IPU_REGEN_WAIT && !F.ipuDrownP) F.ipuAir = Math.min(IPU_AIR_MAX, F.ipuAir + IPU_REGEN * DT);
}
// falta de ar: a estamina que o rival recupera neste quadro volta 40% menor (só a recuperação natural, nunca o aparo)
function ipuStamStep(F, O) {
  if (F.ipuAir <= IPU_LOW && F.ipuStam >= 0) {
    const d = O.stamina - F.ipuStam;
    if (d > 0 && d <= 0.46) O.stamina -= d * IPU_STAM_K;
  }
  F.ipuStam = O.stamina;
}
// a quebra de guarda do motor põe a estamina em 60 quando acaba: o afogamento não deve tirar nem dar defesa, então o
// Ipupiara guarda o valor do rival (que segue a recuperação natural) e o devolve quando ele sai da tontura
function ipuKeepStam(F, O) {
  if (F.ipuStamKeep < 0) return;
  if (O.st === 'gbreak' && O.anim === 'ipuDrowned') { F.ipuStamKeep = O.stamina; return; }
  O.stamina = F.ipuStamKeep; F.ipuStam = O.stamina; F.ipuStamKeep = -1;
}
function ipuLowStep(M, F, O) {
  if (!F.ipuLowOn && F.ipuAir <= IPU_LOW) { F.ipuLowOn = 1; emit(M, 'ipuAirLow', O, { by: F.slot, air: Math.round(F.ipuAir) }); }
  else if (F.ipuLowOn && F.ipuAir > IPU_LOW_OFF) F.ipuLowOn = 0;
}

// ---------- passo por quadro ----------
function ipuOnTick(M, F, O) {
  ipuInit(M, F);
  if (F.ipuDenyT > 0) F.ipuDenyT--;
  if (M.phase !== 'fight' || !O) return;
  ipuPendStep(M, F, O);
  if (F.ipuLock > 0) F.ipuLock--;
  if (F.ipuBubT > 0 && ipuFoeSuper(M, O)) ipuPop(M, F, 'super');
  ipuAirStep(M, F, O);
  if (F.ipuDrownP && ipuCanDrown(O)) ipuDrown(M, F, O);
  ipuKeepStam(F, O);
  ipuLowStep(M, F, O);
  ipuStamStep(F, O);
  ipuDenyCheck(M, F);
}
// a marca `bub` no golpe (e a Golfada) põe a bolha quando acerta
function ipuOnContact(M, A, D, r, h, p, P) {
  if (r === 'hit' && h && h.bub && D.hp > 0) ipuBubble(M, A, D, h.bub, P ? 'glob' : 'hit');
}
// qualquer golpe que tire vida dele estoura a bolha: acerto, armadura e também o desgaste da defesa (chip). Guarda o
// quadro do acerto para a troca dar o mesmo resultado nos dois slots.
function ipuOnDefend(M, D, A, r, h) {
  ipuInit(M, D);
  const hurt = r === 'hit' || r === 'armor' || (r === 'block' && h && h.chip > 0);
  if (!hurt) return;
  // pendente de um quadro anterior (o passo dele não veio: tempo lento) entra antes, e então estoura como antes
  if (D.ipuPend && D.ipuPend.f < M.frame) ipuPendStep(M, D, A);
  D.ipuHitF = M.frame;
  if (D.ipuBubT > 0) ipuPop(M, D, r === 'block' ? 'chip' : 'hit');
}
// o agarrão não EMPURRA: o tranco de um acerto comum (para longe, forte) joga o corpo mole da vítima de cinemática na
// horizontal por uns 20 quadros e o abraço vira um rival deitado no ar. Aqui a direção do acerto é um puxão curto
// para dentro do abraço. O empurrão dos agarrões é zero, então só a apresentação sente a direção.
const IPU_GRAB_TUG = 0.12;
function ipuModHit(M, A, D, h) {
  if (!h.grab) return h;
  return Object.assign({}, h, { dir: -(sgn(D.x - A.x) || A.face) * IPU_GRAB_TUG });
}
function ipuCanStart(M, F, id) {
  ipuInit(M, F);
  // Fôlego Fundo já guardado (ou drenando): não inspira de novo
  if (id === 'SB' && (F.ipuDeep || F.ipuBubDeep)) return false;
  return true;
}
// a recusa: ← + especial com o fôlego já guardado avisa e come o toque (não vira Golfada)
function ipuDenyCheck(M, F) {
  if (F.ipuDenyT > 0 || !(F.ipuDeep || F.ipuBubDeep) || !IPU_FREE_ST.has(F.st)) return;
  if (!held(F, backBit(F)) || !pressed(M, F, IN.SPECIAL, 1)) return;
  F.ipuDenyT = 24;
  consume(M, F, IN.SPECIAL);
  emit(M, 'ipuDeepFull', F, { deep: F.ipuDeep, draining: F.ipuBubDeep });
}
Object.assign(CHAR_DEFS.ipu, { onTick: ipuOnTick, onContact: ipuOnContact, onDefend: ipuOnDefend, canStart: ipuCanStart, modHit: ipuModHit });

// ---------- ajudas dos roteiros ----------
// leva o Ipupiara até (tx, ty) neste quadro, compensando a gravidade
function ipuGoTo(F, tx, ty) {
  const lim = ipuLim();
  tx = clamp(tx, -lim, lim); ty = Math.min(0, ty);
  F.vx = (tx - F.x) / DT;
  F.vy = (ty - F.y) / DT - statsOf(F).gravity * F.grav * DT;
}
// segura o rival num ponto do mundo (no ar ou rente ao chão), atordoado
function ipuHoldAt(O, x, y, k, anim) {
  if (O.st === 'hitstun') { setState(O, 'juggle'); O.stunT = 12; }
  O.x = lerp(O.x, clamp(x, -ipuLim(), ipuLim()), k); O.y = Math.min(-2, lerp(O.y, y, k));
  O.vx = 0; O.vy = 0; O.grav = 1; O.noPush = 1;
  O.stunT = Math.max(O.stunT, O.sf + 8);
  if (anim && O.anim !== anim) playAnim(O, anim);
}
// segura o rival de pé onde está (atordoado e sem deslizar)
function ipuPin(O, anim, x) {
  if (O.y < -2) { ipuHoldAt(O, x !== undefined ? x : O.x, O.y, 0.4, anim || 'airHit'); return; }
  O.vx = 0; O.noPush = 1;
  if (x !== undefined) O.x = lerp(O.x, clamp(x, -ipuLim(), ipuLim()), 0.5);
  O.stunT = Math.max(O.stunT, O.sf + 8);
  if (anim && O.anim !== anim) playAnim(O, anim);
}
// pode segurar: o primeiro acerto entrou e o rival ainda está atordoado
const ipuCanHold = (F, O) => (F.hitMask & 1) && IPU_HELD_ST.has(O.st) && O.hp > 0;
const ipuFaceO = (F, O) => { F.face = sgn(O.x - F.x) || F.face; };

// ---------- poses de base ----------
Object.assign(CHAR_DEFS.ipu.poses, ipuPoses({
  // mão espalmada: a palma enorme recua ao ombro e bate reta, de chapa
  ipuSlapW: { hip: [-6, -66], ln: 10, hd: -2, hF: [10, 2], hB: [-6, 50], fF: [30, 0], fB: [-34, 0] },
  ipuSlap: { hip: [12, -64], ln: 26, hd: -10, hF: [62, -2], hB: [-12, 48], fF: [48, 0], fB: [-32, -2] },
  ipuSlapEnd: { hip: [8, -64], ln: 22, hd: -8, hF: [50, 16], hB: [-10, 52], fF: [44, 0], fB: [-32, 0] },
  // dorso da mão: volta de fora para dentro, as costas da mão na frente
  ipuBackW: { hip: [-4, -66], ln: 14, hd: -4, hF: [-14, 6], hB: [-16, 48], fF: [32, 0], fB: [-34, 0] },
  ipuBack: { hip: [14, -64], ln: 28, hd: -12, hF: [58, -16], hB: [-6, 46], fF: [50, 0], fB: [-32, 0] },
  // braço comprido: o braço vai longe para trás e por cima e desce inteiro na frente
  ipuLongW: { hip: [-14, -70], ln: -14, hd: 8, hF: [-30, -50], hB: [-24, 30], fF: [30, 0], fB: [-38, 0] },
  ipuLong: { hip: [16, -60], ln: 40, hd: -16, hF: [58, 24], hB: [-20, 46], fF: [56, 0], fB: [-34, -4], pl: 18, pa: 30 },
  ipuLongEnd: { hip: [12, -58], ln: 42, hd: -10, hF: [40, 50], hB: [-18, 50], fF: [52, 0], fB: [-36, 0] },
  // empurrão de peito: encolhe e bate com o barril inteiro
  ipuChestW: { hip: [-16, -60], ln: -6, hd: 10, hF: [20, 20], hB: [14, 26], fF: [26, 0], fB: [-48, 0] },
  ipuChest: { hip: [26, -66], ln: 30, hd: -18, hF: [46, -8], hB: [40, 0], fF: [70, 0], fB: [-30, -10], glow: 0.3 },
  ipuChestEnd: { hip: [22, -64], ln: 22, hd: -10, hF: [44, 20], hB: [30, 30], fF: [66, 0], fB: [-34, 0] },
  // arremesso de ombro: abaixa, encaixa o ombro por baixo e levanta tudo
  ipuShoulderW: { hip: [-4, -46], ln: 40, hd: -12, hF: [30, 40], hB: [-20, 40], fF: [36, 0], fB: [-38, 0] },
  ipuShoulder: { hip: [10, -82], ln: -10, hd: -22, hF: [40, -50], hB: [-30, -24], fF: [36, -4], fB: [-30, -12] },
  ipuShoulderTop: { hip: [6, -86], ln: -16, hd: -26, hF: [26, -58], hB: [-34, -30], fF: [30, -10], fB: [-26, -16] },
  // joelho de foca: o joelho sobe curto e pesado, a barriga junto
  ipuKneeW: { hip: [-6, -66], ln: 10, hd: -4, hF: [30, 40], hB: [-24, 44], fF: [26, 0], fB: [-34, 0] },
  ipuKnee: { hip: [8, -74], ln: -6, hd: -8, hF: [40, 30], hB: [-30, 34], fF: [52, -50], fB: [-30, 0] },
  ipuKneeEnd: { hip: [6, -70], ln: 4, hd: -6, hF: [34, 40], hB: [-26, 42], fF: [40, -22], fB: [-30, 0] },
  // rasteira lisa: escorrega de lado no chão molhado, a perna varrendo
  ipuSlideW: { hip: [-6, -52], ln: 26, hd: -8, hF: [40, 40], hB: [-24, 40], fF: [34, 0], fB: [-40, 0] },
  ipuSlide: { hip: [10, -32], ln: -30, hd: -10, hF: [26, 34], hB: [-40, 30], fF: [96, -4], fB: [30, 0] },
  // no ar
  ipuAirPalmW: { hip: [0, -86], ln: 6, hd: -4, hF: [14, -10], hB: [-30, 10], fF: [20, -32], fB: [-12, -18] },
  ipuAirPalm: { hip: [0, -84], ln: 26, hd: -10, hF: [60, 14], hB: [-30, 18], fF: [24, -30], fB: [-14, -12] },
  ipuAirFeetW: { hip: [0, -86], ln: 20, hd: 4, hF: [34, -10], hB: [-30, -6], fF: [10, -50], fB: [0, -46] },
  ipuAirFeet: { hip: [0, -84], ln: -30, hd: 6, hF: [24, -20], hB: [-34, -14], fF: [80, -36], fB: [70, -26] },
  ipuAirFistsW: { hip: [0, -88], ln: -16, hd: 10, hF: [10, -60], hB: [-4, -58], fF: [20, -32], fB: [-12, -20] },
  ipuAirFists: { hip: [0, -84], ln: 40, hd: -14, hF: [50, 40], hB: [40, 44], fF: [20, -36], fB: [-18, -22], glow: 0.4 },
}));

MOVES.ipu = {
  L1: {
    name: 'Mão Espalmada', s: 6, a: 3, r: 12,
    anim: [[0, 'ready'], [3, 'ipuSlapW', 'o'], [6, { p: 'ipuSlap', gh: 0.3 }, 'snap'], [9, 'ipuSlap'], [14, 'ipuSlapEnd', 'o'], [21, 'ready', 'sine']],
    vel: [[0, 0], [3, 220], [7, 0]],
    hits: [{ f: 6, n: 3, seg: IPU_HAND, pad: 22, dmg: 39, stun: 19, bstun: 11, kb: [200, 0], stop: 5, h: 'mid', fx: 'ipuSlap', sfx: 'ipuSlap' }],
    ev: [[6, 'ipuSlapFx']],
    cancel: ['L2', 'K', 'HF', 'HU', 'S', 'X'], cw: [6, 16],
  },
  L2: {
    name: 'Dorso da Mão', s: 6, a: 3, r: 14,
    anim: [[0, 'ipuSlap'], [3, { p: 'ipuBackW', gh: 0.2 }, 'o'], [6, { p: 'ipuBack', gh: 0.5 }, 'snap'], [9, 'ipuBack'], [15, 'ipuSlapEnd', 'o'], [23, 'ready', 'sine']],
    vel: [[0, 0], [3, 240], [7, 0]],
    hits: [{ f: 6, n: 3, seg: IPU_HAND, pad: 22, dmg: 39, stun: 21, bstun: 12, kb: [230, 0], stop: 5, h: 'mid', fx: 'ipuSlap', sfx: 'ipuSlap' }],
    ev: [[6, 'ipuSlapFx']],
    cancel: ['H', 'HF', 'HU', 'K', 'S', 'X'], cw: [6, 17],
  },
  // o braço vai longe para trás e desce inteiro: a mão enorme bate de cima e deixa a bolha
  H: {
    name: 'Braço Comprido', s: 14, a: 4, r: 22, armor: [5, 15],
    anim: [[0, 'ready'], [7, { p: 'ipuLongW', gh: 0.1 }, 'o'], [12, { p: 'ipuLongW', hip: [-16, -72], hF: [-34, -54] }, 'sine'], [14, { p: 'ipuLong', gh: 0.9 }, 'snap'], [18, 'ipuLong'], [27, 'ipuLongEnd', 'o'], [40, 'ready', 'sine']],
    vel: [[0, 0], [11, -40], [13, 300], [17, 80], [20, 0]],
    hits: [{ f: 14, n: 4, seg: [IPU_HAND, ['hF', 'sigil']], pad: 26, dmg: 80, stun: 26, bstun: 17, kb: [380, 0], stop: 9, h: 'high', fx: 'ipuWater', sfx: 'ipuHeavy', big: 1, bub: IPU_BUB_HIT }],
    ev: [[7, 'ipuArmBack'], [14, 'ipuSplashHand']],
    cancel: ['S', 'X'], cw: [14, 31],
  },
  HF: {
    name: 'Empurrão de Peito', s: 14, a: 6, r: 20, armor: [4, 16],
    anim: [[0, 'ready'], [8, { p: 'ipuChestW', gh: 0.2 }, 'o'], [12, { p: 'ipuChestW', hip: [-20, -58] }], [14, { p: 'ipuChest', gh: 0.9, sq: 0.94 }, 'snap'], [20, { p: 'ipuChest', sq: 1 }], [28, 'ipuChestEnd', 'o'], [40, 'ready', 'sine']],
    vel: [[0, 0], [11, 0], [13, 760], [19, 380], [23, 0]],
    hits: [{ f: 14, n: 6, seg: [IPU_BODY, IPU_HAND], pad: 32, dmg: 83, stun: 28, bstun: 16, kb: [860, -160], stop: 9, wb: true, h: 'mid', fx: 'ipuBelly', sfx: 'ipuBelly', big: 1, chip: 4 }],
    ev: [[11, 'ipuWaddle'], [14, 'ipuBellyFx']],
    cancel: ['S', 'X'], cw: [14, 30],
  },
  // encaixa o ombro por baixo e levanta tudo: lança
  HU: {
    name: 'Arremesso de Ombro', s: 11, a: 5, r: 22,
    anim: [[0, 'ready'], [5, { p: 'ipuShoulderW', gh: 0.2 }, 'o'], [11, { p: 'ipuShoulder', gh: 0.8 }, 'snap'], [14, 'ipuShoulderTop'], [17, { p: 'ipuShoulderTop', gh: 0.3 }], [27, { p: 'ipuReady', gh: 0 }, 'o'], [38, 'ready', 'sine']],
    vel: [[0, 0], [5, 180], [11, 0]],
    hits: [{ f: 11, n: 5, seg: [IPU_CHEST, IPU_HAND], pad: 28, dmg: 67, stun: 34, bstun: 14, kb: [50, -1080], stop: 7, h: 'mid', fx: 'ipuHeavy', sfx: 'ipuHeavy', big: 1, jp: 0 }],
    ev: [[5, 'ipuHandFloor'], [11, 'ipuLiftFx']],
    jc: true, cancel: ['S', 'X'], cw: [11, 28],
  },
  K: {
    name: 'Joelho de Foca', s: 8, a: 4, r: 15,
    anim: [[0, 'ready'], [4, 'ipuKneeW', 'o'], [8, { p: 'ipuKnee', gh: 0.4 }, 'snap'], [12, 'ipuKnee'], [17, { p: 'ipuKneeEnd', gh: 0 }, 'o'], [27, 'ready', 'sine']],
    vel: [[0, 0], [5, 160], [9, 0]],
    hits: [{ f: 8, n: 4, seg: [IPU_KNEE, ['kF', 'fF']], pad: 24, dmg: 57, stun: 18, bstun: 13, kb: [360, 0], stop: 6, h: 'mid', fx: 'ipuHeavy', sfx: 'ipuHeavy' }],
    ev: [[8, 'ipuDripFx']],
    cancel: ['H', 'HF', 'HU', 'S', 'X'], cw: [8, 20],
  },
  KD: {
    name: 'Rasteira Lisa', s: 9, a: 5, r: 18,
    anim: [[0, 'ready'], [4, 'ipuSlideW', 'o'], [9, { p: 'ipuSlide', gh: 0.6 }, 'snap'], [14, 'ipuSlide'], [22, 'ipuSlideW', 'o'], [32, 'ready', 'sine']],
    vel: [[0, 0], [4, 220], [10, 60], [12, 0]],
    hits: [{ f: 9, n: 5, seg: IPU_LEG, pad: 22, dmg: 57, stun: 20, bstun: 12, kb: [190, 0], kd: true, stop: 6, h: 'low', fx: 'ipuWater', sfx: 'ipuSlap' }],
    ev: [[9, 'ipuSlideFx']],
    cancel: ['S', 'X'], cw: [9, 22],
  },
  JL: {
    name: 'Palma Caída', s: 5, a: 4, r: 12, air: true, landLag: 5,
    anim: [[0, 'ipuFall'], [3, 'ipuAirPalmW', 'o'], [5, { p: 'ipuAirPalm', gh: 0.5 }, 'snap'], [9, { p: 'ipuAirPalm', gh: 0.2 }], [21, { p: 'ipuFall', gh: 0 }, 'sine']],
    hits: [{ f: 5, n: 4, seg: IPU_HAND, pad: 24, dmg: 41, stun: 18, kb: [220, -180], akb: [200, -320], stop: 4, h: 'high', fx: 'ipuSlap', sfx: 'ipuSlap' }],
    ev: [[5, 'ipuSlapFx']],
    cancel: ['JK', 'JH', 'JS'], cw: [5, 16],
  },
  JK: {
    name: 'Pés Juntos', s: 7, a: 6, r: 12, air: true, landLag: 6,
    anim: [[0, 'ipuFall'], [4, 'ipuAirFeetW', 'o'], [7, { p: 'ipuAirFeet', gh: 0.6 }, 'snap'], [13, { p: 'ipuAirFeet', gh: 0.2 }], [25, { p: 'ipuFall', gh: 0 }, 'sine']],
    hits: [{ f: 7, n: 6, seg: IPU_LEGS, pad: 24, dmg: 53, stun: 20, kb: [320, -120], akb: [300, -300], stop: 5, h: 'high', fx: 'ipuHeavy', sfx: 'ipuHeavy' }],
    ev: [[7, 'ipuDripFx']],
    cancel: ['JH', 'JS'], cw: [7, 19],
  },
  // os dois punhos juntos descem como uma onda que quebra
  JH: {
    name: 'Dois Punhos', s: 9, a: 8, r: 14, air: true, landLag: 10,
    anim: [[0, 'ipuFall'], [5, { p: 'ipuAirFistsW', gh: 0.2 }, 'o'], [9, { p: 'ipuAirFists', gh: 0.8 }, 'snap'], [17, { p: 'ipuAirFists', gh: 0.3 }], [31, { p: 'ipuFall', gh: 0 }, 'sine']],
    impulse: [[9, 760, 140]],
    hits: [{ f: 9, n: 8, seg: IPU_ARMS, pad: 26, dmg: 74, stun: 22, kb: [240, -220], akb: [160, 900], gb: true, stop: 8, h: 'high', fx: 'ipuWater', sfx: 'ipuDunk', big: 1 }],
    ev: [[5, 'ipuArmBack'], [9, 'ipuSplashHand']],
  },
};
