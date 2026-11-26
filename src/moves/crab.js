// Golpes do Chama-Maré (dados) — a base: os beliscões da garra pequena (rápidos e curtos), a garra gigante (lenta e longa),
// as patas e os aéreos. Os outros ficam em crab-plus.js (direções, aéreos ↓ e o combo neutro), crab-special.js (especiais,
// supremo e IA) e crab-combos.js (sequências).
//
// MECÂNICA DE ASSINATURA — CASCA. Tudo é estado da simulação (determinístico), igual no slot 0 e no slot 1:
//  - CASCA VESTIDA (F.crbShell: 0 nenhuma, 1 búzio, 2 capacete, 3 concha) com vida própria (F.crbShellHp). O round começa
//    com o búzio. Búzio 90 de vida, absorve 50% e devolve o primeiro projétil que bater (uma vez por casca); capacete 140,
//    50%, golpe pesado ou especial não o faz recuar (uma vez a cada 120 quadros) e anda 10% mais devagar; concha 50, 20%,
//    anda 15% mais rápido e o dash recupera 2 quadros antes. Sem casca: leva 10% a mais, anda a 310 e corre a 720.
//  - ABSORVER: o motor não tem gancho de defensor que reduza o dano. Duas vias, as duas comparando F.hp com uma marca:
//    (a) golpe e projétil (applyContact): o absorbHit anota a vida antes do contato e o onDefend devolve a parte absorvida
//    logo depois; o golpe que mataria passa pelo onLethal, que faz a mesma conta. (b) TODO o resto (mecânica de outro
//    lutador que mexe na vida direto, como as brasas do lava ou o sono pago do Senhor do Sono): o livro-caixa crbLedger
//    compara F.hp com a marca do último acerto ou do último quadro dele (no onTick e antes de cada contato) e absorve a
//    diferença. A parte absorvida sai da vida da casca. Nunca absorve dano de cinemática (com M.cine, a marca só anda) nem
//    de regra de palco: a regra só tira vida no `tick`, depois dos dois lutadores, e crbRuleTook desconta o que ela tirou.
//  - QUEBRA: vida da casca em zero, evento crbBreak; ele segue sem casca.
//  - A PRÓXIMA CASCA (F.crbDrop): aparece 540 quadros depois de a atual quebrar, ou a cada 840 (contados da chegada da
//    anterior) enquanto ele tem uma; em
//    x = ±780, do lado mais longe do rival no quadro do aviso; tipos em ordem fixa (búzio, capacete, concha: o round
//    começa no búzio, então a primeira que chega é o capacete); aviso de 120 quadros; fica 480. Passar por cima no chão,
//    em estado livre, veste na hora (a velha cai e some). O rival parado em cima por 45 quadros seguidos a chuta para
//    fora (crbKick) e a contagem recomeça. A casca no chão não é parede nem terreno: não empurra ninguém.
'use strict';

const CRB_SHELLS = [
  null,
  { id: 1, key: 'buzio', name: 'BÚZIO', hp: 90, abs: 0.5 },
  { id: 2, key: 'capacete', name: 'CAPACETE', hp: 140, abs: 0.5 },
  { id: 3, key: 'concha', name: 'CONCHA', hp: 50, abs: 0.2 },
];
const CRB_ORDER = [1, 2, 3];          // a ordem fixa das cascas que a maré traz
const CRB_NAKED_EXTRA = 0.1;          // sem casca: 10% a mais de dano
const CRB_WALK_K = [310 / 240, 1, 0.9, 1.15];
const CRB_RUN_NAKED = 720 / 600;
const CRB_DROP_AFTER_BREAK = 540, CRB_DROP_EVERY = 840, CRB_DROP_WARN = 120, CRB_DROP_LIFE = 480;
const CRB_DROP_X = 780, CRB_PICK_R = 40, CRB_KICK_T = 45;
const CRB_HELM_CD = 120;
const CRB_DASH_EARLY = 2;
const CRB_PICK_ST = new Set(['idle', 'walk', 'run', 'dash', 'backdash', 'brake', 'land']);
const CRB_STAND_ST = new Set(['idle', 'block', 'blockstun', 'land', 'brake', 'walk']);

// linhas de acerto: a garra gigante vai do cotovelo à ponta (junta `sigil`); a pequena é a mão de trás
const CRB_CLAW = ['eF', 'hF', 'sigil'];
const CRB_CLAW_SH = ['sh', 'eF', 'hF', 'sigil'];
const CRB_SMALL = ['sh', 'eB', 'hB'];
const CRB_PINCH = ['eB', 'hB'];
const CRB_BOTH = [CRB_CLAW, CRB_PINCH];
const CRB_LEG = ['kF', 'fF'];
const CRB_LEG_HIP = ['hip', 'kF', 'fF'];
const CRB_HEEL = ['kB', 'fB'];
const CRB_HEEL_HIP = ['hip', 'kB', 'fB'];
const CRB_FEET = [CRB_LEG, CRB_HEEL];
const CRB_HELD_ST = new Set(['hitstun', 'juggle']);

