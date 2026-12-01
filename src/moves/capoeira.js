// Golpes do Mestre da Ginga (dados) — a base: galopante, godeme, meia-lua de compasso, bênção, armada, martelo, rasteira
// e os aéreos. Os outros ficam em capoeira-special.js (as perguntas, as respostas, os especiais, o supremo e a IA),
// capoeira-plus.js (direções, aéreos de ↓ e o combo neutro) e capoeira-combos.js (sequências).
//
// MECÂNICA DE ASSINATURA — MALÍCIA E A PERGUNTA. Tudo é estado da simulação (determinístico), com o prefixo `gng`:
//  - MALÍCIA (F.gngMal, 0 a 100; cada round começa com 30).
//  - PERGUNTA: quatro golpes (SN, SF, HB e JS, marcados com `gngAsk: quadro`) fazem de verdade a primeira metade do
//    golpe anunciado e, no quadro marcado, OLHAM o rival. Quem olha é uma sonda (PROJ.gngOlho), não o roteiro: o roteiro
//    roda no passo do próprio lutador e o slot 0 anda antes do 1; a sonda roda em projStep, depois de os dois andarem, e
//    grava F.gngLido. O roteiro troca de golpe no quadro seguinte, lendo só o que a sonda gravou.
//      fechado (guarda)        → DERRUBA: agarrão curto, não se bloqueia, dano baixo, derruba          custa 30
//      aberto (golpe ou tiro)  → ESQUIVA E BATE: janela de esquiva e o contragolpe mais forte          custa 30
//      tonto (apanhando)       → FLOREIO: o golpe anunciado com atordoamento +6; rende +8 (uma vez por combo)
//      livre (o resto)         → o golpe anunciado, comum e bloqueável (também com Malícia abaixo de 30)
//  - MANDINGA (Malícia ≥ 90 na leitura): a resposta custa 45, bate 15% mais forte e LÊ DE NOVO no quadro 4; se o rival
//    trocou de fechado para aberto (ou o contrário), ela troca uma vez para a outra resposta.
//  - ESQUIVA QUE CONTA: nos quadros de esquiva (`gngEsq: [a, b]` no golpe) o golpe de corpo que encostaria nele é
//    consumido e rende +25; projétil rende +12 (e perde um acerto). Uma vez por golpe. Agarrão e supremo entram; as
//    esquivas baixas (`gngEsqLow`) também não escapam de golpe baixo. Nesses quadros a caixa dele é a do corpo em pé
//    somada à da pose: tudo o que acertaria um homem de pé conta como esquivado.
//  - GANHOS PEQUENOS: +3 por golpe comum que acerta, +12 por aparo, até +30 na Chamada de Angola.
//  - CUSTOS: −6 por golpe bloqueado (fechar a guarda custa: "bloquear o deixa sem malícia"; o −4 da alavanca da ficha
//    foi medido e não mexe no equilíbrio); PEGO NA MENTIRA: apanhar dentro de uma pergunta, do quadro 1 ao da leitura,
//    tira 25; apanhar na Chamada tira o que ela rendeu e mais 10.
'use strict';

const GNG_MAX = 100, GNG_INI = 30, GNG_CUSTO = 30, GNG_CUSTO_MAND = 45, GNG_MAND = 90, GNG_MAND_DMG = 0.15;
const GNG_ESQ = 25, GNG_ESQ_PROJ = 12, GNG_HIT = 3, GNG_APARO = 12, GNG_BLOQ = 6, GNG_MENTIRA = 25;
const GNG_FLOREIO = 8, GNG_FLO_STUN = 6;
const GNG_OLHO_DIST = 300, GNG_PROJ_DIST = 200, GNG_OLHO_FORA = 50000;
const GNG_PROJ_ALTO = 240, GNG_PROJ_BAIXO = 40, GNG_PROJ_PARADO = 90;   // o tiro que conta: altura do corpo; parado, colado
const GNG_CHAM_DIST = 300, GNG_CHAM_MAX = 30, GNG_CHAM_PERDA = 10, GNG_CHAM_CD = 240, GNG_CHAM_F = [14, 44];
const GNG_ROT_T = 40;                           // quadros do rótulo de leitura no HUD
const GNG_NOS = [30, 60, 90];                   // os três nós do cordão
// rótulos do HUD (F.gngRot): o que a Malícia acabou de fazer
const GNG_ROT = { GUARDA: 1, GOLPE: 2, FLOREIO: 3, ESQUIVA: 4, MENTIRA: 5, CHAMADA: 6 };
const GNG_TONTO = new Set(['hitstun', 'juggle', 'gbreak', 'parried']);
const GNG_FECHADO = new Set(['block', 'blockstun', 'parry']);

