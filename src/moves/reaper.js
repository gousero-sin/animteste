// Golpes do Ceifador de Sangue (dados) — a base: a pega curta, o revés do conto, a Ceifada, o Eito, a Garfada de Feno,
// as botas e os aéreos. Os outros ficam em reaper-special.js (especiais, ↓ e ← pesado, supremo e IA), reaper-plus.js
// (direções, aéreos de ↓ e o combo neutro) e reaper-combos.js (sequências).
//
// MECÂNICA DE ASSINATURA — SANGUE NO GUME. Uma regra só: o sangue dele só entra e sai pela foice. Tudo é estado da
// simulação (determinístico), com o prefixo `cef`; nada é escrito no rival e nada fica no palco.
//  - GUME (F.cefGume, 0 a 120; 1 de Gume = 1 de vida) zera a cada round e fora da luta.
//  - ABRIR A VEIA (SD): no quadro 8 paga 40 de vida e soma 40 de Gume. Exige vida ≥ 200 (abaixo, EXANGUE) e Gume ≤ 80;
//    senão o gesto sai sem pagar e sem o leque de gotas (Punho Cerrado). Interrompido antes, nada é pago.
//  - ALCANCE: a caixa de todo golpe de lâmina (`cefLam` no acerto) estica round(0,5 × Gume) para a frente (hitPortal);
//    a lâmina de sangue não passa por parede sólida.
//  - BEBER: golpe de lâmina que acerta com Gume ≥ 20 soma 10% do dano aplicado (14% com Gume ≥ 80); o último golpe de
//    cada combo fluido (`cefFim`) bebe em dobro. FARTO (Gume ≥ 80): golpes de lâmina com +6% de dano.
//  - DERRAMAR: apanhou → −(0,25 × Gume + 0,10 × dano), mínimo 4; corte bloqueado −5, aparado −15; caiu −10; COALHO:
//    300 quadros sem contato de lâmina e o Gume seca 0,05 por quadro.
//  - COLHER (`cefColhe: k` no acerto): devolve k × Gume como vida; o que não cabe na vida cheia fica no gume.
//  - ARREMESSAR: SN e JS com Gume ≥ 30 gastam 30 e soltam PROJ.cefCrescente.
// SIMETRIA E TROCA DE GOLPES: o motor aplica o acerto do slot 0 inteiro antes do do slot 1. Por isso tudo o que acontece
// no contato (beber, derramar, colher) vai para contas pendentes (cefBebeP, cefDerrP, cefColheK), aplicadas numa ordem
// fixa no onTick seguinte; os limiares leem F.cefGumeQ, a cópia do começo do quadro. O que é só dele (pagar, cair,
// coalhar, arremessar) mexe no valor vivo no próprio passo.
'use strict';

const CEF_MAX = 120, CEF_PAGA = 40, CEF_PAGA_F = 8, CEF_VIDA_MIN = 200, CEF_PAGA_TETO = 80, CEF_PISO = 160;
const CEF_ALC_K = 0.5;
const CEF_BEBE_MIN = 20, CEF_BEBE_K = 0.10, CEF_BEBE_FARTO_K = 0.14, CEF_FARTO = 80, CEF_FARTO_DMG = 1.06;
const CEF_DERR_K = 0.25, CEF_DERR_DMG = 0.10, CEF_DERR_MIN = 4, CEF_DERR_BLOQ = 5, CEF_DERR_APARO = 15, CEF_DERR_TOMBO = 10;
const CEF_COALHO_T = 300, CEF_COALHO = 0.05;
const CEF_CRESC_CUSTO = 30, CEF_CRESC_DMG = 34, CEF_CRESC_DIV = 8, CEF_CRESC_V = 950, CEF_CRESC_VIDA = 34;
const CEF_ROTULO_T = 45;

// trechos de acerto (juntas do esqueleto): a lâmina vai da mão à ponta da lâmina (`blade`, 60 além da ponta do cabo)
const CEF_LAM = ['hF', 'tip', 'blade'];
const CEF_LAM_AV = ['sh', 'hF', 'tip', 'blade'];         // cortes que avançam: do ombro (acerta colado)
const CEF_PA = ['tip', 'blade'];                         // a pá da lâmina, de chapa (não é corte)
const CEF_CONTO = ['hF', 'butt'];
const CEF_CABO = ['butt', 'tip'];
const CEF_PERNA = ['kF', 'fF'];
const CEF_PERNA_Q = ['hip', 'kF', 'fF'];
const CEF_CALC = ['kB', 'fB'];
const CEF_PAD = 20;                                      // folga das caixas dos cortes de lâmina (o desenho bate com ela)

