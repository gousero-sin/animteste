// Golpes de Sargaça, a Floresta que Anda (dados) — a base: a fita curta, a folha de costas, a haste pesada, a lança de
// kelp, o broto que sobe, o joelho de lodo, a rasteira verde e os aéreos. Os outros ficam em alga-plus.js (direções,
// aéreos de ↓ e o combo neutro), alga-special.js (especiais, supremo e IA) e alga-combos.js (sequências).
//
// MECÂNICA DE ASSINATURA — O ENROSCO. Tudo é estado da simulação (determinístico), com o prefixo `alg`, guardado NELA
// (as voltas que ela pôs no rival); duas Sargaças: as voltas de uma valem na outra.
//  - VOLTAS (F.algWrap = [pernas, braços, tronco], de 0 a 3 cada). Cada golpe dela tem `alg: 'legs' | 'arms' | 'trunk'`;
//    sem o campo, vale a altura: low pernas, high braços, mid tronco. Golpe que ACERTA põe uma volta naquela região (uma
//    por região por golpe; a Raiz no Calcanhar põe duas). Bloqueado não põe, fora o Laço de Haste (→ + especial).
//  - EFEITO, por volta: pernas, anda e corre 9% mais devagar (moveK, até 27%) e o dash e o recuo rápido andam 8% menos
//    (exatos: 0,92, 0,84 e 0,76 da distância); braços, os golpes dele tiram 7% menos de vida dela (até 21%: acerto, raspão
//    no bloqueio e armadura; devolvidos no afterState dela; o golpe que a derruba não é reduzido); tronco, o pulo sai 6%
//    mais baixo (até 18%: a altura que o pulo alcançaria), no quadro em que ele sai do chão. Vale a lentidão mais forte:
//    outro efeito (a água da Iara, a Maré do cenário) ou o passo próprio dele (o peso do Monge) mais forte manda.
//  - ARRANCAR. Cada volta dura no máximo 540 quadros. O rival arranca uma volta SE MEXENDO: dash ou recuo rápido tira
//    uma das pernas; golpe dele que acerta a Sargaça tira uma dos braços; pulo tira uma do tronco. No máximo uma volta
//    por região a cada 40 quadros. Parado, andando ou defendendo, nada sai.
//  - EMARANHADO. Com as três regiões presas, o próximo especial dela que acertar (SN, SF, SD, SU ou JS) COLHE: 14 de dano
//    a mais por volta (até 126), mais tempo de atordoamento, e todas as voltas somem. A colheita não puxa o rival.
//  - RECOLHER (← + especial, recarga 240): tira todas as voltas sem dano; cada uma devolve 12 de vida e 8 de barra a
//    ela. Sem volta nenhuma, recusa (evento algEmpty).
//  - Nada do Enrosco age em cinemática.
'use strict';

const ALG_REG = ['legs', 'arms', 'trunk'];
const ALG_MAX = 3;                       // voltas por região
const ALG_LIFE = 540;                    // vida de cada volta (quadros)
const ALG_SHED_CD = 40;                  // no máximo uma volta arrancada por região a cada 40 quadros
const ALG_LEG_K = 0.09, ALG_DASH_K = 0.08, ALG_ARM_K = 0.07, ALG_JUMP_K = 0.06;
const ALG_HARV_DMG = 14, ALG_HARV_STUN = 24;
const ALG_GATHER_HP = 12, ALG_GATHER_METER = 8;
const ALG_HARV_MOVES = { SN: 1, SF: 1, SD: 1, SU: 1, JS: 1 };
const ALG_PROJ_MV = { algMat: 'SD', algSpore: 'JS' };
const ALG_JUMP_ANIMS = new Set(['jump', 'jumpB', 'jump2', 'jump2b', 'wallJump']);
const ALG_DASH_ST = new Set(['dash', 'backdash', 'airdash']);
// quem está preso num golpe ou cena não arranca nada (só o movimento dele, livre, arranca)
const ALG_HELD_ST = new Set(['hitstun', 'juggle', 'grabbed', 'cine', 'cineVictim', 'ko', 'koDown', 'down', 'getup', 'tech', 'airRecover', 'frozen', 'thaw', 'gbreak', 'parried', 'intro', 'victory', 'timeLose']);
const ALG_FREE_ST = new Set(['idle', 'walk', 'run', 'block', 'land', 'brake']);