const crbLim = () => ARENA.half - ARENA.wallPad;

// ---------- estado ----------
// round novo: createFighter não conhece estes campos
function crbInit(M, F) {
  if (F.crbRound === M.round) return;
  F.crbRound = M.round;
  F.crbShell = 1; F.crbShellHp = CRB_SHELLS[1].hp; F.crbReflected = false; F.crbHelmCd = 0; F.crbHelmArmor = false;
  F.crbDrop = null; F.crbNext = CRB_DROP_EVERY; F.crbOrder = 1; F.crbPre = null; F.crbNoT = 0;
  F.crbDig = 0; F.crbArc = null; F.crbHold = null;
  F.crbMark = F.hp; F.crbCarry = 0; F.crbRuleK = null; F.crbCineSeen = false;
}
const crbShellOf = F => (F && F.crbShell !== undefined ? F.crbShell : 1);
const crbAbsRate = F => (F.crbShell ? CRB_SHELLS[F.crbShell].abs : 0);

function crbWear(M, F, kind, why) {
  const old = F.crbShell;
  F.crbShell = kind; F.crbShellHp = CRB_SHELLS[kind].hp; F.crbReflected = false; F.crbHelmCd = 0; F.crbCarry = 0;
  emit(M, 'crbShellOn', F, { kind, old, why });
}
function crbBreak(M, F, why) {
  const kind = F.crbShell;
  F.crbShell = 0; F.crbShellHp = 0; F.crbCarry = 0;
  if (!F.crbDrop) F.crbNext = Math.min(F.crbNext, CRB_DROP_AFTER_BREAK);
  emit(M, 'crbBreak', F, { kind, why });
}
function crbDropEnd(F) {
  F.crbDrop = null;
  F.crbNext = F.crbShell ? CRB_DROP_EVERY : CRB_DROP_AFTER_BREAK;
}
// o aviso: a onda pequena traz a casca para o lado mais longe do rival
function crbWarn(M, F, O) {
  const kind = CRB_ORDER[F.crbOrder % CRB_ORDER.length];
  F.crbOrder++;
  const ox = O ? O.x : 0, side = ox > 0 ? -1 : ox < 0 ? 1 : -(sgn(F.x) || 1);
  F.crbDrop = { x: side * CRB_DROP_X, kind, warn: CRB_DROP_WARN, t: 0, kick: 0 };
  emit(M, 'crbDropWarn', F, { dx: F.crbDrop.x, kind, at: CRB_DROP_WARN });
}
// o ciclo das cascas: relógio, aviso, chegada, pegar, o rival chutar, sumir
function crbCycle(M, F, O) {
  if (M.phase !== 'fight') return;
  const D = F.crbDrop;
  if (F.crbNext > 0) F.crbNext--;
  if (!D) {
    if (F.crbNext <= CRB_DROP_WARN) crbWarn(M, F, O);
    return;
  }
  if (D.warn > 0) {
    // chegou: a contagem da próxima começa aqui (840 com casca, 540 sem)
    if (--D.warn === 0) { F.crbNext = F.crbShell ? CRB_DROP_EVERY : CRB_DROP_AFTER_BREAK; emit(M, 'crbDropLand', F, { dx: D.x, kind: D.kind }); }
    return;
  }
  D.t++;
  if (F.y >= 0 && CRB_PICK_ST.has(F.st) && Math.abs(F.x - D.x) < CRB_PICK_R) {
    crbWear(M, F, D.kind, 'pick');
    F.crbDrop = null;
    return;
  }
  if (O && O.y >= 0 && CRB_STAND_ST.has(O.st) && Math.abs(O.x - D.x) < CRB_PICK_R) {
    if (++D.kick >= CRB_KICK_T) {
      emit(M, 'crbKick', F, { dx: D.x, kind: D.kind, by: O.slot, dir: sgn(D.x - O.x) || (D.x > 0 ? 1 : -1) });
      crbDropEnd(F);
      return;
    }
  } else D.kick = 0;
  if (D.t >= CRB_DROP_LIFE) { emit(M, 'crbDropGone', F, { dx: D.x, kind: D.kind }); F.crbDrop = null; }
}