const cefLim = () => ARENA.half - ARENA.wallPad;
// ganhos, gastos e regras só valem na luta (nada na entrada, no fim de round nem na cinemática)
const cefVivo = M => M.phase === 'fight' && !M.cine;
const cefAlcance = F => Math.round(CEF_ALC_K * (F.cefGume || 0));

// ---------- a mira da foice (poses de golpe) ----------
// Monta a pose de um corte a partir de onde a lâmina deve estar: dado o ângulo do cabo `sa` e a junta `blade` em `at`
// (unidades do rig, a partir da âncora), acha a ponta do cabo e põe a mão da frente no ponto do cabo mais perto do
// ombro (sg). Assim a lâmina fica onde o golpe pede sem conta à mão, e o conto nunca entra no chão.
const CEF_HASTE = 168, CEF_LAM_N = 60, CEF_LAM_U = 20 / 1.04;
function cefMira(base, sa, at, o = {}) {
  const tw = o.aux ? -1 : 1, a = sa * DEG, ux = Math.cos(a), uy = Math.sin(a), nx = -uy * tw, ny = ux * tw;
  const tip = [at[0] - nx * CEF_LAM_N + ux * CEF_LAM_U, at[1] - ny * CEF_LAM_N + uy * CEF_LAM_U];
  const ln = (base.ln || 0) * DEG, sh = [base.hip[0] + 52.08 * Math.sin(ln), base.hip[1] - 52.08 * Math.cos(ln)];
  // ponto do cabo mais perto do ombro: tip − u·t, com a mão entre o conto e um palmo abaixo da lâmina
  const t = clamp((tip[0] - sh[0]) * ux + (tip[1] - sh[1]) * uy, o.tMin || 22, CEF_HASTE - (o.sgMin || 8));
  const h = [tip[0] - ux * t, tip[1] - uy * t];
  return Object.assign({}, base, { sa, sg: CEF_HASTE - t, hF: [h[0] - sh[0], h[1] - sh[1]], aux: o.aux ? 1 : 0 }, o.mais || {});
}

// ---------- estado ----------
function cefInit(M, F) {
  if (F.cefRound === M.round) return;
  F.cefRound = M.round;
  F.cefGume = 0; F.cefGumeQ = 0; F.cefSecoT = 0; F.cefPagoSeq = -1; F.cefSoltaSeq = -1; F.cefSt = F.st; F.cefHp0 = F.hp;
  F.cefBebeP = 0; F.cefDerrP = 0; F.cefColheK = 0;
  F.cefDerrT = 0; F.cefDerrN = 0; F.cefColheT = 0; F.cefColheN = 0; F.cefPunhoT = 0;
}
const cefSet = (F, g) => { F.cefGume = clamp(g, 0, CEF_MAX); };

// as contas do contato, aplicadas numa ordem fixa (derrame, bebida, colheita): igual nos dois slots
function cefAplica(M, F) {
  if (F.cefDerrP > 0) {
    const g0 = F.cefGume;
    cefSet(F, g0 - F.cefDerrP);
    const n = Math.round(g0 - F.cefGume);
    if (n > 0) { F.cefDerrT = CEF_ROTULO_T; F.cefDerrN = n; }
  }
  if (F.cefBebeP > 0) cefSet(F, F.cefGume + F.cefBebeP);
  if (F.cefColheK > 0) cefColhe(M, F, F.cefColheK);
  F.cefDerrP = 0; F.cefBebeP = 0; F.cefColheK = 0;
}
// colher: k × Gume volta como vida; o que não cabe na vida cheia fica no gume
function cefColhe(M, F, k) {
  const tira = F.cefGume * k;
  if (tira < 0.5 || F.hp <= 0 || F.koed) return 0;
  const vaga = Math.max(0, F.hpMax - F.hp), cura = Math.min(Math.round(tira), Math.floor(vaga));
  if (cura < 1) return 0;
  F.hp += cura;
  cefSet(F, F.cefGume - (cura < Math.round(tira) ? cura : tira));
  F.cefColheT = CEF_ROTULO_T; F.cefColheN = cura;
  emit(M, 'cefColheu', F, { n: cura, g: Math.round(F.cefGume) });
  return cura;
}

