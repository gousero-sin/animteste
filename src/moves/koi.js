// Golpes de Koi, a Carpa que Sobe a Cachoeira (dados) — a base: o tapa de nadadeira, as costas da mão molhada, o ombro
// de carpa, a cabeçada de corrente, o rabo que sobe, o joelho liso, a rasteira de fundo e os aéreos. Os outros ficam em
// koi-plus.js (direções, aéreos de ↓ e o combo neutro), koi-special.js (especiais, supremo e IA) e koi-combos.js
// (sequências e o cadastro em CHAR_DEFS).
//
// MECÂNICA DE ASSINATURA — A SUBIDA. Tudo é estado da simulação (determinístico), com o prefixo `koi`:
//  - SUBIDA (F.koiRise, 0 a 100; o round começa em 0) e FORMA (F.koiForm): 0 Carpa (0 a 39), 1 Carpa Dourada (40 a 99),
//    2 Dragão (ao chegar em 100). O Dragão QUEIMA 5 por segundo e volta a Dourada abaixo de 70: para ficar Dragão, tem
//    de continuar acertando.
//  - GANHA: 7 por acerto de leve ou chute (os combos fluidos contam como leve/chute), 12 por acerto de pesado ou
//    especial (o Esguicho também), 3 por golpe bloqueado e 7 por segundo andando ou correndo PARA A FRENTE a menos de
//    420 do rival. DECISÃO (a ficha se contradiz: andar dá 7/s e o Dragão queima 5/s, e ela também diz que "para ficar
//    Dragão, tem de continuar acertando"): andar para a frente sobe só até 99 e não conta no Dragão. Virar Dragão e
//    ficar Dragão é sempre por golpe.
//  - PERDE: 30 por segundo andando para trás, 18 por recuo rápido (dash para trás) e 0,35 por ponto de dano que leva.
//    Defender não desce (o estado de bloqueio não é recuo). O dano e o tombo contam também na cinemática do rival.
//  - SER DERRUBADO DESCE UMA FORMA: ao entrar em `down`, a Subida cai para o piso da forma de baixo DA FORMA QUE ELE
//    TINHA ANTES DE APANHAR (Dragão → 40, Dourada → 0), ou fica no que o dano deixou, se for menos. Assim o tombo desce
//    sempre uma forma, nunca duas, qualquer que seja a ordem entre o dano e a queda. Na Carpa nada muda.
//  - CARPA DOURADA: LF, KF e HF ganham o SALTO D'ÁGUA (um acerto a mais de 8 e 28 de alcance a mais); no dash e na
//    Contra a Correnteza ele atravessa projétil de 30 de dano ou menos (o projétil some). DRAGÃO: tudo que é da Dourada,
//    12% a mais de dano em tudo, o corpo d'água bate mais uma vez (12) no fim de cada combo fluido e os especiais ganham
//    a segunda parte.
//  - COMO OS ACERTOS DE FORMA SAEM: o acerto marcado com `koiForm: n` fica mascarado (hitMask) no começo do golpe se a
//    forma for menor que n — o modHit não anula acerto, a máscara sim, e o golpe continua igual nas outras formas. O
//    acerto a mais do Dragão no fim do combo fluido sai como projétil curto (koiTailHit), lançado só se o último golpe
//    do combo ACERTOU.
'use strict';

const KOI_MAX = 100, KOI_GOLD = 40, KOI_DRAGON = 100, KOI_DRAGON_OFF = 70;
const KOI_GAIN_LK = 7, KOI_GAIN_HS = 12, KOI_GAIN_BLOCK = 3, KOI_GAIN_ADV = 7, KOI_ADV_DIST = 420;
const KOI_ADV_CAP = 99;                       // andar para a frente leva no máximo à beira do Dragão (99) e não o sustenta
const KOI_LOSS_BACK = 30, KOI_LOSS_BDASH = 18, KOI_LOSS_DMG = 0.35, KOI_BURN = 5;
const KOI_DRAGON_DMG = 0.12, KOI_LEAP_DMG = 8, KOI_LEAP_REACH = 28, KOI_PASS_MAX = 30;
const KOI_BRACE_CD = 180, KOI_BRACE_F = 40, KOI_BRACE_GAIN = 20, KOI_TAIL_DMG = 12;
const KOI_FLOOR = [0, 0, KOI_GOLD];           // derrubado: o piso da forma de baixo (Dourada → 0, Dragão → 40)
const KOI_BACK_LABEL_T = 45;                  // quadros do rótulo RECUOU
const KOI_TAIL_DELAY = 4;                     // quadros entre o último golpe do combo e a batida do corpo d'água

