// Golpes do Carcereiro do Inferno (dados) — a mecânica e a base. Os outros ficam em infernal-special.js (especiais, as
// variantes com preso, Trancar, Bafo, supremo e IA), infernal-plus.js (direções, aéreos de ↓ e o combo neutro) e
// infernal-combos.js (sequências).
//
// MECÂNICA DE ASSINATURA — A PENA. Tudo é estado da simulação (determinístico), com o prefixo `crc`, no carcereiro:
//  - PENA (F.crcPena, 0 a 5): os anos que o rival deve a ESTE carcereiro. Atravessa as prisões; zera a cada round.
//  - PRENDER: só os acertos com `crcBind` fecham o grilhão (Gancho, Fisga do Alto, Gancho ao Alto em rival no ar e o
//    fecho da Revista e do Gancho de Açougue). Cada prisão lavra um ano (teto 5), encurta a corrente (332 − 32 por ano)
//    e dá o prazo (150 + 18 por ano). Sem teleporte: a corrente nasce do tamanho da distância e recolhe 20 por quadro.
//    Prender quem já está preso só devolve 40 quadros de prazo.
//  - CUMPRIR: o prazo só anda com o preso livre ou defendendo, a mais de 6 do fim da corrente e sem ter puxado há pouco.
//    Prazo em zero: o grilhão abre e sai um ano. TETO: toda prisão acaba em 480 quadros (600 trancada), sem tirar ano.
//  - FUGIR É PUXAR (onTaut): só conta a intenção do preso (andando, correndo, de dash ou no ar para longe). A tensão sobe
//    3,5 por quadro e desce 1; a 100, o TRANCO (12 + 4 por ano, sem escala, traz o preso de volta). Quando é o carcereiro
//    que recua, ou o Recolher, o motor só arrasta o preso: nem tensão, nem "puxou".
//  - RICOCHETE: arremessado contra o fim da corrente, o preso volta como de uma parede (uma vez por combo).
//  - LANCES DE CORRENTE (golpes com `crcLance`): acabam a prisão, somam dano por ano e gastam um ano. Só não se
//    bloqueiam se o preso puxou (F.crcPuxouT > 0, ou a trava F.crcOpen do começo do lance).
//  - TRANCAR (↓ pesado com preso e chave): o prazo recomeça, cumprir não tira ano e o lance não gasta ano. A chave fica
//    na fechadura; se o grilhão cair porque ELE saiu do ar (apanhou, foi aparado, caiu), a chave vai ao chão e só ele a
//    recolhe.
//  - O passo da prisão roda num projétil gerente (crcWard): o projStep vem depois dos dois lutadores, então a conta é a
//    mesma nos slots 0 e 1.
'use strict';

const CRC_PENA_MAX = 5, CRC_KEYS = 3;
const CRC_LEN0 = 332, CRC_LEN_ANO = 32, CRC_LEN_MIN = 116;
const CRC_PRAZO0 = 150, CRC_PRAZO_ANO = 18, CRC_PRAZO_LOCK = 60, CRC_REBIND = 40;
const CRC_TETO = 480, CRC_TETO_LOCK = 600;
const CRC_BIND_T = 600, CRC_REEL_V = 20, CRC_SLACK = 6;
const CRC_TENS_MAX = 100, CRC_TENS_PULL = 3.5, CRC_TENS_DASH = 12, CRC_TENS_DECAY = 1, CRC_PUXOU_T = 20;
const CRC_TRANCO_DMG = 12, CRC_TRANCO_ANO = 4, CRC_TRANCO_CD = 40, CRC_TRANCO_BACK = 120;
const CRC_RICO_MIN = 380, CRC_RICO_KEEP = 0.62, CRC_RICO_BACK = 360, CRC_RICO_UP = -470;
const CRC_REEL_STEP = 56, CRC_REEL_HIT = 10;
const CRC_KEY_LIFE = 300, CRC_KEY_REACH = 34, CRC_KEY_SETTLE = 24;     // a chave quica 24 quadros antes de poder ser recolhida
// a IA genérica toma por "projétil chegando" todo projétil inativo com menos de 31 quadros (ai.js): o gerente e a chave
// nascem com o relógio do motor (P.t) já passado disso e contam a própria idade em P.age
const CRC_PROJ_OLD = 31;
const CRC_HANG_Y = -170, CRC_HANG_FLOOR = -6, CRC_HANG_BASE = 40, CRC_HANG_ANO = 8, CRC_HANG_MAX = 80;
const CRC_MSG_T = 70;
// o gancho anda 460 em 14 quadros e volta (a ficha previa 420; subiu para 460, a primeira alavanca dela para quem fica
// abaixo de 40% no equilíbrio)
const CRC_HOOK_REACH = 460, CRC_HOOK_OUT = 14, CRC_HOOK_STEP = CRC_HOOK_REACH / CRC_HOOK_OUT;