// ---------- ganchos ----------
function cefOnTick(M, F) {
  cefInit(M, F);
  cefAplica(M, F);
  if (F.cefDerrT > 0) F.cefDerrT--;
  if (F.cefColheT > 0) F.cefColheT--;
  if (F.cefPunhoT > 0) F.cefPunhoT--;
  if (cefVivo(M)) {
    // coalho: parado, o sangue seca no gume até ele voltar a cortar
    if (++F.cefSecoT > CEF_COALHO_T && F.cefGume > 0) cefSet(F, F.cefGume - CEF_COALHO);
  }
  F.cefGumeQ = F.cefGume;
}
// Farto: +6% de dano nos golpes de lâmina; e a vida do rival guardada para a bebida (dano aplicado, já com a escala)
function cefModHit(M, A, D, h, p, P) {
  cefInit(M, A);
  A.cefHp0 = D.hp;
  if (P || !h.cefLam || !cefVivo(M) || A.cefGumeQ < CEF_FARTO) return h;
  return Object.assign({}, h, { dmg: Math.round(h.dmg * CEF_FARTO_DMG), cefFarto: 1 });
}
function cefOnContact(M, A, D, r, h, p, P) {
  cefInit(M, A);
  if (P || !cefVivo(M)) return;
  if (h.cefLam && (r === 'hit' || r === 'block' || r === 'parry' || r === 'armor')) A.cefSecoT = 0;
  if (r === 'block') {
    if (h.cefLam && A.cefGume > 0) { A.cefDerrP += CEF_DERR_BLOQ; emit(M, 'cefEspirra', A, { px: p[0], py: p[1], n: CEF_DERR_BLOQ, target: D.slot }); }
    if (h.cefColhe) A.cefColheK = Math.max(A.cefColheK, h.cefColhe * 0.5);
    return;
  }
  if (r === 'parry') {
    if (h.cefLam && A.cefGume > 0) { A.cefDerrP += CEF_DERR_APARO; emit(M, 'cefEspirra', A, { px: p[0], py: p[1], n: CEF_DERR_APARO, target: D.slot }); }
    return;
  }
  if (r !== 'hit') return;
  if (h.cefLam && A.cefGumeQ >= CEF_BEBE_MIN) {
    const dano = Math.max(0, A.cefHp0 - D.hp), k = (A.cefGumeQ >= CEF_FARTO ? CEF_BEBE_FARTO_K : CEF_BEBE_K) * (h.cefFim ? 2 : 1);
    const n = dano * k;
    if (n > 0) { A.cefBebeP += n; emit(M, 'cefBebe', A, { px: p[0], py: p[1], n: Math.round(n * 10) / 10, fim: h.cefFim ? 1 : 0, target: D.slot }); }
  }
  if (h.cefColhe) A.cefColheK = Math.max(A.cefColheK, h.cefColhe);
}
// derramar: apanhou (golpe ou projétil). O que derrama é vida que já foi paga e some
function cefOnDefend(M, D, A, r, h, p, P) {
  cefInit(M, D);
  if (r !== 'hit' || !cefVivo(M) || D.cefGume <= 0) return;
  const n = Math.max(CEF_DERR_MIN, CEF_DERR_K * D.cefGume + CEF_DERR_DMG * (h.dmg || 0));
  D.cefDerrP += n;
  emit(M, 'cefDerrama', D, { px: p ? p[0] : D.x, py: p ? p[1] : D.y - 100, n: Math.round(Math.min(n, D.cefGume)), dir: sgn(D.x - A.x) || -D.face });
}
// a lâmina de sangue: a caixa do corte estica para a frente, só em x, pela face (não passa por parede sólida)
function cefHitPortal(M, A, D, h, box) {
  if (!h.cefLam || A.cefRound !== M.round) return null;
  const ext = cefAlcance(A);
  if (ext < 1) return null;
  const b = [A.face > 0 ? box[0] : box[0] - ext, box[1], box[2] + ext, box[3]];
  for (const W of M.projectiles) if (!W.dead && W.owner === D.slot && PROJ[W.type].solid && overlapBox(b, projBox(W)) && !wallOpenToOwner(M, W)) return null;
  return [{ box: b }];
}
// depois do estado (aqui o F.mf já é o do quadro): a queda, o pagamento da veia e o arremesso do crescente
function cefAfterState(M, F, O) {
  cefInit(M, F);
  const prev = F.cefSt;
  F.cefSt = F.st;
  if (M.phase !== 'fight') { F.cefGume = 0; F.cefGumeQ = 0; F.cefBebeP = 0; F.cefDerrP = 0; F.cefColheK = 0; return; }
  if (M.cine) return;
  if (F.st === 'down' && prev !== 'down' && F.cefGume > 0) {
    const n = Math.min(F.cefGume, CEF_DERR_TOMBO);
    cefSet(F, F.cefGume - CEF_DERR_TOMBO);
    F.cefDerrT = CEF_ROTULO_T; F.cefDerrN = Math.round(n);
    emit(M, 'cefDerrama', F, { px: F.x, py: F.y - 30, n: Math.round(n), dir: -F.face, tombo: 1 });
  }
  if (F.st !== 'attack' || !F.mv) return;
  const mv = moveOf(F);
  if (mv && mv.cefPaga === F.mf && F.cefPagoSeq !== F.mvAt) cefPaga(M, F);
  if (mv && mv.cefSolta === F.mf && F.cefSoltaSeq !== F.mvAt) cefSolta(M, F, O, mv);
}
// abrir a veia: paga 40 e o gume cresce 40; recusado (EXANGUE ou gume cheio), o gesto sai sem sangue
function cefPaga(M, F) {
  F.cefPagoSeq = F.mvAt;
  const exangue = F.hp < CEF_VIDA_MIN, cheio = F.cefGume > CEF_PAGA_TETO;
  if (exangue || cheio) {
    F.hitMask |= 1;                                    // o leque de gotas não sai
    F.cefPunhoT = CEF_ROTULO_T;
    emit(M, 'cefPunho', F, { exangue: exangue ? 1 : 0 });
    return false;
  }
  F.hp = Math.max(CEF_PISO, F.hp - CEF_PAGA);
  cefSet(F, F.cefGume + CEF_PAGA);
  F.cefSecoT = 0;
  emit(M, 'cefPaga', F, { n: CEF_PAGA, g: Math.round(F.cefGume) });
  return true;
}
// Crescente Derramado e Crescente Cadente: com Gume ≥ 30 o sangue se solta e voa
function cefSolta(M, F, O, mv) {
  F.cefSoltaSeq = F.mvAt;
  if (F.cefGume < CEF_CRESC_CUSTO) return false;
  const dmg = CEF_CRESC_DMG + Math.floor(F.cefGume / CEF_CRESC_DIV);
  cefSet(F, F.cefGume - CEF_CRESC_CUSTO);
  F.cefSecoT = 0;
  spawnProjectile(M, F, O, 'cefCrescente', { dmg, ang: mv.cefSoltaAng || 0, dx: mv.cefSoltaX || 120, dy: mv.cefSoltaY || -112 });
  emit(M, 'cefSolta', F, { dmg, ar: mv.air ? 1 : 0 });
  return true;
}
function cefOnStart(M, F) { cefInit(M, F); }
Object.assign(CEF_DEF, {
  onTick: cefOnTick, afterState: cefAfterState, onStart: cefOnStart,
  modHit: cefModHit, onContact: cefOnContact, onDefend: cefOnDefend, hitPortal: cefHitPortal,
});

