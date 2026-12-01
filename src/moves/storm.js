// Golpes da Lança da Tempestade (dados) — a base: estocada curta, volta da haste, malho do trovão, estocada longa,
// ponta ao céu, chute de parada, ceifa do conto e os aéreos. Os outros ficam em storm-special.js (especiais, ↓ e ←
// pesado, supremo e IA), storm-plus.js (direções, aéreos de ↓ e o combo neutro) e storm-combos.js (sequências).
//
// MECÂNICA DE ASSINATURA — CÉU E TERRA. Tudo é estado da simulação (determinístico), com o prefixo `lnc`. Duas regras:
//   1. O RAIO CAI NO PONTO MAIS ALTO.   2. A CARGA SÓ SAI POR ONDE HÁ TERRA.
//  - CARGA (F.lncQ, 0 a 100; o round começa em 20) mora na PONTA da lança. PONTA VIVA (F.lncViva): entra com 67 e sai
//    abaixo de 60 (histerese); viva, vaza 1 a cada 20 quadros.
//  - CARREGAR: passo deslizado (estado `walk`, para a frente ou para trás) +1 a cada 8 quadros; ponta ao céu (janela
//    `lncUp` do golpe) +1 a cada 2 quadros, teto de 12 por golpe; acerto de ponta que não descarrega +3 (combo fluido:
//    +4 por acerto); Para-raios +45 na lança (SD) ou +30 no ar (JS). Ficar parado não rende nada.
//  - REGRA 1 (lncQuemAlto, no quadro `lncCall` do SD e do JS): compara o topo dele (F.y − 340) com o do rival, lido do
//    PASSADO GUARDADO (O.hist, igual nos dois slots) menos a altura da caixa de pé. O raio (PROJ.lncRaio) cai no
//    rival quando o topo dele passa de 332 (a 8 do topo da ponta): o limiar é 332 − a altura de pé (Kane 150, Koi 158).
//    Senão cai na lança. Nada do rival é lido ao vivo: invencível ou preso, o raio cai nele e erra. Espelho: quem estava de ponta erguida no quadro anterior vale 340 e só leva se estiver mais
//    de 8 acima (no chão, o empate é de quem chamou).
//  - REGRA 2: SALTO (modHit): acerto com `lncTip`, Carga ≥ 25 e rival com os pés no chão gasta 25 (+14 de dano, +5 de
//    atordoamento), um por golpe. DESCARGA PLENA: o mesmo em Ponta Viva gasta TUDO (+40% da Carga em dano), uma por
//    combo. Rival no ar é pássaro no fio: não descarrega. TERRA (afterState, no quadro `lncGnd`, ou no pouso): gasta
//    tudo e solta PROJ.lncTerra, a onda rente ao piso que só acerta quem está no chão.
//  - CUSTO: correr gasta 1 a cada 4 quadros e a freada 6; ponta bloqueada gasta 25 (vira lasca e guarda); apanhar tira
//    8; golpe grande em Ponta Viva zera a Carga e atordoa 6 a mais (FUGA); ir ao chão corta a Carga pela metade.
//  - DADOS NOS GOLPES (nada é lido do desenho): `lncTip` no acerto que é da ponta; `lncUp: [f0, f1]` na janela em que a
//    ponta está acima da cabeça; `lncGnd: f` no quadro em que a ponta toca o chão (`lncGndO`: onde e para que lados).
'use strict';

const LNC_MAX = 100, LNC_INICIO = 20, LNC_SALTO = 25, LNC_VIVA = 67, LNC_VIVA_SAI = 60;
const LNC_TOPO = 340, LNC_MARGEM = 8;                    // topo dele de ponta erguida e a folga (limiar do rival: 332)
const LNC_PASSO = 8, LNC_CORRE = 4, LNC_FREIO = 6, LNC_VAZA = 20, LNC_UP_CADA = 2, LNC_UP_TETO = 12;
const LNC_GANHA_PONTA = 3, LNC_GANHA_FLUIDO = 4, LNC_SD = 45, LNC_JS = 30, LNC_RAIO_BONUS = 15;
const LNC_SALTO_DMG = 14, LNC_SALTO_STUN = 5, LNC_PLENA_K = 0.4, LNC_PLENA_STUN = 10, LNC_BLOQ_CHIP = 6, LNC_BLOQ_G = 10;
const LNC_FUGA = 8, LNC_FUGA_STUN = 6;
const LNC_TERRA_V = 1100, LNC_TERRA_BASE = 90, LNC_TERRA_K = 2.2, LNC_TERRA_DMG = 12, LNC_TERRA_DK = 0.28;
const LNC_RAIO_DMG = 78, LNC_RAIO_DMG_AR = 70, LNC_RAIO_ATIVO = 6;
const LNC_ROTULO_T = 50;                                 // quadros dos rótulos FUGA e O CÉU É DELE (ATERRADA: 30)