// linhas de acerto: a fita sai da mão da frente até a ponta (`sigil`); o braço entra para o acerto colado
const ALG_RIB = ['hF', 'sigil'];
const ALG_RIBARM = ['sh', 'eF', 'hF', 'sigil'];
const ALG_ARM = ['sh', 'eF', 'hF'];
const ALG_ELB = ['sh', 'eB', 'hB'];
const ALG_HEAD = ['neck', 'head'];
const ALG_LEG = ['kF', 'fF'];
const ALG_LEG_HIP = ['hip', 'kF', 'fF'];
const ALG_HEEL = ['kB', 'fB'];
const ALG_HEEL_HIP = ['hip', 'kB', 'fB'];

const algLim = () => ARENA.half - ARENA.wallPad;

// ---------- estado ----------
function algInit(M, F) {
  if (F.algRound === M.round) return;
  F.algRound = M.round;
  F.algT = [0, 0, 0, 0, 0, 0, 0, 0, 0];   // vida de cada volta: [pernas 0..2, braços 0..2, tronco 0..2]
  F.algWrap = [0, 0, 0];
  F.algCd = [0, 0, 0];
  F.algMk = 1; F.algSeq = -1; F.algMvMask = 0; F.algHarvT = 0; F.algEmptyT = 0; F.algTangled = false;
  F.algDrag = 0; F.algShield = 0; F.algDashSeq = -1; F.algDashN = 0; F.algDashOn = false; F.algDashPx = NaN;
  F.algPeek = false; F.algPeekN = 0; F.algPx = NaN;
  F.algHpRef = F.hp; F.algArmPend = 0; F.algArmN = 0; F.algHarvGrp = -1;
}
const algTotal = F => (F.algWrap ? F.algWrap[0] + F.algWrap[1] + F.algWrap[2] : 0);
const algIsTangled = F => !!F.algWrap && F.algWrap[0] > 0 && F.algWrap[1] > 0 && F.algWrap[2] > 0;
// região do golpe: o campo `alg`, ou a altura
function algRegionOf(h) {
  if (h.alg) return Math.max(0, ALG_REG.indexOf(h.alg));
  return h.h === 'low' ? 0 : h.h === 'high' ? 1 : 2;
}
// recontagem (e o aviso de EMARANHADO na hora em que as três ficam presas)
function algSync(M, F, O) {
  for (let r = 0; r < 3; r++) {
    let n = 0;
    for (let i = 0; i < ALG_MAX; i++) if (F.algT[r * ALG_MAX + i] > 0) n++;
    F.algWrap[r] = n;
  }
  const t = algIsTangled(F);
  if (t && !F.algTangled && O) emit(M, 'algTangle', F, { target: O.slot, px: O.x, py: O.y - 100 });
  F.algTangled = t;
}
// põe n voltas na região r (cheia: renova a mais velha)
function algAdd(M, F, O, r, n, why) {
  for (let k = 0; k < n; k++) {
    const b = r * ALG_MAX;
    let pick = -1, low = Infinity;
    for (let i = 0; i < ALG_MAX; i++) {
      const v = F.algT[b + i];
      if (v <= 0) { pick = b + i; break; }
      if (v < low) { low = v; pick = b + i; }
    }
    F.algT[pick] = ALG_LIFE;
  }
  algSync(M, F, O);
  emit(M, 'algWrap', F, { target: O.slot, region: ALG_REG[r], n: F.algWrap[r], total: algTotal(F), why, px: O.x, py: O.y });
}
// o rival arranca a volta mais velha da região r (respeitando a recarga de 40 quadros)
function algShed(M, F, O, r, why) {
  if (F.algWrap[r] <= 0 || F.algCd[r] > 0) return false;
  const b = r * ALG_MAX;
  let pick = -1, low = Infinity;
  for (let i = 0; i < ALG_MAX; i++) { const v = F.algT[b + i]; if (v > 0 && v < low) { low = v; pick = b + i; } }
  if (pick < 0) return false;
  F.algT[pick] = 0;
  F.algCd[r] = ALG_SHED_CD;
  algSync(M, F, O);
  emit(M, 'algShed', F, { target: O.slot, region: ALG_REG[r], why, left: F.algWrap[r], px: O.x, py: O.y });
  return true;
}
// tira todas as voltas (colheita e Recolher); devolve quantas havia
function algClearAll(M, F, O) {
  const n = algTotal(F);
  for (let i = 0; i < F.algT.length; i++) F.algT[i] = 0;
  algSync(M, F, O);
  return n;
}

