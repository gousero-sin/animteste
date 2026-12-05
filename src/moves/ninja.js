// Golpes do Ninja da Sombra (dados) — a base: fio curto, revés no pulso, lâmina por baixo, passo mudo, coice para o
// teto, sola surda, rasteira rente e os aéreos. Os outros ficam em ninja-special.js (especiais, ↓ e ← pesado, supremo e
// IA), ninja-extra.js (os golpes Sem Breu), ninja-plus.js (direções, aéreos de ↓ e etapas 2) e ninja-combos.js (os dez
// combos fluidos).
//
// MECÂNICA DE ASSINATURA — SOMBRA COMPRIDA. Tudo é estado da simulação (determinístico, igual nos slots 0 e 1), com o
// prefixo `kge`. A sombra é um corpo plano no chão cuja posição é uma CONTA (kgePoint, a única função que diz onde ela
// está; desenho, IA e golpes leem dela):
//  - BREU (F.kgeBreu, 0 a 100; o round começa em 50) é o comprimento dela: len = 50 + 1,5 × Breu (50 a 200 u).
//  - ALTURA: alt = clamp(−F.y, 0, 320). S = F.x + kgeDir × (len + alt), preso entre as paredes. No ar ela se solta dos
//    pés e escorrega (pular é mirar). PREGADA: S = kgeNail.x.
//  - LADO (F.kgeDir): o lado do rival (lido do passado guardado, O.hist), atualizado só com ele no chão e livre; trava na
//    decolagem, no golpe e no atordoamento. Empate de lado: fica o anterior.
//  - GANHA: +5 lâmina leve, +8 lâmina pesada, +3 chute, +2 bloqueado, +3 acerto de combo fluido, +10 aparo. Volta sozinho
//    0,1 por quadro (6 por segundo) com ele no chão e livre, só até 40. Golpe pago não rende Breu.
//  - PERDE: 0,1 por ponto de dano levado, 10 ao ser derrubado, 20 pisada, 20 arrancado de dentro.
//  - SOMBRA CHEIA: Breu ≥ 70 antes de pagar — o golpe de sombra sai com +12% de dano (modHit).
//  - SEM BREU (Breu menor que o custo, pisada ou recarga do prego): nenhum comando morre; o golpe pago troca no quadro 1
//    pelo seu id D* (ninja-extra.js), com animação e caixas próprias.
//  - PISADA: o rival POUSA (vindo do ar, nunca de golpe levado) na zona da sombra (no chão: dos pés até S, ±20; solta ou
//    pregada: S ±45) — −20, prego desfeito e 50 quadros SEM BREU. O pouso sai do passado guardado (O.hist) e a classe do
//    estado dele (pouso livre ou de golpe levado), que não muda com a ordem dos slots.
'use strict';

const KGE_MAX = 100, KGE_INICIO = 50, KGE_LEN0 = 50, KGE_LEN_K = 1.5, KGE_ALT_MAX = 320;
const KGE_VOLTA = 0.1, KGE_VOLTA_TETO = 40;
const KGE_GANHO_LEVE = 5, KGE_GANHO_PESADO = 8, KGE_GANHO_CHUTE = 3, KGE_GANHO_GUARDA = 2, KGE_GANHO_FLUIDO = 3, KGE_GANHO_APARO = 10;
// a pisada custa 12 (a ficha previa 20; a alavanca de equilíbrio dela, abaixo de 40%, é 20 → 12)
const KGE_PERDE_DANO = 0.1, KGE_PERDE_QUEDA = 10, KGE_PERDE_PISADA = 12, KGE_PERDE_ARRANCA = 20;
const KGE_CHEIA = 70, KGE_CHEIA_K = 1.12;
const KGE_CUSTO = { SN: 14, SF: 28, SD: 14, SB: 12, HD: 18, JS: 12, JSD: 24 };
const KGE_SEM = { SN: 'DSN', SF: 'DSF', SD: 'DSD', SB: 'DSB', HD: 'DHD', JS: 'DJS', JSD: 'DJD' };
const KGE_PREGO_T = 45, KGE_PREGO_CD = 90, KGE_PREGO_SOLTA = 320;
const KGE_PISADA_T = 50, KGE_PISA_CHAO = 20, KGE_PISA_SOLTA = 45;
const KGE_TRAVA = 4;                      // o ponto trava 4 quadros antes do acerto da sombra
const KGE_SF_ENTRA = 6, KGE_SF_VIAGEM = 8, KGE_SF_SEGURA = 14, KGE_SF_SAI = 16, KGE_SF_DRENO = 0.5;
const KGE_ROTULO_T = 40;                  // quadros dos rótulos ARRANCADO e PISADA no mundo

// lados em que a sombra acompanha o rival e o Breu volta sozinho: no chão e livre
const KGE_LIVRE = new Set(['idle', 'walk', 'run', 'dash', 'backdash', 'brake', 'land', 'block']);
// pouso que não é pisada: ele caiu de golpe levado (o estado já é de quem apanhou)
const KGE_POUSO_LEVADO = new Set(['down', 'tech', 'koDown', 'ko', 'juggle', 'hitstun', 'blockstun', 'getup', 'gbreak', 'parried', 'frozen', 'thaw', 'cineVictim', 'grabbed', 'cine']);

// segmentos de acerto
const KGE_LAMINA = ['hF', 'swTip'];
const KGE_BRACO = ['eF', 'hF', 'swTip'];
const KGE_PE = ['kF', 'fF'];
const KGE_PE_Q = ['hip', 'kF', 'fF'];
const KGE_PE_T = ['kB', 'fB'];