// ---------- projétil: o Crescente (o sangue que se soltou da lâmina; não volta, não bebe) ----------
PROJ.cefCrescente = {
  life: CEF_CRESC_VIDA, hits: 1, noReflect: false,
  hit: { dmg: CEF_CRESC_DMG, stun: 20, bstun: 12, kb: [260, 0], akb: [240, -360], stop: 5, h: 'mid', chip: 4, fx: 'cefCrescenteHit', sfx: 'cefCrescente' },
  init(M, P, F, O, o) {
    const a = (o.ang || 0) * DEG;
    P.x = F.x + F.face * o.dx; P.y = Math.min(-20, F.y + o.dy);
    P.vx = F.face * CEF_CRESC_V * Math.cos(a); P.vy = CEF_CRESC_V * Math.sin(a); P.face = F.face;
    P.hitOverride = Object.assign({}, projHit(P), { dmg: o.dmg });
  },
  step(M, P) {
    P.x += P.vx * DT; P.y += P.vy * DT;
    if (P.y >= -6) killProj(M, P, 'chao');
  },
  box(P) { return [P.x - 30, P.y - 44, 60, 88]; },
};

// ---------- ajudas dos roteiros ----------
// leva o ceifador até (tx, ty) neste quadro, compensando a gravidade
function cefGoTo(F, tx, ty) {
  const lim = cefLim();
  F.vx = (clamp(tx, -lim, lim) - F.x) / DT;
  F.vy = (Math.min(0, ty) - F.y) / DT - statsOf(F).gravity * F.grav * DT;
}
// segura o rival num ponto do mundo (atordoado, sem deslizar). SIMETRIA: o rival integra a gravidade depois deste
// roteiro quando ele é o slot 1 (o ceifador anda primeiro) e antes, quando é o slot 0. Ainda por andar, ele leva a
// gravidade do quadro pré-compensada (com o fator de malabarismo do motor); já andado, fica parado. Nas duas ordens o
// quadro termina com ele no mesmo lugar e com velocidade vertical zero (o primeiro quadro solto também fica igual)
function cefHoldAt(O, x, y, k, anim) {
  if (O.st === 'hitstun') { setState(O, 'juggle'); O.stunT = 12; }
  O.x = lerp(O.x, clamp(x, -cefLim(), cefLim()), k); O.y = Math.min(-2, lerp(O.y, y, k));
  O.vx = 0; O.grav = 1; O.noPush = 1;
  O.vy = O.slot === 0 ? 0 : -statsOf(O).gravity * (O.st === 'juggle' ? 0.92 + O.juggle * 0.045 : 1) * DT;
  O.stunT = Math.max(O.stunT, O.sf + 8);
  if (anim && O.anim !== anim) playAnim(O, anim);
}
const CEF_PRESO = new Set(['hitstun', 'juggle']);
// o primeiro acerto do combo entrou e o rival ainda está atordoado. SIMETRIA: dentro da janela em que o roteiro o
// segura (f0 a f1), o rival volta para onde estava no fim do quadro anterior (O.hist): no slot 1 ele já integrou este
// quadro antes do roteiro, no slot 0 ainda não. Fora da janela (o golpe final o lançou) ele voa livre
function cefCanHold(F, O, f, f0, f1) {
  if (!((F.hitMask & 1) && CEF_PRESO.has(O.st) && O.hp > 0 && F.connected && F.confirmed)) return false;
  if (f === undefined || f < f0 || f > f1) return true;
  const marca = F.mvAt * 4096 + f, h = O.hist && O.hist.length ? O.hist[O.hist.length - 1] : null;
  if (h && O.cefReb !== marca) { O.cefReb = marca; O.x = h.x; O.y = h.y; }
  return true;
}
// segura o rival de pé (ou no ar, onde estiver) enquanto a foice trabalha
function cefPin(M, F, O, f, f0, f1, anim) {
  if (f < f0 || f > f1 || !cefCanHold(F, O)) return false;
  if (O.y < -2) { cefHoldAt(O, O.x, O.y, 0.4, 'airHit'); return true; }
  O.vx = 0; O.noPush = 1;
  O.stunT = Math.max(O.stunT, O.sf + 8);
  if (anim && O.anim !== anim) playAnim(O, anim);
  if (f === f1) O.noPush = 0;
  return true;
}
const cefFaceO = (F, O) => { F.face = sgn(O.x - F.x) || F.face; };
const cefGap = (F, O) => (O.x - F.x) * F.face;
// SIMETRIA: o rival como estava no fim do quadro anterior (no slot 1 ele já andou neste quadro antes do roteiro dele)
const cefOAnt = O => (typeof histAt === 'function' && histAt(O, 0)) || O;
const cefGapAnt = (F, O) => (cefOAnt(O).x - F.x) * F.face;
// o chaseTo do motor, com o rival do quadro anterior
function cefChase(F, O, gap, maxV) {
  const d = cefGapAnt(F, O) - gap;
  F.vx = F.face * clamp(d * 14, -maxV * 0.3, maxV);
}
// o leapAfter do motor, com o rival do quadro anterior
function cefSaltaAtras(F, O, vy, maxVx) {
  F.vy = vy;
  F.vx = clamp((cefOAnt(O).x - F.x) * 3, -maxVx, maxVx);
}
// empurra o rival junto, sem passar da parede
function cefShove(F, O, dx) { O.x = clamp(O.x + F.face * dx, -cefLim(), cefLim()); O.vx = 0; }
// lado do rival com desempate: colados no mesmo x, vale o lado anterior (o motor tem sgn(0) = 1)
const cefLado = (F, O, ant) => { const d = O.x - F.x; return Math.abs(d) > 1 ? Math.sign(d) : (ant || F.face); };