// ---------- o efeito no corpo do rival ----------
// pernas: a lentidão (moveK). VALE O MAIS FORTE. Quem escreve moveT >= 3 é efeito de fora e manda; o passo próprio de um
// lutador (a casca do Caranguejo, a água da Iara) só se escreve com moveT <= 2. Ela segura moveT 3, mas a cada
// ALG_LEG_PEEK quadros deixa moveT em 2 para o passo próprio dele aparecer: se ele for mais forte, ela sai da frente (não
// escreve mais enquanto ele valer); se for mais fraco, ela volta a escrever e devolve o que ele andou a mais naquele quadro.
const ALG_LEG_PEEK = 12;
const ALG_WALK_ST = new Set(['walk', 'run']);
function algLegs(M, F, O) {
  const legs = F.algWrap[0], peeked = F.algPeek;
  F.algPeek = false;
  if (legs <= 0) return;
  const k = Math.round((1 - ALG_LEG_K * legs) * 1000) / 1000;
  const ours = Math.abs(O.moveK - F.algMk) <= 1e-6;
  // o passo próprio entrou no quadro da espiada e era mais fraco: o que ele andou a mais volta
  if (peeked && !ours && O.moveK > k + 1e-6 && ALG_WALK_ST.has(O.st) && Number.isFinite(F.algPx)) {
    const raw = O.x - F.algPx;
    O.x = clamp(O.x - raw * (1 - k / O.moveK), -algLim(), algLim());
  }
  if (O.moveT > 0 && !ours && O.moveK < k - 1e-6) return;   // outra lentidão mais forte vale: ela não escreve
  O.moveK = k; F.algMk = k;
  if (++F.algPeekN >= ALG_LEG_PEEK) { F.algPeekN = 0; F.algPeek = true; O.moveT = Math.max(O.moveT, 2); }
  else O.moveT = Math.max(O.moveT, 3);
}
// o dash e o recuo rápido andam 8% menos por volta (as voltas que havia quando ele começou, mesmo a que ele arranca).
// Ela guarda onde ele estava na última olhada (já corrigido) e tira 8% × n de cada passo que ele deu desde então, enquanto
// o dash dura (e o passo do quadro em que ele termina). Cada correção mede o passo cru, então o total sai exato:
// 1 − 0,08 × n da distância livre.
function algDashDrag(M, F, O) {
  if (F.algDashOn && Number.isFinite(F.algDashPx) && !ALG_HELD_ST.has(O.st)) {
    const raw = O.x - F.algDashPx;
    O.x = clamp(O.x - raw * ALG_DASH_K * F.algDashN, -algLim(), algLim());
  }
  F.algDashOn = F.algDashN > 0 && O.aseq === F.algDashSeq && ALG_DASH_ST.has(O.st) && O.st !== 'airdash' && O.y > -2;
  F.algDashPx = O.x;
}
// tronco: no quadro em que ele sai do chão, o pulo é refeito para alcançar 6% a menos de altura por volta
function algLower(M, F, O) {
  const trunk = F.algWrap[2];
  if (trunk <= 0 || !(O.vy < 0)) return 0;
  const g = statsOf(O).gravity * (O.grav || 1), rise = O.vy * O.vy / (2 * g), H = -O.y + rise;
  const H2 = H * (1 - ALG_JUMP_K * trunk), left = H2 + O.y;
  O.vy = left > 0 ? -Math.sqrt(2 * g * left) : 0;
  return H - H2;
}
// o que ele fez desde a última olhada: dash/recuo (arranca pernas), pulo (o pulo sai baixo e arranca tronco)
function algWatch(M, F, O) {
  if (O.aseq === F.algSeq) return;
  F.algSeq = O.aseq;
  if (ALG_HELD_ST.has(O.st)) return;
  if (ALG_DASH_ST.has(O.st) && O.sf <= 3) {
    F.algDashSeq = O.aseq; F.algDashN = F.algWrap[0];
    algShed(M, F, O, 0, O.st === 'backdash' ? 'retreat' : 'dash');
  }
  else if (O.st === 'air' && ALG_JUMP_ANIMS.has(O.anim) && O.af <= 3) {
    const lost = algLower(M, F, O);
    if (lost > 0) { F.algDrag = 30; emit(M, 'algDrag', F, { target: O.slot, lost: Math.round(lost), px: O.x, py: O.y }); }
    algShed(M, F, O, 2, 'jump');
  }
}