// ---------- passo por quadro ----------
function crbOnTick(M, F, O) {
  crbInit(M, F);
  crbLedger(M, F);
  if (F.crbHelmCd > 0) F.crbHelmCd--;
  if (F.crbNoT > 0) F.crbNoT--;
  // o passo da casca da vez (quem vem de fora com moveT >= 3, como a sucção do Smeu, vence)
  if (F.moveT <= 2) {
    F.moveK = F.crbShell === 0 && F.st === 'run' ? CRB_RUN_NAKED : CRB_WALK_K[F.crbShell];
    F.moveT = 2;
  }
  crbCycle(M, F, O);
  crbNoShellCheck(M, F);
}
// a concha é leve: o dash (e o recuo) acaba 2 quadros antes
function crbAfterState(M, F) {
  if (F.crbShell !== 3) return;
  const s = statsOf(F);
  if (F.st === 'dash' && F.sf >= s.dashF - CRB_DASH_EARLY) { if (held(F, fwdBit(F))) go(F, 'run'); else go(F, 'idle'); }
  else if (F.st === 'backdash' && F.sf >= s.bdashF - CRB_DASH_EARLY) go(F, 'idle');
}
// ← + especial sem casca: não sai, e a recusa aparece
function crbNoShellCheck(M, F) {
  if (F.crbShell || F.crbNoT > 0 || M.phase !== 'fight' || F.y < -2) return;
  if (!CRB_PICK_ST.has(F.st) && F.st !== 'block') return;
  if (!pressed(M, F, IN.SPECIAL, 1) || !held(F, backBit(F))) return;
  F.crbNoT = 26;
  emit(M, 'crbNoShell', F, {});
}
function crbCanStart(M, F, id) {
  crbInit(M, F);
  if (id === 'SB' && !F.crbShell) return false;
  // sem casca, ← + especial é a recusa: a Bolha não come esse toque
  if (id === 'SN' && !F.crbShell && F.y > -2) { const p = pressedAt(M, F, IN.SPECIAL, 7); if (p && relDirAt(F, p.k) === 'B') return false; }
  return true;
}

// ---------- a casca no corpo: anotar, devolver, devolver o projétil, não recuar ----------
const crbHeavyOrSpecial = (A, P) => !!P || (A.st === 'attack' && moveOf(A) && moveOf(A).tier >= 3);
function crbAbsorbHit(M, D, A, hit, p, P) {
  crbInit(M, D);
  crbLedger(M, D);
  D.crbPre ={ f: M.frame, hp: D.hp, cd: D.comboDmg, skip: !!hit.cine, done: false };
  // búzio: o primeiro projétil que bate volta com o dono trocado
  if (P && D.crbShell === 1 && !D.crbReflected && !PROJ[P.type].noReflect && !hit.cine) {
    D.crbReflected = true;
    P.owner = D.slot;
    P.vx = -(P.vx || P.face * 600) * 1.1; P.vy = -(P.vy || 0) * 0.5; P.face = -P.face;
    P.t = Math.min(P.t, 8); P.hits++;
    D.crbPre = null;
    emit(M, 'crbReflect', D, { px: p[0], py: p[1], ptype: P.type });
    return true;
  }
  // capacete: pesado ou especial não o faz recuar (armadura de um golpe), uma vez a cada 120 quadros
  if (D.crbShell === 2 && D.crbHelmCd <= 0 && !D.armorT && !hit.cine && !hit.unblock && crbHeavyOrSpecial(A, P) && !isBlocking(D)) {
    D.armorT = 1; D.crbHelmArmor = true;
  }
  return false;
}
// tira da casca (ou põe a mais, sem casca) a parte do dano que entrou
function crbSettle(M, D, taken, lethal) {
  if (taken <= 0) return 0;
  if (!D.crbShell) {
    if (lethal || D.koed) return 0;
    const extra = Math.round(taken * CRB_NAKED_EXTRA);
    if (extra > 0) { D.hp = Math.max(1, D.hp - extra); emit(M, 'crbNakedHit', D, { extra }); }
    return -extra;
  }
  const abs = Math.min(Math.round(taken * crbAbsRate(D)), D.crbShellHp);
  if (abs <= 0) return 0;
  D.crbShellHp -= abs;
  emit(M, 'crbShellHit', D, { abs, left: D.crbShellHp, kind: D.crbShell });
  if (D.crbShellHp <= 0) crbBreak(M, D, 'hit');
  return abs;
}
function crbOnDefend(M, D, A, r) {
  const pre = D.crbPre;
  D.crbPre = null;
  if (D.crbHelmArmor) {
    D.crbHelmArmor = false; D.armorT = 0;
    if (r === 'armor') { D.crbHelmCd = CRB_HELM_CD; emit(M, 'crbHelmet', D, {}); }
  }
  if (pre && !pre.done && !pre.skip && pre.f === M.frame && !D.koed && (r === 'hit' || r === 'armor')) {
    const abs = crbSettle(M, D, pre.hp - D.hp, false);
    if (abs > 0) D.hp = Math.min(D.hpMax, D.hp + abs);
  }
  // o contato já está acertado (ou não era para a casca, como o agarrão que abre uma cinemática): a marca anda
  D.crbMark = D.hp;
}
// o golpe que mataria: a casca pode segurar a diferença. Sem anotação de contato (um doHit de mecânica alheia, fora do
// applyContact), a conta parte da marca do livro-caixa.
function crbOnLethal(M, D, A, h) {
  if (!D.crbShell || M.cine || (h && h.cine)) return;
  let pre = D.crbPre;
  if (!pre || pre.f !== M.frame) {
    if (D.crbMark === undefined || D.crbMark === null) return;
    pre = { f: M.frame, hp: D.crbMark, cd: D.comboDmg - Math.max(1, Math.round(h ? h.dmg : 0)), skip: false, done: false };
  }
  if (pre.done || pre.skip) return;
  const dmg = D.comboDmg - pre.cd;
  const abs = Math.min(Math.round(dmg * crbAbsRate(D)), D.crbShellHp);
  if (pre.hp - (dmg - abs) <= 0) return;
  pre.done = true;
  D.hp = pre.hp - (dmg - abs);
  D.crbMark = D.hp;
  D.crbShellHp -= abs;
  emit(M, 'crbShellHit', D, { abs, left: D.crbShellHp, kind: D.crbShell });
  if (D.crbShellHp <= 0) crbBreak(M, D, 'hit');
}