const GNG_MAO = ['sh', 'eF', 'hF'];             // braço da frente
const GNG_MAOB = ['sh', 'eB', 'hB'];            // braço de trás
const GNG_PALMAS = [['eF', 'hF'], ['eB', 'hB']];
const GNG_CAB = ['neck', 'head'];               // cabeçada
const GNG_OMBRO = ['neck', 'sh', 'eF'];
const GNG_PERNA = ['hip', 'kF', 'fF'];          // perna da frente (do quadril: acerta mesmo colado)
const GNG_PERNAB = ['hip', 'kB', 'fB'];         // perna de trás
const GNG_CANELA = ['kF', 'fF'];
const GNG_CANELAB = ['kB', 'fB'];
const GNG_PES = [['kF', 'fF'], ['kB', 'fB']];

const gngLim = () => ARENA.half - ARENA.wallPad;

// ---------- estado ----------
function gngInit(M, F) {
  if (F.gngRound === M.round) return;
  F.gngRound = M.round;
  F.gngMal = GNG_INI; F.gngLido = null; F.gngLidoAt = -1; F.gngRespAt = -1; F.gngRespHow = null;
  F.gngMandAt = -1; F.gngReler = 0; F.gngFloAt = -1; F.gngFloC = 0;
  F.gngEsqT = 0; F.gngEsqLow = 0; F.gngEsqAt = -1; F.gngEsqOk = -1;
  F.gngPergOn = 0; F.gngChamOn = 0; F.gngChamAt = -1; F.gngChamG = 0;
  F.gngRot = 0; F.gngRotT = 0; F.gngLidoN = 0; F.gngBlkN = 0;
}
const gngNosDe = v => (v >= GNG_NOS[0] ? 1 : 0) + (v >= GNG_NOS[1] ? 1 : 0) + (v >= GNG_NOS[2] ? 1 : 0);
// muda a Malícia; toda passagem por um nó (30, 60, 90) sai como evento
function gngSet(M, F, v, why) {
  const was = gngNosDe(F.gngMal);
  F.gngMal = clamp(v, 0, GNG_MAX);
  const n = gngNosDe(F.gngMal);
  if (n !== was) emit(M, 'gngNo', F, { n, was, mal: Math.round(F.gngMal), why: why || '' });
}
const gngAdd = (M, F, d, why) => { if (d) gngSet(M, F, F.gngMal + d, why); };
const gngRotulo = (F, r) => { F.gngRot = r; F.gngRotT = GNG_ROT_T; };
// a Malícia só anda na luta, e nunca dentro de uma cinemática
const gngLive = M => M.phase === 'fight' && !M.cine;
// onde o rival estava no fim do quadro passado (igual para o slot 0 e para o slot 1: o histórico é gravado depois de os
// dois andarem). Os roteiros que medem distância por quadro usam isto, não a posição no meio do quadro
const gngOx = O => { const h = histAt(O, 0); return h ? h.x : O.x; };
const gngFx = F => { const h = histAt(F, 0); return h ? h.x : F.x; };

// ---------- a leitura ----------
// o que o rival está fazendo agora (chamado só pela sonda, depois de os dois andarem)
function gngLe(M, F, O) {
  if (Math.abs(O.x - F.x) > GNG_OLHO_DIST) return 'livre';
  if (GNG_FECHADO.has(O.st) || isBlocking(O)) return 'fechado';
  if (O.st === 'attack') {
    const om = moveOf(O);
    if (om && O.mf < om.s + om.a) return 'aberto';
  }
  if (gngTiroVem(M, F, O, GNG_PROJ_DIST)) return 'aberto';
  if (GNG_TONTO.has(O.st)) return 'tonto';
  return 'livre';
}
// um tiro de verdade do rival vindo nele, a menos de `dist` em x. Não conta o que não tem corpo: a sonda, o sólido, o
// preso (`hold`), o que agora não acerta (`active() → false`: gerentes como o prtNet do Porteiro, relógios, selos) e o
// que passa longe em altura. Parado (vx 0) só conta em cima dele
function gngTiroVem(M, F, O, dist) {
  for (const P of M.projectiles) {
    if (P.dead || P.owner !== O.slot || P.hold || P.type === 'gngOlho') continue;
    const D = PROJ[P.type];
    if (!D || D.solid || (D.active && !D.active(P))) continue;
    const dx = Math.abs(P.x - F.x);
    if (dx >= dist || P.y < F.y - GNG_PROJ_ALTO || P.y > F.y + GNG_PROJ_BAIXO) continue;
    if (P.vx ? sgn(F.x - P.x) === sgn(P.vx) : dx < GNG_PROJ_PARADO) return true;
  }
  return false;
}
// a sonda: invisível, sem caixa que acerte, longe de tudo; vive um passo de projStep e grava a leitura no dono
PROJ.gngOlho = {
  life: 1, hits: 1, w: 2, h: 2, noClash: true, noReflect: true,
  hit: { dmg: 0, stun: 0, bstun: 0, kb: [0, 0] },
  active() { return false; },
  init(M, P, F) { P.x = F.x + F.face * GNG_OLHO_FORA; P.y = -GNG_OLHO_FORA; P.vx = 0; P.vy = 0; },
  step(M, P) {
    const F = M.fighters[P.owner], O = M.fighters[1 - P.owner];
    F.gngLido = gngLe(M, F, O); F.gngLidoAt = F.mvAt; F.gngLidoN = (F.gngLidoN || 0) + 1;
  },
};
const gngOlha = (M, F, O) => spawnProjectile(M, F, O, 'gngOlho', {});