const LNC_PONTA = ['hF', 'tip'];                         // da mão da frente à ponta
const LNC_BRACO = ['eF', 'hF', 'tip'];                   // estocadas que avançam: do cotovelo à ponta (sem vão morto colado)
const LNC_HASTE = ['butt', 'hF'];                        // do conto à mão da frente
const LNC_TODA = ['butt', 'tip'];
const LNC_PERNA = ['kF', 'fF'];
const LNC_PERNA_Q = ['hip', 'kF', 'fF'];
const LNC_CALC = ['kB', 'fB'];

const lncLim = () => ARENA.half - ARENA.wallPad;
// ganhos, gastos e regras só valem na luta (nada na entrada, no fim de round nem na cinemática)
const lncLive = M => M.phase === 'fight' && !M.cine;

// ---------- estado ----------
function lncInit(M, F) {
  if (F.lncRound === M.round) return;
  F.lncRound = M.round;
  F.lncQ = LNC_INICIO; F.lncViva = 0; F.lncPlenaC = -1; F.lncCombo = 0; F.lncMask = 0;
  F.lncWalkT = 0; F.lncRunT = 0; F.lncVazT = 0; F.lncUpN = 0; F.lncUpT = 0;
  F.lncErg = -9; F.lncErgAnt = -9; F.lncSt = F.st; F.lncJs = 0; F.lncGndAt = -1;
  F.lncAterraT = 0; F.lncFugaT = 0; F.lncCeuT = 0; F.lncXLado = F.face || 1;
}
// muda a Carga (e a Ponta Viva, com a histerese 67/60); toda virada sai como evento
function lncSet(M, F, q, why) {
  F.lncQ = clamp(q, 0, LNC_MAX);
  const viva = F.lncQ >= (F.lncViva ? LNC_VIVA_SAI : LNC_VIVA) ? 1 : 0;
  if (viva === F.lncViva) return;
  F.lncViva = viva; F.lncVazT = 0;
  emit(M, viva ? 'lncAcende' : 'lncApaga', F, { q: Math.round(F.lncQ), why: why || '' });
}
const lncAdd = (M, F, d, why) => { if (d) lncSet(M, F, F.lncQ + d, why); };

// ---------- regra 1: o céu escolhe ----------
// SIMETRIA: a chamada roda no afterState do lanceiro, e o rival anda antes dele no slot 1 e depois no slot 0. Por isso
// nada do rival é lido ao vivo (estado, vida, invencibilidade): só o passado guardado (O.hist, gravado no fim do quadro
// anterior) e a altura da caixa de pé, que não mudam com a ordem. Quem está invencível, preso ou em cena é resolvido
// pelo próprio raio, no projStep (que roda depois dos dois): o raio cai nele e erra.
// altura da caixa de pé do rival (a postura e o tamanho; o malabarismo do motor dá quase a mesma: 160 × escala)
function lncAlturaDe(O) {
  return -charOf(O).hurtStand[1] * sizeOf(O);
}
// quem é o ponto mais alto: 0 a lança dele, 1 o rival, 2 a lança do rival (espelho de ponta erguida, mais alto no ar).
// O rival é lido do quadro anterior (O.hist) e a ponta erguida dele pelo carimbo de M.frame − 1: igual nos dois slots
function lncQuemAlto(M, F, O) {
  const h = O.hist.length ? O.hist[O.hist.length - 1] : O;
  const erg = O.lncRound === M.round && (O.lncErg === M.frame - 1 || O.lncErgAnt === M.frame - 1);
  const meu = F.y - LNC_TOPO;
  // espelho de ponta erguida: o empate é de quem chamou (o outro só leva se estiver mesmo mais alto)
  if (erg) return h.y - LNC_TOPO < meu - LNC_MARGEM ? 2 : 0;
  // o rival passa quando o topo dele chega a 8 do topo da ponta: de pé, o limiar é 332 − a altura da caixa dele
  return h.y - lncAlturaDe(O) < meu + LNC_MARGEM ? 1 : 0;
}
// o Para-raios (SD) e a Chamada no Alto (JS): o raio cai no rival, na lança dele ou na do outro
function lncChama(M, F, O, mv) {
  const q = lncQuemAlto(M, F, O), h = O.hist.length ? O.hist[O.hist.length - 1] : O, ganho = mv.lncGanho || LNC_SD;
  if (q === 1) {
    F.lncCeuT = LNC_ROTULO_T;
    spawnProjectile(M, F, O, 'lncRaio', { x: clamp(h.x, -lncLim(), lncLim()), dmg: mv.air ? LNC_RAIO_DMG_AR : LNC_RAIO_DMG });
    emit(M, 'lncCeuDele', F, { target: O.slot, px: h.x, py: h.y - lncAlturaDe(O) });
    return;
  }
  const dono = q === 2 ? O : F;
  lncAdd(M, dono, ganho, 'ceu');
  emit(M, 'lncCai', dono, { por: F.slot, ganho, q: Math.round(dono.lncQ), ar: mv.air ? 1 : 0 });
}

