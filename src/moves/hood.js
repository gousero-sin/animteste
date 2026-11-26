// Golpes da Chapeuzinho Verde (dados) — a base: a palma de folha, o lírio de revés, o círculo rúnico (segurável), o fio
// de luar, o galho erguido, as botas e os aéreos. Os outros ficam em hood-plus.js (direções, aéreos de ↓ e a Receita da
// Avó), hood-special.js (especiais, supremo e IA) e hood-combos.js (sequências e o cadastro em CHAR_DEFS).
//
// MECÂNICA DE ASSINATURA — O AMOR QUE O TEMPO NÃO APAGA. Tudo é estado da simulação (determinístico), prefixo `chv`:
//  - ECO DE LEMBRANÇA: nasce quando ela PROTEGE — bloqueia golpe de 12 ou mais, apara, a Custódia absorve (o primeiro de
//    cada conjuração), as Raízes prendem um rival que vinha na direção dela, ou o Florescer cura de fato. Espera de 30
//    quadros entre ecos, no máximo 2 vivos, nenhum com o medalhão instável. Nasce 34 atrás dela, na altura do joelho
//    (caixa 40×90, y −100 a −10); encurralada, nasce entre a parede e o calcanhar (nunca na frente dela).
//  - FIRMAR: o eco que sobrevive 150 quadros (60 se nasceu de aparo) vira um FRAGMENTO (F.chvFrag, até 5).
//  - DESPEDAÇAR: qualquer caixa ativa de golpe do rival, ou projétil dele, que cubra o eco o quebra; e ele racha se ela
//    levar um golpe limpo com o eco a até 140 ("falhou em proteger"). O rival vê a lembrança: +8 de barra. Eco sob a
//    Custódia não quebra: o golpe é cobrado da cúpula (uma vez por golpe e acerto).
//  - Cada eco é um PROJ.chvEcho gerente (sem caixa no mundo, active falso, noClash): o teste de quebra roda no step dele,
//    dentro do projStep, depois dos dois lutadores e antes do combate — igual no slot 0 e no slot 1.
//  - FLORAÇÃO: com 5 fragmentos o próximo especial sai com o efeito especial do guia (cura, duração ou explosão) e zera os
//    fragmentos. OFERENDA: com 5, ↓ pesado vira a Oferenda (40 quadros vulnerável): uma LUA NEGRA (F.chvLost, no máximo 2
//    por round) e a HERDEIRA DO ECLIPSE por 480 quadros. Cada lua negra alonga todas as recargas em 15% até o fim do round.
//  - HERDEIRA: especiais na versão Eclipse e +15% de dano nos feitiços; rival a até 220 fica lento (0,8) e as marcas
//    que ela põe valem dobrado (em todo consumo: pesado segurado, explosão final, Lâmina Eclipse e supremo); 1 de vida a cada 20 quadros; no último quadro a explosão final consome as marcas (18 por marca + 10);
//    depois o medalhão fica INSTÁVEL por 300 (sem ecos, sem Floração, Custódia com metade da vida).
//  - MARCAS ESMERALDAS (no rival, guardadas nela: F.chvMarks, até 3, 360 quadros): postas pela Lâmina, pelo fim da
//    Receita da Avó e pelos Vagalumes do Morro; o pesado SEGURADO consome (+10 por marca). F.chvMarksH conta quantas das
//    marcas nasceram na Herdeira: cada uma vale por duas (chvMarkVal) em todo consumo.
//  - MEDALHÃO (onLethal): uma vez por round, menos em agarrão e cinemática, o golpe fatal é recusado — a vida volta ao
//    começo do quadro, 40 de invulnerável, fragmentos zerados, Herdeira encerrada e medalhão instável.
'use strict';

const CHV_ECHO_GAP = 30, CHV_ECHO_MAX = 2, CHV_ECHO_KEEP = 150, CHV_ECHO_KEEP_PARRY = 60, CHV_ECHO_BACK = 34, CHV_ECHO_NEAR = 140;
const CHV_ECHO_MIN_DMG = 12, CHV_ECHO_METER = 8, CHV_FRAG_MAX = 5;
const CHV_HEIR_T = 480, CHV_UNSTABLE_T = 300, CHV_LOST_MAX = 2, CHV_CD_LOSS = 0.15, CHV_HEIR_DMG = 0.15, CHV_HEIR_AURA = 220;
const CHV_MARK_MAX = 3, CHV_MARK_T = 360, CHV_MARK_DMG = 10, CHV_BURST_MARK = 18, CHV_BURST_BASE = 10;
const CHV_HEAL_CAP = 120, CHV_MEDAL_INV = 40, CHV_DOME_R = 74, CHV_OFFER_CD = 120;
// os feitiços que levam a Floração e a versão Eclipse
const CHV_SPELLS = new Set(['SN', 'SF', 'SD', 'SU', 'SB', 'JS', 'JSD']);

const CHV_HAND = ['sh', 'eF', 'hF'];
const CHV_SPELL = ['hF', 'sigil'];
const CHV_BACKH = ['sh', 'eB', 'hB'];
const CHV_LEG = ['kF', 'fF'];
const CHV_LEG_HIP = ['hip', 'kF', 'fF'];
const CHV_HEEL = ['kB', 'fB'];
const CHV_HEEL_HIP = ['hip', 'kB', 'fB'];