// troca para a resposta (golpe oculto Q**): o custo já foi pago por quem chama
function gngResponde(M, F, O, id, how, mand, reler) {
  startMove(M, F, id, 0);
  F.gngRespAt = F.mvAt; F.gngRespHow = how; F.gngMandAt = mand ? F.mvAt : -1; F.gngReler = reler ? 1 : 0;
  gngRotulo(F, how === 'fechado' ? GNG_ROT.GUARDA : GNG_ROT.GOLPE);
  emit(M, 'gngLeu', F, { how, mand: !!mand, mv: id, target: O.slot });
}
// roteiro das perguntas: no quadro gngAsk solta a sonda; do quadro seguinte em diante (até três de folga, para o tempo
// próprio de um campo de gravidade) lê o que ela gravou e responde. `resp` = { fechado: 'Q*F', aberto: 'Q*A' }
function gngPergunta(M, F, O, f, resp) {
  const ask = moveOf(F).gngAsk;
  if (f === ask) { gngOlha(M, F, O); return; }
  if (f < ask || F.gngRespAt === F.mvAt) return;
  if (F.gngLidoAt !== F.mvAt) { if (f >= ask + 3) F.gngRespAt = F.mvAt; return; }
  F.gngRespAt = F.mvAt;
  let how = F.gngLido;
  if ((how === 'fechado' || how === 'aberto') && F.gngMal < GNG_CUSTO) how = 'livre';
  if (how === 'livre') return;
  if (how === 'tonto') {
    F.gngFloAt = F.mvAt;
    if (!F.gngFloC) { F.gngFloC = 1; gngAdd(M, F, GNG_FLOREIO, 'floreio'); }
    gngRotulo(F, GNG_ROT.FLOREIO);
    emit(M, 'gngLeu', F, { how, mand: false, mv: F.mv, target: O.slot });
    return;
  }
  const mand = F.gngMal >= GNG_MAND;
  gngAdd(M, F, -(mand ? GNG_CUSTO_MAND : GNG_CUSTO), how);
  gngResponde(M, F, O, resp[how], how, mand, mand);
}
// roteiro das respostas na Mandinga: olha de novo no quadro 4 e, do 5 em diante, troca uma vez se a leitura virou
function gngMandinga(M, F, O, f, outro) {
  if (!F.gngReler || F.gngMandAt !== F.mvAt) return false;
  if (f === 4) { gngOlha(M, F, O); return false; }
  if (f < 5 || F.gngLidoAt !== F.mvAt) { if (f > 7) F.gngReler = 0; return false; }
  F.gngReler = 0;
  const now = F.gngLido, was = F.gngRespHow;
  if ((now !== 'fechado' && now !== 'aberto') || now === was) return false;
  gngResponde(M, F, O, outro, now, true, false);
  return true;
}