// ---------- regra 2: a carga procura a terra ----------
// Terra: a ponta tocou o chão com Carga ≥ 25 — gasta tudo e a onda corre o piso. o: { x (à frente dele), fwd e back
// (fração do alcance para cada lado; fwd padrão 1), bonus (dano) }
function lncTerra(M, F, O, o) {
  if (F.lncQ < LNC_SALTO || !lncLive(M)) return false;
  const k = o || {}, q = F.lncQ, x = clamp(F.x + F.face * (k.x !== undefined ? k.x : 150), -lncLim(), lncLim());
  const range = LNC_TERRA_BASE + LNC_TERRA_K * q, dmg = LNC_TERRA_DMG + Math.floor(q * LNC_TERRA_DK) + (k.bonus || 0);
  lncSet(M, F, 0, 'terra');
  F.lncAterraT = 30;
  if (k.fwd !== 0) spawnProjectile(M, F, O, 'lncTerra', { x, dir: F.face, range: range * (k.fwd || 1), dmg });
  if (k.back) spawnProjectile(M, F, O, 'lncTerra', { x, dir: -F.face, range: range * k.back, dmg });
  emit(M, 'lncAterra', F, { px: x, q: Math.round(q), dois: k.back ? 1 : 0 });
  return true;
}
// o combo do rival em que este acerto cai (o primeiro acerto de um combo abre um número novo)
const lncComboDe = (A, D) => A.lncCombo + (D.comboHits === 0 ? 1 : 0);
// Salto e Descarga Plena: o acerto sai mais forte. O gasto fica no onContact (o modHit roda antes do bloqueio); na
// guarda o mesmo acerto vira lasca +6 e guarda +10
function lncModHit(M, A, D, h, p, P) {
  if (P || !h.lncTip || h.cine || h.freeze || A.lncRound !== M.round || !lncLive(M)) return h;
  if (A.lncMask || A.lncQ < LNC_SALTO || D.y < -1) return h;
  const plena = A.lncViva && A.lncPlenaC !== lncComboDe(A, D);
  const add = plena ? Math.floor(A.lncQ * LNC_PLENA_K) : LNC_SALTO_DMG;
  return Object.assign({}, h, {
    dmg: h.dmg + add, stun: h.stun + (plena ? LNC_PLENA_STUN : LNC_SALTO_STUN), chip: h.chip + LNC_BLOQ_CHIP, g: h.g + LNC_BLOQ_G,
    big: plena ? Math.max(h.big || 0, 1) : h.big, lncDesc: plena ? 2 : 1,
  });
}
function lncOnContact(M, A, D, r, h, p, P) {
  lncInit(M, A);
  if (r === 'hit' && D.comboHits <= 1) A.lncCombo++;
  if (P || !lncLive(M)) return;
  if (r === 'block' && h.lncDesc) {
    A.lncMask = 1;
    lncAdd(M, A, -LNC_SALTO, 'guarda');
    emit(M, 'lncNaGuarda', A, { target: D.slot, px: p[0], py: p[1] });
    return;
  }
  if (r !== 'hit') return;
  if (h.lncDesc === 2) {
    const q = A.lncQ;
    A.lncMask = 1; A.lncPlenaC = A.lncCombo;
    lncSet(M, A, 0, 'plena');
    if (D.st === 'hitstun') playAnim(D, 'lncFrito');
    emit(M, 'lncPlena', A, { target: D.slot, px: p[0], py: p[1], q: Math.round(q) });
  } else if (h.lncDesc === 1) {
    A.lncMask = 1;
    lncAdd(M, A, -LNC_SALTO, 'salto');
    if (D.st === 'hitstun') playAnim(D, 'lncChoque');
    emit(M, 'lncSalto', A, { target: D.slot, px: p[0], py: p[1] });
  } else if (FIN_IDS.has(A.mv)) lncAdd(M, A, LNC_GANHA_FLUIDO, 'fluido');
  else if (h.lncTip) lncAdd(M, A, LNC_GANHA_PONTA, 'ponta');
}
// Fuga: apanhar tira 8; golpe grande em Ponta Viva leva a Carga inteira e o atordoa 6 quadros a mais
function lncOnDefend(M, D, A, r, h) {
  lncInit(M, D);
  if (r !== 'hit' || M.phase !== 'fight') return;
  if (D.lncViva && h.big) {
    const q = D.lncQ;
    lncSet(M, D, 0, 'fuga');
    if (D.st === 'hitstun' || D.st === 'juggle') D.stunT += LNC_FUGA_STUN;
    D.lncFugaT = LNC_ROTULO_T;
    emit(M, 'lncFuga', D, { q: Math.round(q), attacker: A.slot });
  } else lncAdd(M, D, -LNC_FUGA, 'apanha');
}