// ---------- o livro-caixa: a vida que saiu fora de golpe e projétil ----------
// regra de palco: quanto ela pode ter tirado desde a última olhada (a regra só tira vida no `tick`, com piso de 1, e
// sempre o valor fixo dela). Lê só o contador da própria regra que muda quando ela tira vida deste lutador.
function crbRuleTook(M, F) {
  const S = M.ruleS, id = M.ruleId, i = F.slot;
  let k = null, dmg = 0;
  if (id === 'pvvList' && S && S.cool && typeof PVV_LIST !== 'undefined') { k = S.cool[i]; dmg = PVV_LIST.dmg; }
  else if (id === 'pvvBreak' && S && S.hit && typeof PVV_BREAK !== 'undefined') { k = S.n * 2 + S.hit[i]; dmg = PVV_BREAK.dmg; }
  if (k === null) return 0;
  const was = F.crbRuleK;
  F.crbRuleK = k;
  if (was === null || was === undefined) return 0;
  // Balanço: a recarga do Homem ao Mar só sobe quando ele vai ao mar; Arrebentação: a marca da onda vira 1 quando ela o
  // alcança (a onda seguinte zera a marca e soma 1 em `n`)
  if (id === 'pvvList') return k > was ? dmg : 0;
  return k > was && S.hit[i] ? dmg : 0;
}
// a vida que sumiu desde a marca, tirando regra e cinemática, passa pela casca como um golpe (frações acumulam)
function crbLedger(M, F) {
  const rule = crbRuleTook(M, F);
  if (F.crbMark === undefined || F.crbMark === null) { F.crbMark = F.hp; return; }
  if (M.cine || F.crbCineSeen || F.st === 'cineVictim' || F.st === 'cine') {
    // na cinemática a marca só anda; o primeiro quadro depois dela também (o último dano dela cai depois do passo dele)
    F.crbCineSeen = !!M.cine || F.st === 'cineVictim';
    F.crbMark = F.hp;
    return;
  }
  const gap = F.crbMark - F.hp - rule;
  F.crbMark = F.hp;
  if (gap <= 0 || F.hp <= 0 || F.koed || M.phase !== 'fight') return;
  if (!F.crbShell) {
    F.crbCarry += gap * CRB_NAKED_EXTRA;
    const extra = Math.floor(F.crbCarry + 1e-9);
    if (extra > 0) { F.crbCarry -= extra; F.hp = Math.max(1, F.hp - extra); emit(M, 'crbNakedHit', F, { extra, loose: true }); }
  } else {
    F.crbCarry += gap * crbAbsRate(F);
    const abs = Math.min(Math.floor(F.crbCarry + 1e-9), F.crbShellHp);
    if (abs > 0) {
      F.crbCarry -= abs;
      F.hp = Math.min(F.hpMax, F.hp + abs);
      F.crbShellHp -= abs;
      emit(M, 'crbShellHit', F, { abs, left: F.crbShellHp, kind: F.crbShell, loose: true });
      if (F.crbShellHp <= 0) crbBreak(M, F, 'hit');
    }
  }
  F.crbMark = F.hp;
}
// a Queda de Casca depende da casca: capacete pesa 30% a mais; sem casca é um pisão fraco
function crbModHit(M, A, D, h, p, P) {
  if (P || A.mv !== 'JSD') return h;
  if (A.crbShell === 2) return Object.assign({}, h, { dmg: Math.round(h.dmg * 1.3), stop: h.stop + 2 });
  if (A.crbShell === 0) return Object.assign({}, h, { dmg: Math.round(h.dmg * 0.4), kb: [160, 0], akb: [160, -300], gb: false, big: 0, stun: 16 });
  return h;
}
Object.assign(CHAR_DEFS.crab, {
  onTick: crbOnTick, afterState: crbAfterState, canStart: crbCanStart,
  absorbHit: crbAbsorbHit, onDefend: crbOnDefend, onLethal: crbOnLethal, modHit: crbModHit,
});