const CRC_HOOK = ['sh', 'eF', 'hF', 'hook'];           // do ombro ao gancho (acerta mesmo colado)
const CRC_HOOKC = ['hF', 'hook'];                      // só a corrente do gancho
const CRC_BALL = ['sh', 'eB', 'hB', 'ball'];           // do ombro à bola de ferro
const CRC_BALLC = ['hB', 'ball'];
const CRC_CUFF = ['sh', 'eB', 'hB'];                   // o antebraço de trás (a manilha)
const CRC_FIST = ['sh', 'eF', 'hF'];
const CRC_LEG = ['kF', 'fF'];
const CRC_LEG_HIP = ['hip', 'kF', 'fF'];
const CRC_HEEL = ['hip', 'kB', 'fB'];
const CRC_KNEE = ['hip', 'kF'];

const crcLim = () => ARENA.half - ARENA.wallPad;
const crcBound = (F, O) => !!O && O.boundT > 0 && O.boundBy === F.slot;
const crcLenFor = pena => CRC_LEN0 - CRC_LEN_ANO * pena;
const crcPrazoFor = pena => CRC_PRAZO0 + CRC_PRAZO_ANO * pena;
// o rival ainda não deu o passo deste quadro (o carcereiro está no slot 0): conta um quadro a mais nos prazos que o
// carcereiro escreve no rival, para o resultado ser o mesmo nos dois slots
const crcLate = (F, O) => (O.slot > F.slot ? 1 : 0);
const CRC_SERVE_ST = new Set(['idle', 'walk', 'run', 'brake', 'block', 'blockstun', 'parry', 'land', 'prejump', 'air', 'dash', 'backdash']);
const CRC_PULL_ST = new Set(['walk', 'run', 'dash', 'backdash', 'air', 'airdash', 'prejump', 'land']);
const CRC_DASH_ST = new Set(['dash', 'backdash', 'airdash']);
const CRC_STUN_ST = new Set(['hitstun', 'juggle']);
const CRC_KEY_NO = new Set(['hitstun', 'juggle', 'down', 'getup', 'tech', 'ko', 'koDown', 'cine', 'cineVictim', 'grabbed', 'parried', 'gbreak', 'frozen', 'thaw', 'blockstun']);

// ---------- estado ----------
function crcInit(M, F, O) {
  if (F.crcRound === M.round) return;
  F.crcRound = M.round;
  F.crcPena = 0; F.crcPrazo = 0; F.crcTotalT = 0; F.crcLen = CRC_LEN0; F.crcTens = 0; F.crcPuxouT = 0; F.crcLock = 0;
  F.crcKeys = CRC_KEYS; F.crcHang = 0; F.crcHangX = 0; F.crcRico = 0; F.crcAct = 0; F.crcTrancoCD = 0; F.crcOpen = 0;
  F.crcMsg = ''; F.crcMsgT = 0; F.crcDashAt = -1; F.crcPullN = 0; F.crcXPena = 0; F.crcXAt = 0;
  if (O && O.boundT > 0 && O.boundBy === F.slot) O.boundT = 0;
}
function crcSay(F, msg) { F.crcMsg = msg; F.crcMsgT = CRC_MSG_T; }
function crcClear(F) { F.crcAct = 0; F.crcPrazo = 0; F.crcTotalT = 0; F.crcTens = 0; F.crcPuxouT = 0; F.crcOpen = 0; F.crcRico = 0; F.crcPullN = 0; }
const crcMine = (M, F, type) => M.projectiles.filter(P => !P.dead && P.owner === F.slot && P.type === type);
// as três chaves: no aro, na fechadura (trancada) ou no chão (projétil). A conta fecha sempre em três, e a chave cujo
// projétil sumiu sem evento (cinemática, limpeza de palco) volta ao aro aqui
function crcKeyFix(M, F) {
  const want = clamp(CRC_KEYS - (F.crcLock ? 1 : 0) - crcMine(M, F, 'crcKey').length, 0, CRC_KEYS);
  if (F.crcKeys !== want) F.crcKeys = want;
}

// fecha o grilhão (o acerto já deixou o rival preso no motor: bind)
function crcArrest(M, A, D) {
  const full = crcPrazoFor(A.crcPena) + (A.crcLock ? CRC_PRAZO_LOCK : 0);
  if (A.crcAct) {
    A.crcPrazo = Math.min(full, A.crcPrazo + CRC_REBIND);
    D.boundLen = Math.max(A.crcLen, Math.min(D.boundLen, Math.abs(D.x - A.x)));
    emit(M, 'crcBind', A, { target: D.slot, pena: A.crcPena, again: true, len: A.crcLen });
    return;
  }
  A.crcPena = Math.min(CRC_PENA_MAX, A.crcPena + 1);
  A.crcLen = crcLenFor(A.crcPena); A.crcPrazo = crcPrazoFor(A.crcPena); A.crcTotalT = 0;
  A.crcTens = 0; A.crcPuxouT = 0; A.crcLock = 0; A.crcRico = 0; A.crcAct = 1; A.crcOpen = 0;
  D.boundLen = Math.max(A.crcLen, Math.abs(D.x - A.x));
  if (!crcMine(M, A, 'crcWard').length) spawnProjectile(M, A, D, 'crcWard', {});
  crcSay(A, A.crcPena >= CRC_PENA_MAX ? 'PERPÉTUA' : '');
  emit(M, 'crcBind', A, { target: D.slot, pena: A.crcPena, again: false, len: A.crcLen });
  emit(M, 'crcPena', A, { pena: A.crcPena, d: 1 });
}
// a prisão acaba por dentro (prazo, teto, lance, supremo): a chave da fechadura volta ao aro
function crcRelease(M, F, O, why) {
  if (crcBound(F, O)) { O.boundT = 0; emit(M, 'unbind', O, { by: F.slot, why }); }
  if (F.crcLock) { F.crcLock = 0; F.crcKeys = Math.min(CRC_KEYS, F.crcKeys + 1); }
  crcClear(F);
  emit(M, 'crcFree', F, { why, target: O ? O.slot : 1 - F.slot, pena: F.crcPena });
}
// a prisão acabou por fora (ele apanhou, foi aparado, caiu, cinemática do rival): se estava trancada, a chave cai
function crcLost(M, F, O) {
  if (F.crcLock) {
    F.crcLock = 0;
    spawnProjectile(M, F, O, 'crcKey', {});
    crcSay(F, 'CHAVE CAÍDA');
    emit(M, 'crcKeyDrop', F, { px: F.x, py: 0 });
  }
  crcClear(F);
  emit(M, 'crcFree', F, { why: 'fora', target: O ? O.slot : 1 - F.slot, pena: F.crcPena });
}
function crcSpendYear(M, F) {
  if (F.crcPena <= 0) return;
  F.crcPena--;
  emit(M, 'crcPena', F, { pena: F.crcPena, d: -1 });
}