const kgeLim = () => ARENA.half - ARENA.wallPad;
// ganhos, gastos e regras só valem na luta (nada na entrada, no fim de round nem na cinemática)
const kgeLive = M => !!M && M.phase === 'fight' && !M.cine;

// ---------- estado ----------
function kgeInit(M, F) {
  if (F.kgeRound === M.round) return;
  F.kgeRound = M.round;
  F.kgeBreu = KGE_INICIO; F.kgeDir = F.face || 1; F.kgeSt = 'junta';
  F.kgeNail = null; F.kgeNailCd = 0; F.kgeStompT = 0; F.kgeHp = F.hp;
  F.kgeOSt = null; F.kgeOMv = null; F.kgePrevSt = F.st;
  F.kgeTrava = null; F.kgePago = -1; F.kgeMira = KGE_INICIO; F.kgeCheia = 0; F.kgeAlvo = 0; F.kgeX0 = 0;
  F.kgeArrT = 0; F.kgePisaT = 0;
}
const kgeBreuDe = F => (F.kgeBreu === undefined ? KGE_INICIO : F.kgeBreu);
const kgePagoAgora = F => F.kgePago === F.mvAt && F.st === 'attack';
// o golpe que acertou foi pago? (sem olhar o estado: na troca, quem está no slot 1 já está em hitstun quando o contato
// dele roda, e o golpe pago não pode passar por não pago)
const kgeFoiPago = F => F.kgePago !== undefined && F.kgePago === F.mvAt;
// durante um golpe pago a sombra guarda o comprimento de antes de pagar (o ponto que ele mirou é onde ela bate); o custo
// a encolhe quando o golpe acaba
const kgeBreuConta = F => (kgePagoAgora(F) && F.kgeMira !== undefined ? F.kgeMira : kgeBreuDe(F));
const kgeLen = F => KGE_LEN0 + KGE_LEN_K * clamp(kgeBreuConta(F), 0, KGE_MAX);
const kgeAlt = F => clamp(-(F.y || 0), 0, KGE_ALT_MAX);
const kgeDirDe = F => F.kgeDir || (F.face >= 0 ? 1 : -1);
// A CONTA: onde a cabeça da sombra está. Travada (golpe de sombra no preparo) e pregada mandam na conta
function kgePoint(F) {
  if (F.kgeTrava && F.st === 'attack' && F.kgeTrava.at === F.mvAt) return F.kgeTrava.x;
  if (F.kgeNail) return F.kgeNail.x;
  const lim = kgeLim();
  return clamp(F.x + kgeDirDe(F) * (kgeLen(F) + kgeAlt(F)), -lim, lim);
}
// os pés da sombra: no chão são os dele; no ar ela se solta e os pés escorregam com a altura
function kgeFoot(F) {
  const lim = kgeLim();
  return clamp(F.x + kgeDirDe(F) * kgeAlt(F), -lim, lim);
}
// muda o Breu; atravessar os 70 sai como evento (a Sombra Cheia acende e apaga)
function kgeSet(M, F, v, why) {
  const antes = F.kgeBreu;
  F.kgeBreu = clamp(v, 0, KGE_MAX);
  if ((antes >= KGE_CHEIA) !== (F.kgeBreu >= KGE_CHEIA)) emit(M, F.kgeBreu >= KGE_CHEIA ? 'kgeCheia' : 'kgeEsvazia', F, { breu: Math.round(F.kgeBreu), why: why || '' });
}
const kgeAdd = (M, F, d, why) => { if (d) kgeSet(M, F, F.kgeBreu + d, why); };

// o lado do rival pelo passado guardado (igual nos dois slots); no empate fica o anterior
function kgeLado(F, O) {
  const h = O.hist.length ? O.hist[O.hist.length - 1] : O, d = h.x - F.x;
  return Math.abs(d) > 0.5 ? (d > 0 ? 1 : -1) : kgeDirDe(F);
}
// vira para o rival (saída do Mergulho, do Sumir e da Queda): pelas posições guardadas
function kgeVira(F, O) {
  F.face = kgeLado(F, O); F.kgeDir = F.face;
}
// sem Breu para este golpe: menos que o custo, pisada, ou o prego em recarga
function kgeSemBreu(F, id) {
  if (F.kgeStompT > 0) return true;
  if ((id === 'SB' || id === 'JS') && F.kgeNailCd > 0) return true;
  return kgeBreuDe(F) < KGE_CUSTO[id];
}
// o quadro 1 de um golpe pago: paga (marca a Sombra Cheia e o golpe como pago) ou troca pelo id Sem Breu
function kgePaga(M, F, id) {
  kgeInit(M, F);
  if (!kgeLive(M)) { F.kgePago = F.mvAt; F.kgeCheia = 0; return true; }
  if (kgeSemBreu(F, id)) {
    emit(M, 'kgeSemBreu', F, { id, breu: Math.round(F.kgeBreu), pisada: F.kgeStompT > 0 ? 1 : 0 });
    startMove(M, F, KGE_SEM[id], 0);
    return false;
  }
  F.kgeCheia = F.kgeBreu >= KGE_CHEIA ? 1 : 0;
  F.kgePago = F.mvAt; F.kgeMira = F.kgeBreu;
  kgeAdd(M, F, -KGE_CUSTO[id], 'paga');
  if (id === 'SB' || id === 'JS') F.kgeNailCd = KGE_PREGO_CD;
  emit(M, 'kgePaga', F, { id, custo: KGE_CUSTO[id], breu: Math.round(F.kgeBreu), cheia: F.kgeCheia });
  return true;
}
// o prego desfeito (gasto por um golpe de sombra, solto pelo tempo, pela distância, pisado ou na cena)
function kgeSoltaPrego(M, F, why) {
  if (!F.kgeNail) return;
  emit(M, 'kgeSolta', F, { px: F.kgeNail.x, why });
  F.kgeNail = null;
}
// o golpe de sombra lê o ponto e, se estava pregado, gasta o prego
function kgePontoGasta(M, F) {
  const x = kgePoint(F);
  if (F.kgeNail) kgeSoltaPrego(M, F, 'gasto');
  return x;
}