const KOI_HAND = ['sh', 'eF', 'hF'];
const KOI_PALM = ['eF', 'hF'];
const KOI_ELB = ['sh', 'eB', 'hB'];
const KOI_HEAD = ['neck', 'head'];
const KOI_SHOULDER = ['neck', 'sh', 'eF', 'hF'];
const KOI_LEG = ['kF', 'fF'];
const KOI_LEG_HIP = ['hip', 'kF', 'fF'];
const KOI_HEEL = ['kB', 'fB'];
const KOI_HEEL_HIP = ['hip', 'kB', 'fB'];
const KOI_WATER = ['hF', 'sigil'];

const koiLim = () => ARENA.half - ARENA.wallPad;

// ---------- estado ----------
function koiInit(M, F) {
  if (F.koiRound === M.round) return;
  F.koiRound = M.round;
  F.koiRise = 0; F.koiForm = 0; F.koiHp = F.hp; F.koiSt = F.st; F.koiBackT = 0; F.koiTailT = 0; F.koiBraced = 0;
  F.koiGainT = 0; F.koiLeapN = 0; F.koiPreForm = 0;
}
// forma a partir da Subida, com a histerese do Dragão (entra em 100, sai abaixo de 70)
function koiFormFor(form, rise) {
  let f = form;
  if (rise >= KOI_DRAGON) f = 2;
  else if (f === 2 && rise < KOI_DRAGON_OFF) f = 1;
  if (f === 1 && rise < KOI_GOLD) f = 0;
  if (f === 0 && rise >= KOI_GOLD) f = 1;
  return f;
}
// muda a Subida (e a forma, se for o caso); toda mudança de forma sai como evento
function koiSetRise(M, F, rise, why) {
  F.koiRise = clamp(rise, 0, KOI_MAX);
  const from = F.koiForm, to = koiFormFor(from, F.koiRise);
  if (to === from) return;
  F.koiForm = to;
  emit(M, to > from ? 'koiFormUp' : 'koiFormDown', F, { form: to, from, rise: Math.round(F.koiRise), why: why || '' });
}
const koiAdd = (M, F, d, why) => { if (d) koiSetRise(M, F, F.koiRise + d, why); };
// os ganhos e o andar só contam na luta (nada na entrada, no fim de round nem na cinemática)
const koiLive = M => M.phase === 'fight' && !M.cine;
// as PERDAS por apanhar contam também dentro da cinemática do rival: o supremo dele bate e derruba como qualquer golpe
const koiHurtLive = M => M.phase === 'fight';
// estados em que ele está livre (não apanhando): a forma que ele tinha no último quadro livre é a que o tombo desce
const KOI_FREE_ST = new Set(['idle', 'walk', 'run', 'crouch', 'air', 'prejump', 'land', 'brake', 'attack', 'block', 'dash', 'backdash', 'airdash', 'cine', 'intro']);