const chvLim = () => ARENA.half - ARENA.wallPad;
// a mecânica só anda na luta (nada na entrada, no fim de round nem na cinemática)
const chvLive = M => M.phase === 'fight' && !M.cine;

// ---------- estado ----------
function chvInit(M, F) {
  if (F.chvRound === M.round) return;
  F.chvRound = M.round;
  F.chvFrag = 0; F.chvLost = 0; F.chvEchoT = 0; F.chvHeir = 0; F.chvUnstable = 0; F.chvMedal = 0; F.chvHp0 = F.hp;
  F.chvHealed = 0; F.chvDome = null; F.chvVar = ''; F.chvHdMode = ''; F.chvMarks = 0; F.chvMarkT = 0; F.chvMarksH = 0;
  F.chvRegenT = 0; F.chvRegenPer = 0; F.chvRegenAcc = 0; F.chvApproach = false; F.chvMedalT = 0;
  // contadores de partida inteira (medição do equilíbrio): não zeram no round novo
  if (F.chvBorn === undefined) { F.chvBorn = 0; F.chvKept = 0; F.chvBroken = 0; F.chvHeirs = 0; F.chvOffers = 0; }
}
const chvEchoes = (M, F) => M.projectiles.filter(P => !P.dead && P.owner === F.slot && P.type === 'chvEcho');
// a cúpula que cobre um ponto (viva e com o ponto dentro do raio)
function chvDomeOver(F, x) {
  const D = F.chvDome;
  return D && D.hp > 0 && D.t > 0 && Math.abs(x - D.x) <= CHV_DOME_R ? D : null;
}
// recarga com as luas negras (a reserva máxima de mana do guia encolhe)
const chvCd = (F, base) => Math.round(base * (1 + CHV_CD_LOSS * (F.chvLost || 0)));

// nasce um eco (proteção bem-sucedida). why: block, parry, dome, root, bloom
function chvTryEcho(M, F, why) {
  chvInit(M, F);
  if (!chvLive(M) || F.chvEchoT > 0 || F.chvUnstable > 0 || F.hp <= 0) return null;
  if (chvEchoes(M, F).length >= CHV_ECHO_MAX) return null;
  F.chvEchoT = CHV_ECHO_GAP;
  F.chvBorn++;
  const P = spawnProjectile(M, F, M.fighters[1 - F.slot], 'chvEcho', { why, parry: why === 'parry' });
  emit(M, 'chvEcho', F, { px: P.x, py: P.y, why, id: P.id });
  return P;
}
function chvKeepEcho(M, F, P) {
  F.chvFrag = Math.min(CHV_FRAG_MAX, F.chvFrag + 1);
  F.chvKept++;
  emit(M, 'chvEchoKeep', F, { px: P.x, py: P.y, frag: F.chvFrag, id: P.id });
  killProj(M, P, 'keep');
}
function chvBreakEcho(M, P, why) {
  const F = M.fighters[P.owner], O = M.fighters[1 - P.owner];
  O.meter = Math.min(100, O.meter + CHV_ECHO_METER);
  F.chvBroken++;
  emit(M, 'chvEchoBreak', F, { px: P.x, py: P.y, why, id: P.id, by: O.slot });
  killProj(M, P, 'chvBreak');
}
// marcas esmeraldas no rival (guardadas em quem as põe)
function chvAddMarks(M, F, n) {
  if (n <= 0) return;
  const before = F.chvMarks || 0;
  F.chvMarks = Math.min(CHV_MARK_MAX, before + n);
  // as marcas postas na Herdeira valem dobrado (a vulnerabilidade mágica)
  if (F.chvHeir > 0) F.chvMarksH = Math.min(F.chvMarks, (F.chvMarksH || 0) + F.chvMarks - before);
  F.chvMarkT = CHV_MARK_T;
  const O = M.fighters[1 - F.slot];
  emit(M, 'chvMark', F, { n: F.chvMarks, target: O.slot, px: O.x, py: O.y - 190 });
}
// o valor das marcas guardadas: cada uma vale 1, e 2 se nasceu na Herdeira
const chvMarkVal = F => (F.chvMarks || 0) + Math.min(F.chvMarks || 0, F.chvMarksH || 0);
// consome as marcas e devolve o VALOR delas (o que multiplica o dano em todo consumidor)
function chvSpendMarks(M, F) {
  const n = F.chvMarks || 0, val = chvMarkVal(F);
  F.chvMarks = 0; F.chvMarkT = 0; F.chvMarksH = 0;
  if (n) emit(M, 'chvMarksSpent', F, { n, val, target: 1 - F.slot });
  return val;
}
// cura com teto por round (o Florescer e a Floração dividem o teto)
function chvHeal(M, F, n) {
  const room = Math.max(0, CHV_HEAL_CAP - F.chvHealed), give = Math.min(n, room, F.hpMax - F.hp);
  if (give <= 0) return 0;
  F.hp += give; F.chvHealed += give;
  emit(M, 'chvHeal', F, { n: give });
  return give;
}
// prende os pés do rival: lentidão forte enquanto o gerente das raízes vive (pular arranca)
function chvRoot(M, A, D, t, appr) {
  for (const P of M.projectiles) if (!P.dead && P.owner === A.slot && P.type === 'chvRootHold') killProj(M, P, 'renew');
  D.moveK = Math.min(D.moveK, 0.15); D.moveT = Math.max(D.moveT, 2);
  spawnProjectile(M, A, D, 'chvRootHold', { t, appr: !!appr });
}