// ---------- passo por quadro ----------
function lncOnTick(M, F) {
  lncInit(M, F);
  if (F.lncAterraT > 0) F.lncAterraT--;
  if (F.lncFugaT > 0) F.lncFugaT--;
  if (F.lncCeuT > 0) F.lncCeuT--;
  const prev = F.lncSt;
  F.lncSt = F.st;
  // a Chamada no Alto sai uma vez por salto: volta quando ele pisa no chão
  if (F.y >= 0 && F.st !== 'attack') F.lncJs = 0;
  if (!lncLive(M)) return;
  // ir ao chão corta a Carga pela metade
  if (F.st === 'down' && prev !== 'down') lncSet(M, F, Math.floor(F.lncQ / 2), 'queda');
  // o passo deslizado carrega (a estática da sola); correr arrasta a ponta e gasta; a freada custa de uma vez
  if (F.st === 'walk') { if (++F.lncWalkT >= LNC_PASSO) { F.lncWalkT = 0; lncAdd(M, F, 1, 'passo'); } }
  if (F.st === 'run') { if (++F.lncRunT >= LNC_CORRE) { F.lncRunT = 0; lncAdd(M, F, -1, 'corre'); } }
  if (F.st === 'brake' && prev !== 'brake') { lncAdd(M, F, -LNC_FREIO, 'freio'); emit(M, 'lncFreia', F, { q: Math.round(F.lncQ) }); }
  // a Ponta Viva zumbe e vaza: não dá para sentar em cima
  if (F.lncViva && ++F.lncVazT >= LNC_VAZA) { F.lncVazT = 0; lncAdd(M, F, -1, 'vaza'); }
}
// depois do estado (aqui o F.mf já é o do quadro): a ponta erguida, a chamada do céu e a ponta no chão
function lncAfterState(M, F, O) {
  lncInit(M, F);
  if (F.st !== 'attack') { F.lncMask = 0; return; }
  const mv = moveOf(F), f = F.mf;
  if (!mv) return;
  if (mv.lncUp && f >= mv.lncUp[0] && f <= mv.lncUp[1]) {
    // carimbo de quadro: o espelho lê o de M.frame − 1, igual nos dois slots
    if (F.lncErg !== M.frame) { F.lncErgAnt = F.lncErg; F.lncErg = M.frame; }
    if (mv.lncCall === undefined && lncLive(M) && F.lncUpN < LNC_UP_TETO && ++F.lncUpT % LNC_UP_CADA === 0) { F.lncUpN++; lncAdd(M, F, 1, 'erguida'); }
  }
  if (!lncLive(M)) return;
  if (mv.lncCall === f) lncChama(M, F, O, mv);
  if (mv.lncGnd === f && F.lncGndAt !== F.mvAt) { F.lncGndAt = F.mvAt; lncTerra(M, F, O, mv.lncGndO); }
}
function lncOnStart(M, F, O, id) {
  lncInit(M, F);
  F.lncMask = 0; F.lncUpN = 0; F.lncUpT = 0;
  if (id === 'JS') F.lncJs = 1;
}
const lncCanStart = (M, F, id) => id !== 'JS' || !F.lncJs;
Object.assign(LNC_DEF, {
  onTick: lncOnTick, afterState: lncAfterState, onStart: lncOnStart, canStart: lncCanStart,
  modHit: lncModHit, onContact: lncOnContact, onDefend: lncOnDefend,
});