// ---------- ganchos ----------
// os golpes com esquiva ganham, nos quadros dela, a caixa do corpo em pé: o que acertaria um homem de pé chega ao
// absorbHit e conta como esquivado (feito uma vez por golpe, na primeira vez que ele sai)
function gngHurtEsq(C, mv) {
  if (mv.gngHurtOk) return;
  mv.gngHurtOk = 1;
  for (let f = mv.gngEsq[0]; f <= mv.gngEsq[1] && f < mv.total; f++) mv.hurt[f] = mv.hurt[f].concat([C.hurtStand]);
}
function gngOnStart(M, F, O, id, mv) {
  gngInit(M, F);
  if (mv.gngEsq) gngHurtEsq(charOf(F), mv);
  if (mv.gngCham) { F.gngChamAt = F.mvAt; F.gngChamG = 0; }
}
function gngOnTick(M, F) {
  gngInit(M, F);
  if (F.gngRotT > 0 && --F.gngRotT === 0) F.gngRot = 0;
}
// depois do estado: as janelas do golpe atual viram marcas que o combate (que roda depois de os dois andarem) lê
function gngAfterState(M, F) {
  gngInit(M, F);
  const mv = F.st === 'attack' ? moveOf(F) : null, f = F.mf;
  const E = mv && mv.gngEsq;
  F.gngEsqT = E && f >= E[0] && f <= E[1] ? E[1] - f + 1 : 0;
  F.gngEsqLow = mv && mv.gngEsqLow ? 1 : 0;
  F.gngPergOn = mv && mv.gngAsk && f >= 1 && f <= mv.gngAsk ? 1 : 0;
  F.gngChamOn = mv && mv.gngCham && F.gngChamAt === F.mvAt ? 1 : 0;
}
// floreio (+6 de atordoamento e o empurrão próprio), Mandinga (+15%) e a rasteira da Negativa que esquivou de verdade
function gngModHit(M, A, D, h, p, P) {
  if (P || h.cine) return h;
  let out = h;
  if (A.gngFloAt === A.mvAt) out = Object.assign({}, out, { stun: out.stun + GNG_FLO_STUN, akb: out.gngAkb || out.akb, gngFlo: true });
  if (A.gngMandAt === A.mvAt) out = Object.assign({}, out, { dmg: Math.round(out.dmg * (1 + GNG_MAND_DMG)), gngMand: true });
  if (h.gngOk && A.gngEsqOk === A.mvAt) out = Object.assign({}, out, h.gngOk);
  return out;
}
function gngOnContact(M, A, D, r, h, p, P) {
  gngInit(M, A);
  if (!gngLive(M) || P || r !== 'hit' || h.cine) return;
  // o golpe que acertou é o último que saiu (numa troca de golpes o do rival pode já ter limpado F.mv)
  const mv = A.lastMv ? charOf(A).moves[A.lastMv] : null;
  // combo novo: o floreio volta a render (o próprio golpe do floreio não zera a conta)
  if (D.comboHits === 1 && A.gngFloAt !== A.mvAt) A.gngFloC = 0;
  if (mv && !mv.hidden && !mv.super) gngAdd(M, A, GNG_HIT, 'acerto');
}
// a esquiva que conta: consome o golpe (o rival não cancela em cima dela) e devolve Malícia
function gngAbsorbHit(M, D, A, hit, p, P) {
  if (!(D.gngEsqT > 0) || D.st !== 'attack' || hit.grab || hit.cine || M.cine) return false;
  if (D.gngEsqLow && hit.h === 'low') return false;
  if (!P) A.hitMask |= 1 << hit.idx;
  D.gngEsqOk = D.mvAt; D.gngBlkN = 0;
  if (D.gngEsqAt !== D.mvAt && M.phase === 'fight') {
    D.gngEsqAt = D.mvAt;
    gngAdd(M, D, P ? GNG_ESQ_PROJ : GNG_ESQ, 'esquiva');
    gngRotulo(D, GNG_ROT.ESQUIVA);
  }
  emit(M, 'gngEsquiva', D, { px: p[0], py: p[1], proj: !!P, attacker: A.slot, mal: Math.round(D.gngMal) });
  return true;
}
// bloquear custa, aparar rende, e apanhar no meio da pergunta ou da chamada sai caro
function gngOnDefend(M, D, A, r, hit) {
  gngInit(M, D);
  if (hit.cine) D.gngEsqT = 0;
  if (M.phase !== 'fight') return;
  if (r === 'block') { gngAdd(M, D, -GNG_BLOQ, 'bloqueio'); D.gngBlkN++; }
  else if (r === 'parry') gngAdd(M, D, GNG_APARO, 'aparo');
  else if (r === 'hit') {
    D.gngBlkN = 0;
    if (D.gngPergOn) {
      D.gngPergOn = 0;
      gngAdd(M, D, -GNG_MENTIRA, 'mentira'); gngRotulo(D, GNG_ROT.MENTIRA);
      emit(M, 'gngMentira', D, { attacker: A.slot, mal: Math.round(D.gngMal) });
    }
    if (D.gngChamOn) {
      D.gngChamOn = 0;
      gngAdd(M, D, -(D.gngChamG + GNG_CHAM_PERDA), 'chamada'); D.gngChamG = 0;
      emit(M, 'gngChamadaQuebra', D, { attacker: A.slot, mal: Math.round(D.gngMal) });
    }
  }
}
Object.assign(GNG_DEF, {
  onTick: gngOnTick, onStart: gngOnStart, afterState: gngAfterState, modHit: gngModHit, onContact: gngOnContact,
  absorbHit: gngAbsorbHit, onDefend: gngOnDefend,
});