// ---------- poses de base ----------
// corpos das poses de corte (quadril, tronco, cabeça, pés); a mão e o cabo saem da mira
const CEF_CORPO = {
  passo: { hip: [2, -80], ln: 20, hd: 4, hB: [-26, 30], fF: [40, 0], fB: [-40, 0] },
  baixo: { hip: [10, -54], ln: 34, hd: 0, hB: [-20, 30], fF: [56, 0], fB: [-50, 0] },
  lanco: { hip: [26, -62], ln: 32, hd: -4, hB: [-30, 26], fF: [70, 0], fB: [-46, 0] },
  alto: { hip: [-18, -80], ln: -16, hd: 6, hB: [-30, -20], fF: [36, 0], fB: [-46, 0] },
  ar: { hip: [0, -90], ln: 14, hd: 4, hB: [-26, 20], fF: [14, -40], fB: [-18, -22] },
};
Object.assign(CEF_DEF.poses, cefPoses({
  // pega curta: a mão sobe até perto da lâmina; preparo com a lâmina para trás do ombro, corte curto em diagonal
  cefL1W: cefMira(CEF_CORPO.alto, -132, [10, -196]),
  cefL1: cefMira(CEF_CORPO.passo, -72, [124, -128], { mais: { hd: 8 } }),
  // revés do conto: o cabo dá a volta e o pé dele bate na frente; a lâmina fica para trás e para cima
  cefL2W: { hip: [-8, -76], ln: 6, hd: 8, hF: [20, -20], hB: [-30, 20], fF: [38, 0], fB: [-42, 0], sa: -150, sg: 70 },
  cefL2: { hip: [8, -72], ln: 24, hd: 2, hF: [-6, 34], hB: [24, 30], fF: [50, 0], fB: [-42, 0], sa: 168, sg: 104 },
  // Ceifada: a foice sobe por trás do ombro (o peso dela inclina o corpo para trás) e cai num arco largo na cabeça
  cefHW: cefMira(CEF_CORPO.alto, -176, [-60, -220], { mais: { hip: [-24, -80], ln: -24 } }),
  cefH: cefMira({ hip: [24, -64], ln: 34, hd: 2, hB: [-24, 30], fF: [68, 0], fB: [-46, 0] }, -60, [188, -140]),
  cefHSai: { hip: [18, -62], ln: 30, hd: 6, hF: [36, 26], hB: [-24, 30], fF: [66, 0], fB: [-46, 0], sa: 40, sg: 90 },
  // Eito: passo largo, o corte rente à cintura e a volta do mesmo giro, de lâmina virada, por baixo
  cefHFW: cefMira(CEF_CORPO.alto, -150, [-10, -200]),
  cefHF1: cefMira(CEF_CORPO.lanco, -64, [192, -118]),
  cefHF2: cefMira(CEF_CORPO.lanco, 100, [190, -72], { aux: 1 }),
  // a volta continua por cima até fechar o giro (a mão sobe e o conto passa alto)
  cefHFSai: { hip: [18, -66], ln: 24, hd: 4, hF: [30, -40], hB: [-26, 26], fF: [64, 0], fB: [-46, 0], sa: 160, sg: 40, aux: 1 },
  // Garfada de Feno: a lâmina rente ao chão entra debaixo do rival e sobe de dorso
  cefHUW: cefMira(CEF_CORPO.baixo, 112, [120, -26], { aux: 1 }),
  cefHU: cefMira({ hip: [8, -76], ln: 10, hd: -14, hB: [-20, 30], fF: [46, 0], fB: [-40, 0] }, 58, [124, -96], { aux: 1 }),
  cefHUSai: cefMira({ hip: [2, -82], ln: -6, hd: -20, hB: [-20, 20], fF: [40, 0], fB: [-40, 0] }, -10, [120, -196], { aux: 1 }),
  // Sola de Terra: a foice de pé é a muleta, a sola vai no peito
  cefSola: { hip: [0, -84], ln: -22, hd: 6, hF: [10, -2], hB: [-30, 14], fF: [86, -62], fB: [-10, 0], sa: -94, sg: 120 },
  cefSolaW: { hip: [-4, -82], ln: -10, hd: 8, hF: [12, 2], hB: [-26, 20], fF: [30, -50], fB: [-12, 0], sa: -94, sg: 116 },
  // Rasteira de Restolho: agachado na foice fincada atrás, a perna varre o restolho
  cefRasteiraW: { hip: [0, -46], ln: 30, hd: 4, hF: [-24, 6], hB: [-40, 20], fF: [40, 0], fB: [-40, 0], sa: 176, sg: 30 },
  cefRasteira: { hip: [20, -30], ln: 44, hd: -6, hF: [-30, -6], hB: [-46, 10], fF: [104, -4], fB: [-24, 0], sa: 186, sg: 30 },
  // no ar
  cefArW: cefMira(CEF_CORPO.ar, -150, [0, -200]),
  cefArCorte: cefMira(CEF_CORPO.ar, -70, [118, -122]),
  cefArSola: { hip: [0, -88], ln: -18, hd: 4, hF: [12, -10], hB: [-32, 12], fF: [82, -42], fB: [-8, -30], sa: -100, sg: 60 },
  cefArAlto: cefMira({ hip: [0, -92], ln: -20, hd: -6, hB: [-30, -10], fF: [20, -40], fB: [-12, -24] }, -160, [-30, -230]),
  cefArCai: cefMira({ hip: [0, -88], ln: 40, hd: 16, hB: [-20, 30], fF: [-14, -40], fB: [-30, -50] }, 20, [116, -6]),
}));