// ---------- passo por quadro ----------
function chvOnTick(M, F, O) {
  chvInit(M, F);
  F.chvHp0 = F.hp;
  if (F.chvMedalT > 0) F.chvMedalT--;
  if (!chvLive(M)) return;
  if (F.chvEchoT > 0) F.chvEchoT--;
  if (F.chvMarkT > 0 && --F.chvMarkT === 0) { F.chvMarks = 0; F.chvMarksH = 0; }
  if (F.chvUnstable > 0 && --F.chvUnstable === 0) emit(M, 'chvSteady', F, {});
  // a cura do Florescer, devagar
  if (F.chvRegenT > 0 && F.hp > 0) {
    F.chvRegenT--;
    F.chvRegenAcc += F.chvRegenPer;
    const n = Math.floor(F.chvRegenAcc);
    if (n > 0) { F.chvRegenAcc -= n; chvHeal(M, F, n); }
  }
  if (F.chvHeir > 0) chvHeirStep(M, F, O);
  chvDomeStep(M, F);
}
function chvHeirStep(M, F, O) {
  F.chvHeir--;
  // lentidão leve em volta dela (sem sobrescrever lentidão mais forte)
  if (O && Math.abs(O.x - F.x) <= CHV_HEIR_AURA) { O.moveK = Math.min(O.moveK, 0.8); O.moveT = Math.max(O.moveT, 2); }
  if (F.chvHeir % 20 === 0 && F.hp > 0 && F.hp < F.hpMax) F.hp += 1;
  if (F.chvHeir === 0) {
    // a explosão final consome as marcas; depois, o medalhão fica instável
    const n = F.chvMarks || 0, marks = chvSpendMarks(M, F);
    if (O && O.hp > 0) spawnProjectile(M, F, O, 'chvBurst', { dmg: CHV_BURST_MARK * marks + CHV_BURST_BASE, marks: n });
    F.chvUnstable = CHV_UNSTABLE_T;
    emit(M, 'chvHeirEnd', F, { marks });
  }
}
function chvDomeStep(M, F) {
  const D = F.chvDome;
  if (!D) return;
  if (D.follow) D.x = F.x;
  if (--D.t <= 0 || D.hp <= 0) {
    emit(M, D.hp <= 0 ? 'chvDomeBreak' : 'chvDomeEnd', F, { px: D.x });
    F.chvDome = null;
    return;
  }
  // dentro da cúpula as maldições enfraquecem: o selo e a lentidão caem mais depressa
  if (Math.abs(F.x - D.x) <= CHV_DOME_R) {
    if (F.sealT > 0) F.sealT = Math.max(0, F.sealT - 2);
    if (F.moveT > 1) F.moveT = Math.max(1, F.moveT - 2);
  }
}

// no começo do golpe: recarga das luas negras, a versão do feitiço (normal, Eclipse ou Floração), o ramo do ↓ pesado e
// a máscara dos acertos que não são desta versão
function chvOnStart(M, F, O, id, mv) {
  chvInit(M, F);
  if (mv.cd && F.chvLost) F.cd[id] = chvCd(F, mv.cd);
  F.chvVar = ''; F.chvApproach = false;
  if (CHV_SPELLS.has(id)) {
    if (F.chvHeir > 0) F.chvVar = 'e';
    else if (F.chvFrag >= CHV_FRAG_MAX && !F.chvUnstable) {
      F.chvVar = 'b'; F.chvFrag = 0;
      emit(M, 'chvBloom', F, { mv: id });
    } else F.chvVar = 'n';
  }
  if (id === 'HD') {
    const offer = F.chvFrag >= CHV_FRAG_MAX && F.chvLost < CHV_LOST_MAX && !F.chvHeir && !F.chvUnstable;
    F.chvHdMode = offer ? 'offer' : 'bloom';
    if (offer) { F.cd.HD = chvCd(F, CHV_OFFER_CD); emit(M, 'chvOfferStart', F, {}); }
  }
  const v = F.chvVar || 'n', echoes = mv.hits.some(h => h.chvEcho) ? chvEchoes(M, F).length : 0;
  for (const h of mv.hits) {
    if (h.chvV && !h.chvV.includes(v)) F.hitMask |= 1 << h.idx;
    if (h.chvEcho && echoes < h.chvEcho) F.hitMask |= 1 << h.idx;
  }
}