// ---------- o passo da prisão (projétil gerente: depois dos dois lutadores, igual nos dois slots) ----------
function crcPrisonStep(M, A, D) {
  if (D.boundT < 30) D.boundT = 30;
  A.crcTotalT++;
  if (!CRC_STUN_ST.has(D.st)) A.crcRico = 0;
  if (D.boundLen > A.crcLen) D.boundLen = Math.max(A.crcLen, D.boundLen - CRC_REEL_V);
  if (A.crcTotalT >= (A.crcLock ? CRC_TETO_LOCK : CRC_TETO)) { crcRelease(M, A, D, 'teto'); return; }
  if (!CRC_SERVE_ST.has(D.st) || A.crcPuxouT > 0 || Math.abs(D.x - A.x) >= D.boundLen - CRC_SLACK) return;
  if (--A.crcPrazo > 0) return;
  const locked = A.crcLock;
  crcRelease(M, A, D, 'cumpriu');
  if (!locked) crcSpendYear(M, A);
  crcSay(A, 'PENA CUMPRIDA');
  emit(M, 'crcServed', A, { target: D.slot, pena: A.crcPena, locked: !!locked });
}
PROJ.crcWard = {
  life: 1e9, hits: 1, worldOut: true, noClash: true, noReflect: true,
  hit: { dmg: 999, stun: 0, kb: [0, 0] },
  init(M, P, F) { P.x = F.x; P.y = -9000; P.t = CRC_PROJ_OLD; },
  step(M, P) {
    const A = M.fighters[P.owner], D = M.fighters[1 - P.owner];
    P.x = clamp(A.x, -crcLim(), crcLim());
    if (!A.crcAct || !crcBound(A, D)) { killProj(M, P, 'crcEnd'); return; }
    // o puxão de mão do Recolher só pega o preso na ponta da corrente (decidido aqui, igual nos dois slots)
    if (A.mv === 'SNR' && A.mf === CRC_REEL_HIT && Math.abs(D.x - A.x) < D.boundLen - CRC_SLACK * 2) A.hitMask |= 1;
    crcPrisonStep(M, A, D);
  },
  active() { return false; },
};

// ---------- a chave caída: cravada no chão; só o carcereiro a recolhe; derrete e volta ao aro ----------
PROJ.crcKey = {
  life: CRC_PROJ_OLD + CRC_KEY_LIFE + 2, hits: 1, w: 30, h: 30, worldOut: true, noClash: true, noReflect: true,
  hit: { dmg: 999, stun: 0, kb: [0, 0] },
  init(M, P, F) { P.x = clamp(F.x, -crcLim(), crcLim()); P.y = -9000; P.gx = P.x; P.t = CRC_PROJ_OLD; P.age = 0; },
  step(M, P) {
    const A = M.fighters[P.owner];
    P.age = P.t - CRC_PROJ_OLD;
    if (P.age >= CRC_KEY_SETTLE && A.y >= 0 && Math.abs(A.x - P.gx) <= CRC_KEY_REACH && !CRC_KEY_NO.has(A.st) && A.hp > 0) {
      A.crcKeys = Math.min(CRC_KEYS, (A.crcKeys || 0) + 1);
      emit(M, 'crcKeyPick', A, { px: P.gx, py: 0, melt: false });
      killProj(M, P, 'crcPick');
      return;
    }
    if (P.age >= CRC_KEY_LIFE) {
      A.crcKeys = Math.min(CRC_KEYS, (A.crcKeys || 0) + 1);
      emit(M, 'crcKeyPick', A, { px: P.gx, py: 0, melt: true });
      killProj(M, P, 'crcMelt');
    }
  },
  active() { return false; },
};