// ---------- passo por quadro ----------
function algOnTick(M, F, O) {
  algInit(M, F);
  // em cinemática (inclusive o voo do rival depois do golpe final) nada do Enrosco anda
  if (M.cine) return;
  if (F.algHarvT > 0) F.algHarvT--;
  if (F.algEmptyT > 0) F.algEmptyT--;
  if (F.algDrag > 0) F.algDrag--;
  if (F.algShield > 0) F.algShield--;
  for (let r = 0; r < 3; r++) if (F.algCd[r] > 0) F.algCd[r]--;
  // as voltas apodrecem e soltam sozinhas
  let gone = 0;
  for (let i = 0; i < F.algT.length; i++) if (F.algT[i] > 0 && --F.algT[i] === 0) gone |= 1 << Math.floor(i / ALG_MAX);
  if (gone && O) {
    algSync(M, F, O);
    for (let r = 0; r < 3; r++) if (gone & (1 << r)) emit(M, 'algShed', F, { target: O.slot, region: ALG_REG[r], why: 'time', left: F.algWrap[r], px: O.x, py: O.y });
  }
  algEmptyCheck(M, F, O);
  if (!O || O.hp <= 0 || O.st === 'cine' || O.st === 'cineVictim') { F.algDashOn = false; F.algPx = F.algDashPx = NaN; return; }
  algWatch(M, F, O);
  algLegs(M, F, O);
  algDashDrag(M, F, O);
  F.algPx = O.x;
}
// a recusa: ← + especial sem volta nenhuma no rival (ou com o Recolher em recarga) não faz nada e avisa
function algEmptyCheck(M, F, O) {
  if (F.algEmptyT > 0 || M.phase !== 'fight' || !ALG_FREE_ST.has(F.st) || !held(F, backBit(F)) || !pressed(M, F, IN.SPECIAL, 1)) return;
  const empty = algTotal(F) === 0, cd = F.cd.SB > 0;
  if (!empty && !cd) return;
  F.algEmptyT = 26;
  consume(M, F, IN.SPECIAL);
  emit(M, 'algEmpty', F, { cd: !empty && cd, target: O ? O.slot : 1 - F.slot });
}

// ---------- ganchos de contato ----------
// a colheita: o especial que acerta com as três regiões presas bate mais e segura mais
function algModHit(M, A, D, h, p, P) {
  algInit(M, A);
  if (h.cine || !algIsTangled(A)) return h;
  const id = P ? ALG_PROJ_MV[P.type] : A.mv;
  if (!ALG_HARV_MOVES[id]) return h;
  const n = algTotal(A);
  return Object.assign({}, h, { dmg: h.dmg + ALG_HARV_DMG * n, stun: (h.stun || 16) + ALG_HARV_STUN, algHarvest: n, big: Math.max(h.big || 0, 1) });
}
function algOnContact(M, A, D, r, h, p, P) {
  algInit(M, A);
  if (h.cine) return;
  // o golpe (ou a leva de projéteis) que colheu não enrola de novo: o 2º acerto do Laço e os outros esporos da mesma
  // chuva passam sem pôr volta (na colheita todas somem)
  if (P && P.algGrp !== undefined && P.algGrp === A.algHarvGrp) return;
  if (r === 'hit' && h.algHarvest) {
    const n = algClearAll(M, A, D);
    A.algHarvT = 70;
    if (P) { P.algMask = 7; if (P.algGrp !== undefined) A.algHarvGrp = P.algGrp; } else A.algMvMask = 7;
    emit(M, 'algHarvest', A, { target: D.slot, n, dmg: h.dmg, px: p ? p[0] : D.x, py: p ? p[1] : D.y - 100 });
    return;
  }
  if (r !== 'hit' && !(r === 'block' && h.algBlock)) return;
  const rg = algRegionOf(h), bit = 1 << rg;
  if (P) { if (P.algMask & bit) return; P.algMask = (P.algMask || 0) | bit; }
  else { if (A.algMvMask & bit) return; A.algMvMask |= bit; }
  algAdd(M, A, D, rg, h.algN || 1, r);
}
// os braços presos: o golpe dele tira menos vida dela. O onDefend só anota quanto da vida dela saiu no contato (acerto,
// raspão no bloqueio, armadura), comparando com a vida do último afterState; a devolução é no afterState dela. O golpe
// que acerta arranca uma volta dos braços (depois de anotar quantas havia).
function algOnDefend(M, D, A, r, h, p, P) {
  algInit(M, D);
  if (M.cine || h.cine) { D.algArmPend = 0; D.algHpRef = D.hp; return; }
  if (r === 'hit' || r === 'block' || r === 'armor') {
    const lost = D.algHpRef - D.hp;
    if (lost > 0) { if (D.algArmPend <= 0) D.algArmN = D.algWrap[1]; D.algArmPend += lost; }
    D.algHpRef = D.hp;
  }
  if (r === 'hit') algShed(M, D, A, 1, 'hit');
}
function algAfterState(M, F, O) {
  algInit(M, F);
  const lost = F.algArmPend, arms = F.algArmN;
  F.algArmPend = 0;
  if (lost > 0 && arms > 0 && F.hp > 0 && !F.koed && !M.cine) {
    const back = Math.round(lost * ALG_ARM_K * arms);
    if (back > 0) {
      F.hp = Math.min(F.hpMax, F.hp + back);
      F.comboDmg = Math.max(0, F.comboDmg - back);
      F.algShield = 24;
      emit(M, 'algShield', F, { back, arms, target: O ? O.slot : 1 - F.slot });
    }
  }
  F.algHpRef = F.hp;
}
function algOnStart(M, F, O, id, mv) {
  algInit(M, F);
  F.algMvMask = 0;
  void O; void id; void mv;
}
function algCanStart(M, F, id, mv) {
  algInit(M, F);
  // ← + especial é só o Recolher: sem volta (ou em recarga), não vira Fita Longa
  if (id === 'SN' && held(F, backBit(F))) return false;
  if (id === 'SB') return algTotal(F) > 0;
  void mv;
  return true;
}
Object.assign(CHAR_DEFS.alga, {
  onTick: algOnTick, afterState: algAfterState, modHit: algModHit, onContact: algOnContact, onDefend: algOnDefend, onStart: algOnStart, canStart: algCanStart,
});