// ---------- pisada ----------
// a zona: no chão, dos pés até S (±20); solta (no ar) ou pregada, S ±45
function kgeNaZona(F, x) {
  const S = kgePoint(F);
  if (F.kgeNail || (F.y || 0) < -1) return Math.abs(x - S) <= KGE_PISA_SOLTA;
  const a = Math.min(F.x, S) - KGE_PISA_CHAO, b = Math.max(F.x, S) + KGE_PISA_CHAO;
  return x >= a && x <= b;
}
// o rival pousou no quadro anterior (o passado guardado: estava no ar e está no chão) e não de golpe levado
function kgePisada(M, F, O) {
  if (F.kgeSt === 'dentro' || F.kgeStompT > 0) return;
  const n = O.hist.length;
  if (n < 2) return;
  const a = O.hist[n - 2], b = O.hist[n - 1];
  if (!(a.y < 0 && b.y >= 0)) return;
  F.kgeOSt = O.st; F.kgeOMv = O.mv;
  if (KGE_POUSO_LEVADO.has(O.st) || !kgeNaZona(F, b.x)) return;
  kgeAdd(M, F, -KGE_PERDE_PISADA, 'pisada');
  kgeSoltaPrego(M, F, 'pisado');
  F.kgeStompT = KGE_PISADA_T; F.kgePisaT = KGE_ROTULO_T;
  emit(M, 'kgePisada', F, { px: b.x, by: O.slot, breu: Math.round(F.kgeBreu) });
}

// ---------- passo por quadro ----------
// o F.mf daqui ainda é o do quadro anterior: custo e trava ficam no script e no afterState
function kgeOnTick(M, F, O) {
  kgeInit(M, F);
  if (F.kgeNailCd > 0) F.kgeNailCd--;
  if (F.kgeArrT > 0) F.kgeArrT--;
  if (F.kgePisaT > 0) F.kgePisaT--;
  if (!kgeLive(M)) { F.kgeHp = F.hp; F.kgePrevSt = F.st; return; }
  // a pisada lê a sombra do fim do quadro anterior (antes de qualquer ganho ou gasto deste)
  kgePisada(M, F, O);
  if (F.kgeStompT > 0 && --F.kgeStompT === 0) emit(M, 'kgeVolta', F, { breu: Math.round(F.kgeBreu) });
  // dano levado e queda
  if (F.hp < F.kgeHp) kgeAdd(M, F, -(F.kgeHp - F.hp) * KGE_PERDE_DANO, 'dano');
  F.kgeHp = F.hp;
  if (F.st === 'down' && F.kgePrevSt !== 'down') kgeAdd(M, F, -KGE_PERDE_QUEDA, 'queda');
  F.kgePrevSt = F.st;
  // o lado acompanha o rival só com ele no chão e livre
  const livre = KGE_LIVRE.has(F.st) && (F.y || 0) >= 0;
  if (livre) F.kgeDir = kgeLado(F, O);
  // o prego: 45 quadros, e solta se ele se afasta 320
  if (F.kgeNail) {
    F.kgeNail.t--;
    if (F.kgeNail.t <= 0) kgeSoltaPrego(M, F, 'tempo');
    else if (Math.abs(F.x - F.kgeNail.x) > KGE_PREGO_SOLTA) kgeSoltaPrego(M, F, 'longe');
  }
  // volta sozinho, só até 40 (acima disso, só com a lâmina curta)
  if (livre && F.kgeBreu < KGE_VOLTA_TETO) F.kgeBreu = Math.min(KGE_VOLTA_TETO, F.kgeBreu + KGE_VOLTA);
  // segurando o Mergulho: parado em S, 0,5 por quadro; sem Breu, sai
  if (F.st === 'attack' && F.mv === 'SF' && F.mf === KGE_SF_SEGURA && F.chargeT > 0 && !F.chargeDone) {
    kgeAdd(M, F, -KGE_SF_DRENO, 'segura');
    if (F.kgeBreu <= 0) F.chargeDone = true;
  }
}
// depois do estado (aqui o F.mf já é o do quadro): o estado da sombra, a trava e a rede de segurança
function kgeAfterState(M, F) {
  kgeInit(M, F);
  const mv = F.st === 'attack' ? moveOf(F) : null;
  if (F.kgeTrava && (!mv || F.kgeTrava.at !== F.mvAt)) F.kgeTrava = null;
  // cinemática, KO e fim de round zeram prego e pisada
  if (!kgeLive(M) || F.st === 'ko' || F.st === 'koDown') { F.kgeNail = null; F.kgeStompT = 0; }
  const dentro = !!(mv && mv.kgeDentro && F.mf >= mv.kgeDentro[0] && F.mf <= mv.kgeDentro[1] && kgePagoAgora(F));
  F.kgeSt = F.kgeStompT > 0 ? 'pisada' : dentro ? 'dentro' : F.kgeNail ? 'pregada' : (F.y || 0) < -1 ? 'solta' : 'junta';
}
// dentro da sombra ele não começa nada (a saída é do próprio golpe)
function kgeCanStart(M, F) { return F.kgeSt !== 'dentro'; }