// ---------- o rival içado: preso num ponto do ar (onTick e afterState, com o mesmo valor) ----------
// a gravidade que o rival ainda vai somar no próprio passo: a velocidade fica −g·DT e ele não cai nada, venha o passo
// dele antes ou depois do carcereiro
const crcHoldVy = O => -statsOf(O).gravity * O.grav * (O.st === 'juggle' ? 0.92 + O.juggle * 0.045 : 1) * DT;
function crcHangFix(M, F, O) {
  if (!(F.crcHang > 0) || !O) return;
  if (!CRC_STUN_ST.has(O.st) || O.hp <= 0) { F.crcHang = 0; O.noPush = 0; return; }
  if (O.st === 'hitstun') setState(O, 'juggle');
  O.x = F.crcHangX; O.y = Math.min(CRC_HANG_FLOOR, CRC_HANG_Y); O.vx = 0; O.vy = crcHoldVy(O); O.noPush = 1;
  O.stunT = Math.max(O.stunT, O.sf + 10 + crcLate(F, O));
  if (O.anim !== 'crcHeld') playAnim(O, 'crcHeld');
}
// o tempo acabou (onTick dele: o rival pode não ter dado o passo deste quadro ainda) ou o primeiro acerto o soltou (no
// combate, depois dos dois passos: a velocidade é a do golpe)
function crcHangEnd(F, O, timed) {
  F.crcHang = 0;
  if (!O) return;
  O.noPush = 0;
  if (!timed || O.st !== 'juggle') return;
  const late = crcLate(F, O);
  O.vy = late ? -statsOf(O).gravity * O.grav * (0.92 + O.juggle * 0.045) * DT : 0;
  O.stunT = O.sf + 16 + late;
  if (O.anim === 'crcHeld') playAnim(O, 'airHit');
}

// ---------- passo por quadro (só o estado dele) ----------
function crcOnTick(M, F, O) {
  crcInit(M, F, O);
  if (F.crcPuxouT > 0) F.crcPuxouT--;
  if (F.crcTens > 0) F.crcTens = Math.max(0, F.crcTens - CRC_TENS_DECAY);
  if (F.crcTrancoCD > 0) F.crcTrancoCD--;
  if (F.crcMsgT > 0) F.crcMsgT--;
  crcSafety(M, F, O);
  if (F.crcHang > 0) { if (--F.crcHang === 0) crcHangEnd(F, O, true); else crcHangFix(M, F, O); }
}
// rede de segurança: a prisão que acabou por fora, o gerente que sumiu e a conta das chaves
function crcSafety(M, F, O) {
  if (F.crcAct) {
    if (!crcBound(F, O)) crcLost(M, F, O);
    else if (!M.cine && !crcMine(M, F, 'crcWard').length) spawnProjectile(M, F, O, 'crcWard', {});
  }
  crcKeyFix(M, F);
}
function crcAfterState(M, F, O) {
  if (F.crcRound !== M.round) return;
  crcSafety(M, F, O);
  crcHangFix(M, F, O);
}

// ---------- contato ----------
// os lances somam dano por ano e só passam da guarda se o preso puxou; o Gancho ao Alto só prende quem está no ar
function crcModHit(M, A, D, h, p, P) {
  let out = h;
  if (h.crcBindAir && !(D.y < -2 || D.st === 'juggle' || D.st === 'air')) out = Object.assign({}, out, { bind: 0, crcBind: false });
  if (!crcBound(A, D)) return out;
  const open = A.crcOpen > 0 || A.crcPuxouT > 0;
  if (h.crcLance) {
    out = Object.assign({}, out, { dmg: h.dmg + (h.crcAno || 0) * A.crcPena },
      open ? { unblock: true, crcOpened: true } : null, open && h.crcOpenGb ? { gb: true } : null, A.crcPena >= CRC_PENA_MAX ? { big: 2 } : null);
  } else if (P && P.type === 'crcXHook' && open) out = Object.assign({}, out, { unblock: true, crcOpened: true });
  return out;
}
function crcLanceDone(M, A, D, h, hit) {
  const pena = A.crcPena, locked = A.crcLock, bound = crcBound(A, D);
  if (hit && h.crcHang && bound && D.hp > 0) {
    A.crcHang = Math.min(CRC_HANG_MAX, CRC_HANG_BASE + CRC_HANG_ANO * pena);
    A.crcHangX = clamp(D.x, -crcLim(), crcLim());
    emit(M, 'crcHang', A, { target: D.slot, px: A.crcHangX, py: CRC_HANG_Y, t: A.crcHang });
  }
  if (!bound) return;
  crcRelease(M, A, D, 'lance');
  if (!locked) crcSpendYear(M, A);
}
function crcOnContact(M, A, D, r, h, p, P) {
  crcInit(M, A, D);
  const hit = r === 'hit';
  // o primeiro acerto no rival içado o solta da argola
  if (hit && A.crcHang > 0 && !h.crcHang) crcHangEnd(A, D, false);
  if (h.crcLance) {
    // bloqueado (ou na armadura) também acaba a prisão e gasta o ano: só o trancado não gasta
    if (hit || ((r === 'block' || r === 'armor') && crcBound(A, D))) crcLanceDone(M, A, D, h, hit);
    return;
  }
  if (hit && h.crcBind && crcBound(A, D)) crcArrest(M, A, D);
}