// ---------- ajudas dos roteiros ----------
// leva a Sargaça até (tx, ty) neste quadro, compensando a gravidade
function algGoTo(F, tx, ty) {
  const lim = algLim();
  tx = clamp(tx, -lim, lim); ty = Math.min(0, ty);
  F.vx = (tx - F.x) / DT;
  F.vy = (ty - F.y) / DT - statsOf(F).gravity * F.grav * DT;
}
// segura o oponente num ponto do mundo (as fitas o carregam)
function algHoldAt(O, x, y, k, anim) {
  if (O.st === 'hitstun') { setState(O, 'juggle'); O.stunT = 12; }
  O.x = lerp(O.x, clamp(x, -algLim(), algLim()), k); O.y = Math.min(-2, lerp(O.y, y, k));
  O.vx = 0; O.vy = 0; O.grav = 1; O.noPush = 1;
  O.stunT = Math.max(O.stunT, O.sf + 8);
  if (anim && O.anim !== anim) playAnim(O, anim);
}
// pode segurar: o primeiro acerto entrou e o oponente ainda está atordoado
const algCanHold = (F, O) => (F.hitMask & 1) && (O.st === 'hitstun' || O.st === 'juggle') && O.hp > 0;
// segura o oponente de pé onde está (atordoado, sem deslizar)
function algPin(M, F, O, f, f0, f1, anim) {
  if (f < f0 || f > f1 || !algCanHold(F, O)) return false;
  if (O.y < -2) { algHoldAt(O, O.x, O.y, 0.4, anim || 'airHit'); return true; }
  O.vx = 0; O.noPush = 1;
  O.stunT = Math.max(O.stunT, O.sf + 8);
  if (anim && O.anim !== anim) playAnim(O, anim);
  if (f === f1) O.noPush = 0;
  return true;
}
const algFaceO = (F, O) => { F.face = sgn(O.x - F.x) || F.face; };