// segura o oponente num ponto do mundo (os combos de pinça calculam a trajetória)
function crbHoldAt(O, x, y, k, anim) {
  if (O.st === 'hitstun' && y < -4) { setState(O, 'juggle'); O.stunT = 12; }
  O.x = lerp(O.x, clamp(x, -crbLim(), crbLim()), k); O.y = Math.min(O.st === 'juggle' ? -2 : 0, lerp(O.y, y, k));
  O.vx = 0; O.vy = 0; O.grav = 1; O.noPush = 1;
  O.stunT = Math.max(O.stunT, O.sf + 8);
  if (anim && O.anim !== anim) playAnim(O, anim);
}
// segura o oponente na frente dele entre f0 e f1 (no chão, se dy = 0), se o primeiro acerto entrou
function crbHoldRel(M, F, O, f, f0, f1, dx, dy, k, anim) {
  if (f < f0 || f > f1 || !(F.hitMask & 1) || !CRB_HELD_ST.has(O.st) || O.hp <= 0) return false;
  if (dy <= 0 && O.y > -4 && O.st === 'hitstun') {
    O.x = lerp(O.x, clamp(F.x + F.face * dx, -crbLim(), crbLim()), k); O.vx = 0; O.noPush = 1;
    O.stunT = Math.max(O.stunT, O.sf + 8);
    if (anim && O.anim !== anim) playAnim(O, anim);
  } else crbHoldAt(O, F.x + F.face * dx, F.y - dy, k, anim);
  if (f === f1) O.noPush = 0;
  return true;
}
// o oponente fica onde está (sem empurrão) enquanto a coreografia acontece
function crbPin(F, O, f, f0, f1) {
  if (f < f0 || f > f1 || !(F.hitMask & 1) || O.st !== 'hitstun' || O.hp <= 0) return;
  O.vx = 0; O.stunT = Math.max(O.stunT, O.sf + 8);
}