// ---------- projéteis ----------
// o raio: uma coluna de 100 no x em que o rival estava; ativo 6 quadros; quem leva volta ao chão e quica
PROJ.lncRaio = {
  life: LNC_RAIO_ATIVO + 2, hits: 1, noClash: true, noReflect: true, worldOut: true,
  hit: { dmg: LNC_RAIO_DMG, stun: 26, bstun: 14, kb: [60, -260], akb: [60, 1100], gb: true, stop: 8, h: 'high', fx: 'lncRaioHit', sfx: 'lncRaio', big: 1, chip: 8 },
  init(M, P, F, O, o) {
    // o lado vem da coluna (o.x, do passado guardado), não do rival ao vivo
    P.x = o.x; P.y = 0; P.vx = 0; P.face = sgn(o.x - F.x) || F.face;
    if (o.dmg && o.dmg !== LNC_RAIO_DMG) P.hitOverride = Object.assign({}, projHit(P), { dmg: o.dmg });
  },
  step() {},
  box(P) { return [P.x - 50, -1500, 100, 1500]; },
  active(P) { return P.t <= LNC_RAIO_ATIVO; },
  onContact(M, P, r, A) { if (r === 'hit' && lncLive(M)) lncAdd(M, A, LNC_RAIO_BONUS, 'raio'); },
};
// a Terra: crista baixa que corre o piso a partir da ponta. Só acerta quem está no chão: pular passa por cima
PROJ.lncTerra = {
  life: 40, hits: 1, noReflect: true, worldOut: true,
  hit: { dmg: LNC_TERRA_DMG, stun: 16, bstun: 10, kb: [240, 0], stop: 5, h: 'mid', fx: 'lncTerraHit', sfx: 'lncTerra', chip: 3 },
  init(M, P, F, O, o) {
    P.x = o.x; P.x0 = o.x; P.y = 0; P.vx = o.dir * LNC_TERRA_V; P.face = o.dir; P.range = o.range; P.on = 0;
    P.hitOverride = Object.assign({}, projHit(P), { dmg: o.dmg, g: Math.round(o.dmg * 0.4) });
  },
  step(M, P) {
    P.on = M.fighters[1 - P.owner].y >= -1 ? 1 : 0;
    P.x += P.vx * DT;
    if (Math.abs(P.x - P.x0) >= P.range) killProj(M, P, 'range');
  },
  box(P) { return P.on ? [P.x - 30, -46, 60, 46] : [P.x - 30, 600, 60, 1]; },
};

// ---------- ajudas dos roteiros ----------
// leva o lanceiro até (tx, ty) neste quadro, compensando a gravidade (caminho desenhado à mão)
function lncGoTo(F, tx, ty) {
  const lim = lncLim();
  F.vx = (clamp(tx, -lim, lim) - F.x) / DT;
  F.vy = (Math.min(0, ty) - F.y) / DT - statsOf(F).gravity * F.grav * DT;
}
// segura o rival num ponto do mundo (atordoado, sem deslizar)
function lncHoldAt(O, x, y, k, anim) {
  if (O.st === 'hitstun') { setState(O, 'juggle'); O.stunT = 12; }
  O.x = lerp(O.x, clamp(x, -lncLim(), lncLim()), k); O.y = Math.min(-2, lerp(O.y, y, k));
  O.vx = 0; O.vy = 0; O.grav = 1; O.noPush = 1;
  O.stunT = Math.max(O.stunT, O.sf + 8);
  if (anim && O.anim !== anim) playAnim(O, anim);
}
// o primeiro acerto do combo entrou e o rival ainda está atordoado
const LNC_PRESO = new Set(['hitstun', 'juggle']);
const lncCanHold = (F, O) => (F.hitMask & 1) && LNC_PRESO.has(O.st) && O.hp > 0 && F.connected && F.confirmed;
// segura o rival de pé onde está enquanto a lança trabalha
function lncPin(M, F, O, f, f0, f1, anim) {
  if (f < f0 || f > f1 || !lncCanHold(F, O)) return false;
  if (O.y < -2) { lncHoldAt(O, O.x, O.y, 0.4, anim === 'hitLow' ? 'airHit' : anim || 'airHit'); return true; }
  O.vx = 0; O.noPush = 1;
  O.stunT = Math.max(O.stunT, O.sf + 8);
  if (anim && O.anim !== anim) playAnim(O, anim);
  if (f === f1) O.noPush = 0;
  return true;
}
const lncFaceO = (F, O) => { F.face = sgn(O.x - F.x) || F.face; };
// distância à frente dele até o rival
const lncGap = (F, O) => (O.x - F.x) * F.face;
// o passo que leva a ponta para na ponta: o deslize não entra no vão morto colado (a ponta acerta de 70 a 250, e
// os golpes de ponta são só da mão à ponta). Depois do contato, o passo segue o rival recuando
const LNC_PASSO_PARA = 100;
function lncParaNaPonta(M, F, O) {
  if (F.connected) return;
  const sobra = lncGap(F, O) - LNC_PASSO_PARA;
  F.vx = F.face * clamp(sobra / DT, 0, Math.abs(F.vx));
}
// a Estocada Longa colada: no recolher (a mola armada), o peso vai ao pé de trás e ele recua até a ponta caber. Quem
// bate é sempre a ponta; colado ele não acerta de cotovelo, abre espaço (e o preparo de 13 quadros é o preço)
const LNC_LONGA_ESPACO = 96, LNC_LONGA_RECUO = 420;
function lncAbreEspaco(M, F, O, f) {
  if (f > 11 || F.connected) return;
  const falta = LNC_LONGA_ESPACO - lncGap(F, O);
  if (falta > 0) F.vx = -F.face * Math.min(LNC_LONGA_RECUO, falta / DT);
}