// ---------- passo por quadro ----------
function koiOnTick(M, F, O) {
  koiInit(M, F);
  if (F.koiBackT > 0) F.koiBackT--;
  if (F.koiGainT > 0) F.koiGainT--;
  // Dourada: no dash e na investida a carpa salta por cima do projétil fraco que encostaria nele (o projétil some)
  koiLeapCheck(M, F);
  // o corpo d'água do Dragão bate no fim do combo fluido (armado no onContact do último golpe)
  if (F.koiTailT > 0 && --F.koiTailT === 0 && O && O.hp > 0 && !M.cine) spawnProjectile(M, F, O, 'koiTailHit', {});
  const lost = F.koiHp - F.hp;
  F.koiHp = F.hp;
  const prev = F.koiSt;
  F.koiSt = F.st;
  if (!koiHurtLive(M)) return;
  // a forma de antes da sequência que o derruba: guardada enquanto ele estava livre, ANTES do dano deste quadro
  if (KOI_FREE_ST.has(prev)) F.koiPreForm = F.koiForm;
  // dano levado
  if (lost > 0) koiAdd(M, F, -lost * KOI_LOSS_DMG, 'dmg');
  // ser derrubado desce UMA forma, contada da forma que ele tinha antes de apanhar: o piso dela (Dragão → 40, Dourada →
  // 0). Se o dano da sequência já levou a Subida para baixo desse piso, fica o que o dano deixou (nunca desce duas formas
  // só pelo tombo, nem sobe)
  if (F.st === 'down' && prev !== 'down' && F.koiPreForm > 0) koiSetRise(M, F, Math.min(F.koiRise, KOI_FLOOR[F.koiPreForm]), 'down');
  if (!koiLive(M)) return;
  // avançar perto sobe (até a beira do Dragão: virar e ficar Dragão é só acertando); andar para trás desce; o recuo
  // rápido custa de uma vez
  const dist = O ? Math.abs(O.x - F.x) : 1e9;
  const fwd = (F.st === 'walk' && F.wdir > 0) || F.st === 'run';
  if (fwd && dist < KOI_ADV_DIST && F.koiForm < 2 && F.koiRise < KOI_ADV_CAP) koiAdd(M, F, Math.min(KOI_GAIN_ADV * DT, KOI_ADV_CAP - F.koiRise), 'adv');
  if (F.st === 'walk' && F.wdir < 0) { koiAdd(M, F, -KOI_LOSS_BACK * DT, 'back'); F.koiBackT = KOI_BACK_LABEL_T; }
  if (F.st === 'backdash' && prev !== 'backdash') { koiAdd(M, F, -KOI_LOSS_BDASH, 'bdash'); F.koiBackT = KOI_BACK_LABEL_T; emit(M, 'koiYield', F, { rise: Math.round(F.koiRise) }); }
  // o Dragão queima sozinho
  if (F.koiForm === 2) koiAdd(M, F, -KOI_BURN * DT, 'burn');
}