// ---------- poses de base ----------
Object.assign(CHAR_DEFS.crab.poses, crbPoses({
  // beliscão: a garra pequena abre, o ombro de trás vai e ela fecha seca
  crbPinchW: { hip: [-8, -64], ln: 6, hd: -2, hF: [36, -22], pa: -34, hB: [12, 2], fF: [44, 0], fB: [-46, 0], aux: 0.2, nk: 1 },
  crbPinch: { hip: [14, -60], ln: 22, hd: -4, hF: [28, -26], pa: -44, hB: [62, -12], fF: [62, 0], fB: [-44, 0], aux: 0.2, nk: 0 },
  crbPinchEnd: { hip: [10, -61], ln: 18, hd: 0, hF: [32, -22], pa: -36, hB: [50, -4], fF: [60, 0], fB: [-44, 0], aux: 0.2, nk: 0.3 },
  crbPinch2W: { hip: [10, -60], ln: 18, hd: 0, hF: [30, -24], pa: -40, hB: [40, 10], fF: [58, 0], fB: [-46, 0], aux: 0.2, nk: 1 },
  crbPinch2: { hip: [18, -58], ln: 26, hd: 2, hF: [30, -18], pa: -32, hB: [62, 4], fF: [64, 0], fB: [-46, 0], aux: 0.2, nk: 0 },
  crbPinch2Up: { hip: [18, -60], ln: 22, hd: -2, hF: [30, -20], pa: -36, hB: [58, -20], fF: [64, 0], fB: [-46, 0], aux: 0.2, nk: 0 },
  // garra grande: a gigante vai lá atrás aberta e vem com o corpo; fecha no impacto
  crbBigW: { hip: [-14, -62], ln: -10, hd: 6, hF: [-8, -32], pa: -130, hB: [30, 8], fF: [40, 0], fB: [-50, 0], aux: 1, nk: 0.2 },
  crbBig: { hip: [20, -56], ln: 30, hd: -4, hF: [58, -10], pa: -4, hB: [-12, 16], fF: [66, 0], fB: [-48, 0], aux: 0, nk: 0.2 },
  crbBigEnd: { hip: [16, -55], ln: 28, hd: 4, hF: [50, 4], pa: 10, hB: [-8, 20], fF: [66, 0], fB: [-48, 0], aux: 0.3, nk: 0.2 },
  // tesoura longa: recua o peso e a garra aberta entra reta, longe, e corta
  crbScissorW: { hip: [-16, -60], ln: -6, hd: 6, hF: [22, -20], pa: -18, hB: [-8, 10], fF: [36, 0], fB: [-54, 0], aux: 1, nk: 0 },
  crbScissor: { hip: [30, -56], ln: 30, hd: -4, hF: [62, -14], pa: -8, hB: [-22, 14], fF: [78, 0], fB: [-48, 0], aux: 1, nk: 0 },
  crbScissorCut: { hip: [28, -56], ln: 28, hd: -2, hF: [60, -10], pa: -2, hB: [-22, 14], fF: [76, 0], fB: [-48, 0], aux: 0, nk: 0 },
  // garra que levanta: agacha com a garra embaixo e ela sobe como pá
  crbScoopW: { hip: [-4, -46], ln: 28, hd: 16, hF: [44, 30], pa: 64, hB: [16, 24], fF: [44, 0], fB: [-44, 0], aux: 0.9, nk: 0.2 },
  crbScoop: { hip: [16, -74], ln: -6, hd: -16, hF: [40, -46], pa: -78, hB: [-16, 0], fF: [56, 0], fB: [-36, 0], aux: 0.1, nk: 0.2 },
  crbScoopTop: { hip: [14, -80], ln: -12, hd: -20, hF: [24, -58], pa: -96, hB: [-18, 4], fF: [52, 0], fB: [-34, 0], aux: 0.4, nk: 0.2 },
  // pata de lado: a pata da frente sobe dobrada e sai reta, de banda
  crbSideKW: { hip: [-6, -72], ln: -10, hd: 4, hF: [30, -24], pa: -40, hB: [16, 0], fF: [30, -44], fB: [-22, 0], aux: 0.3 },
  crbSideK: { hip: [-10, -70], ln: -26, hd: 10, hF: [22, -30], pa: -50, hB: [0, 8], fF: [94, -44], fB: [-22, 0], aux: 0.3 },
  // rasteira de areia: senta e a pata varre rente, levantando areia
  crbSandW: { hip: [-6, -48], ln: 24, hd: 6, hF: [36, 16], pa: 20, hB: [14, 20], fF: [40, 0], fB: [-42, 0] },
  crbSand: { hip: [8, -34], ln: 36, hd: -6, hF: [40, 30], pa: 30, hB: [-20, 20], fF: [102, -4], fB: [-26, 0] },
  // no ar: beliscão, patas em leque, garra martelo
  crbAirPinchW: { hip: [0, -88], ln: -8, hd: 4, hF: [30, -30], pa: -50, hB: [10, -10], fF: [22, -32], fB: [-14, -22], nk: 1 },
  crbAirPinch: { hip: [0, -86], ln: 18, hd: 0, hF: [26, -20], pa: -30, hB: [62, 0], fF: [26, -36], fB: [-14, -16], nk: 0 },
  crbFanA: { hip: [0, -86], ln: -14, hd: 6, hF: [30, -20], pa: -30, hB: [-24, -6], fF: [78, -30], fB: [-6, -40] },
  crbFanB: { hip: [0, -86], ln: -10, hd: 6, hF: [28, -16], pa: -26, hB: [-26, -4], fF: [14, -50], fB: [72, -24] },
  crbHammerW: { hip: [0, -92], ln: -20, hd: -10, hF: [10, -62], pa: -100, hB: [-10, -40], fF: [18, -40], fB: [-12, -24], aux: 1 },
  crbHammer: { hip: [0, -86], ln: 30, hd: 14, hF: [46, 40], pa: 64, hB: [-16, 20], fF: [12, -28], fB: [-14, -18], aux: 0 },
}));