// os feitiços dela batem 15% mais forte na Herdeira; o pesado segurado consome as marcas (+10 por valor de marca: as
// postas na Herdeira valem dobrado)
function chvModHit(M, A, D, h, p, P) {
  let out = h;
  const spell = P ? !!PROJ[P.type].chvSpell : !!(moveOf(A) && moveOf(A).special && !moveOf(A).super);
  if (A.chvHeir > 0 && spell) out = Object.assign({}, out, { dmg: Math.round(out.dmg * (1 + CHV_HEIR_DMG)) });
  if (!P && A.mv === 'H' && A.chargeLv >= 1 && A.chvMarks > 0) {
    out = Object.assign({}, out, { dmg: out.dmg + CHV_MARK_DMG * chvMarkVal(A), chvSpend: true });
  }
  // raízes: o rival vinha andando ou correndo na direção dela? (olhado aqui, no combate, igual nos dois lados)
  // (vale o estado dele no PRIMEIRO acerto das raízes: depois disso ele já está atordoado)
  if (!P && A.mv === 'SD' && !A.chvApproach && (D.st === 'walk' || D.st === 'run') && D.vx * (sgn(A.x - D.x) || 1) > 30) A.chvApproach = true;
  return out;
}
function chvOnContact(M, A, D, r, h, p, P) {
  chvInit(M, A);
  if (r !== 'hit') return;
  if (h.chvSpend) chvSpendMarks(M, A);
  if (h.chvMark && !P) chvAddMarks(M, A, h.chvMark);
}
// proteções e falhas: bloquear, aparar e o golpe limpo que racha o eco perto dela
function chvOnDefend(M, D, A, r, h) {
  chvInit(M, D);
  if (!chvLive(M)) return;
  if (r === 'block' && h.dmg >= CHV_ECHO_MIN_DMG) chvTryEcho(M, D, 'block');
  else if (r === 'parry') chvTryEcho(M, D, 'parry');
  else if (r === 'hit') {
    for (const E of chvEchoes(M, D)) if (Math.abs(E.x - D.x) <= CHV_ECHO_NEAR && !chvDomeOver(D, E.x)) chvBreakEcho(M, E, 'fail');
  }
}
// a Custódia: com ela dentro e fora de golpe de corpo, absorve golpes e projéteis (menos agarrão); a cúpula perde vida
function chvAbsorbHit(M, D, A, hit, p, P) {
  if (hit.grab || hit.cine || M.cine) return false;
  const dome = chvDomeOver(D, D.x);
  if (!dome) return false;
  if (D.st === 'attack' && !(moveOf(D) && moveOf(D).special)) return false;
  dome.hp -= hit.dmg;
  if (P) killProj(M, P, 'chvDome');
  else { A.hitMask |= 1 << hit.idx; A.connected = true; }
  M.hitstop = Math.max(M.hitstop, 4);
  emit(M, 'chvDomeHit', D, { px: p[0], py: p[1], hp: Math.max(0, dome.hp), max: dome.max, attacker: A.slot });
  if (!dome.paid1) { dome.paid1 = true; chvTryEcho(M, D, 'dome'); }
  return true;
}
// o medalhão: a voz da avó recusa o golpe fatal uma vez por round
function chvOnLethal(M, D, A, h) {
  chvInit(M, D);
  if (D.chvMedal || h.grab || h.cine || M.cine) return;
  D.chvMedal = 1;
  D.hp = Math.max(1, D.chvHp0 || 1);
  D.inv = CHV_MEDAL_INV;
  D.chvFrag = 0; D.chvHeir = 0; D.chvUnstable = CHV_UNSTABLE_T; D.chvMedalT = 150;
  emit(M, 'chvMedal', D, { attacker: A.slot, hp: D.hp });
}
Object.assign(HOOD_DEF, {
  onTick: chvOnTick, onStart: chvOnStart, modHit: chvModHit, onContact: chvOnContact, onDefend: chvOnDefend,
  absorbHit: chvAbsorbHit, onLethal: chvOnLethal,
});