// ---------- contato ----------
// quanto o acerto rende: golpe pago e projétil pago não rendem; o combo fluido rende 3; lâmina leve 5, pesada 8; o resto
// (chutes, joelhos, cotovelos) 3
function kgeGanhoDe(A, h, P) {
  if (P) return (P.o && P.o.ganho) || 0;
  if (kgeFoiPago(A)) return 0;
  if (FIN_IDS.has(A.mv)) return KGE_GANHO_FLUIDO;
  if (!h.kgeBlade) return KGE_GANHO_CHUTE;
  const mv = moveOf(A);
  return mv && mv.tier === 1 ? KGE_GANHO_LEVE : KGE_GANHO_PESADO;
}
// Sombra Cheia: o golpe de sombra pago com Breu ≥ 70 sai com +12%
function kgeModHit(M, A, D, h, p, P) {
  if (!P || !P.o || !P.o.cheia || h.cine) return h;
  return Object.assign({}, h, { dmg: Math.round(h.dmg * KGE_CHEIA_K), kgeCheio: 1 });
}
function kgeOnContact(M, A, D, r, h, p, P) {
  kgeInit(M, A);
  if (!kgeLive(M)) return;
  if (r === 'hit') kgeAdd(M, A, kgeGanhoDe(A, h, P), 'acerto');
  else if (r === 'block') {
    const pago = P ? !(P.o && P.o.ganho) : kgeFoiPago(A);
    if (!pago) kgeAdd(M, A, KGE_GANHO_GUARDA, 'guarda');
  }
}
// aparo rende 10; apanhar dentro da sombra o arranca do chão (−20), no lugar em que está
function kgeOnDefend(M, D, A, r) {
  kgeInit(M, D);
  if (!kgeLive(M)) return;
  if (r === 'parry') { kgeAdd(M, D, KGE_GANHO_APARO, 'aparo'); return; }
  if (r === 'hit' && D.kgeSt === 'dentro') {
    kgeAdd(M, D, -KGE_PERDE_ARRANCA, 'arrancado');
    D.kgeSt = 'junta'; D.kgeTrava = null; D.kgeArrT = KGE_ROTULO_T;
    emit(M, 'kgeArranca', D, { px: D.x, breu: Math.round(D.kgeBreu), attacker: A.slot });
  }
}
Object.assign(KGE_DEF, {
  onTick: kgeOnTick, afterState: kgeAfterState, canStart: kgeCanStart,
  modHit: kgeModHit, onContact: kgeOnContact, onDefend: kgeOnDefend,
});

// ---------- projéteis ----------
// a lâmina e as mãos da sombra: projéteis parados e curtos que sobem do piso no ponto (padrão do nvoDrop: worldOut)
function kgeSombraInit(M, P, F, O, o) {
  P.x = o.x; P.y = 0; P.vx = 0;
  const h = O.hist.length ? O.hist[O.hist.length - 1] : O;
  // o empurrão sai do ponto para o rival (a lâmina pode vir pelas costas dele)
  P.face = Math.abs(h.x - o.x) > 1 ? (h.x > o.x ? 1 : -1) : kgeDirDe(F);
}
PROJ.kgeFang = {
  life: 7, hits: 1, noClash: true, noReflect: true, worldOut: true,
  hit: { dmg: 46, stun: 26, bstun: 14, kb: [60, -520], akb: [60, -560], stop: 7, h: 'mid', fx: 'kgeShade', sfx: 'kgeLamina', big: 1, chip: 4 },
  init: kgeSombraInit,
  step() {},
  box(P) { return [P.x - 35, -150, 70, 150]; },
};
PROJ.kgeHands = {
  life: 7, hits: 1, noClash: true, noReflect: true, worldOut: true,
  hit: { dmg: 38, stun: 24, bstun: 13, kb: [40, 0], kd: true, stop: 7, h: 'low', fx: 'kgeShade', sfx: 'kgeMaos', big: 1, chip: 3 },
  init: kgeSombraInit,
  step() {},
  box(P) { return [P.x - 50, -58, 100, 58]; },
};
// o corte que sobe do chão onde ele caiu (Cair na Sombra); vale um quadro depois do pouso, quando o rival já se virou
// para ele no passo dele (no mesmo quadro, só o slot 1 veria o rival ainda de costas)
PROJ.kgeRiseCut = {
  life: 8, hits: 1, noClash: true, noReflect: true, worldOut: true,
  active: P => P.t >= 2,
  hit: { dmg: 44, stun: 24, bstun: 14, kb: [180, -560], akb: [150, -600], stop: 7, h: 'mid', fx: 'kgeCutBig', sfx: 'kgeSai', big: 1, chip: 4 },
  init: kgeSombraInit,
  step() {},
  box(P) { return [P.x - 44, -150, 88, 150]; },
};
// a abertura do supremo pelo ponto da sombra (vale por combat.js: o cine do projétil começa a cena)
PROJ.kgeXFang = {
  life: 8, hits: 1, noClash: true, noReflect: true, worldOut: true,
  hit: { dmg: 20, stun: 40, bstun: 26, kb: [40, -160], stop: 10, h: 'mid', fx: 'kgeShade', sfx: 'kgeXSelo', big: 2, chip: 20, g: 60, cine: 'kgeNoite' },
  init: kgeSombraInit,
  step() {},
  box(P) { return [P.x - 40, -160, 80, 160]; },
};
// a kunai que prega a sombra: do corpo ao ponto (rente ao chão, ou do ar em linha reta até o piso); acerta quem estiver
// no caminho e, ao chegar (ou no contato), prega a sombra ali por 45 quadros
PROJ.kgePin = {
  life: 60, hits: 1, noReflect: true, limit: 1,
  hit: { dmg: 20, stun: 16, bstun: 9, kb: [120, 0], akb: [110, -260], stop: 3, h: 'low', fx: 'kgeCut', sfx: 'kgePrega', chip: 2 },
  init(M, P, F, O, o) {
    P.face = F.face; P.tx = o.tx; P.air = o.air ? 1 : 0;
    if (P.air) {
      P.x = F.x + F.face * 30; P.y = F.y - 70;
      const dx = o.tx - P.x, dy = -P.y, L = Math.hypot(dx, dy) || 1;
      P.vx = dx / L * o.v; P.vy = dy / L * o.v;
      P.hitOverride = Object.assign({}, projHit(P), { dmg: 26, h: 'high', akb: [100, 600] });
    } else {
      P.x = F.x + F.face * 36; P.y = -14;
      const d = o.tx - P.x;
      P.vx = (Math.abs(d) > 1 ? Math.sign(d) : F.face) * o.v; P.vy = 0;
    }
    P.ang = Math.atan2(P.vy, P.vx);
  },
  step(M, P) {
    const nx = P.x + P.vx * DT, ny = P.y + P.vy * DT;
    // chegou ao ponto (passou do alvo no sentido em que voa, ou tocou o chão)
    const passou = (P.vx > 0 && nx >= P.tx) || (P.vx < 0 && nx <= P.tx) || (P.air && ny >= 0);
    if (passou) { P.x = P.tx; P.y = P.air ? 0 : -14; kgePrega(M, P); killProj(M, P, 'prega'); return; }
    P.x = nx; P.y = ny;
  },
  box(P) { return [P.x - 20, P.y - 10, 40, 20]; },
  onContact(M, P) { kgePrega(M, P); },
};
function kgePrega(M, P) {
  if (P.pregou) return;
  P.pregou = 1;
  const F = M.fighters[P.owner];
  if (!kgeLive(M) || F.char !== 'ninja') return;
  kgeInit(M, F);
  F.kgeNail = { x: clamp(P.tx, -kgeLim(), kgeLim()), t: KGE_PREGO_T };
  emit(M, 'kgePrega', F, { px: F.kgeNail.x });
}
// a kunai solta (os golpes Sem Breu): reta, a.o.a graus abaixo da horizontal; some ao tocar o chão
PROJ.kgeKunai = {
  life: 44, hits: 1, w: 40, h: 16,
  hit: { dmg: 22, stun: 15, bstun: 8, kb: [140, 0], akb: [120, -220], stop: 3, h: 'high', fx: 'kgeCut', sfx: 'kgeFio', chip: 2, g: 6 },
  init(M, P, F, O, o) {
    const a = (o.a || 0) * DEG;
    P.x = F.x + F.face * 40; P.y = F.y + (o.dy !== undefined ? o.dy : -96);
    P.vx = F.face * Math.cos(a) * (o.v || 1500); P.vy = Math.sin(a) * (o.v || 1500); P.ang = Math.atan2(P.vy, P.vx);
    if (o.dmg || o.h) P.hitOverride = Object.assign({}, projHit(P), o.dmg ? { dmg: o.dmg } : {}, o.h ? { h: o.h } : {});
  },
  step(M, P) { P.x += P.vx * DT; P.y += P.vy * DT; if (P.y >= -3) killProj(M, P, 'ground'); },
};