// ---------- o fim da corrente (gancho do chainTether, depois dos dois lutadores) ----------
const CRC_TRANCO = Object.assign({}, HIT_DEFAULTS, {
  idx: 30, dmg: CRC_TRANCO_DMG, stun: 16, bstun: 0, kb: [0, 0], akb: [0, -260], stop: 6, h: 'mid', fx: 'crcIron', sfx: 'crcTranco', unblock: true, noScale: true, g: 0, big: 1,
});
function crcTranco(M, A, D) {
  const hit = Object.assign({}, CRC_TRANCO, { dmg: CRC_TRANCO_DMG + CRC_TRANCO_ANO * A.crcPena, pullTo: Math.max(40, A.crcLen - CRC_TRANCO_BACK) });
  const mask = A.hitMask, con = A.connected, conf = A.confirmed;
  applyContact(M, A, D, hit, [D.x, D.y - 110], null);
  A.hitMask = mask; A.connected = con; A.confirmed = conf;
  A.crcTens = 0; A.crcTrancoCD = CRC_TRANCO_CD;
  emit(M, 'crcTranco', A, { target: D.slot, pena: A.crcPena, px: D.x, py: D.y - 100 });
}
function crcOnTaut(M, A, D, side) {
  if (!A.crcAct) return false;
  // ricochete: o arremessado bate no fim da corrente e volta
  if (!A.crcRico && CRC_STUN_ST.has(D.st) && D.vx * side >= CRC_RICO_MIN) {
    A.crcRico = 1;
    D.vx = -side * Math.max(CRC_RICO_BACK, Math.abs(D.vx) * CRC_RICO_KEEP);
    D.vy = Math.min(D.vy, CRC_RICO_UP);
    if (D.st !== 'juggle') { setState(D, 'juggle'); D.stunT = Math.max(D.stunT, 30); D.y = Math.min(D.y, -2); }
    D.wb = false;
    playAnim(D, 'wallSplat');
    emit(M, 'crcRico', A, { target: D.slot, side, px: D.x, py: D.y - 100 });
    return true;
  }
  // puxão: só a intenção do preso (se é o carcereiro que recua, ele está parado e nada disto acontece)
  const away = side > 0 ? IN.RIGHT : IN.LEFT;
  if (!CRC_PULL_ST.has(D.st) || !(held(D, away) || D.vx * side > 0)) return false;
  A.crcPuxouT = CRC_PUXOU_T;
  let add = CRC_TENS_PULL;
  if (CRC_DASH_ST.has(D.st)) { const at = M.frame - D.sf; if (A.crcDashAt !== at) { A.crcDashAt = at; add += CRC_TENS_DASH; } }
  A.crcTens = Math.min(CRC_TENS_MAX, A.crcTens + add);
  if (A.crcPullN++ % 8 === 0) emit(M, 'crcPull', A, { target: D.slot, tens: Math.round(A.crcTens), px: D.x, py: D.y - 100 });
  if (A.crcTens >= CRC_TENS_MAX && A.crcTrancoCD <= 0) crcTranco(M, A, D);
  return false;
}
function crcOnStart(M, F, O) { crcInit(M, F, O); F.crcOpen = 0; }
Object.assign(CRC_DEF, { onTick: crcOnTick, afterState: crcAfterState, modHit: crcModHit, onContact: crcOnContact, onTaut: crcOnTaut, onStart: crcOnStart });

// ---------- ajudas dos roteiros ----------
const crcFaceO = (F, O) => { F.face = sgn(O.x - F.x) || F.face; };
const CRC_HELD_ST = new Set(['hitstun', 'juggle', 'grabbed']);
// o primeiro acerto do golpe entrou e o rival ainda está atordoado
const crcCanHold = (F, O) => (F.hitMask & 1) && CRC_HELD_ST.has(O.st) && O.hp > 0 && F.connected && F.confirmed;
// leva o rival a um ponto do mundo (atordoado, sem deslizar nem cair)
function crcPinTo(F, O, tx, ty, k, anim) {
  if (O.st === 'hitstun') { setState(O, 'juggle'); O.stunT = 12; }
  O.x = lerp(O.x, clamp(tx, -crcLim(), crcLim()), k); O.y = Math.min(CRC_HANG_FLOOR, lerp(O.y, ty, k));
  // −g·DT só quando o rival ainda vai dar o passo deste quadro (carcereiro no slot 0); se ele já andou, a sobra iria
  // para o quadro seguinte e o slot 1 divergiria
  O.vx = 0; O.grav = 1; O.vy = crcLate(F, O) ? crcHoldVy(O) : 0; O.noPush = 1;
  O.stunT = Math.max(O.stunT, O.sf + 8 + crcLate(F, O));
  if (anim && O.anim !== anim) playAnim(O, anim);
}
// entre f0 e f1 o rival fica na ponta do gancho (ou da bola): acompanha a ponta da corrente da pose do quadro
function crcGrip(M, F, O, f, f0, f1, o = {}) {
  if (f < f0 || f > f1 || !crcCanHold(F, O)) return false;
  const C = charOf(F), S = sampleSkel(C, C.anims['mv.' + F.mv], f), p = S[o.tip || 'hook'] || S.hF;
  crcPinTo(F, O, F.x + F.face * (p[0] + (o.dx || 0)), F.y + p[1] + (o.dy === undefined ? 104 : o.dy), o.k || 0.45, o.anim || 'airHit');
  if (f === f1) O.noPush = 0;
  return true;
}
// o rival fica de pé onde está (atordoado) enquanto o carcereiro trabalha em volta dele
function crcStay(M, F, O, f, f0, f1, anim) {
  if (f < f0 || f > f1 || !crcCanHold(F, O)) return false;
  if (O.y < -2) { crcPinTo(F, O, O.x, O.y, 0.4, anim === 'hitLow' ? 'airHit' : anim || 'airHit'); if (f === f1) O.noPush = 0; return true; }
  O.vx = 0; O.noPush = f === f1 ? 0 : 1;
  O.stunT = Math.max(O.stunT, O.sf + 8 + crcLate(F, O));
  if (anim && O.anim !== anim) playAnim(O, anim);
  return true;
}