// quanto um contato rende: leve/chute (e os combos fluidos) 7, pesado/especial/supremo 12, bloqueado 3
function koiGainOf(F, r, P) {
  if (r === 'block') return KOI_GAIN_BLOCK;
  if (r !== 'hit') return 0;
  if (P) return P.type === 'koiSquirt' ? KOI_GAIN_HS : P.type === 'koiJet' ? 4 : 0;
  const mv = moveOf(F);
  if (!mv) return 0;
  return mv.tier >= 3 ? KOI_GAIN_HS : KOI_GAIN_LK;
}
// o Dragão bate 12% mais forte em tudo (golpes e projéteis)
function koiModHit(M, A, D, h) {
  if (A.koiForm !== 2) return h;
  return Object.assign({}, h, { dmg: Math.round(h.dmg * (1 + KOI_DRAGON_DMG)), koiDragon: true });
}
function koiOnContact(M, A, D, r, h, p, P) {
  koiInit(M, A);
  if (!koiLive(M)) return;
  const g = koiGainOf(A, r, P);
  if (g) { koiAdd(M, A, g, r); A.koiGainT = 18; }
  // fim de combo fluido no Dragão: o corpo d'água vem atrás e bate mais uma vez
  if (!P && r === 'hit' && A.koiForm === 2 && FIN_IDS.has(A.mv)) {
    const mv = moveOf(A);
    if (mv && h.idx === mv.hits.length - 1) A.koiTailT = KOI_TAIL_DELAY;
  }
}
// Firmar as Nadadeiras aguentou: a Subida sobe e a postura acaba (aguenta UM golpe); dá para emendar o castigo
function koiOnDefend(M, D, A, r) {
  koiInit(M, D);
  if (r !== 'armor' || D.st !== 'attack' || D.mv !== 'SB' || D.koiBraced) return;
  D.koiBraced = 1;
  D.connected = true;
  if (koiLive(M)) koiAdd(M, D, KOI_BRACE_GAIN, 'brace');
  D.mf = Math.max(D.mf, KOI_BRACE_F + 3);
  emit(M, 'koiBraceHold', D, { attacker: A.slot, rise: Math.round(D.koiRise) });
}
// Carpa Dourada: no dash e na Contra a Correnteza ele atravessa projétil fraco (o projétil some)
function koiAbsorbHit(M, D, A, hit, p, P) {
  if (!P || hit.dmg > KOI_PASS_MAX || !koiLeaping(D)) return false;
  killProj(M, P, 'koiLeap');
  D.koiLeapN = (D.koiLeapN || 0) + 1;
  emit(M, 'koiLeap', D, { px: P.x, py: P.y, ptype: P.type });
  return true;
}
// a mesma regra do absorbHit, olhada a cada quadro: no dash (que é invulnerável no meio) o projétil passaria por dentro
// sem contato e seguiria; aqui ele se desfaz quando encosta no corpo
const koiLeaping = F => F.koiForm >= 1 && (F.st === 'dash' || (F.st === 'attack' && F.mv === 'SF' && F.mf <= 24));
function koiLeapCheck(M, F) {
  if (!koiLeaping(F)) return;
  const body = worldBox(F, charOf(F).hurtStand), box = [body[0] - 16, body[1], body[2] + 32, body[3]];
  for (const P of M.projectiles) {
    if (P.dead || P.owner === F.slot || P.hold || PROJ[P.type].solid || projHit(P).dmg > KOI_PASS_MAX) continue;
    if (!overlapBox(projBox(P), box)) continue;
    killProj(M, P, 'koiLeap');
    F.koiLeapN = (F.koiLeapN || 0) + 1;
    emit(M, 'koiLeap', F, { px: P.x, py: P.y, ptype: P.type });
  }
}
// no começo do golpe: os acertos de forma maiores que a forma atual ficam mascarados
function koiOnStart(M, F, O, id, mv) {
  koiInit(M, F);
  F.koiBraced = 0;
  for (const h of mv.hits) if (h.koiForm && h.koiForm > F.koiForm) F.hitMask |= 1 << h.idx;
}
Object.assign(KOI_DEF, {
  onTick: koiOnTick, modHit: koiModHit, onContact: koiOnContact, onDefend: koiOnDefend, absorbHit: koiAbsorbHit, onStart: koiOnStart,
});

// ---------- ajudas dos roteiros ----------
// leva o Koi até (tx, ty) neste quadro, compensando a gravidade (caminho desenhado à mão)
function koiGoTo(F, tx, ty) {
  const lim = koiLim();
  tx = clamp(tx, -lim, lim); ty = Math.min(0, ty);
  F.vx = (tx - F.x) / DT;
  F.vy = (ty - F.y) / DT - statsOf(F).gravity * F.grav * DT;
}
// segura o oponente num ponto do mundo (atordoado, sem deslizar)
function koiHoldAt(O, x, y, k, anim) {
  if (O.st === 'hitstun') { setState(O, 'juggle'); O.stunT = 12; }
  O.x = lerp(O.x, clamp(x, -koiLim(), koiLim()), k); O.y = Math.min(-2, lerp(O.y, y, k));
  O.vx = 0; O.vy = 0; O.grav = 1; O.noPush = 1;
  O.stunT = Math.max(O.stunT, O.sf + 8);
  if (anim && O.anim !== anim) playAnim(O, anim);
}
// o primeiro acerto entrou e o oponente ainda está atordoado
const KOI_HELD_ST = new Set(['hitstun', 'juggle']);
const koiCanHold = (F, O) => (F.hitMask & 1) && KOI_HELD_ST.has(O.st) && O.hp > 0 && F.connected && F.confirmed;
// segura o oponente de pé onde está enquanto o Koi trabalha em volta dele
function koiPin(M, F, O, f, f0, f1, anim) {
  if (f < f0 || f > f1 || !koiCanHold(F, O)) return false;
  if (O.y < -2) { koiHoldAt(O, O.x, O.y, 0.4, anim === 'hitLow' ? 'airHit' : anim || 'airHit'); return true; }
  O.vx = 0; O.noPush = 1;
  O.stunT = Math.max(O.stunT, O.sf + 8);
  if (anim && O.anim !== anim) playAnim(O, anim);
  if (f === f1) O.noPush = 0;
  return true;
}
const koiFaceO = (F, O) => { F.face = sgn(O.x - F.x) || F.face; };