// ---------- gerentes da mecânica (projéteis sem caixa) ----------
// o eco de lembrança: firma em 150 (60 se nasceu de aparo) ou é despedaçado pelo rival
PROJ.chvEcho = {
  life: 100000, hits: 1, w: 40, h: 90, noClash: true, noReflect: true, chvMgr: true,
  active() { return false; },
  init(M, P, F, O, o) {
    // sempre atrás dela: encurralada, fica entre a parede (ARENA.half) e o calcanhar, nunca na frente do corpo
    const back = F.x - F.face * CHV_ECHO_BACK;
    P.x = F.face > 0 ? Math.max(-ARENA.half, back) : Math.min(ARENA.half, back); P.y = -55; P.face = F.face;
    P.keep = o.parry ? CHV_ECHO_KEEP_PARRY : CHV_ECHO_KEEP; P.why = o.why || ''; P.scene = P.id % 5; P.paid = {};
  },
  step(M, P) {
    const F = M.fighters[P.owner], O = M.fighters[1 - P.owner];
    if (M.phase !== 'fight' || F.chvRound !== M.round || F.hp <= 0) { killProj(M, P, 'round'); return; }
    if (P.t >= P.keep) { chvKeepEcho(M, F, P); return; }
    const box = [P.x - 20, -100, 40, 90], dome = chvDomeOver(F, P.x);
    if (O.st === 'attack') {
      const mv = moveOf(O);
      if (mv) for (const h of mv.hits) {
        const k = O.mf - h.f;
        if (k < 0 || k >= h.n || (O.hitMask & (1 << h.idx)) || h.grab) continue;
        if (!h.boxes[k].some(b => overlapBox(worldBox(O, b), box))) continue;
        if (!dome) { chvBreakEcho(M, P, 'hit'); return; }
        const key = O.mvAt + ':' + h.idx;
        if (!P.paid[key]) { P.paid[key] = 1; dome.hp -= h.dmg; emit(M, 'chvDomeHit', F, { px: P.x, py: P.y, hp: Math.max(0, dome.hp), max: dome.max, attacker: O.slot }); }
      }
    }
    for (const Q of M.projectiles) {
      if (Q.dead || Q.owner === P.owner || Q.hold) continue;
      const d = PROJ[Q.type];
      if (d.noClash || d.solid || (d.active && !d.active(Q))) continue;
      if (!overlapBox(projBox(Q), box)) continue;
      if (!dome) { chvBreakEcho(M, P, 'proj'); return; }
      dome.hp -= projHit(Q).dmg;
      killProj(M, Q, 'chvDome');
      emit(M, 'chvDomeHit', F, { px: Q.x, py: Q.y, hp: Math.max(0, dome.hp), max: dome.max, attacker: O.slot });
    }
  },
};
// as raízes nos pés do rival: lentidão forte enquanto vivem; pular arranca. Se ele vinha na direção dela, é proteção
PROJ.chvRootHold = {
  life: 400, hits: 1, w: 10, h: 10, noClash: true, noReflect: true, chvMgr: true,
  active() { return false; },
  init(M, P, F, O, o) { P.x = O.x; P.y = 0; P.T = o.t || 90; P.appr = o.appr; P.face = F.face; P.vx = 0; },
  step(M, P) {
    const F = M.fighters[P.owner], D = M.fighters[1 - P.owner];
    if (M.phase !== 'fight' || D.hp <= 0) { killProj(M, P, 'round'); return; }
    P.x = D.x;
    if (P.t === 2 && P.appr) chvTryEcho(M, F, 'root');
    // pulou ou foi lançado: as raízes arrebentam
    if (D.y < -24 || D.st === 'air' || P.t >= P.T) {
      if (D.moveK <= 0.15 + 1e-6) { D.moveK = 1; D.moveT = 0; }
      emit(M, 'chvRootFree', F, { px: D.x, target: D.slot });
      killProj(M, P, 'free');
      return;
    }
    D.moveK = Math.min(D.moveK, 0.15); D.moveT = Math.max(D.moveT, 2);
  },
};
// a explosão esmeralda sobre o rival (fim da Herdeira, Floração da Lâmina): o dano vem no init
PROJ.chvBurst = {
  life: 20, hits: 1, w: 150, h: 170, noClash: true, noReflect: true, chvSpell: true,
  hit: { dmg: 10, stun: 26, bstun: 14, kb: [260, -380], akb: [240, -460], stop: 8, h: 'mid', fx: 'chvEclipse', sfx: 'chvXFinal', big: 1, chip: 2 },
  active(P) { return P.t >= 8; },
  init(M, P, F, O, o) {
    P.x = O.x; P.y = O.y - 95; P.face = sgn(O.x - F.x) || F.face; P.vx = P.face; P.r = o.r || 90;
    P.hitOverride = Object.assign({}, projHit(P), { dmg: Math.max(1, o.dmg || 10) });
  },
  step(M, P) { const O = M.fighters[1 - P.owner]; if (P.t < 8) { P.x = O.x; P.y = O.y - 95; } },
};

// ---------- ajudas dos roteiros ----------
function chvGoTo(F, tx, ty) {
  const lim = chvLim();
  tx = clamp(tx, -lim, lim); ty = Math.min(0, ty);
  F.vx = (tx - F.x) / DT;
  F.vy = (ty - F.y) / DT - statsOf(F).gravity * F.grav * DT;
}
// segura o oponente num ponto do mundo (atordoado, sem deslizar)
function chvHoldAt(O, x, y, k, anim) {
  if (O.st === 'hitstun') { setState(O, 'juggle'); O.stunT = 12; }
  O.x = lerp(O.x, clamp(x, -chvLim(), chvLim()), k); O.y = Math.min(-2, lerp(O.y, y, k));
  O.vx = 0; O.vy = 0; O.grav = 1; O.noPush = 1;
  O.stunT = Math.max(O.stunT, O.sf + 8);
  if (anim && O.anim !== anim) playAnim(O, anim);
}
const CHV_HELD_ST = new Set(['hitstun', 'juggle']);
const chvCanHold = (F, O) => (F.hitMask & 1) && CHV_HELD_ST.has(O.st) && O.hp > 0 && F.connected && F.confirmed;
// segura o oponente onde está (de pé ou no ar) enquanto ela trabalha em volta dele
function chvPin(M, F, O, f, f0, f1, anim) {
  if (f < f0 || f > f1 || !chvCanHold(F, O)) return false;
  if (O.y < -2) { chvHoldAt(O, O.x, O.y, 0.4, 'airHit'); return true; }
  O.vx = 0; O.noPush = 1;
  O.stunT = Math.max(O.stunT, O.sf + 8);
  if (anim && O.anim !== anim) playAnim(O, anim);
  if (f === f1) O.noPush = 0;
  return true;
}
const chvFaceO = (F, O) => { F.face = sgn(O.x - F.x) || F.face; };
function chvShove(F, O, dx) { O.x = clamp(O.x + F.face * dx, -chvLim(), chvLim()); O.vx = 0; }