// ---------- poses de base ----------
Object.assign(CRC_DEF.poses, crcPoses({
  // cutucão de gancho: a mão recolhe ao peito e espeta curto, com a ponta do gancho
  crcJabW: { hip: [-8, -78], ln: 8, hd: 12, hF: [8, -2], hB: [-16, 36], fF: [34, 0], fB: [-38, 0], cl: 30, ca: -50 },
  crcJab: { hip: [10, -76], ln: 20, hd: 6, hF: [58, -10], hB: [-20, 34], fF: [48, 0], fB: [-40, 0], cl: 44, ca: -4 },
  crcJabEnd: { hip: [8, -77], ln: 18, hd: 8, hF: [46, 10], hB: [-18, 36], fF: [46, 0], fB: [-40, 0], cl: 40, ca: 44 },
  // costas da manilha: o antebraço de trás cruza e bate de dorso com o ferro do pulso
  crcCuffW: { hip: [-6, -76], ln: 4, hd: 10, hF: [24, 12], hB: [26, -28], fF: [36, 0], fB: [-38, 0] },
  crcCuff: { hip: [16, -74], ln: 24, hd: 4, hF: [-4, 22], hB: [58, -12], fF: [54, 0], fB: [-38, -2] },
  crcCuffEnd: { hip: [14, -75], ln: 20, hd: 6, hF: [6, 22], hB: [44, 10], fF: [52, 0], fB: [-38, 0] },
  // bola na costela: a bola vem de trás, de lado, na altura das costelas
  crcRibW: { hip: [-12, -76], ln: -6, hd: 10, hF: [30, 6], hB: [-40, 12], fF: [34, 0], fB: [-42, 0], bl: 96, ba: 164 },
  crcRib: { hip: [16, -68], ln: 26, hd: 0, hF: [14, 24], hB: [54, 18], fF: [56, 0], fB: [-44, 0], bl: 96, ba: 2, glow: 0.4 },
  crcRibEnd: { hip: [14, -70], ln: 22, hd: 2, hF: [18, 24], hB: [46, 28], fF: [54, 0], fB: [-44, 0], bl: 96, ba: 58 },
  // chicote de ronda: um passo longo e o gancho estica até o fim da corrente
  crcWhipW: { hip: [-16, -74], ln: -6, hd: 8, hF: [-24, -22], hB: [-10, 36], fF: [34, 0], fB: [-48, 0], cl: 90, ca: 168 },
  crcWhip: { hip: [26, -66], ln: 28, hd: -2, hF: [62, -4], hB: [-22, 32], fF: [80, 0], fB: [-52, 0], cl: 116, ca: 0, glow: 0.4 },
  crcWhipEnd: { hip: [20, -68], ln: 22, hd: 2, hF: [54, 10], hB: [-20, 34], fF: [74, 0], fB: [-50, 0], cl: 100, ca: 46 },
  // bola que sobe: sai de baixo, à frente, e sobe por cima da cabeça
  crcUpW: { hip: [-4, -56], ln: 24, hd: 8, hF: [30, 28], hB: [26, 36], fF: [40, 0], fB: [-40, 0], bl: 90, ba: 84 },
  crcUpMid: { hip: [8, -80], ln: 4, hd: -4, hF: [26, 14], hB: [56, -12], fF: [34, 0], fB: [-30, 0], bl: 96, ba: -14, glow: 0.4 },
  crcUp: { hip: [6, -86], ln: -6, hd: -12, hF: [26, 10], hB: [34, -54], fF: [30, -4], fB: [-16, 0], bl: 96, ba: -78, glow: 0.4 },
  // bota de ferro: chute frontal seco, de sola
  crcBootW: { hip: [-8, -84], ln: -6, hd: 10, hF: [26, 20], hB: [-14, 32], fF: [30, -44], fB: [-12, 0] },
  crcBoot: { hip: [-8, -84], ln: -22, hd: 14, hF: [20, 16], hB: [-18, 30], fF: [88, -58], fB: [-12, 0] },
  // corrente no tornozelo: agacha e a corrente do gancho chicoteia rente ao chão
  crcAnkleW: { hip: [-4, -56], ln: 26, hd: 6, hF: [30, 30], hB: [-10, 40], fF: [36, 0], fB: [-40, 0], cl: 50, ca: 170 },
  crcAnkle: { hip: [4, -46], ln: 36, hd: -2, hF: [56, 40], hB: [-8, 42], fF: [60, 0], fB: [-40, 0], cl: 112, ca: 12 },
  // no ar
  crcAirHookW: { hip: [0, -90], ln: 4, hd: 6, hF: [10, -30], hB: [-24, 20], fF: [20, -38], fB: [-12, -20], cl: 40, ca: -100 },
  crcAirHookS: { hip: [0, -88], ln: 22, hd: 2, hF: [52, 20], hB: [-28, 16], fF: [24, -36], fB: [-14, -14], cl: 54, ca: 50 },
  crcAirBootW: { hip: [0, -90], ln: 10, hd: 8, hF: [26, -10], hB: [-24, 14], fF: [16, -46], fB: [-16, -24] },
  crcAirBoot: { hip: [0, -88], ln: -16, hd: 12, hF: [22, -16], hB: [-30, 8], fF: [62, -8], fB: [-14, -40] },
  crcAirArcW: { hip: [0, -92], ln: -18, hd: 8, hF: [26, -10], hB: [-10, -60], fF: [20, -34], fB: [-14, -18], bl: 92, ba: -122 },
  crcAirArc: { hip: [0, -88], ln: 30, hd: -4, hF: [16, 26], hB: [50, 20], fF: [26, -40], fB: [-10, -22], bl: 96, ba: 52, glow: 0.4 },
}));