// ====================================================================================================================
// LEGADO EM USO (kit antigo): PROJ.kunai continua sendo usado por tests/motor3-hooks.test.mjs (projétil preso e solto,
// testado com outros lutadores). Fica com o corpo antigo até a integração trocar o teste; nada do kit novo o usa.
// ====================================================================================================================
PROJ.kunai = {
  life: 40, hits: 1, w: 44, h: 16,
  hit: { dmg: 22, stun: 14, bstun: 8, kb: [140, 0], akb: [120, -200], stop: 3, h: 'high', fx: 'kgeCut', sfx: 'kgeFio', chip: 2, g: 6 },
  init(M, P, F, O, o) {
    const a = (o.a || 0) * DEG;
    P.x = F.x + F.face * 60; P.y = F.y - (F.y < 0 ? 90 : 120);
    P.vx = F.face * Math.cos(a) * 1500; P.vy = Math.sin(a) * 1500;
  },
  step(M, P) { P.x += P.vx * DT; P.y += P.vy * DT; if (P.y >= -4) killProj(M, P, 'ground'); },
};

// ---------- ajudas dos roteiros ----------
// leva o ninja até (tx, ty) neste quadro, compensando a gravidade
function kgeGoTo(F, tx, ty) {
  const lim = kgeLim();
  F.vx = (clamp(tx, -lim, lim) - F.x) / DT;
  F.vy = (Math.min(0, ty) - F.y) / DT - statsOf(F).gravity * F.grav * DT;
}
// SIMETRIA: os roteiros nunca leem a posição do rival ao vivo (no slot 1 ele já andou neste quadro, no slot 0 ainda
// não). Leem o passado guardado (O.hist) e, quando seguram o rival, escrevem a POSIÇÃO dele (não a velocidade): o
// resultado do quadro é o mesmo nas duas ordens
const kgeH = O => (O.hist.length ? O.hist[O.hist.length - 1] : O);
// corre até ficar a `gap` do rival (o chaseTo do common.js, pelo passado guardado)
function kgeChase(F, O, gap, maxV) {
  const d = (kgeH(O).x - F.x) * F.face - gap;
  F.vx = F.face * clamp(d * 14, -maxV * 0.3, maxV);
}
// salta atrás do rival lançado (o leapAfter, pelo passado guardado)
function kgeSalta(F, O, vy, maxVx) { F.vy = vy; F.vx = clamp((kgeH(O).x - F.x) * 3, -maxVx, maxVx); }
// passa para o outro lado do rival e vira para ele (o crossUp, pelo passado guardado)
function kgeCruza(M, F, O, gap, ev) {
  const lim = kgeLim(), h = kgeH(O), side = h.x >= F.x ? 1 : -1, x0 = F.x;
  let x = h.x + side * gap;
  if (Math.abs(x) > lim) x = h.x - side * gap;
  F.x = clamp(x, -lim, lim);
  F.face = sgn(h.x - F.x) || -F.face; F.kgeDir = F.face;
  if (ev) emit(M, ev, F, { x0, x1: F.x });
}
// o rival do slot 0 ainda anda neste quadro depois do roteiro dele (sim.js anda o slot 0 e depois o 1): o que o roteiro
// segura é compensado (a gravidade do passo e o quadro do estado), para o rival terminar o quadro igual nas duas ordens
const kgeDepois = F => !!F && F.slot === 0;
function kgeGravDe(O) {
  let g = statsOf(O).gravity * O.grav;
  if (O.st === 'juggle') g *= 0.92 + O.juggle * 0.045;
  return g;
}
function kgePrende(O, F, anim) {
  const dep = kgeDepois(F);
  O.stunT = Math.max(O.stunT, O.sf + (dep ? 1 : 0) + 8);
  if (anim && O.anim !== anim) { playAnim(O, anim); if (dep) O.af = -1; }
}
// segura o rival num ponto do mundo (atordoado, sem deslizar)
function kgeHoldAt(O, x, y, k, anim, F) {
  const dep = kgeDepois(F);
  if (O.st === 'hitstun') { setState(O, 'juggle'); O.stunT = 12; if (dep) O.sf = -1; }
  const h = kgeH(O);
  O.x = lerp(h.x, clamp(x, -kgeLim(), kgeLim()), k); O.y = Math.min(-2, lerp(h.y, y, k));
  O.vx = 0; O.grav = 1; O.noPush = 1;
  O.vy = dep ? -kgeGravDe(O) * DT : 0;
  kgePrende(O, F, anim);
}
// segura o rival afundado no piso (o Poço): em hitstun e no chão, para valer a animação dele (no juggle, o boneco de
// pano da apresentação manda no corpo e ele aparece deitado)
function kgeAfundaChao(O, x, k, anim, F) {
  const dep = kgeDepois(F);
  if (O.st === 'juggle') { setState(O, 'hitstun'); O.stunT = 12; if (dep) O.sf = -1; }
  const h = kgeH(O);
  O.x = lerp(h.x, clamp(x, -kgeLim(), kgeLim()), k); O.y = 0;
  O.vx = 0; O.vy = 0; O.grav = 1; O.noPush = 1;
  kgePrende(O, F, anim);
}
// o primeiro acerto do combo entrou e o rival ainda está atordoado
const KGE_PRESO = new Set(['hitstun', 'juggle']);
const kgeCanHold = (F, O) => (F.hitMask & 1) && KGE_PRESO.has(O.st) && O.hp > 0 && F.connected && F.confirmed;
// segura o rival onde está enquanto a sequência trabalha
function kgePin(M, F, O, f, f0, f1, anim) {
  if (f < f0 || f > f1 || !kgeCanHold(F, O)) return false;
  const h = kgeH(O);
  if (h.y < -2) { kgeHoldAt(O, h.x, h.y, 0.4, anim === 'hitLow' ? 'airHit' : anim || 'airHit', F); return true; }
  O.x = h.x; O.y = 0; O.vx = 0; O.vy = 0; O.noPush = 1;
  kgePrende(O, F, anim);
  if (f === f1) O.noPush = 0;
  return true;
}
const kgeGap = (F, O) => (kgeH(O).x - F.x) * F.face;