// ---------- poses de base ----------
Object.assign(CHAR_DEFS.alga.poses, algPoses({
  // fita curta: a fita recolhe atrás e estala para a frente
  algFlickW: { hip: [-6, -80], ln: 8, hd: -6, hF: [12, -10], hB: [-20, 18], fF: [28, 0], fB: [-34, 0], pl: 34, pa: 196 },
  algFlick: { hip: [14, -74], ln: 24, hd: -12, hF: [56, -12], hB: [-28, 16], fF: [50, 0], fB: [-34, -4], pl: 74, pa: -6, glow: 0.3 },
  algFlickEnd: { hip: [10, -76], ln: 18, hd: -10, hF: [46, 2], hB: [-24, 18], fF: [48, 0], fB: [-34, -2], pl: 44, pa: 64 },
  // folha de costas: o ombro gira e o dorso da mão de trás (com a folha do manto) varre
  algLeafW: { hip: [-8, -80], ln: 2, hd: -4, hF: [30, -10], hB: [-30, -22], fF: [30, 0], fB: [-36, 0] },
  algLeaf: { hip: [16, -72], ln: 30, hd: -14, hF: [-6, 22], hB: [56, -10], fF: [54, 0], fB: [-36, -4], glow: 0.2 },
  algLeafEnd: { hip: [14, -74], ln: 26, hd: -10, hF: [-4, 26], hB: [44, 6], fF: [52, 0], fB: [-36, -2] },
  // haste pesada: as duas mãos sobem, a fita fica no alto atrás e desce de uma vez como uma haste de kelp
  algStalkW: { hip: [-14, -82], ln: -18, hd: 10, hF: [8, -58], hB: [-6, -54], fF: [28, 0], fB: [-40, 0], pl: 90, pa: -128, glow: 0.3 },
  algStalk: { hip: [22, -64], ln: 44, hd: -18, hF: [58, 24], hB: [44, 30], fF: [62, 0], fB: [-36, -6], pl: 110, pa: 26, glow: 1 },
  algStalkEnd: { hip: [18, -64], ln: 36, hd: -10, hF: [50, 34], hB: [30, 36], fF: [58, 0], fB: [-38, 0], pl: 70, pa: 80, glow: 0.3 },
  // lança de kelp: a fita fica dura e reta como lança e ela entra com o corpo inteiro
  algLanceW: { hip: [-18, -76], ln: 6, hd: -8, hF: [-4, -2], hB: [-32, 10], fF: [26, 0], fB: [-54, 0], pl: 40, pa: 180, glow: 0.3 },
  algLance: { hip: [34, -66], ln: 34, hd: -16, hF: [60, -14], hB: [-38, 10], fF: [82, 0], fB: [-30, -12], pl: 160, pa: -2, glow: 1 },
  algLanceEnd: { hip: [26, -68], ln: 26, hd: -12, hF: [52, -4], hB: [-34, 14], fF: [74, 0], fB: [-36, 0], pl: 90, pa: 40 },
  // broto que sobe: agacha rente ao chão e a fita brota para cima à frente dela, levando o rival
  algSproutW: { hip: [-4, -52], ln: 32, hd: -12, hF: [30, 40], hB: [-30, 24], fF: [38, 0], fB: [-40, 0], pl: 30, pa: 100 },
  algSprout: { hip: [10, -90], ln: -6, hd: -22, hF: [46, -40], hB: [-30, -16], fF: [30, -10], fB: [-24, 0], pl: 110, pa: -82, glow: 1 },
  algSproutTop: { hip: [6, -92], ln: -14, hd: -24, hF: [30, -56], hB: [-34, -26], fF: [26, -14], fB: [-22, 0], pl: 130, pa: -92 },
  // joelho de lodo: o joelho sobe rápido, a canela abre para a frente
  algKneeW: { hip: [-4, -82], ln: -4, hd: -6, hF: [32, -12], hB: [-30, 6], fF: [26, -30], fB: [-22, 0] },
  algKnee: { hip: [8, -82], ln: -14, hd: -4, hF: [28, 4], hB: [-34, -2], fF: [78, -52], fB: [-22, 0], glow: 0.2 },
  algKneeEnd: { hip: [6, -80], ln: -6, hd: -6, hF: [30, 0], hB: [-30, 6], fF: [56, -24], fB: [-22, 0] },
  // rasteira verde: deita de lado com a mão no chão e a raiz do pé varre
  algSweepW: { hip: [-6, -56], ln: 28, hd: -8, hF: [36, 30], hB: [-18, 26], fF: [34, 0], fB: [-40, 0] },
  algSweep: { hip: [6, -38], ln: 44, hd: -12, hF: [30, 52], hB: [-30, 18], fF: [104, -4], fB: [-30, 0] },
  // no ar
  algAirFlickW: { hip: [0, -88], ln: 6, hd: -6, hF: [10, -24], hB: [-26, 6], fF: [20, -40], fB: [-10, -22], pl: 40, pa: -150 },
  algAirFlick: { hip: [0, -88], ln: 26, hd: -12, hF: [56, 14], hB: [-30, 10], fF: [24, -38], fB: [-12, -16], pl: 86, pa: 32, glow: 0.3 },
  algAirKickW: { hip: [0, -90], ln: 10, hd: -4, hF: [28, -14], hB: [-30, 4], fF: [14, -54], fB: [-10, -30] },
  algAirKick: { hip: [0, -88], ln: -24, hd: 2, hF: [22, -10], hB: [-38, 2], fF: [82, -22], fB: [-14, -36] },
  algAirHammerW: { hip: [0, -92], ln: -22, hd: 14, hF: [10, -56], hB: [-4, -52], fF: [20, -36], fB: [-14, -22], pl: 96, pa: -120, glow: 0.4 },
  algAirHammer: { hip: [0, -88], ln: 40, hd: -16, hF: [56, 28], hB: [40, 36], fF: [-20, -44], fB: [-36, -30], pl: 112, pa: 52, glow: 1 },
}));