// ---------- ajudas dos roteiros ----------
// leva o mestre até (tx, ty) neste quadro, compensando a gravidade (caminho desenhado à mão)
function gngGoTo(F, tx, ty) {
  const lim = gngLim();
  tx = clamp(tx, -lim, lim); ty = Math.min(0, ty);
  F.vx = (tx - F.x) / DT;
  F.vy = (ty - F.y) / DT - statsOf(F).gravity * F.grav * DT;
}
// IGUAL NOS DOIS SLOTS. O roteiro roda no passo do próprio mestre: com ele no slot 0 o rival ainda não andou neste
// quadro; no slot 1, já andou. Tudo que mexe no rival parte de onde ele estava no FIM DO QUADRO PASSADO (o histórico) e
// compensa o passo que ele ainda vai dar (`pre`), para o quadro terminar igual dos dois jeitos.
const gngPre = O => (O.slot === 1 ? 1 : 0);
const gngOy = O => { const h = histAt(O, 0); return h ? h.y : O.y; };
// corre até ficar a `gap` do rival (o chaseTo comum lê a posição do rival no meio do quadro)
function gngChase(F, O, gap, maxV) {
  const d = (gngOx(O) - F.x) * F.face - gap;
  F.vx = F.face * clamp(d * 14, -maxV * 0.3, maxV);
}
// passa para as costas do rival e vira para ele (na parede, fica do lado de cá)
function gngCruza(M, F, O, gap) {
  const lim = gngLim(), ox = gngOx(O), side = ox >= F.x ? 1 : -1, x0 = F.x;
  let x = ox + side * gap;
  if (Math.abs(x) > lim) x = ox - side * gap;
  F.x = clamp(x, -lim, lim);
  F.face = sgn(ox - F.x) || -F.face;
  emit(M, 'gngCruza', F, { x0, x1: F.x });
}
// segura o rival num ponto do mundo (atordoado, sem deslizar)
function gngHoldAt(O, x, y, k, anim) {
  const pre = gngPre(O);
  if (O.st === 'hitstun') { setState(O, 'juggle'); O.stunT = 12; }
  O.x = lerp(gngOx(O), clamp(x, -gngLim(), gngLim()), k); O.y = Math.min(-2, lerp(Math.min(gngOy(O), -2), y, k));
  O.vx = 0; O.grav = 1; O.noPush = 1;
  // se o rival ainda vai andar neste quadro, a gravidade do passo dele se anula aqui (ele termina o quadro onde foi posto)
  O.vy = pre ? -statsOf(O).gravity * (0.92 + O.juggle * 0.045) * DT : 0;
  O.stunT = Math.max(O.stunT, O.sf + 8 + pre);
  if (anim && O.anim !== anim) playAnim(O, anim);
}
const GNG_HELD_ST = new Set(['hitstun', 'juggle']);
// o primeiro acerto entrou e o rival ainda está atordoado
const gngCanHold = (F, O) => (F.hitMask & 1) && GNG_HELD_ST.has(O.st) && O.hp > 0 && F.connected && F.confirmed;
// segura o rival de pé onde está enquanto o mestre trabalha em volta dele
function gngPin(M, F, O, f, f0, f1, anim) {
  if (f < f0 || f > f1 || !gngCanHold(F, O)) return false;
  if (O.y < -2) { gngHoldAt(O, O.x, O.y, 0.4, anim === 'hitLow' ? 'airHit' : anim || 'airHit'); return true; }
  O.x = gngOx(O); O.vx = 0; O.noPush = 1;
  O.stunT = Math.max(O.stunT, O.sf + 8 + gngPre(O));
  if (anim && O.anim !== anim) playAnim(O, anim);
  if (f === f1) O.noPush = 0;
  return true;
}
const gngFaceO = (F, O) => { F.face = sgn(O.x - F.x) || F.face; };