// ---------- poses de base ----------
Object.assign(KOI_DEF.poses, koiPoses({
  // tapa de nadadeira: a mão sai por fora, larga, e varre por dentro como nadadeira
  koiSlapW: { hip: [-6, -74], ln: 6, hd: -6, hF: [6, -32], hB: [20, 6], fF: [34, 0], fB: [-38, -2], aux: 0.3 },
  koiSlap: { hip: [16, -70], ln: 22, hd: -10, hF: [60, -8], hB: [-24, 14], fF: [52, 0], fB: [-34, -4], aux: 1 },
  koiSlapEnd: { hip: [12, -72], ln: 18, hd: -8, hF: [40, 18], hB: [-20, 16], fF: [50, 0], fB: [-34, -2], aux: 0.5 },
  // costas da mão molhada: a mão de trás cruza e bate de dorso
  koiBackW: { hip: [-6, -72], ln: 4, hd: -4, hF: [22, 8], hB: [30, -24], fF: [34, 0], fB: [-38, 0], aux: 0.3 },
  koiBack: { hip: [18, -68], ln: 26, hd: -12, hF: [-6, 18], hB: [58, -14], fF: [56, 0], fB: [-36, -4], aux: 1 },
  koiBackEnd: { hip: [16, -70], ln: 20, hd: -10, hF: [4, 18], hB: [44, 6], fF: [54, 0], fB: [-36, -2], aux: 0.4 },
  // ombro de carpa: gira de costas e entra de ombro, o corpo inteiro atrás
  koiShoulderW: { hip: [-14, -72], ln: -10, hd: 10, hF: [-6, 10], hB: [-30, -4], fF: [30, 0], fB: [-42, 0], aux: 0.4 },
  koiShoulder: { hip: [28, -66], ln: 36, hd: -6, hF: [20, 24], hB: [-36, 8], fF: [66, 0], fB: [-36, -6], glow: 0.5, aux: 1 },
  koiShoulderEnd: { hip: [22, -68], ln: 26, hd: -8, hF: [30, 18], hB: [-30, 12], fF: [62, 0], fB: [-36, 0], aux: 0.5 },
  // cabeçada de corrente: abaixa como quem toma impulso no fundo e vai de cabeça, a água na frente
  koiHeadW: { hip: [-16, -58], ln: 30, hd: -8, hF: [14, 22], hB: [-30, 10], fF: [26, 0], fB: [-56, 0], aux: 0.3 },
  koiHead: { hip: [34, -58], ln: 58, hd: -22, hF: [-20, 28], hB: [-40, 14], fF: [80, 0], fB: [-30, -12], glow: 0.7, aux: 1, pl: 30, pa: 0 },
  koiHeadEnd: { hip: [26, -62], ln: 40, hd: -14, hF: [26, 20], hB: [-30, 14], fF: [72, 0], fB: [-36, 0], aux: 0.5 },
  // rabo que sobe: agacha rente e a perna sobe atrás do corpo como a cauda, por cima, e o pé chega na frente
  koiTailUpW: { hip: [-4, -50], ln: 34, hd: -10, hF: [30, 38], hB: [-30, 24], fF: [40, 0], fB: [-40, 0], aux: 0.3 },
  koiTailUp: { hip: [14, -94], ln: -12, hd: -22, hF: [52, -34], hB: [-30, -10], fF: [64, -124], fB: [-10, 0], glow: 0.6, aux: 1 },
  koiTailTop: { hip: [8, -98], ln: -20, hd: -24, hF: [36, -48], hB: [-30, -20], fF: [34, -160], fB: [-14, -6], aux: 0.7 },
  // joelho liso: escorrega para a frente e o joelho sobe junto
  koiKneeW: { hip: [-6, -80], ln: 6, hd: -6, hF: [30, -6], hB: [-24, 10], fF: [30, -10], fB: [-28, 0] },
  koiKnee: { hip: [16, -86], ln: -2, hd: -8, hF: [34, -14], hB: [-30, 4], fF: [54, -34], fB: [-22, 0], aux: 0.6 },
  koiKneeEnd: { hip: [14, -82], ln: 4, hd: -8, hF: [32, -4], hB: [-28, 8], fF: [44, -18], fB: [-24, 0], aux: 0.3 },
  // rasteira de fundo: deita na areia do fundo e a perna varre
  koiSweepW: { hip: [-6, -54], ln: 26, hd: -8, hF: [36, 28], hB: [-18, 24], fF: [36, 0], fB: [-40, 0] },
  koiSweep: { hip: [6, -36], ln: 42, hd: -12, hF: [30, 50], hB: [-30, 16], fF: [100, -4], fB: [-30, 0], aux: 0.8 },
  // no ar
  koiAirPalmW: { hip: [0, -90], ln: 6, hd: -6, hF: [6, -24], hB: [-24, 6], fF: [22, -40], fB: [-10, -22], aux: 0.3 },
  koiAirPalm: { hip: [0, -88], ln: 24, hd: -12, hF: [60, 6], hB: [-30, 12], fF: [26, -38], fB: [-14, -14], aux: 1 },
  // cauda no ar: as duas pernas juntas, como a cauda que bate
  koiAirTailW: { hip: [0, -90], ln: 26, hd: -2, hF: [24, -10], hB: [-24, 0], fF: [-10, -52], fB: [-24, -44], aux: 0.4 },
  koiAirTail: { hip: [0, -88], ln: -26, hd: 4, hF: [16, -2], hB: [-36, 8], fF: [80, -22], fB: [70, -36], aux: 1 },
  koiAirHeadW: { hip: [0, -92], ln: -24, hd: 20, hF: [26, -44], hB: [6, -40], fF: [20, -36], fB: [-14, -22], aux: 0.4 },
  koiAirHead: { hip: [0, -88], ln: 66, hd: -20, hF: [-20, 30], hB: [-30, 26], fF: [-30, -50], fB: [-44, -36], glow: 0.8, aux: 1 },
}));