MOVES.infernal = {
  L1: {
    name: 'Cutucão de Gancho', s: 6, a: 3, r: 10,
    anim: [[0, 'ready'], [3, 'crcJabW', 'o'], [6, { p: 'crcJab', gh: 0.3 }, 'snap'], [9, 'crcJab'], [13, 'crcJabEnd', 'o'], [19, 'ready', 'sine']],
    vel: [[0, 0], [4, 200], [7, 0]],
    hits: [{ f: 6, n: 3, seg: CRC_HOOK, pad: 14, dmg: 32, stun: 18, bstun: 11, kb: [200, 0], stop: 4, h: 'high', fx: 'crcIron', sfx: 'crcHook' }],
    ev: [[6, 'crcHookFx']],
    cancel: ['L2', 'K', 'HF', 'HU', 'S', 'X'], cw: [6, 15],
  },
  L2: {
    name: 'Costas da Manilha', s: 6, a: 3, r: 12,
    anim: [[0, 'crcJab'], [3, { p: 'crcCuffW', gh: 0.2 }, 'o'], [6, { p: 'crcCuff', gh: 0.5 }, 'snap'], [9, 'crcCuff'], [14, 'crcCuffEnd', 'o'], [21, 'ready', 'sine']],
    vel: [[0, 0], [3, 230], [7, 0]],
    hits: [{ f: 6, n: 3, seg: CRC_CUFF, pad: 20, dmg: 38, stun: 21, bstun: 12, kb: [230, 0], stop: 5, h: 'mid', fx: 'crcIron', sfx: 'crcRattle' }],
    ev: [[6, 'crcCuffFx']],
    cancel: ['H', 'HF', 'HU', 'K', 'S', 'X'], cw: [6, 17],
  },
  // a bola de ferro vem de trás, larga, na costela: o golpe que ele dá com o corpo inteiro. A bola passa por baixo (quadro
  // 12) em vez de cortar reto de trás para a frente: o rastro sai em leque curvo
  H: {
    name: 'Bola na Costela', s: 13, a: 4, r: 21,
    anim: [[0, 'ready'], [6, { p: 'crcRibW', gh: 0.1 }, 'o'], [11, { p: 'crcRibW', hip: [-14, -76] }, 'sine'], [12, { p: 'crcRibW', hip: [-4, -73], ln: 8, ba: 98, gh: 0.5 }, 'l'], [13, { p: 'crcRib', gh: 0.8 }, 'l'], [17, 'crcRib'], [26, 'crcRibEnd', 'o'], [38, 'ready', 'sine']],
    vel: [[0, 0], [10, -40], [12, 300], [16, 80], [19, 0]],
    hits: [{ f: 13, n: 4, seg: CRC_BALL, pad: 21, dmg: 84, stun: 26, bstun: 17, kb: [430, 0], stop: 9, h: 'mid', fx: 'crcBall', sfx: 'crcBall', g: 34, big: 1 }],
    ev: [[6, 'crcBallLift'], [13, 'crcBallFx']],
    cancel: ['S', 'X'], cw: [13, 30],
  },
  HF: {
    name: 'Chicote de Ronda', s: 14, a: 4, r: 22,
    anim: [[0, 'ready'], [8, { p: 'crcWhipW', gh: 0.2 }, 'o'], [12, { p: 'crcWhipW', hip: [-18, -74] }], [14, { p: 'crcWhip', gh: 0.9 }, 'snap'], [18, 'crcWhip'], [28, 'crcWhipEnd', 'o'], [40, 'ready', 'sine']],
    vel: [[0, 0], [10, 0], [12, 620], [17, 300], [21, 0]],
    hits: [{ f: 14, n: 4, seg: CRC_HOOK, pad: 16, dmg: 78, stun: 26, bstun: 16, kb: [820, -140], stop: 8, wb: true, h: 'mid', fx: 'crcIron', sfx: 'crcChain', big: 1, chip: 3 }],
    ev: [[12, 'crcStepFx'], [14, 'crcWhipFx']],
    cancel: ['S', 'X'], cw: [14, 29],
  },
  HU: {
    name: 'Bola que Sobe', s: 10, a: 5, r: 23,
    anim: [[0, 'ready'], [5, { p: 'crcUpW', gh: 0.2 }, 'o'], [10, { p: 'crcUpMid', gh: 0.8 }, 'snap'], [13, { p: 'crcUp', gh: 0.7 }], [16, { p: 'crcUp', gh: 0.3 }], [27, { p: 'crcApex', gh: 0 }, 'o'], [38, 'ready', 'sine']],
    vel: [[0, 0], [6, 160], [11, 0]],
    hits: [{ f: 10, n: 5, seg: CRC_BALL, pad: 20, dmg: 64, stun: 32, bstun: 14, kb: [60, -1150], stop: 7, h: 'mid', fx: 'crcBall', sfx: 'crcBall', big: 1, jp: 0 }],
    ev: [[5, 'crcChainFloor'], [10, 'crcBallFx']],
    jc: true, cancel: ['S', 'X'], cw: [10, 27],
  },
  K: {
    name: 'Bota de Ferro', s: 8, a: 3, r: 14,
    anim: [[0, 'ready'], [5, 'crcBootW', 'o'], [8, { p: 'crcBoot', gh: 0.4 }, 'snap'], [11, 'crcBoot'], [16, { p: 'crcBootW', gh: 0 }, 'o'], [25, 'ready', 'sine']],
    vel: [[0, 0], [5, 160], [9, 0]],
    hits: [{ f: 8, n: 3, seg: CRC_LEG_HIP, pad: 20, dmg: 52, stun: 18, bstun: 13, kb: [370, 0], stop: 6, h: 'mid', fx: 'crcBoot', sfx: 'crcBoot' }],
    ev: [[8, 'crcBootFx']],
    cancel: ['H', 'HF', 'HU', 'S', 'X'], cw: [8, 19],
  },
  KD: {
    name: 'Corrente no Tornozelo', s: 9, a: 4, r: 18,
    anim: [[0, 'ready'], [5, 'crcAnkleW', 'o'], [9, { p: 'crcAnkle', gh: 0.5 }, 'snap'], [13, 'crcAnkle'], [21, 'crcAnkleW', 'o'], [31, 'ready', 'sine']],
    vel: [[0, 0], [5, 120], [10, 0]],
    hits: [{ f: 9, n: 4, seg: CRC_HOOKC, pad: 17, dmg: 54, stun: 20, bstun: 12, kb: [190, 0], kd: true, stop: 6, h: 'low', fx: 'crcIron', sfx: 'crcChain' }],
    ev: [[9, 'crcChainFloor']],
    cancel: ['S', 'X'], cw: [9, 21],
  },
  JL: {
    name: 'Gancho Caído', s: 6, a: 3, r: 12, air: true, landLag: 5,
    anim: [[0, 'crcApex'], [3, 'crcAirHookW', 'o'], [6, { p: 'crcAirHookS', gh: 0.5 }, 'snap'], [9, { p: 'crcAirHookS', gh: 0.2 }], [21, { p: 'crcFall', gh: 0 }, 'sine']],
    hits: [{ f: 6, n: 3, seg: CRC_HOOK, pad: 18, dmg: 34, stun: 18, kb: [220, -180], akb: [200, -340], stop: 4, h: 'high', fx: 'crcIron', sfx: 'crcHook' }],
    ev: [[6, 'crcHookFx']],
    cancel: ['JK', 'JH', 'JS'], cw: [6, 16],
  },
  JK: {
    name: 'Bota que Cai', s: 7, a: 4, r: 12, air: true, landLag: 6,
    anim: [[0, 'crcApex'], [4, 'crcAirBootW', 'o'], [7, { p: 'crcAirBoot', gh: 0.6 }, 'snap'], [11, { p: 'crcAirBoot', gh: 0.2 }], [23, { p: 'crcFall', gh: 0 }, 'sine']],
    hits: [{ f: 7, n: 4, seg: CRC_LEG_HIP, pad: 22, dmg: 46, stun: 20, kb: [320, -120], akb: [300, -320], stop: 5, h: 'mid', fx: 'crcBoot', sfx: 'crcBoot' }],
    ev: [[7, 'crcBootFx']],
    cancel: ['JH', 'JS'], cw: [7, 18],
  },
  // a bola dá a volta por cima e desce: quica o rival no chão
  JH: {
    name: 'Bola em Arco', s: 10, a: 5, r: 14, air: true, landLag: 10,
    anim: [[0, 'crcApex'], [5, { p: 'crcAirArcW', gh: 0.2 }, 'o'], [10, { p: 'crcAirArc', gh: 0.8 }, 'snap'], [15, { p: 'crcAirArc', gh: 0.3 }], [29, { p: 'crcFall', gh: 0 }, 'sine']],
    hits: [{ f: 10, n: 5, seg: CRC_BALL, pad: 22, dmg: 72, stun: 22, kb: [260, -220], akb: [180, 900], gb: true, stop: 8, h: 'high', fx: 'crcBall', sfx: 'crcBall', big: 1 }],
    ev: [[10, 'crcBallFx']],
  },
};