// ---------- poses de base ----------
Object.assign(GNG_DEF.poses, gngPoses({
  // galopante: a mão da frente vem de fora, aberta, na orelha
  gngGalopW: { hip: [-8, -68], ln: 2, hd: -2, hF: [-6, -22], hB: [28, -10], fF: [40, 0], fB: [-46, 0] },
  gngGalop: { hip: [14, -66], ln: 18, hd: -8, hF: [62, -22], hB: [-12, 24], fF: [54, 0], fB: [-42, 0] },
  gngGalopFim: { hip: [10, -66], ln: 14, hd: -6, hF: [34, 12], hB: [-6, 22], fF: [52, 0], fB: [-42, 0] },
  // godeme: o dorso da outra mão, o cotovelo na frente
  gngGodW: { hip: [0, -68], ln: 6, hd: -4, hF: [18, 14], hB: [10, -34], fF: [48, 0], fB: [-42, 0] },
  gngGod: { hip: [20, -66], ln: 22, hd: -10, hF: [-10, 22], hB: [62, -20], fF: [60, 0], fB: [-38, 0] },
  gngGodFim: { hip: [16, -66], ln: 16, hd: -8, hF: [2, 22], hB: [40, 8], fF: [58, 0], fB: [-38, 0] },
  // meia-lua de compasso: vira as costas, as duas mãos vão ao chão atrás, a cabeça desce e o calcanhar de trás dá a volta
  gngCompW: { hip: [-2, -64], ln: -44, hd: 14, hF: [-10, 40], hB: [-30, 40], fF: [30, 0], fB: [-34, 0] },
  gngCompChao: { hip: [2, -62], ln: -100, hd: 10, hF: [14, 52], hB: [-6, 52], fF: [14, 0], fB: [-50, -30] },
  gngCompArma: { hip: [4, -62], ln: -100, hd: 10, hF: [14, 52], hB: [-6, 52], fF: [14, 0], fB: [-10, -110], aux: 0.6 },
  gngComp: { hip: [6, -62], ln: -100, hd: 10, hF: [12, 52], hB: [-8, 52], fF: [14, 0], fB: [78, -114], aux: 1 },
  gngCompPassa: { hip: [6, -62], ln: -98, hd: 10, hF: [12, 52], hB: [-8, 52], fF: [14, 0], fB: [94, -66], aux: 1 },
  gngCompVolta: { hip: [2, -62], ln: -96, hd: 8, hF: [14, 52], hB: [-6, 52], fF: [14, 0], fB: [36, -34], aux: 0.5 },
  gngCompSai: { hip: [0, -60], ln: -98, hd: 10, hF: [14, 51], hB: [-6, 51], fF: [16, 0], fB: [-40, -4] },
  // bênção: a sola empurra de frente
  gngBencaoW: { hip: [-8, -78], ln: -8, hd: 2, hF: [24, 14], hB: [-16, 20], fF: [26, -50], fB: [-12, 0] },
  gngBencao: { hip: [8, -80], ln: -24, hd: 10, hF: [6, 22], hB: [-26, 16], fF: [96, -58], fB: [-12, 0], aux: 0.7 },
  gngBencaoFim: { hip: [10, -76], ln: -10, hd: 6, hF: [14, 20], hB: [-22, 18], fF: [64, -26], fB: [-12, 0], aux: 0.3 },
  // armada: o corpo gira inteiro (turn) e a perna de trás sobe por fora
  gngArmW: { hip: [-6, -74], ln: 8, hd: -4, hF: [30, 0], hB: [-10, 20], fF: [40, 0], fB: [-40, 0] },
  gngArmMeio: { hip: [0, -80], ln: -6, hd: -8, hF: [20, -16], hB: [-24, 10], fF: [24, 0], fB: [-20, -30], aux: 0.5 },
  gngArm: { hip: [-4, -84], ln: -24, hd: -10, hF: [-12, 14], hB: [-30, 2], fF: [18, 0], fB: [-86, -96], aux: 1 },
  gngArmAlto: { hip: [-4, -84], ln: -22, hd: -10, hF: [-10, 12], hB: [-30, 4], fF: [18, 0], fB: [-56, -148], aux: 1 },
  // martelo: chute semicircular com o peito do pé da frente
  gngMartW: { hip: [-8, -80], ln: -4, hd: 2, hF: [26, 10], hB: [-14, 22], fF: [30, -50], fB: [-12, 0] },
  gngMart: { hip: [-2, -82], ln: -22, hd: 8, hF: [14, 18], hB: [-22, 22], fF: [92, -94], fB: [-12, 0], aux: 0.6 },
  gngMartFim: { hip: [-2, -80], ln: -12, hd: 6, hF: [18, 16], hB: [-18, 22], fF: [60, -40], fB: [-12, 0], aux: 0.2 },
  // rasteira: baixo, a mão da frente presa no chão, a perna da frente varre rente ao piso
  gngRastW: { hip: [-4, -34], ln: 60, hd: -14, hF: [6, 58], hB: [-30, 16], fF: [36, 0], fB: [-44, 0] },
  gngRast: { hip: [16, -30], ln: 62, hd: -16, hF: [-13, 55], hB: [-34, 22], fF: [104, -4], fB: [-30, 0], aux: 0.8 },
  gngRastFim: { hip: [10, -32], ln: 60, hd: -14, hF: [-7, 56], hB: [-30, 20], fF: [70, 0], fB: [-36, 0], aux: 0.3 },
  // no ar
  gngPontW: { hip: [0, -90], ln: -4, hd: 0, hF: [22, 0], hB: [-26, 8], fF: [20, -50], fB: [-10, -30] },
  gngPont: { hip: [0, -88], ln: -16, hd: 6, hF: [14, 10], hB: [-32, 4], fF: [72, -38], fB: [-14, -36], aux: 0.6 },
  gngChapaArW: { hip: [0, -90], ln: -12, hd: 6, hF: [16, 12], hB: [-30, 0], fF: [24, -70], fB: [-8, -44] },
  gngChapaAr: { hip: [0, -88], ln: -36, hd: 16, hF: [6, 26], hB: [-38, -4], fF: [78, -46], fB: [-10, -46], aux: 0.8 },
  gngArmSoltaW: { hip: [0, -90], ln: 10, hd: -6, hF: [28, -6], hB: [-14, 14], fF: [16, -44], fB: [-22, -36] },
  gngArmSolta: { hip: [0, -90], ln: -22, hd: -10, hF: [-12, 10], hB: [-30, 0], fF: [14, -42], fB: [-78, -42], aux: 1 },
}));