MOVES.koi = {
  L1: {
    name: 'Tapa de Nadadeira', s: 5, a: 3, r: 11,
    anim: [[0, 'ready'], [3, 'koiSlapW', 'o'], [5, { p: 'koiSlap', gh: 0.4 }, 'snap'], [8, 'koiSlap'], [12, 'koiSlapEnd', 'o'], [19, 'ready', 'sine']],
    vel: [[0, 0], [3, 240], [6, 0]],
    hits: [{ f: 5, n: 3, seg: KOI_HAND, pad: 19, dmg: 32, stun: 18, bstun: 11, kb: [200, 0], stop: 4, h: 'mid', fx: 'koiSlap', sfx: 'koiSlap' }],
    ev: [[5, 'koiStrokeFx']],
    cancel: ['L2', 'K', 'HF', 'HU', 'S', 'X'], cw: [5, 15],
  },
  L2: {
    name: 'Costas da Mão Molhada', s: 6, a: 3, r: 13,
    anim: [[0, 'koiSlap'], [3, { p: 'koiBackW', gh: 0.2 }, 'o'], [6, { p: 'koiBack', gh: 0.6 }, 'snap'], [9, 'koiBack'], [14, 'koiBackEnd', 'o'], [22, 'ready', 'sine']],
    vel: [[0, 0], [3, 260], [7, 0]],
    hits: [{ f: 6, n: 3, seg: KOI_ELB, pad: 20, dmg: 34, stun: 21, bstun: 12, kb: [230, 0], stop: 5, h: 'mid', fx: 'koiSlap', sfx: 'koiSlap' }],
    ev: [[6, 'koiStrokeFx']],
    cancel: ['H', 'HF', 'HU', 'K', 'S', 'X'], cw: [6, 17],
  },
  // o ombro entra com o corpo inteiro atrás: a água que ele carrega estoura no rival
  H: {
    name: 'Ombro de Carpa', s: 12, a: 4, r: 20,
    anim: [[0, 'ready'], [6, { p: 'koiShoulderW', gh: 0.1 }, 'o'], [10, { p: 'koiShoulderW', hip: [-16, -72] }, 'sine'], [12, { p: 'koiShoulder', gh: 1 }, 'snap'], [16, 'koiShoulder'], [25, 'koiShoulderEnd', 'o'], [36, 'ready', 'sine']],
    vel: [[0, 0], [9, -50], [11, 460], [15, 140], [18, 0]],
    hits: [{ f: 12, n: 4, seg: [KOI_HEAD, ['neck', 'sh', 'eF']], pad: 27, dmg: 70, stun: 26, bstun: 17, kb: [440, 0], stop: 9, h: 'high', fx: 'koiHeavy', sfx: 'koiHeavy', big: 1 }],
    ev: [[6, 'koiFinFx'], [12, 'koiSplashFx']],
    cancel: ['S', 'X'], cw: [12, 30],
  },
  // a cabeçada de corrente: vai de cabeça como contra a correnteza; Dourada: o salto d'água bate mais uma vez, mais longe
  HF: {
    name: 'Cabeçada de Corrente', s: 13, a: 6, r: 20, lateHits: 6,
    anim: [[0, 'ready'], [8, { p: 'koiHeadW', gh: 0.2 }, 'o'], [11, { p: 'koiHeadW', hip: [-20, -56] }], [13, { p: 'koiHead', gh: 1 }, 'snap'], [19, 'koiHead'], [27, 'koiHeadEnd', 'o'], [39, 'ready', 'sine']],
    vel: [[0, 0], [10, 0], [12, 820], [18, 420], [22, 0]],
    hits: [
      { f: 13, n: 6, seg: [KOI_HEAD, KOI_SHOULDER], pad: 24, dmg: 72, stun: 28, bstun: 16, kb: [880, -150], stop: 9, wb: true, h: 'mid', fx: 'koiHeavy', sfx: 'koiRush', big: 1, chip: 4 },
      { f: 19, n: 5, box: [30, -150, 140 + KOI_LEAP_REACH, 120], dmg: KOI_LEAP_DMG, stun: 28, bstun: 10, kb: [300, -120], stop: 4, h: 'mid', fx: 'koiLeapHit', sfx: 'koiSplash', koiForm: 1 },
    ],
    ev: [[11, 'koiRushFx'], [13, 'koiSplashFx'], [19, 'koiLeapFx']],
    cancel: ['S', 'X'], cw: [13, 29],
  },
  // o rabo que sobe: agacha, a perna sobe atrás como a cauda e chega por cima — lança
  HU: {
    name: 'Rabo que Sobe', s: 10, a: 5, r: 21,
    anim: [[0, 'ready'], [5, { p: 'koiTailUpW', gh: 0.2 }, 'o'], [10, { p: 'koiTailUp', gh: 0.9 }, 'snap'], [13, 'koiTailTop'], [16, { p: 'koiTailTop', gh: 0.3 }], [26, { p: 'koiFall', gh: 0 }, 'o'], [36, 'ready', 'sine']],
    vel: [[0, 0], [5, 380], [10, 60], [12, 0]],
    hits: [{ f: 10, n: 5, seg: [KOI_HAND, KOI_LEG_HIP], pad: 24, dmg: 58, stun: 34, bstun: 14, kb: [50, -1080], stop: 7, h: 'mid', fx: 'koiTail', sfx: 'koiTail', big: 1, jp: 0 }],
    ev: [[5, 'koiFloorTouch'], [10, 'koiTailUpFx']],
    jc: true, cancel: ['S', 'X'], cw: [10, 26],
  },
  K: {
    name: 'Joelho Liso', s: 7, a: 4, r: 14,
    anim: [[0, 'ready'], [4, 'koiKneeW', 'o'], [7, { p: 'koiKnee', gh: 0.5 }, 'snap'], [11, 'koiKnee'], [16, { p: 'koiKneeEnd', gh: 0 }, 'o'], [25, 'ready', 'sine']],
    vel: [[0, 0], [3, 420], [8, 120], [10, 0]],
    hits: [{ f: 7, n: 4, seg: KOI_LEG_HIP, pad: 22, dmg: 50, stun: 18, bstun: 13, kb: [380, 0], stop: 6, h: 'mid', fx: 'koiSlap', sfx: 'koiSlap' }],
    ev: [[7, 'koiKickArc']],
    cancel: ['H', 'HF', 'HU', 'S', 'X'], cw: [7, 19],
  },
  KD: {
    name: 'Rasteira de Fundo', s: 8, a: 5, r: 17,
    anim: [[0, 'ready'], [4, 'koiSweepW', 'o'], [8, { p: 'koiSweep', gh: 0.6 }, 'snap'], [13, 'koiSweep'], [21, 'koiSweepW', 'o'], [30, 'ready', 'sine']],
    vel: [[0, 0], [4, 170], [9, 0]],
    hits: [{ f: 8, n: 5, seg: KOI_LEG, pad: 20, dmg: 50, stun: 20, bstun: 12, kb: [190, 0], kd: true, stop: 6, h: 'low', fx: 'koiTail', sfx: 'koiSweep' }],
    ev: [[8, 'koiSweepFx']],
    cancel: ['S', 'X'], cw: [8, 21],
  },
  JL: {
    name: 'Palma Molhada', s: 5, a: 4, r: 11, air: true, landLag: 4,
    anim: [[0, 'koiFall'], [3, 'koiAirPalmW', 'o'], [5, { p: 'koiAirPalm', gh: 0.6 }, 'snap'], [9, { p: 'koiAirPalm', gh: 0.3 }], [20, { p: 'koiFall', gh: 0 }, 'sine']],
    hits: [{ f: 5, n: 4, seg: KOI_HAND, pad: 22, dmg: 36, stun: 18, kb: [220, -180], akb: [200, -340], stop: 4, h: 'high', fx: 'koiSlap', sfx: 'koiSlap' }],
    ev: [[5, 'koiStrokeFx']],
    cancel: ['JK', 'JH', 'JS'], cw: [5, 16],
  },
  JK: {
    name: 'Cauda no Ar', s: 6, a: 6, r: 11, air: true, landLag: 5,
    anim: [[0, 'koiFall'], [3, 'koiAirTailW', 'o'], [6, { p: 'koiAirTail', gh: 0.7 }, 'snap'], [12, { p: 'koiAirTail', gh: 0.3 }], [23, { p: 'koiFall', gh: 0 }, 'sine']],
    hits: [{ f: 6, n: 6, seg: [KOI_LEG_HIP, KOI_HEEL], pad: 22, dmg: 44, stun: 20, kb: [320, -120], akb: [300, -320], stop: 5, h: 'high', fx: 'koiTail', sfx: 'koiTail' }],
    ev: [[6, 'koiKickArc']],
    cancel: ['JH', 'JS'], cw: [6, 18],
  },
  // de cima, a cabeça desce como martelo
  JH: {
    name: 'Martelo de Cabeça', s: 8, a: 8, r: 13, air: true, landLag: 9,
    anim: [[0, 'koiFall'], [4, { p: 'koiAirHeadW', gh: 0.2 }, 'o'], [8, { p: 'koiAirHead', gh: 0.9 }, 'snap'], [16, { p: 'koiAirHead', gh: 0.4 }], [29, { p: 'koiFall', gh: 0 }, 'sine']],
    impulse: [[8, 900, 160]],
    hits: [{ f: 8, n: 8, seg: [KOI_HEAD, KOI_HAND], pad: 26, dmg: 62, stun: 22, kb: [260, -220], akb: [180, 900], gb: true, stop: 8, h: 'high', fx: 'koiHeavy', sfx: 'koiHeavy', big: 1 }],
    ev: [[4, 'koiFinFx'], [8, 'koiSplashFx']],
  },
};