// ---------- poses de base ----------
Object.assign(LNC_DEF.poses, lncPoses({
  // recolhe: o peso vai para o pé de trás, a haste desliza para trás pela mão da frente (mola armada)
  lncRecolhe: { hip: [-14, -72], ln: -6, hd: 2, hF: [8, 30], fF: [40, 0], fB: [-46, 0], sa: 6, sg: 112, sb: 62 },
  // estocada curta de duas mãos: reta, na altura do pescoço
  lncEstoca: { hip: [8, -68], ln: 24, hd: -8, hF: [54, 2], fF: [50, 0], fB: [-44, 0], sa: -4, sg: 146, sb: 88 },
  // volta da haste: a lança vira por cima e o conto vem na frente
  lncVolta: { hip: [10, -70], ln: 18, hd: -6, hF: [46, 6], fF: [48, 0], fB: [-44, 0], sa: -188, sg: 96, sb: 150 },
  // malho: a lança inteira acima da cabeça, arqueado para trás; depois o tronco por cima e a ponta no chão
  lncAlto: { hip: [-16, -84], ln: -14, hd: 6, hF: [-10, -62], fF: [36, 0], fB: [-46, 0], sa: -100, sg: 60, sb: 14 },
  lncMalho: { hip: [14, -56], ln: 44, hd: -10, hF: [54, 20], fF: [60, 0], fB: [-46, 0], sa: 30, sg: 84, sb: 26 },
  // estocada longa: uma mão no conto, o corpo deitado atrás da haste
  lncLonga: { hip: [18, -58], ln: 40, hd: -14, hF: [56, -6], hB: [-38, -18], fF: [70, 0], fB: [-42, 0], sa: -4, sg: 118, sb: -1, zap: 0.4 },
  // baixa: agachado, a ponta rente ao chão à frente (de onde saem os golpes que sobem)
  lncBaixa: { hip: [-10, -50], ln: 34, hd: -8, hF: [30, 40], fF: [44, 0], fB: [-48, 0], sa: 36, sg: 96, sb: 36 },
  // ponta ao céu: o corpo sobe na ponta do pé atrás da folha
  lncPontaCeu: { hip: [6, -66], ln: 10, hd: -26, hF: [40, -44], fF: [46, 0], fB: [-44, -4], sa: -62, sg: 78, sb: 26, zap: 0.6 },
  // chute de parada: a lança de pé no chão é o apoio, a sola vai no peito
  lncChute: { hip: [-8, -84], ln: -20, hd: 6, hF: [14, 10], hB: [-30, 14], fF: [84, -58], fB: [-10, 0], sa: -96, sg: 120, sb: -1 },
  // ceifa do conto: agacha e o conto varre rente ao chão
  lncCeifaW: { hip: [-12, -50], ln: 30, hd: -6, hF: [20, 30], fF: [42, 0], fB: [-50, 0], sa: -110, sg: 100, sb: 150 },
  lncCeifa: { hip: [2, -42], ln: 36, hd: -10, hF: [50, 34], fF: [54, 0], fB: [-50, -2], sa: -166, sg: 82, sb: 136 },
  // no ar
  lncArEstoca: { hip: [0, -88], ln: 22, hd: 4, hF: [50, 16], fF: [18, -40], fB: [-22, -16], sa: 28, sg: 84, sb: 26 },
  lncArChute: { hip: [0, -88], ln: -18, hd: 4, hF: [8, 6], hB: [-32, 12], fF: [82, -40], fB: [-8, -30], sa: -100, sg: 100, sb: -1 },
  lncArAlto: { hip: [0, -90], ln: -22, hd: -8, hF: [-12, -52], fF: [20, -40], fB: [-12, -24], sa: -96, sg: 84, sb: 28 },
  lncArCrava: { hip: [0, -88], ln: 46, hd: 16, hF: [40, 38], fF: [-28, -22], fB: [-48, -40], sa: 66, sg: 86, sb: 28, zap: 0.6 },
}));