MOVES.capoeira = {
  // galopante: a mão aberta vem de fora e estala na orelha
  L1: {
    name: 'Galopante', s: 5, a: 3, r: 10,
    anim: [[0, 'ready'], [3, 'gngGalopW', 'o'], [5, { p: 'gngGalop', gh: 0.4 }, 'snap'], [8, 'gngGalop'], [12, 'gngGalopFim', 'o'], [18, 'ready', 'sine']],
    vel: [[0, 0], [2, 320], [5, 140], [7, 0]],
    hits: [{ f: 5, n: 3, seg: GNG_MAO, pad: 16, dmg: 28, stun: 16, bstun: 10, kb: [180, 0], stop: 4, h: 'high', fx: 'gngTapa', sfx: 'gngTapa' }],
    ev: [[5, 'gngSopro']],
    cancel: ['L2', 'K', 'HF', 'HU', 'S', 'X'], cw: [5, 14],
  },
  // godeme: o dorso da outra mão entra por dentro
  L2: {
    name: 'Godeme', s: 6, a: 3, r: 12,
    anim: [[0, 'gngGalop'], [3, { p: 'gngGodW', gh: 0.2 }, 'o'], [6, { p: 'gngGod', gh: 0.5 }, 'snap'], [9, 'gngGod'], [14, 'gngGodFim', 'o'], [21, 'ready', 'sine']],
    vel: [[0, 0], [3, 260], [7, 0]],
    hits: [{ f: 6, n: 3, seg: GNG_MAOB, pad: 17, dmg: 32, stun: 17, bstun: 11, kb: [220, 0], stop: 5, h: 'high', fx: 'gngTapa', sfx: 'gngTapa' }],
    ev: [[6, 'gngSopro']],
    cancel: ['H', 'HF', 'HU', 'K', 'S', 'X'], cw: [6, 16],
  },
  // meia-lua de compasso: as duas mãos presas no chão (quadros 7 a 26) e o calcanhar dá a volta na altura da cabeça.
  // Segure para carregar: 96 e quebra a guarda
  H: {
    name: 'Meia-Lua de Compasso', s: 13, a: 5, r: 22,
    anim: [
      [0, 'ready'], [4, 'gngCompW', 'o'], [7, { p: 'gngCompChao', glow: 0.3 }, 'o'], [10, { p: 'gngCompArma', gh: 0.4, glow: 0.6 }, 'sine'],
      [13, { p: 'gngComp', gh: 0.9, glow: 0.8 }, 'snap'], [17, { p: 'gngCompPassa', gh: 0.7 }, 'l'], [21, { p: 'gngCompVolta', gh: 0.3, glow: 0 }, 'o'],
      [26, { p: 'gngCompSai', gh: 0 }, 'sine'], [32, { p: 'gngCompW', fB: [-40, 0] }, 'sine'], [40, 'ready', 'sine'],
    ],
    vel: [[0, 0], [1, 460], [5, 120], [7, 0]],
    charge: { at: 9, min: 18, max: 45, btn: IN.HEAVY },
    hits: [{
      f: 13, n: 5, seg: GNG_PERNAB, pad: 20, dmg: 72, stun: 24, bstun: 16, kb: [380, -90], stop: 7, h: 'high', fx: 'gngForte', sfx: 'gngForte', g: 30, big: 1,
      ch: { dmg: 96, gbreak: true, kb: [620, -500], stop: 11, g: 100, big: 2 },
    }],
    ev: [[7, 'gngMaoChao'], [13, 'gngArcoAlto']],
    cancel: ['S', 'X'], cw: [13, 28],
  },
  // bênção: a sola no peito, empurrando (quica na parede)
  HF: {
    name: 'Bênção', s: 11, a: 4, r: 20,
    anim: [[0, 'ready'], [6, { p: 'gngBencaoW', glow: 0.4 }, 'o'], [11, { p: 'gngBencao', gh: 1 }, 'snap'], [15, 'gngBencao'], [21, { p: 'gngBencaoFim', gh: 0 }, 'o'], [35, 'ready', 'sine']],
    vel: [[0, 0], [6, 0], [8, 740], [13, 380], [17, 0]],
    hits: [{ f: 11, n: 4, seg: GNG_PERNA, pad: 19, dmg: 66, stun: 24, bstun: 15, kb: [760, -120], stop: 8, wb: true, h: 'mid', fx: 'gngForte', sfx: 'gngForte', big: 1 }],
    ev: [[8, 'gngPe'], [11, 'gngSola']],
    cancel: ['S', 'X'], cw: [11, 25],
  },
  // armada: o corpo gira inteiro e a perna de trás sobe por fora, levantando o rival (↑ para perseguir)
  HU: {
    name: 'Armada', s: 10, a: 5, r: 22,
    anim: [
      [0, 'ready'], [4, { p: 'gngArmW', turn: 0.15 }, 'o'], [7, { p: 'gngArmMeio', turn: 0.6, gh: 0.4 }, 'i2'],
      [10, { p: 'gngArm', turn: 1, gh: 0.9, glow: 0.5 }, 'snap'], [14, { p: 'gngArmAlto', turn: 1, gh: 0.6 }],
      [20, { p: 'gngArmW', turn: 1.6, fB: [-30, -40], gh: 0.2, glow: 0 }, 'o'], [37, { p: 'ready', turn: 2, gh: 0 }, 'sine'],
    ],
    vel: [[0, 0], [6, 140], [10, 60], [13, 0]],
    hits: [{ f: 10, n: 5, seg: GNG_PERNAB, pad: 22, dmg: 58, stun: 28, bstun: 14, kb: [70, -1100], stop: 7, h: 'mid', fx: 'gngForte', sfx: 'gngChute', big: 1, jp: 0 }],
    ev: [[7, 'gngGiro'], [10, 'gngArcoAlto']],
    jc: true, cancel: ['S', 'X'], cw: [10, 26],
  },
  // martelo: o peito do pé da frente, em meia-volta
  K: {
    name: 'Martelo', s: 6, a: 4, r: 12,
    anim: [[0, 'ready'], [3, 'gngMartW', 'o'], [6, { p: 'gngMart', gh: 0.6 }, 'snap'], [10, 'gngMart'], [14, 'gngMartFim', 'o'], [22, 'ready', 'sine']],
    vel: [[0, 0], [2, 360], [5, 200], [8, 0]],
    hits: [{ f: 6, n: 4, seg: GNG_PERNA, pad: 20, dmg: 34, stun: 17, bstun: 12, kb: [320, 0], stop: 5, h: 'high', fx: 'gngChute', sfx: 'gngChute' }],
    ev: [[6, 'gngArco']],
    cancel: ['H', 'HF', 'HU', 'S', 'X'], cw: [6, 17],
  },
  // rasteira: a mão da frente presa no chão (quadros 3 a 19) e a perna varre a base do rival
  KD: {
    name: 'Rasteira', s: 8, a: 5, r: 18,
    anim: [[0, 'ready'], [3, 'gngRastW', 'o'], [8, { p: 'gngRast', gh: 0.6 }, 'snap'], [13, 'gngRast'], [19, 'gngRastFim', 'o'], [24, { p: 'gngCoco', hF: [30, 40] }, 'sine'], [31, 'ready', 'sine']],
    vel: [[0, 0], [1, 420], [3, 0]],
    hits: [{ f: 8, n: 5, seg: GNG_PERNA, pad: 18, dmg: 36, stun: 20, bstun: 12, kb: [220, 0], kd: true, stop: 6, h: 'low', fx: 'gngBanda', sfx: 'gngBanda' }],
    ev: [[3, 'gngMaoChao'], [8, 'gngVarre']],
    cancel: ['S', 'X'], cw: [8, 21],
  },
  JL: {
    name: 'Ponteira', s: 5, a: 7, r: 9, air: true, landLag: 4,
    anim: [[0, 'gngFall'], [3, 'gngPontW', 'o'], [5, { p: 'gngPont', gh: 0.5 }, 'snap'], [12, { p: 'gngPont', gh: 0.2 }], [21, { p: 'gngFall', gh: 0 }, 'sine']],
    hits: [{ f: 5, n: 7, seg: GNG_PERNA, pad: 23, dmg: 26, stun: 17, kb: [220, -180], akb: [200, -340], stop: 4, h: 'high', fx: 'gngChute', sfx: 'gngChute' }],
    ev: [[5, 'gngSopro']],
    cancel: ['JK', 'JH', 'JS'], cw: [5, 16],
  },
  JK: {
    name: 'Chapa no Ar', s: 6, a: 9, r: 9, air: true, landLag: 5,
    anim: [[0, 'gngFall'], [3, 'gngChapaArW', 'o'], [6, { p: 'gngChapaAr', gh: 0.7 }, 'snap'], [15, { p: 'gngChapaAr', gh: 0.3 }], [24, { p: 'gngFall', gh: 0 }, 'sine']],
    hits: [{ f: 6, n: 9, seg: GNG_PERNA, pad: 24, dmg: 30, stun: 19, kb: [320, -120], akb: [300, -320], stop: 5, h: 'high', fx: 'gngChute', sfx: 'gngChute' }],
    ev: [[6, 'gngSola']],
    cancel: ['JH', 'JS'], cw: [6, 18],
  },
  // armada solta: o giro inteiro no ar, a perna de trás aberta
  JH: {
    name: 'Armada Solta', s: 9, a: 9, r: 12, air: true, landLag: 8,
    anim: [[0, 'gngFall'], [4, { p: 'gngArmSoltaW', turn: 0.3, gh: 0.3 }, 'o'], [9, { p: 'gngArmSolta', turn: 1, gh: 0.9 }, 'snap'], [18, { p: 'gngArmSolta', turn: 1.25, gh: 0.5 }, 'l'], [30, { p: 'gngFall', turn: 2, gh: 0 }, 'sine']],
    hits: [{ f: 9, n: 9, seg: GNG_PERNAB, pad: 27, dmg: 48, stun: 22, kb: [300, -200], akb: [320, -260], stop: 7, h: 'high', fx: 'gngForte', sfx: 'gngChute', big: 1 }],
    ev: [[4, 'gngSopro'], [9, 'gngArcoAlto']],
  },
};