// ---------- poses de base ----------
Object.assign(KGE_DEF.poses, kgePoses({
  // fio curto: o punho cruza na altura do rosto, a lâmina deitada atrás dele
  kgeL1W: { hip: [-10, -60], ln: 14, hd: -4, hF: [20, -28], hB: [-8, 40], fF: [40, 0], fB: [-46, -3], swa: 210 },
  kgeL1: { hip: [6, -60], ln: 26, hd: -6, hF: [58, -22], hB: [-20, 30], fF: [50, 0], fB: [-44, -3], swa: 168 },
  // revés no pulso: o pulso vira e a lâmina sai para a frente
  kgeReves: { hip: [8, -58], ln: 24, hd: -4, hF: [46, 6], hB: [-24, 26], fF: [50, 0], fB: [-44, -3], swa: 72 },
  // lâmina por baixo: agachado com a kunai atrás da coxa; o corte sobe e para no alto
  kgeHW: { hip: [-12, -46], ln: 32, hd: -6, hF: [-8, 42], hB: [-30, 20], fF: [44, 0], fB: [-48, -3], swa: 160 },
  kgeH: { hip: [14, -60], ln: 18, hd: -10, hF: [58, -30], hB: [-34, 24], fF: [58, 0], fB: [-46, -3], swa: -70 },
  // passo mudo: o corpo inteiro numa linha, a kunai virada para a frente
  kgeHF: { hip: [24, -50], ln: 40, hd: -16, hF: [60, -6], hB: [-40, -6], fF: [78, 0], fB: [-46, -3], swa: -4 },
  // coice para o teto: o tronco deita para trás e o pé sobe reto
  kgeHUW: { hip: [-6, -60], ln: 20, hd: 0, hF: [26, 0], hB: [-24, 30], fF: [30, 0], fB: [-40, -3], swa: 140 },
  kgeHU: { hip: [-8, -78], ln: -26, hd: 6, hF: [14, 18], hB: [-30, 8], fF: [40, -100], fB: [-14, 0], swa: 140 },
  // sola surda: chute reto de sola, sem som
  kgeKW: { hip: [-8, -70], ln: -6, hd: 0, hF: [28, -6], hB: [-20, 28], fF: [28, -46], fB: [-20, 0], swa: 130 },
  kgeK: { hip: [6, -74], ln: -16, hd: 6, hF: [26, 0], hB: [-30, 16], fF: [96, -46], fB: [-14, 0], swa: 130 },
  // rasteira rente: a perna varre o chão, o corpo quase deitado
  kgeKDW: { hip: [-6, -40], ln: 30, hd: -4, hF: [30, 14], hB: [-20, 30], fF: [30, 0], fB: [-40, -2], swa: 140 },
  kgeKD: { hip: [-2, -30], ln: 44, hd: -10, hF: [34, 26], hB: [-30, 14], fF: [96, -3], fB: [-38, 0], swa: 150 },
  // no ar
  kgeArFio: { hip: [0, -90], ln: 24, hd: 6, hF: [54, 28], hB: [-24, 20], fF: [18, -40], fB: [-20, -18], swa: 150 },
  kgeArSola: { hip: [0, -90], ln: -20, hd: 4, hF: [16, 4], hB: [-34, 12], fF: [80, -30], fB: [-6, -36], swa: 140 },
  kgeArQueda: { hip: [0, -92], ln: 38, hd: 18, hF: [48, 40], hB: [-26, 26], fF: [-20, -40], fB: [-40, -26], swa: 60 },
  kgeArAlto: { hip: [0, -92], ln: -14, hd: -6, hF: [10, -50], hB: [-30, 18], fF: [16, -36], fB: [-14, -20], swa: -60 },
}));