// ---------- poses de base ----------
Object.assign(HOOD_DEF.poses, chvPoses({
  // palma de folha: a palma recolhe no peito e abre para a frente; a lâmina de energia sai do punho (aux 2)
  chvPalmW: { hip: [-8, -82], ln: -6, hd: -4, hF: [12, -4], hB: [-20, 22], fF: [22, 0], fB: [-22, 0], pl: 12, pa: -70, aux: 2, glow: 0.2 },
  chvPalm: { hip: [10, -80], ln: 14, hd: -8, hF: [54, -12], hB: [-30, 14], fF: [42, 0], fB: [-22, -2], pl: 34, pa: -4, aux: 2, glow: 0.7 },
  chvPalmEnd: { hip: [8, -80], ln: 10, hd: -6, hF: [46, -2], hB: [-26, 18], fF: [40, 0], fB: [-22, 0], pl: 18, pa: -30, aux: 2, glow: 0.2 },
  // lírio de revés: a mão de trás (dourada) cruza com o lírio e bate de dorso
  chvLilyW: { hip: [-6, -82], ln: 2, hd: -4, hF: [30, 6], hB: [22, -26], fF: [24, 0], fB: [-22, 0], glow: 0.2 },
  chvLilyHit: { hip: [14, -78], ln: 18, hd: -10, hF: [-4, 16], hB: [56, -8], fF: [46, 0], fB: [-24, -2], glow: 0.6, aux: 4 },
  chvLilyEnd: { hip: [12, -80], ln: 12, hd: -8, hF: [6, 20], hB: [44, 8], fF: [44, 0], fB: [-24, 0] },
  // círculo rúnico: as duas mãos desenham o círculo no peito e o empurram de pé à frente
  chvRuneW: { hip: [-10, -80], ln: -8, hd: -2, hF: [20, -22], hB: [16, -14], fF: [24, 0], fB: [-26, 0], pl: 14, pa: -90, aux: 3, glow: 0.5 },
  chvRune: { hip: [12, -80], ln: 12, hd: -8, hF: [54, -18], hB: [40, -10], fF: [44, 0], fB: [-26, -2], pl: 40, pa: -10, aux: 3, glow: 1 },
  chvRuneEnd: { hip: [8, -80], ln: 8, hd: -6, hF: [44, -6], hB: [30, 4], fF: [42, 0], fB: [-26, 0], pl: 20, pa: -20, aux: 3, glow: 0.3 },
  // fio de luar: avança e risca a lâmina em linha reta, longa
  chvThreadW: { hip: [-12, -78], ln: -6, hd: 0, hF: [-8, -30], hB: [22, 10], fF: [26, 0], fB: [-32, 0], pl: 14, pa: -100, aux: 2, glow: 0.3 },
  chvThread: { hip: [26, -72], ln: 30, hd: -12, hF: [58, -4], hB: [-38, 6], fF: [62, 0], fB: [-30, -4], pl: 52, pa: 6, aux: 2, glow: 1 },
  chvThreadEnd: { hip: [22, -74], ln: 22, hd: -10, hF: [48, 10], hB: [-34, 10], fF: [58, 0], fB: [-30, 0], pl: 24, pa: 30, aux: 2, glow: 0.2 },
  // galho erguido: um galho de luz sobe da palma, de baixo para cima (lança)
  chvBranchW: { hip: [-4, -60], ln: 22, hd: -2, hF: [26, 36], hB: [-24, 24], fF: [30, 0], fB: [-32, 0], pl: 16, pa: 80, aux: 1, glow: 0.3 },
  chvBranch: { hip: [8, -88], ln: -10, hd: -20, hF: [40, -40], hB: [-28, 6], fF: [34, 0], fB: [-24, -8], pl: 46, pa: -74, aux: 1, glow: 1 },
  chvBranchTop: { hip: [4, -90], ln: -14, hd: -24, hF: [28, -50], hB: [-30, 0], fF: [32, 0], fB: [-22, -10], pl: 36, pa: -90, aux: 1, glow: 0.4 },
  // bota atada: o joelho sobe e a bota de cadarço sai reta
  chvBootW: { hip: [-6, -84], ln: -4, hd: -4, hF: [30, -6], hB: [-24, 14], fF: [24, -30], fB: [-20, 0] },
  chvBoot: { hip: [6, -84], ln: -16, hd: -2, hF: [24, -2], hB: [-34, 4], fF: [78, -44], fB: [-22, 0] },
  chvBootEnd: { hip: [6, -84], ln: -8, hd: -4, hF: [28, 4], hB: [-30, 10], fF: [50, -20], fB: [-22, 0] },
  // rasteira de musgo: agacha e a perna varre rente
  chvSweepW: { hip: [-6, -56], ln: 22, hd: -6, hF: [34, 24], hB: [-20, 22], fF: [34, 0], fB: [-36, 0] },
  chvSweep: { hip: [4, -38], ln: 34, hd: -10, hF: [30, 40], hB: [-34, 14], fF: [96, -4], fB: [-30, 0] },
  // no ar
  chvAirPalmW: { hip: [0, -90], ln: 4, hd: -6, hF: [8, -26], hB: [-24, 6], fF: [22, -40], fB: [-12, -22], pl: 12, pa: -80, aux: 0 },
  chvAirPalm: { hip: [0, -88], ln: 18, hd: -10, hF: [54, 14], hB: [-30, 12], fF: [24, -36], fB: [-14, -14], pl: 28, pa: 36, aux: 0, glow: 0.6 },
  chvAirBootW: { hip: [0, -90], ln: 16, hd: -2, hF: [26, -14], hB: [-24, 0], fF: [-6, -50], fB: [-22, -40] },
  chvAirBoot: { hip: [0, -88], ln: -20, hd: 4, hF: [18, -4], hB: [-36, 6], fF: [76, -20], fB: [-16, -36] },
  // página do grimório: as mãos abrem uma página das Treze Luas, que vira um anel de runas à frente
  chvPageW: { hip: [0, -92], ln: -14, hd: 6, hF: [20, -40], hB: [8, -42], fF: [20, -36], fB: [-14, -22], pl: 10, pa: -90, aux: 3, glow: 0.4 },
  chvPage: { hip: [0, -88], ln: 26, hd: -10, hF: [52, 10], hB: [40, 18], fF: [14, -30], fB: [-18, -16], pl: 40, pa: 30, aux: 3, glow: 1 },
}));