MOVES.reaper = {
  L1: {
    name: 'Pega Curta', s: 5, a: 3, r: 12,
    anim: [[0, 'ready'], [3, 'cefL1W', 'o'], [5, { p: 'cefL1', gh: 0.5 }, 'snap'], [8, 'cefL1'], [13, { p: 'cefL1', hip: [-2, -78], ln: 14, gh: 0 }, 'o'], [20, 'ready', 'sine']],
    vel: [[0, 0], [2, 180], [6, 0]],
    hits: [{ f: 5, n: 3, seg: CEF_LAM, pad: CEF_PAD, dmg: 36, stun: 18, bstun: 10, kb: [190, 0], stop: 4, h: 'mid', fx: 'cefCorte', sfx: 'cefCorte', cefLam: true }],
    ev: [[5, 'cefFioFx']],
    cancel: ['L2', 'K', 'HF', 'HU', 'S', 'X'], cw: [5, 16],
  },
  L2: {
    name: 'Revés do Conto', s: 6, a: 3, r: 13,
    anim: [[0, 'cefL1'], [3, 'cefL2W', 'o'], [6, { p: 'cefL2', gh: 0.4 }, 'snap'], [9, 'cefL2'], [15, { p: 'cefL2', hip: [2, -74], ln: 14, gh: 0 }, 'o'], [22, 'ready', 'sine']],
    vel: [[0, 0], [3, 200], [7, 0]],
    hits: [{ f: 6, n: 3, seg: CEF_CONTO, pad: 16, dmg: 32, stun: 20, bstun: 12, kb: [220, 0], stop: 5, h: 'mid', fx: 'cefConto', sfx: 'cefConto' }],
    ev: [[6, 'cefContoFx']],
    cancel: ['H', 'HF', 'HU', 'K', 'S', 'X'], cw: [6, 18],
  },
  // a Ceifada: preparo grande, arco largo; a lâmina passa do alvo e leva o corpo meio passo antes de assentar (o giro
  // continua na recuperação até fechar a volta: coreografia, não estado)
  H: {
    name: 'Ceifada', s: 15, a: 4, r: 23,
    anim: [[0, 'ready'], [8, { p: 'cefHW', gh: 0.2 }, 'o'], [11, { p: 'cefHW', hip: [-26, -82], ln: -28 }], [13, { p: 'cefHW', sa: -190 }],
      [15, { p: 'cefH', gh: 0.7 }, 'snap'], [19, { p: 'cefH', sa: -52 }], [26, { p: 'cefHSai', sa: 40, gh: 0.3 }, 'o'], [34, { p: 'cefHSai', sa: 150, gh: 0 }, 'sine'], [42, { p: 'ready', sa: 264 }, 'sine']],
    vel: [[0, 0], [13, 0], [15, 260], [19, 0], [22, 90], [28, 0]],
    charge: { at: 11, min: 18, max: 45, btn: IN.HEAVY },
    hits: [{
      f: 15, n: 4, seg: CEF_LAM_AV, pad: CEF_PAD, dmg: 95, stun: 24, bstun: 17, kb: [360, 0], stop: 8, h: 'high', fx: 'cefCorteGrande', sfx: 'cefCorteGrande', g: 34, big: 1, cefLam: true,
      ch: { dmg: 124, gbreak: true, kb: [560, -480], stop: 11, g: 100, big: 2 },
    }],
    ev: [[8, 'cefErgueFx'], [15, 'cefArcoFx']],
    cancel: ['S', 'X'], cw: [15, 30],
  },
  HF: {
    name: 'Eito', s: 12, a: 6, r: 22,
    anim: [[0, 'ready'], [7, { p: 'cefHFW', gh: 0.2 }, 'o'], [10, { p: 'cefHFW', sa: -160 }], [12, { p: 'cefHF1', gh: 0.6 }, 'snap'], [14, 'cefHF1'],
      [15, { p: 'cefHF2', gh: 0.6 }, 'snap'], [17, 'cefHF2'], [24, { p: 'cefHFSai', sa: 160, gh: 0.2 }, 'o'], [32, { p: 'cefHFSai', sa: 220, gh: 0 }, 'sine'], [40, { p: 'ready', sa: 264 }, 'sine']],
    vel: [[0, 0], [8, 0], [10, 520], [15, 300], [18, 0]],
    hits: [
      { f: 12, n: 3, seg: CEF_LAM_AV, pad: CEF_PAD, dmg: 43, stun: 22, bstun: 12, kb: [120, 0], stop: 5, h: 'mid', fx: 'cefCorte', sfx: 'cefCorte', cefLam: true },
      { f: 15, n: 3, seg: CEF_LAM_AV, pad: CEF_PAD, dmg: 54, stun: 22, bstun: 14, kb: [460, 0], stop: 7, h: 'mid', fx: 'cefCorteGrande', sfx: 'cefCorteGrande', big: 1, cefLam: true },
    ],
    ev: [[10, 'cefPisaFx'], [12, 'cefArcoFx'], [15, 'cefArcoFx']],
    cancel: ['S', 'X'], cw: [15, 30],
  },
  HU: {
    name: 'Garfada de Feno', s: 9, a: 4, r: 23,
    anim: [[0, 'ready'], [5, 'cefHUW', 'o'], [9, { p: 'cefHU', gh: 0.6 }, 'snap'], [13, 'cefHU'], [22, { p: 'cefHUSai', gh: 0 }, 'o'], [36, 'ready', 'sine']],
    vel: [[0, 0], [4, 160], [9, 0]],
    hits: [{ f: 9, n: 4, seg: CEF_LAM, pad: CEF_PAD, dmg: 68, stun: 30, bstun: 14, kb: [80, -1180], stop: 7, h: 'mid', fx: 'cefCorteGrande', sfx: 'cefCorte', big: 1, jp: 0, cefLam: true }],
    ev: [[5, 'cefTerraFx'], [9, 'cefArcoFx']],
    jc: true, cancel: ['S', 'X'], cw: [9, 26],
  },
  K: {
    name: 'Sola de Terra', s: 7, a: 4, r: 15,
    anim: [[0, 'ready'], [4, 'cefSolaW', 'o'], [7, { p: 'cefSola', gh: 0.4 }, 'snap'], [11, 'cefSola'], [17, { p: 'cefSolaW', gh: 0 }, 'o'], [26, 'ready', 'sine']],
    vel: [[0, 0], [5, 110], [8, 0]],
    hits: [{ f: 7, n: 4, seg: CEF_PERNA, pad: 20, dmg: 54, stun: 18, bstun: 13, kb: [400, 0], stop: 6, h: 'mid', fx: 'cefSola', sfx: 'cefSola' }],
    ev: [[7, 'cefPoeiraFx']],
    cancel: ['H', 'HF', 'HU', 'S', 'X'], cw: [7, 20],
  },
  KD: {
    name: 'Rasteira de Restolho', s: 9, a: 5, r: 18,
    anim: [[0, 'ready'], [5, 'cefRasteiraW', 'o'], [9, { p: 'cefRasteira', gh: 0.5 }, 'snap'], [14, 'cefRasteira'], [22, { p: 'cefRasteiraW', gh: 0 }, 'o'], [32, 'ready', 'sine']],
    vel: [[0, 0], [5, 160], [9, 0]],
    hits: [{ f: 9, n: 5, seg: CEF_PERNA_Q, pad: 18, dmg: 52, stun: 20, bstun: 12, kb: [190, 0], kd: true, stop: 6, h: 'low', fx: 'cefSola', sfx: 'cefTerra' }],
    ev: [[9, 'cefRestolhoFx']],
    cancel: ['S', 'X'], cw: [9, 22],
  },
  JL: {
    name: 'Corte de Passagem', s: 6, a: 4, r: 12, air: true, landLag: 5,
    anim: [[0, 'cefFall'], [3, 'cefArW', 'o'], [6, { p: 'cefArCorte', gh: 0.5 }, 'snap'], [10, 'cefArCorte'], [22, { p: 'cefFall', gh: 0 }, 'sine']],
    hits: [{ f: 6, n: 4, seg: CEF_LAM, pad: CEF_PAD, dmg: 41, stun: 18, kb: [190, -170], akb: [170, -340], stop: 4, h: 'high', fx: 'cefCorte', sfx: 'cefCorte', cefLam: true }],
    ev: [[6, 'cefFioFx']],
    cancel: ['JK', 'JH', 'JS'], cw: [6, 17],
  },
  JK: {
    name: 'Sola no Ar', s: 6, a: 6, r: 12, air: true, landLag: 6,
    anim: [[0, 'cefFall'], [4, { p: 'cefArSola', ln: 6, fF: [26, -44] }, 'o'], [6, { p: 'cefArSola', gh: 0.5 }, 'snap'], [12, 'cefArSola'], [24, { p: 'cefFall', gh: 0 }, 'sine']],
    hits: [{ f: 6, n: 6, seg: CEF_PERNA, pad: 20, dmg: 50, stun: 20, kb: [300, -120], akb: [270, -330], stop: 5, h: 'mid', fx: 'cefSola', sfx: 'cefSola' }],
    cancel: ['JH', 'JS'], cw: [6, 18],
  },
  JH: {
    name: 'Gadanha Cadente', s: 10, a: 6, r: 16, air: true, landLag: 10,
    anim: [[0, 'cefFall'], [7, { p: 'cefArAlto', gh: 0.2 }, 'o'], [10, { p: 'cefArCai', gh: 0.6 }, 'snap'], [16, 'cefArCai'], [32, { p: 'cefFall', gh: 0 }, 'sine']],
    hits: [{ f: 10, n: 6, seg: CEF_LAM, pad: CEF_PAD, dmg: 79, stun: 22, kb: [210, -200], akb: [140, 980], gb: true, stop: 8, h: 'high', fx: 'cefCorteGrande', sfx: 'cefCorteGrande', big: 1, cefLam: true }],
    ev: [[10, 'cefArcoFx']],
    cancel: ['JS'], cw: [10, 21],
  },
};