MOVES.ninja = {
  L1: {
    name: 'Fio Curto', s: 4, a: 2, r: 9,
    anim: [[0, 'ready'], [2, 'kgeL1W', 'o'], [4, { p: 'kgeL1', gh: 0.3 }, 'snap'], [6, 'kgeL1'], [10, { p: 'kgeL1', hip: [2, -60], hF: [46, -14], gh: 0 }, 'o'], [15, 'ready', 'sine']],
    vel: [[0, 0], [2, 160], [5, 0]],
    hits: [{ f: 4, n: 2, seg: KGE_BRACO, pad: 15, dmg: 30, stun: 15, bstun: 9, kb: [150, 0], stop: 3, h: 'high', fx: 'kgeCut', sfx: 'kgeFio', kgeBlade: true }],
    ev: [[4, 'kgeRiscoFx']],
    cancel: ['L2', 'K', 'HF', 'HU', 'S', 'X'], cw: [4, 12],
  },
  L2: {
    name: 'Revés no Pulso', s: 5, a: 3, r: 10,
    anim: [[0, 'kgeL1'], [3, { p: 'kgeL1', hF: [32, -18], swa: 200 }, 'o'], [5, { p: 'kgeReves', gh: 0.3 }, 'snap'], [8, 'kgeReves'], [12, { p: 'kgeReves', hip: [4, -60], hF: [46, 8], gh: 0 }, 'o'], [18, 'ready', 'sine']],
    vel: [[0, 0], [3, 180], [6, 0]],
    hits: [{ f: 5, n: 3, seg: KGE_LAMINA, pad: 15, dmg: 33, stun: 17, bstun: 10, kb: [190, 0], stop: 4, h: 'mid', fx: 'kgeCut', sfx: 'kgeReves', kgeBlade: true }],
    ev: [[5, 'kgeRiscoFx']],
    cancel: ['H', 'HF', 'HU', 'K', 'S', 'X'], cw: [5, 14],
  },
  // a lâmina sobe de baixo da coxa até acima da cabeça; segurar o botão a solta mais forte e quebra a guarda
  H: {
    name: 'Lâmina por Baixo', s: 9, a: 4, r: 20,
    anim: [[0, 'ready'], [5, 'kgeHW', 'o'], [7, { p: 'kgeHW', hip: [-14, -44] }], [9, { p: 'kgeH', gh: 0.5 }, 'snap'], [13, 'kgeH'], [22, { p: 'kgeH', hip: [8, -60], hF: [48, -18], gh: 0 }, 'o'], [33, 'ready', 'sine']],
    vel: [[0, 0], [7, 0], [9, 260], [12, 0]],
    charge: { at: 7, min: 18, max: 45, btn: IN.HEAVY },
    hits: [{
      f: 9, n: 4, seg: KGE_BRACO, pad: 17, dmg: 78, stun: 24, bstun: 16, kb: [320, 0], stop: 8, h: 'mid', fx: 'kgeCutBig', sfx: 'kgeFio', g: 30, big: 1, kgeBlade: true,
      ch: { dmg: 108, gbreak: true, kb: [480, -420], stop: 10, g: 100, big: 2 },
    }],
    ev: [[5, 'kgeArmaFx'], [9, 'kgeSobeFx']],
    cancel: ['S', 'X'], cw: [9, 24],
  },
  // passo mudo: 220 u num passo que não faz barulho, a kunai virada para a frente; joga na parede
  HF: {
    name: 'Passo Mudo', s: 10, a: 4, r: 19,
    anim: [[0, 'ready'], [3, { p: 'kgeAgacha', hip: [-10, -44], gh: 0.4 }, 'o'], [8, { p: 'kgeHF', hip: [14, -50], swa: 60, gh: 0.6 }, 'o'], [10, { p: 'kgeHF', gh: 0.6 }, 'snap'], [14, 'kgeHF'],
      [22, { p: 'kgeHF', hip: [14, -54], ln: 30, gh: 0 }, 'o'], [33, 'ready', 'sine']],
    vel: [[0, 0], [2, 1500], [10, 1300], [12, 0]],
    hits: [{ f: 10, n: 4, seg: KGE_BRACO, pad: 16, dmg: 70, stun: 24, bstun: 15, kb: [700, -140], wb: true, stop: 8, h: 'mid', fx: 'kgeCutBig', sfx: 'kgeFio', big: 1, kgeBlade: true }],
    ev: [[2, 'kgeMudoFx'], [10, 'kgeRiscoFx']],
    cancel: ['S', 'X'], cw: [10, 24],
  },
  HU: {
    name: 'Coice para o Teto', s: 7, a: 5, r: 20,
    anim: [[0, 'ready'], [4, 'kgeHUW', 'o'], [7, { p: 'kgeHU', gh: 0.4 }, 'snap'], [12, 'kgeHU'], [20, { p: 'kgeHU', hip: [-6, -70], fF: [40, -60], gh: 0 }, 'o'], [32, 'ready', 'sine']],
    vel: [[0, 0], [4, 120], [8, 0]],
    hits: [{ f: 7, n: 5, seg: KGE_PE, pad: 18, dmg: 63, stun: 30, bstun: 14, kb: [50, -1100], akb: [50, -1100], stop: 6, h: 'mid', fx: 'kgeSolaHit', sfx: 'kgeSola', big: 1, jp: 0 }],
    ev: [[7, 'kgeSolaFx']],
    jc: true, cancel: ['SU', 'S', 'X'], cw: [7, 24],
  },
  K: {
    name: 'Sola Surda', s: 6, a: 3, r: 12,
    anim: [[0, 'ready'], [3, 'kgeKW', 'o'], [6, { p: 'kgeK', gh: 0.3 }, 'snap'], [9, 'kgeK'], [14, { p: 'kgeKW', gh: 0 }, 'o'], [21, 'ready', 'sine']],
    vel: [[0, 0], [3, 110], [7, 0]],
    hits: [{ f: 6, n: 3, seg: KGE_PE, pad: 18, dmg: 38, stun: 17, bstun: 11, kb: [300, 0], stop: 4, h: 'mid', fx: 'kgeSolaHit', sfx: 'kgeSola' }],
    cancel: ['H', 'HF', 'HU', 'S', 'X'], cw: [6, 16],
  },
  KD: {
    name: 'Rasteira Rente', s: 7, a: 6, r: 16,
    anim: [[0, 'ready'], [4, 'kgeKDW', 'o'], [7, { p: 'kgeKD', gh: 0.4 }, 'snap'], [13, 'kgeKD'], [20, { p: 'kgeKDW', gh: 0 }, 'o'], [29, 'ready', 'sine']],
    vel: [[0, 0], [4, 160], [8, 0]],
    hits: [{ f: 7, n: 6, seg: KGE_PE_Q, pad: 15, dmg: 45, stun: 20, bstun: 12, kb: [160, 0], kd: true, stop: 5, h: 'low', fx: 'kgeSolaHit', sfx: 'kgeSola' }],
    ev: [[7, 'kgeVarreFx']],
    cancel: ['S', 'X'], cw: [7, 20],
  },
  JL: {
    name: 'Fio no Ar', s: 4, a: 3, r: 10, air: true, landLag: 4,
    anim: [[0, 'kgeFall'], [2, { p: 'kgeArFio', hF: [24, -30], swa: 230 }, 'o'], [4, { p: 'kgeArFio', gh: 0.3 }, 'snap'], [7, 'kgeArFio'], [17, { p: 'kgeFall', gh: 0 }, 'sine']],
    hits: [{ f: 4, n: 3, seg: KGE_BRACO, pad: 16, dmg: 33, stun: 16, kb: [170, -160], akb: [160, -320], stop: 3, h: 'high', fx: 'kgeCut', sfx: 'kgeFio', kgeBlade: true }],
    ev: [[4, 'kgeRiscoFx']],
    cancel: ['JK', 'JH', 'JS', 'JSD'], cw: [4, 14],
  },
  JK: {
    name: 'Sola Voadora', s: 5, a: 5, r: 10, air: true, landLag: 5,
    anim: [[0, 'kgeFall'], [3, { p: 'kgeArSola', ln: 4, fF: [26, -44] }, 'o'], [5, { p: 'kgeArSola', gh: 0.3 }, 'snap'], [10, 'kgeArSola'], [20, { p: 'kgeFall', gh: 0 }, 'sine']],
    hits: [{ f: 5, n: 5, seg: KGE_PE, pad: 19, dmg: 43, stun: 18, kb: [260, -120], akb: [240, -320], stop: 4, h: 'mid', fx: 'kgeSolaHit', sfx: 'kgeSola' }],
    cancel: ['JH', 'JS', 'JSD'], cw: [5, 15],
  },
  // queda calada: a kunai invertida desce a 50° e crava; o rival quica
  JH: {
    name: 'Queda Calada', s: 8, a: 10, r: 10, air: true, landLag: 8,
    anim: [[0, 'kgeFall'], [5, { p: 'kgeArAlto', gh: 0.3 }, 'o'], [8, { p: 'kgeArQueda', gh: 0.5 }, 'snap'], [18, 'kgeArQueda'], [28, { p: 'kgeFall', gh: 0 }, 'sine']],
    impulse: [[8, 520, 420]],
    hits: [{ f: 8, n: 10, seg: KGE_BRACO, pad: 18, dmg: 63, stun: 22, kb: [200, -200], akb: [160, 900], gb: true, stop: 7, h: 'high', fx: 'kgeCutBig', sfx: 'kgeFio', big: 1, kgeBlade: true }],
    ev: [[8, 'kgeRiscoFx']],
    cancel: ['JS'], cw: [8, 20],
  },
};