MOVES.storm = {
  L1: {
    name: 'Estocada Curta', s: 6, a: 3, r: 11,
    anim: [[0, 'ready'], [3, 'lncRecolhe', 'o'], [6, { p: 'lncEstoca', zap: 0.5 }, 'snap'], [9, 'lncEstoca'], [13, { p: 'lncEstoca', hip: [2, -70], ln: 16, hF: [44, 10], zap: 0 }, 'o'], [20, 'ready', 'sine']],
    vel: [[0, 0], [4, 160], [7, 0]],
    hits: [{ f: 6, n: 3, seg: LNC_PONTA, pad: 13, dmg: 30, stun: 17, bstun: 10, kb: [170, 0], stop: 4, h: 'high', fx: 'lncFuro', sfx: 'lncEstoca', lncTip: true }],
    ev: [[6, 'lncRiscoFx']],
    cancel: ['L2', 'K', 'HF', 'HU', 'S', 'X'], cw: [6, 16],
  },
  L2: {
    name: 'Volta da Haste', s: 7, a: 3, r: 13,
    anim: [[0, 'lncEstoca'], [3, { p: 'lncVolta', hip: [0, -72], ln: 6, hF: [34, -4], sa: -96 }, 'o'], [7, { p: 'lncVolta', sa: -188, gh: 0.4 }, 'snap'], [10, { p: 'lncVolta', sa: -194 }],
      [15, { p: 'lncVolta', hip: [6, -70], hF: [40, 10], sa: -170, gh: 0 }, 'o'], [23, { p: 'ready', sa: 26 }, 'sine']],
    vel: [[0, 0], [3, 200], [8, 0]],
    hits: [{ f: 7, n: 3, seg: LNC_HASTE, pad: 15, dmg: 34, stun: 20, bstun: 12, kb: [220, 0], stop: 5, h: 'mid', fx: 'lncPancada', sfx: 'lncHaste' }],
    ev: [[7, 'lncHasteFx']],
    cancel: ['H', 'HF', 'HU', 'K', 'S', 'X'], cw: [7, 18],
  },
  // a lança inteira sobe acima da cabeça (ponta ao céu: carrega) e desce de malho: a ponta bate no chão (Terra). Bate
  // a haste inteira, do cotovelo à ponta (não é golpe de ponta): pega também quem está colado
  H: {
    name: 'Malho do Trovão', s: 15, a: 4, r: 21,
    anim: [[0, 'ready'], [7, { p: 'lncAlto', zap: 0.5 }, 'o'], [10, { p: 'lncAlto', hip: [-18, -86], ln: -18, zap: 1 }], [13, { p: 'lncAlto', hip: [-12, -84], ln: -10, zap: 1 }],
      [15, { p: 'lncMalho', gh: 0.6, zap: 1 }, 'snap'], [19, { p: 'lncMalho', hip: [16, -52], ln: 48, sa: 34, gh: 0.3 }], [28, { p: 'lncMalho', hip: [8, -60], ln: 36, zap: 0.2, gh: 0 }, 'o'], [40, 'ready', 'sine']],
    vel: [[0, 0], [13, 0], [15, 240], [18, 0]],
    charge: { at: 10, min: 18, max: 45, btn: IN.HEAVY },
    hits: [{
      f: 15, n: 4, seg: LNC_BRACO, pad: 18, dmg: 76, stun: 24, bstun: 17, kb: [360, 0], stop: 8, h: 'high', fx: 'lncPancada', sfx: 'lncHaste', g: 32, big: 1,
      ch: { dmg: 108, gbreak: true, kb: [560, -480], stop: 11, g: 100, big: 2 },
    }],
    lncUp: [7, 12], lncGnd: 19, lncGndO: { x: 205 },
    ev: [[7, 'lncErgueFx'], [15, 'lncMalhoFx'], [19, 'lncCravaFx']],
    cancel: ['S', 'X'], cw: [15, 28],
  },
  HF: {
    name: 'Estocada Longa', s: 13, a: 5, r: 22,
    anim: [[0, 'ready'], [8, { p: 'lncRecolhe', hip: [-22, -64], ln: -16 }, 'o'], [11, { p: 'lncRecolhe', hip: [-24, -62], ln: -18, zap: 0.4 }], [13, { p: 'lncLonga', gh: 0.45, zap: 0.9 }, 'snap'],
      [18, { p: 'lncLonga', hip: [20, -56], ln: 42, gh: 0.3 }], [28, { p: 'lncLonga', hip: [10, -62], ln: 30, hF: [48, 2], zap: 0, gh: 0 }, 'o'], [40, 'ready', 'sine']],
    vel: [[0, 0], [10, 0], [12, 200], [15, 0]],
    script: lncAbreEspaco,
    hits: [{ f: 13, n: 5, seg: LNC_PONTA, pad: 14, dmg: 72, stun: 25, bstun: 16, kb: [520, 0], stop: 8, h: 'mid', fx: 'lncFuro', sfx: 'lncEstoca', big: 1, lncTip: true }],
    ev: [[13, 'lncRiscoFx']],
    cancel: ['S', 'X'], cw: [13, 28],
  },
  // a ponta sobe do chão ao céu: lança o rival e fica erguida (carrega); emenda no Para-raios
  HU: {
    name: 'Ponta ao Céu', s: 9, a: 4, r: 24,
    anim: [[0, 'ready'], [5, 'lncBaixa', 'o'], [9, { p: 'lncPontaCeu', gh: 0.6, zap: 0.8 }, 'snap'], [13, 'lncPontaCeu'], [20, { p: 'lncPontaCeu', hip: [4, -72], ln: 4, hF: [36, -50], sa: -70 }],
      [27, { p: 'lncPontaCeu', hF: [40, -20], sa: -40, zap: 0.1, gh: 0 }, 'o'], [37, 'ready', 'sine']],
    vel: [[0, 0], [5, 200], [9, 0]],
    hits: [{ f: 9, n: 4, seg: LNC_TODA, pad: 16, dmg: 58, stun: 32, bstun: 14, kb: [70, -1150], stop: 7, h: 'mid', fx: 'lncFuro', sfx: 'lncEstoca', big: 1, jp: 0, lncTip: true }],
    lncUp: [9, 20],
    ev: [[9, 'lncErgueFx']],
    jc: true, cancel: ['SD', 'S', 'X'], cw: [9, 26],
  },
  K: {
    name: 'Chute de Parada', s: 8, a: 4, r: 15,
    anim: [[0, 'ready'], [5, { p: 'lncChute', hip: [-16, -78], ln: -30, fF: [24, -44] }, 'o'], [8, { p: 'lncChute', gh: 0.4 }, 'snap'], [12, 'lncChute'], [18, { p: 'lncChute', hip: [-8, -80], ln: -10, fF: [50, -20], gh: 0 }, 'o'], [27, 'ready', 'sine']],
    vel: [[0, 0], [6, 110], [9, 0]],
    hits: [{ f: 8, n: 4, seg: LNC_PERNA, pad: 20, dmg: 46, stun: 18, bstun: 13, kb: [400, 0], stop: 6, h: 'mid', fx: 'lncSolaHit', sfx: 'lncSola' }],
    ev: [[5, 'lncContoFx']],
    cancel: ['H', 'HF', 'HU', 'S', 'X'], cw: [8, 20],
  },
  KD: {
    name: 'Ceifa do Conto', s: 10, a: 5, r: 19,
    anim: [[0, 'ready'], [6, 'lncCeifaW', 'o'], [10, { p: 'lncCeifa', gh: 0.5 }, 'snap'], [15, 'lncCeifa'], [24, { p: 'lncCeifaW', gh: 0 }, 'o'], [34, { p: 'ready', sa: 26 }, 'sine']],
    vel: [[0, 0], [6, 150], [10, 0]],
    hits: [{ f: 10, n: 5, seg: LNC_HASTE, pad: 15, dmg: 50, stun: 20, bstun: 12, kb: [190, 0], kd: true, stop: 6, h: 'low', fx: 'lncPancada', sfx: 'lncHaste' }],
    ev: [[10, 'lncCeifaFx']],
    cancel: ['S', 'X'], cw: [10, 23],
  },
  JL: {
    name: 'Ponta no Ar', s: 6, a: 4, r: 12, air: true, landLag: 5,
    anim: [[0, 'lncCai'], [3, { p: 'lncArEstoca', ln: -10, hF: [-4, -10], fF: [8, -54], sa: -10 }, 'o'], [6, { p: 'lncArEstoca', gh: 0.4, zap: 0.5 }, 'snap'], [10, 'lncArEstoca'], [22, { p: 'lncCai', gh: 0 }, 'sine']],
    hits: [{ f: 6, n: 4, seg: LNC_PONTA, pad: 15, dmg: 34, stun: 18, kb: [190, -170], akb: [170, -340], stop: 4, h: 'high', fx: 'lncFuro', sfx: 'lncEstoca', lncTip: true }],
    ev: [[6, 'lncRiscoFx']],
    cancel: ['JK', 'JH', 'JS'], cw: [6, 17],
  },
  JK: {
    name: 'Sola de Corda', s: 6, a: 6, r: 12, air: true, landLag: 6,
    anim: [[0, 'lncCai'], [4, { p: 'lncArChute', ln: 6, fF: [26, -44] }, 'o'], [6, { p: 'lncArChute', gh: 0.5 }, 'snap'], [12, 'lncArChute'], [24, { p: 'lncCai', gh: 0 }, 'sine']],
    hits: [{ f: 6, n: 6, seg: LNC_PERNA, pad: 20, dmg: 44, stun: 20, kb: [300, -120], akb: [270, -330], stop: 5, h: 'mid', fx: 'lncSolaHit', sfx: 'lncSola' }],
    cancel: ['JH', 'JS'], cw: [6, 18],
  },
  JH: {
    name: 'Lança de Cima', s: 10, a: 6, r: 16, air: true, landLag: 10,
    anim: [[0, 'lncCai'], [7, { p: 'lncArAlto', zap: 0.6 }, 'o'], [10, { p: 'lncArCrava', gh: 0.45, zap: 1 }, 'snap'], [16, 'lncArCrava'], [32, { p: 'lncCai', gh: 0 }, 'sine']],
    hits: [{ f: 10, n: 6, seg: LNC_PONTA, pad: 17, dmg: 64, stun: 22, kb: [210, -200], akb: [140, 980], gb: true, stop: 8, h: 'high', fx: 'lncFuro', sfx: 'lncEstoca', big: 1, lncTip: true }],
    ev: [[10, 'lncRiscoFx']],
    cancel: ['JS'], cw: [10, 21],
  },
};