MOVES.alga = {
  L1: {
    name: 'Fita Curta', s: 5, a: 3, r: 12,
    anim: [[0, 'ready'], [3, 'algFlickW', 'o'], [5, { p: 'algFlick', gh: 0.4 }, 'snap'], [8, 'algFlick'], [12, 'algFlickEnd', 'o'], [20, 'ready', 'sine']],
    vel: [[0, 0], [3, 220], [6, 0]],
    hits: [{ f: 5, n: 3, seg: ALG_RIBARM, pad: 18, dmg: 32, stun: 18, bstun: 11, kb: [200, 0], stop: 4, h: 'high', fx: 'algWhip', sfx: 'algWhip' }],
    ev: [[5, 'algSnapFx']],
    cancel: ['L2', 'K', 'HF', 'HU', 'S', 'X'], cw: [5, 15],
  },
  L2: {
    name: 'Folha de Costas', s: 6, a: 3, r: 13,
    anim: [[0, 'algFlick'], [3, { p: 'algLeafW', gh: 0.2 }, 'o'], [6, { p: 'algLeaf', gh: 0.6 }, 'snap'], [9, 'algLeaf'], [14, 'algLeafEnd', 'o'], [22, 'ready', 'sine']],
    vel: [[0, 0], [3, 240], [7, 0]],
    hits: [{ f: 6, n: 3, seg: ALG_ELB, pad: 22, dmg: 34, stun: 21, bstun: 12, kb: [230, 0], stop: 5, h: 'mid', fx: 'algLeaf', sfx: 'algLeaf' }],
    ev: [[6, 'algLeafSwipe']],
    cancel: ['H', 'HF', 'HU', 'K', 'S', 'X'], cw: [6, 17],
  },
  // as mãos sobem devagar (a haste enverga para trás) e a fita desce de uma vez
  H: {
    name: 'Haste Pesada', s: 13, a: 4, r: 22,
    anim: [[0, 'ready'], [7, { p: 'algStalkW', gh: 0.1 }, 'o'], [11, { p: 'algStalkW', hip: [-16, -84], ln: -22 }, 'sine'], [13, { p: 'algStalk', gh: 1 }, 'snap'], [17, 'algStalk'], [26, 'algStalkEnd', 'o'], [39, 'ready', 'sine']],
    vel: [[0, 0], [10, -40], [12, 300], [16, 80], [19, 0]],
    hits: [{ f: 13, n: 4, seg: ALG_RIBARM, pad: 24, dmg: 70, stun: 26, bstun: 17, kb: [420, 0], stop: 9, h: 'high', alg: 'trunk', fx: 'algHeavy', sfx: 'algHeavy', big: 1 }],
    ev: [[7, 'algRaiseFx'], [13, 'algSlamFx']],
    cancel: ['S', 'X'], cw: [13, 30],
  },
  HF: {
    name: 'Lança de Kelp', s: 13, a: 6, r: 20,
    anim: [[0, 'ready'], [8, { p: 'algLanceW', gh: 0.2 }, 'o'], [11, { p: 'algLanceW', hip: [-22, -74] }], [13, { p: 'algLance', gh: 1 }, 'snap'], [19, 'algLance'], [27, 'algLanceEnd', 'o'], [39, 'ready', 'sine']],
    vel: [[0, 0], [10, 0], [12, 760], [18, 380], [22, 0]],
    hits: [{ f: 13, n: 6, seg: ALG_RIBARM, pad: 22, dmg: 72, stun: 28, bstun: 16, kb: [860, -150], stop: 9, wb: true, h: 'mid', fx: 'algWhip', sfx: 'algHeavy', big: 1, chip: 4 }],
    ev: [[11, 'algRootPush'], [13, 'algLanceFx']],
    cancel: ['S', 'X'], cw: [13, 29],
  },
  // a fita brota do chão à frente dela e sobe, levando o rival: lança
  HU: {
    name: 'Broto que Sobe', s: 10, a: 5, r: 21,
    anim: [[0, 'ready'], [5, { p: 'algSproutW', gh: 0.2 }, 'o'], [10, { p: 'algSprout', gh: 0.9 }, 'snap'], [13, 'algSproutTop'], [16, { p: 'algSproutTop', gh: 0.3 }], [26, { p: 'algFall', gh: 0 }, 'o'], [36, 'ready', 'sine']],
    vel: [[0, 0], [5, 170], [10, 0]],
    hits: [{ f: 10, n: 5, seg: [ALG_RIBARM, ALG_LEG_HIP], pad: 24, dmg: 58, stun: 34, bstun: 14, kb: [50, -1080], stop: 7, h: 'mid', alg: 'arms', fx: 'algWhip', sfx: 'algWhip', big: 1, jp: 0 }],
    ev: [[5, 'algRootTouch'], [10, 'algSproutFx']],
    jc: true, cancel: ['S', 'X'], cw: [10, 26],
  },
  K: {
    name: 'Joelho de Lodo', s: 7, a: 4, r: 14,
    anim: [[0, 'ready'], [4, 'algKneeW', 'o'], [7, { p: 'algKnee', gh: 0.5 }, 'snap'], [11, 'algKnee'], [16, { p: 'algKneeEnd', gh: 0 }, 'o'], [25, 'ready', 'sine']],
    vel: [[0, 0], [4, 170], [8, 0]],
    hits: [{ f: 7, n: 4, seg: ALG_LEG_HIP, pad: 22, dmg: 50, stun: 18, bstun: 13, kb: [380, 0], stop: 6, h: 'mid', fx: 'algRoot', sfx: 'algLeaf' }],
    ev: [[7, 'algMudFx']],
    cancel: ['H', 'HF', 'HU', 'S', 'X'], cw: [7, 19],
  },
  KD: {
    name: 'Rasteira Verde', s: 8, a: 5, r: 17,
    anim: [[0, 'ready'], [4, 'algSweepW', 'o'], [8, { p: 'algSweep', gh: 0.6 }, 'snap'], [13, 'algSweep'], [21, 'algSweepW', 'o'], [30, 'ready', 'sine']],
    vel: [[0, 0], [4, 150], [9, 0]],
    hits: [{ f: 8, n: 5, seg: ALG_LEG, pad: 20, dmg: 50, stun: 20, bstun: 12, kb: [190, 0], kd: true, stop: 6, h: 'low', fx: 'algRoot', sfx: 'algLeaf' }],
    ev: [[8, 'algSweepFx']],
    cancel: ['S', 'X'], cw: [8, 21],
  },
  JL: {
    name: 'Fita Caída', s: 5, a: 4, r: 11, air: true, landLag: 4,
    anim: [[0, 'algFall'], [3, 'algAirFlickW', 'o'], [5, { p: 'algAirFlick', gh: 0.6 }, 'snap'], [9, { p: 'algAirFlick', gh: 0.3 }], [20, { p: 'algFall', gh: 0 }, 'sine']],
    hits: [{ f: 5, n: 4, seg: ALG_RIBARM, pad: 22, dmg: 36, stun: 18, kb: [220, -180], akb: [200, -340], stop: 4, h: 'high', fx: 'algWhip', sfx: 'algWhip' }],
    ev: [[5, 'algSnapFx']],
    cancel: ['JK', 'JH', 'JS'], cw: [5, 16],
  },
  JK: {
    name: 'Pé em Leque', s: 6, a: 6, r: 11, air: true, landLag: 5,
    anim: [[0, 'algFall'], [3, 'algAirKickW', 'o'], [6, { p: 'algAirKick', gh: 0.7 }, 'snap'], [12, { p: 'algAirKick', gh: 0.3 }], [23, { p: 'algFall', gh: 0 }, 'sine']],
    hits: [{ f: 6, n: 6, seg: ALG_LEG_HIP, pad: 22, dmg: 44, stun: 20, kb: [320, -120], akb: [300, -320], stop: 5, h: 'high', alg: 'trunk', fx: 'algRoot', sfx: 'algLeaf' }],
    ev: [[6, 'algFanFx']],
    cancel: ['JH', 'JS'], cw: [6, 18],
  },
  // de cima, a fita desce como um martelo de haste
  JH: {
    name: 'Martelo de Haste', s: 8, a: 8, r: 13, air: true, landLag: 9,
    anim: [[0, 'algFall'], [4, { p: 'algAirHammerW', gh: 0.2 }, 'o'], [8, { p: 'algAirHammer', gh: 0.9 }, 'snap'], [16, { p: 'algAirHammer', gh: 0.4 }], [29, { p: 'algFall', gh: 0 }, 'sine']],
    impulse: [[8, 760, 140]],
    hits: [{ f: 8, n: 8, seg: ALG_RIBARM, pad: 26, dmg: 62, stun: 22, kb: [260, -220], akb: [180, 900], gb: true, stop: 8, h: 'high', alg: 'trunk', fx: 'algHeavy', sfx: 'algHeavy', big: 1 }],
    ev: [[4, 'algRaiseFx'], [8, 'algSlamFx']],
  },
};