MOVES.crab = {
  L1: {
    name: 'Beliscão', s: 5, a: 3, r: 12,
    anim: [[0, 'ready'], [3, 'crbPinchW', 'o'], [5, { p: 'crbPinch', gh: 0.4 }, 'snap'], [8, 'crbPinch'], [13, 'crbPinchEnd', 'o'], [20, 'ready', 'sine']],
    vel: [[0, 0], [3, 210], [6, 0]],
    hits: [{ f: 5, n: 3, seg: CRB_SMALL, pad: 20, dmg: 36, stun: 18, bstun: 11, kb: [200, 0], stop: 4, h: 'high', fx: 'crbPinch', sfx: 'crbPinch' }],
    ev: [[5, 'crbPinchFx']],
    cancel: ['L2', 'K', 'HF', 'HU', 'S', 'X'], cw: [5, 15],
  },
  // beliscão duplo: dois estalos da pequena, um no peito e um no queixo
  L2: {
    name: 'Beliscão Duplo', s: 5, a: 6, r: 13,
    anim: [[0, 'crbPinch'], [3, { p: 'crbPinch2W', gh: 0.2 }, 'o'], [5, { p: 'crbPinch2', gh: 0.5 }, 'snap'], [7, { p: 'crbPinch2W', nk: 0.9 }, 'o'], [9, { p: 'crbPinch2Up', gh: 0.5 }, 'snap'], [15, 'crbPinchEnd', 'o'], [24, 'ready', 'sine']],
    vel: [[0, 0], [3, 220], [9, 60], [10, 0]],
    hits: [
      { f: 5, n: 2, seg: CRB_SMALL, pad: 20, dmg: 20, stun: 22, bstun: 10, kb: [60, 0], stop: 3, h: 'mid', fx: 'crbPinch', sfx: 'crbPinch' },
      { f: 9, n: 2, seg: CRB_SMALL, pad: 21, dmg: 22, stun: 22, bstun: 12, kb: [230, 0], stop: 4, h: 'high', fx: 'crbPinch', sfx: 'crbPinch' },
    ],
    ev: [[5, 'crbPinchFx'], [9, 'crbPinchFx']],
    cancel: ['H', 'HF', 'HU', 'K', 'S', 'X'], cw: [9, 18],
  },
  H: {
    name: 'Garra Grande', s: 15, a: 4, r: 24,
    anim: [
      [0, 'ready'], [6, { p: 'crbBigW', gh: 0.2 }, 'o'], [12, { p: 'crbBigW', hip: [-16, -60], ln: -14 }], [15, { p: 'crbBig', gh: 1 }, 'snap'],
      [19, 'crbBig'], [30, 'crbBigEnd', 'o'], [43, 'ready', 'sine'],
    ],
    vel: [[0, 0], [12, 0], [15, 260], [18, 0]],
    hits: [{ f: 15, n: 4, seg: CRB_CLAW, pad: 24, dmg: 88, stun: 26, bstun: 18, kb: [420, -40], stop: 9, h: 'high', fx: 'crbClaw', sfx: 'crbClaw', g: 30, big: 1 }],
    ev: [[6, 'crbClawOpen'], [15, 'crbBigFx']],
    cancel: ['S', 'X'], cw: [15, 32],
  },
  HF: {
    name: 'Tesoura Longa', s: 14, a: 5, r: 23,
    anim: [[0, 'ready'], [7, { p: 'crbScissorW', gh: 0.2 }, 'o'], [11, { p: 'crbScissorW', hip: [-20, -58] }], [14, { p: 'crbScissor', gh: 1 }, 'snap'], [16, { p: 'crbScissorCut', gh: 0.6 }, 'snap'], [19, 'crbScissorCut'], [27, 'crbBigEnd', 'o'], [42, 'ready', 'sine']],
    vel: [[0, 0], [10, 0], [12, 620], [18, 280], [22, 0]],
    armor: [9, 14],
    hits: [{ f: 14, n: 5, seg: CRB_CLAW_SH, pad: 24, dmg: 86, stun: 28, bstun: 17, kb: [820, -150], stop: 9, wb: true, h: 'mid', fx: 'crbClaw', sfx: 'crbClaw', big: 1, chip: 4 }],
    ev: [[7, 'crbClawOpen'], [14, 'crbScissorFx']],
    cancel: ['S', 'X'], cw: [14, 30],
  },
  // garra que levanta: lança o oponente para o alto
  HU: {
    name: 'Garra que Levanta', s: 10, a: 5, r: 22,
    anim: [[0, 'ready'], [5, { p: 'crbScoopW', gh: 0.2 }, 'o'], [10, { p: 'crbScoop', gh: 0.9 }, 'snap'], [13, 'crbScoopTop'], [16, { p: 'crbScoopTop', gh: 0.3 }], [27, { p: 'crbFall', gh: 0 }, 'o'], [37, 'ready', 'sine']],
    vel: [[0, 0], [4, 260], [10, 40], [12, 0]],
    hits: [{ f: 10, n: 5, seg: CRB_CLAW_SH, pad: 26, dmg: 66, stun: 34, bstun: 14, kb: [60, -1060], stop: 7, h: 'mid', fx: 'crbClaw', sfx: 'crbClaw', big: 1 }],
    ev: [[10, 'crbScoopFx']],
    jc: true, cancel: ['S', 'X'], cw: [10, 27],
  },
  K: {
    name: 'Pata de Lado', s: 7, a: 4, r: 15,
    anim: [[0, 'ready'], [4, 'crbSideKW', 'o'], [7, { p: 'crbSideK', gh: 0.5 }, 'snap'], [11, 'crbSideK'], [17, { p: 'crbSideKW', gh: 0 }, 'o'], [26, 'ready', 'sine']],
    vel: [[0, 0], [5, 120], [8, 0]],
    hits: [{ f: 7, n: 4, seg: CRB_LEG, pad: 21, dmg: 54, stun: 18, bstun: 13, kb: [380, 0], stop: 6, h: 'mid', fx: 'crbLeg', sfx: 'crbStep' }],
    ev: [[7, 'crbLegArc']],
    cancel: ['H', 'HF', 'HU', 'S', 'X'], cw: [7, 19],
  },
  KD: {
    name: 'Rasteira de Areia', s: 9, a: 5, r: 18,
    anim: [[0, 'ready'], [5, 'crbSandW', 'o'], [9, { p: 'crbSand', gh: 0.6 }, 'snap'], [14, 'crbSand'], [23, 'crbSandW', 'o'], [32, 'ready', 'sine']],
    hits: [{ f: 9, n: 5, seg: CRB_LEG, pad: 21, dmg: 54, stun: 20, bstun: 12, kb: [190, 0], kd: true, stop: 6, h: 'low', fx: 'crbSand', sfx: 'crbStep' }],
    ev: [[9, 'crbSandSweep']],
    cancel: ['S', 'X'], cw: [9, 22],
  },
  JL: {
    name: 'Beliscão Aéreo', s: 5, a: 4, r: 12, air: true, landLag: 5,
    anim: [[0, 'crbRise'], [3, 'crbAirPinchW', 'o'], [5, { p: 'crbAirPinch', gh: 0.6 }, 'snap'], [9, { p: 'crbAirPinch', gh: 0.3 }], [21, { p: 'crbFall', gh: 0 }, 'sine']],
    hits: [{ f: 5, n: 4, seg: CRB_SMALL, pad: 22, dmg: 38, stun: 18, kb: [220, -180], akb: [190, -360], stop: 4, h: 'high', fx: 'crbPinch', sfx: 'crbPinch' }],
    cancel: ['JK', 'JH', 'JS'], cw: [5, 16],
  },
  JK: {
    name: 'Patas em Leque', s: 6, a: 8, r: 12, air: true, landLag: 6,
    anim: [[0, 'crbRise'], [3, { p: 'crbTuck', ln: 10 }, 'o'], [6, { p: 'crbFanA', gh: 0.6 }, 'snap'], [10, { p: 'crbFanB', gh: 0.5 }, 'snap'], [14, { p: 'crbFanA', gh: 0.3 }, 'snap'], [26, { p: 'crbFall', gh: 0 }, 'sine']],
    hits: [{ f: 6, n: 8, seg: CRB_FEET, pad: 22, dmg: 48, stun: 20, kb: [320, -120], akb: [280, -340], stop: 5, h: 'high', fx: 'crbLeg', sfx: 'crbStep' }],
    ev: [[6, 'crbFanFx']],
    cancel: ['JH', 'JS'], cw: [6, 20],
  },
  JH: {
    name: 'Garra Martelo', s: 9, a: 6, r: 15, air: true, landLag: 10,
    anim: [[0, 'crbRise'], [5, { p: 'crbHammerW', gh: 0.2 }, 'o'], [9, { p: 'crbHammer', gh: 0.9 }, 'snap'], [15, { p: 'crbHammer', gh: 0.4 }], [30, { p: 'crbFall', gh: 0 }, 'sine']],
    hits: [{ f: 9, n: 6, seg: CRB_CLAW_SH, pad: 26, dmg: 72, stun: 22, kb: [240, -240], akb: [150, 1000], gb: true, stop: 8, h: 'high', fx: 'crbClaw', sfx: 'crbClaw', big: 1 }],
    ev: [[5, 'crbClawOpen']],
  },
};