MOVES.hood = {
  L1: {
    name: 'Palma de Folha', s: 5, a: 3, r: 11,
    anim: [[0, 'ready'], [3, 'chvPalmW', 'o'], [5, { p: 'chvPalm', gh: 0.4 }, 'snap'], [8, 'chvPalm'], [12, 'chvPalmEnd', 'o'], [19, 'ready', 'sine']],
    vel: [[0, 0], [3, 160], [6, 0]],
    hits: [{ f: 5, n: 3, seg: [CHV_HAND, CHV_SPELL], pad: 18, dmg: 22, stun: 18, bstun: 11, kb: [150, 0], stop: 4, h: 'mid', fx: 'chvMoon', sfx: 'chvLeaf' }],
    ev: [[5, 'chvBladeFx']],
    cancel: ['L2', 'K', 'HF', 'HU', 'S', 'X'], cw: [5, 15],
  },
  L2: {
    name: 'Lírio de Revés', s: 6, a: 3, r: 13,
    anim: [[0, 'chvPalm'], [3, { p: 'chvLilyW', gh: 0.2 }, 'o'], [6, { p: 'chvLilyHit', gh: 0.5 }, 'snap'], [9, 'chvLilyHit'], [14, 'chvLilyEnd', 'o'], [22, 'ready', 'sine']],
    vel: [[0, 0], [3, 280], [7, 0]],
    hits: [{ f: 6, n: 3, seg: CHV_BACKH, pad: 22, dmg: 24, stun: 21, bstun: 12, kb: [190, 0], stop: 5, h: 'mid', fx: 'chvLily', sfx: 'chvLily' }],
    ev: [[6, 'chvLilyFx']],
    cancel: ['H', 'HF', 'HU', 'K', 'S', 'X'], cw: [6, 17],
  },
  // o círculo rúnico: segurar o pesado mantém o círculo crescendo; nível 2 bate 2×24 e rói a guarda
  H: {
    name: 'Círculo Rúnico', s: 12, a: 7, r: 18,
    charge: { at: 4, btn: IN.HEAVY, min: 8, max: 20 },
    anim: [[0, 'ready'], [4, { p: 'chvRuneW', gh: 0.1 }, 'o'], [10, { p: 'chvRuneW', hip: [-12, -80] }, 'sine'], [12, { p: 'chvRune', gh: 0.6 }, 'snap'], [18, 'chvRune'], [26, 'chvRuneEnd', 'o'], [37, 'ready', 'sine']],
    vel: [[0, 0], [10, 0], [12, 200], [15, 0]],
    hits: [
      { f: 12, n: 3, box: [34, -176, 110, 140], dmg: 18, stun: 22, bstun: 14, kb: [80, 0], stop: 5, h: 'mid', fx: 'chvRune', sfx: 'chvRune', ch: { dmg: 24, g: 30 } },
      { f: 16, n: 3, box: [40, -176, 120, 140], dmg: 18, stun: 26, bstun: 16, kb: [360, 0], stop: 8, h: 'mid', fx: 'chvRune', sfx: 'chvRune', big: 1, ch: { dmg: 24, g: 30 } },
    ],
    ev: [[4, 'chvRuneDraw'], [12, 'chvRuneFx']],
    cancel: ['S', 'X'], cw: [12, 30],
  },
  // fio de luar: avança riscando a lâmina de energia, longa e reta
  HF: {
    name: 'Fio de Luar', s: 13, a: 4, r: 20,
    anim: [[0, 'ready'], [8, { p: 'chvThreadW', gh: 0.2 }, 'o'], [11, { p: 'chvThreadW', hip: [-14, -76] }], [13, { p: 'chvThread', gh: 1 }, 'snap'], [17, 'chvThread'], [25, 'chvThreadEnd', 'o'], [37, 'ready', 'sine']],
    vel: [[0, 0], [10, 0], [12, 760], [16, 260], [19, 0]],
    hits: [{ f: 13, n: 4, seg: [CHV_HAND, CHV_SPELL], pad: 22, dmg: 40, stun: 26, bstun: 15, kb: [520, -80], stop: 8, h: 'mid', fx: 'chvMoon', sfx: 'chvBlade', big: 1, chip: 3 }],
    ev: [[11, 'chvLeafStepFx'], [13, 'chvThreadFx']],
    cancel: ['S', 'X'], cw: [13, 28],
  },
  // galho erguido: o galho de luz sobe da palma e lança
  HU: {
    name: 'Galho Erguido', s: 10, a: 5, r: 21,
    anim: [[0, 'ready'], [5, { p: 'chvBranchW', gh: 0.2 }, 'o'], [10, { p: 'chvBranch', gh: 0.8 }, 'snap'], [14, 'chvBranchTop'], [18, { p: 'chvBranchTop', gh: 0.2 }], [27, { p: 'chvFall', gh: 0 }, 'o'], [36, 'ready', 'sine']],
    vel: [[0, 0], [5, 260], [10, 40], [12, 0]],
    hits: [{ f: 10, n: 5, seg: [CHV_HAND, CHV_SPELL], pad: 24, dmg: 44, stun: 34, bstun: 14, kb: [40, -1060], stop: 7, h: 'mid', fx: 'chvRoot', sfx: 'chvRoot', big: 1, jp: 0 }],
    ev: [[5, 'chvGroundTouch'], [10, 'chvBranchFx']],
    jc: true, cancel: ['S', 'X'], cw: [10, 26],
  },
  K: {
    name: 'Bota Atada', s: 7, a: 4, r: 14,
    anim: [[0, 'ready'], [4, 'chvBootW', 'o'], [7, { p: 'chvBoot', gh: 0.4 }, 'snap'], [11, 'chvBoot'], [16, 'chvBootEnd', 'o'], [25, 'ready', 'sine']],
    vel: [[0, 0], [3, 300], [8, 80], [10, 0]],
    hits: [{ f: 7, n: 4, seg: CHV_LEG_HIP, pad: 20, dmg: 32, stun: 18, bstun: 13, kb: [300, 0], stop: 6, h: 'mid', fx: 'chvLeaf', sfx: 'chvBoot' }],
    ev: [[7, 'chvBootArc']],
    cancel: ['H', 'HF', 'HU', 'S', 'X'], cw: [7, 19],
  },
  KD: {
    name: 'Rasteira de Musgo', s: 8, a: 5, r: 17,
    anim: [[0, 'ready'], [4, 'chvSweepW', 'o'], [8, { p: 'chvSweep', gh: 0.5 }, 'snap'], [13, 'chvSweep'], [21, 'chvSweepW', 'o'], [30, 'ready', 'sine']],
    vel: [[0, 0], [4, 150], [9, 0]],
    hits: [{ f: 8, n: 5, seg: CHV_LEG, pad: 20, dmg: 30, stun: 20, bstun: 12, kb: [170, 0], kd: true, stop: 6, h: 'low', fx: 'chvLeaf', sfx: 'chvBoot' }],
    ev: [[8, 'chvMossFx']],
    cancel: ['S', 'X'], cw: [8, 21],
  },
  JL: {
    name: 'Folha Solta', s: 5, a: 4, r: 11, air: true, landLag: 4,
    anim: [[0, 'chvFall'], [3, 'chvAirPalmW', 'o'], [5, { p: 'chvAirPalm', gh: 0.5 }, 'snap'], [9, { p: 'chvAirPalm', gh: 0.2 }], [20, { p: 'chvFall', gh: 0 }, 'sine']],
    hits: [{ f: 5, n: 4, seg: [CHV_HAND, CHV_SPELL], pad: 20, dmg: 22, stun: 18, kb: [200, -160], akb: [180, -320], stop: 4, h: 'high', fx: 'chvLeaf', sfx: 'chvLeaf' }],
    ev: [[5, 'chvLeafPuff']],
    cancel: ['JK', 'JH', 'JS'], cw: [5, 16],
  },
  JK: {
    name: 'Bota ao Vento', s: 6, a: 6, r: 11, air: true, landLag: 5,
    anim: [[0, 'chvFall'], [3, 'chvAirBootW', 'o'], [6, { p: 'chvAirBoot', gh: 0.5 }, 'snap'], [12, { p: 'chvAirBoot', gh: 0.2 }], [23, { p: 'chvFall', gh: 0 }, 'sine']],
    hits: [{ f: 6, n: 6, seg: [CHV_LEG_HIP, CHV_HEEL], pad: 20, dmg: 30, stun: 20, kb: [280, -120], akb: [260, -320], stop: 5, h: 'high', fx: 'chvLeaf', sfx: 'chvBoot' }],
    ev: [[6, 'chvBootArc']],
    cancel: ['JH', 'JS'], cw: [6, 18],
  },
  // página do grimório: uma página das Treze Luas se abre em anel de runas à frente dela
  JH: {
    name: 'Página do Grimório', s: 8, a: 7, r: 13, air: true, landLag: 8,
    anim: [[0, 'chvFall'], [4, { p: 'chvPageW', gh: 0.2 }, 'o'], [8, { p: 'chvPage', gh: 0.7 }, 'snap'], [15, { p: 'chvPage', gh: 0.3 }], [28, { p: 'chvFall', gh: 0 }, 'sine']],
    hits: [{ f: 8, n: 7, box: [24, -150, 130, 150], dmg: 36, stun: 22, kb: [240, -200], akb: [220, 520], stop: 7, h: 'high', fx: 'chvRune', sfx: 'chvRune', big: 1 }],
    ev: [[4, 'chvPageOpen'], [8, 'chvRuneFx']],
  },
};
