// Pujithy, o Eremita — a LANTERNA, a VIGÍLIA e os golpes de base. Ficha: docs/travessia/ficha-pujithy.md.
//
// A lanterna (estado em F, prefixo pjt, reiniciado a cada round):
//  - NA MÃO (pjtMode 0): pende do gancho do cajado. A faixa de luz tem raio 90 em volta do x do próprio Pujithy.
//  - NO CHÃO (pjtMode 1): o ↓ especial (Luz no Caminho) a pousa no quadro 14, no x onde ele está. A faixa fixa tem
//    raio 185 e dura 240 quadros vivos (idade 0 no quadro em que pousa; na idade 240 volta sozinha para a mão).
//    Outro ↓ especial a recolhe no quadro 14, de qualquer distância. Interromper antes do 14 não muda nada. Se a
//    luz expira durante o recolhimento, a ação acaba sem plantar de novo. Nunca há duas lanternas.
//  - O tempo só anda nos quadros vivos (luta, sem pausa de impacto, clarão de supremo nem cinemática), uma vez por
//    quadro da partida.
//  - Fora da própria faixa FIXA ele anda a 88% (moveK por 2 quadros, renovado só enquanto a condição dura; uma
//    lentidão mais forte de outro efeito fica como está).
//  - Pousar não causa dano. A luz não é item, projétil nem parede.
//
// A Vigília (← especial, SB) congela a janela no começo. A decisão usa o último histórico completo dos dois
// (histAt(F, 0) e histAt(O, 0)), que é o mesmo nos dois slots. Com os dois dentro da faixa (bordas inclusivas, no chão
// e no ar), sai a versão longa SB~L: janela de 5 a 12. Senão sai a curta SB: janela de 5 a 7. Sem histórico, a janela
// é curta. Errar deixa 20 quadros de recuperação depois do fechamento.
//
// O contato corpo a corpo bloqueável dentro da janela vira a resposta oculta SB~R. É uma varrida de 55 no lugar
// (counterStay). Sai uma só por ação, e vale também para o contato inicial de um supremo de perto: o contra-golpe
// vem antes da cinemática em resolveContact. Projétil e golpe unblock (os agarrões) passam pela Vigília.
//
// Variantes: a intenção fica registrada no onStart. A troca de F.mv e o playAnim acontecem uma vez por ação no
// afterState. As versões são pré-compiladas e nenhum objeto compartilhado é editado.
'use strict';

const PJT_R_HAND = 90, PJT_R_FIXED = 185, PJT_LIFE = 240, PJT_SET_F = 14, PJT_WARN = 210, PJT_SLOW = 0.88;
const PJT_HAND = 0, PJT_FLOOR = 1;
const PJT_IN_NONE = 0, PJT_IN_PLACE = 1, PJT_IN_RECALL = 2;

// juntas dos golpes
const PJT_STAFF = ['butt', 'tip'];
const PJT_STAFF_F = ['hF', 'tip'];
const PJT_ARM_B = ['sh', 'eB', 'hB'];
const PJT_LEG = ['hip', 'kF', 'fF'];
const PJT_LEG_B = ['hip', 'kB', 'fB'];
const PJT_KNEE = ['hip', 'kF'];
const PJT_TRUNK = ['hip', 'neck'];

const pjtLim = () => ARENA.half - ARENA.wallPad;
const pjtLive = M => M.phase === 'fight' && !M.cine && !M.freeze;
// o rival como estava no fim do quadro anterior (igual para os dois slots)
const pjtFoe = O => histAt(O, 0) || O;
// o lado de um empate (com d = 0 fica o lado de antes: o sgn do motor daria sempre a direita, que no espelho é o outro lado)
const pjtSide = (d, fb) => (d > 0 ? 1 : d < 0 ? -1 : fb);

// ---------- estado ----------
function pjtInit(M, F) {
  if (F.pjtRound === M.round) return;
  F.pjtRound = M.round;
  F.pjtMode = PJT_HAND; F.pjtCx = 0; F.pjtAge = 0; F.pjtTickF = -1;
  F.pjtIntent = PJT_IN_NONE; F.pjtSwapAt = -1; F.pjtAsk = null; F.pjtLong = 0; F.pjtWatchAt = -1;
  // contadores da partida (o relatório separa colocações, Vigílias longas iniciadas e respostas confirmadas)
  F.pjtPlaces = 0; F.pjtRecalls = 0; F.pjtLongs = 0; F.pjtShorts = 0; F.pjtCounters = 0; F.pjtAnswers = 0;
}
// a faixa de luz atual: [centro, raio]
function pjtZone(F) {
  return F.pjtMode === PJT_FLOOR ? [F.pjtCx, PJT_R_FIXED] : [F.x, PJT_R_HAND];
}
const pjtInside = (x, z) => Math.abs(x - z[0]) <= z[1];
// a janela da Vigília (1 longa, 0 curta), decidida pelo histórico completo do quadro anterior
function pjtWindowFor(M, F, O) {
  const Qf = histAt(F, 0), Qo = histAt(O, 0);
  if (!Qf || !Qo) return 0;
  const z = F.pjtMode === PJT_FLOOR ? [F.pjtCx, PJT_R_FIXED] : [Qf.x, PJT_R_HAND];
  return pjtInside(Qf.x, z) && pjtInside(Qo.x, z) ? 1 : 0;
}
// pousa a lanterna num ponto (o quadro 14 do ↓ especial; os testes e o modo treino usam direto)
function pjtPlaceAt(M, F, x) {
  pjtInit(M, F);
  F.pjtMode = PJT_FLOOR;
  F.pjtCx = clamp(x, -pjtLim(), pjtLim());
  F.pjtAge = 0;
}
// a lanterna volta para a mão (recolhida ou expirada); o centro antigo fica para a vista desenhar a volta
function pjtBackToHand(M, F, why) {
  F.pjtMode = PJT_HAND; F.pjtAge = 0;
  emit(M, why === 'expire' ? 'pjtExpire' : 'pjtRecall', F, { x: F.pjtCx, why });
}

// ---------- passo por quadro ----------
function pjtOnTick(M, F) {
  pjtInit(M, F);
  if (pjtLive(M) && F.pjtTickF !== M.frame) {
    F.pjtTickF = M.frame;
    if (F.pjtMode === PJT_FLOOR) {
      F.pjtAge++;
      if (F.pjtAge === PJT_WARN) emit(M, 'pjtWarn', F, { x: F.pjtCx, left: PJT_LIFE - PJT_WARN });
      if (F.pjtAge >= PJT_LIFE) pjtBackToHand(M, F, 'expire');
    }
  }
  // fora da própria faixa fixa: anda a 88%. Vale o mais forte: uma lentidão mais forte que ainda vale (de efeito de
  // fora, moveT ≥ 3, ou do passo próprio do rival, como a água da Iara) fica como está; a mais fraca de fora só tem o
  // moveK baixado (o prazo dela fica); sem nada, o próprio passo se escreve com moveT 2 (renovado só durante a condição)
  if (F.pjtMode === PJT_FLOOR && !pjtInside(F.x, [F.pjtCx, PJT_R_FIXED])) {
    const stronger = F.moveT > 0 && F.moveK < PJT_SLOW - 1e-9;
    if (!stronger) { if (F.moveT <= 2) { F.moveK = PJT_SLOW; F.moveT = 2; } else F.moveK = PJT_SLOW; }
  }
}
// a intenção de cada ação, no quadro em que ela começa
function pjtOnStart(M, F, O, id) {
  pjtInit(M, F);
  F.pjtAsk = id;
  if (id === 'SD') F.pjtIntent = F.pjtMode === PJT_FLOOR ? PJT_IN_RECALL : PJT_IN_PLACE;
  else if (id === 'SD~R') F.pjtIntent = PJT_IN_RECALL;
  if (id === 'SB') {
    F.pjtLong = pjtWindowFor(M, F, O);
    F.pjtWatchAt = M.frame;
    if (F.pjtLong) F.pjtLongs++; else F.pjtShorts++;
    const z = pjtZone(F);
    emit(M, 'pjtWatch', F, { long: !!F.pjtLong, cx: F.pjtMode === PJT_FLOOR ? z[0] : F.x, r: z[1], fixed: F.pjtMode === PJT_FLOOR });
  } else if (id === 'SB~L') F.pjtLong = 1;
  if (id === 'SB~R') { F.pjtCounters++; emit(M, 'pjtCounter', F, { target: O.slot, long: !!F.pjtLong }); }
}
// a troca pela versão (recolher, janela longa) uma vez por ação, no quadro em que o golpe começa
function pjtAfterState(M, F) {
  if (F.pjtRound !== M.round || F.st !== 'attack' || !F.mv || F.pjtSwapAt === F.mvAt) return;
  F.pjtSwapAt = F.mvAt;
  let vid = F.mv;
  if (F.mv === 'SD' && F.pjtIntent === PJT_IN_RECALL) vid = 'SD~R';
  else if (F.mv === 'SB' && F.pjtLong) vid = 'SB~L';
  if (vid === F.mv) return;
  const mv = charOf(F).moves[vid];
  if (!mv) return;
  F.mv = vid;
  playAnim(F, mv.animId);
}
// reação própria do rival (a perna levada, o peito empurrado) e a resposta confirmada da Vigília
function pjtOnContact(M, A, D, r, h, p, P) {
  if (P || r !== 'hit') return;
  if (h.react && D.hp > 0 && (D.st === 'juggle' || D.st === 'hitstun')) playAnim(D, h.react);
  if (A.mv !== 'SB~R') return;
  A.pjtAnswers++;
  emit(M, 'pjtAnswer', A, { target: D.slot, px: p[0], py: p[1], long: !!A.pjtLong });
}
// o roteiro do ↓ especial: pousa (ou recolhe) no quadro 14
function pjtSetScript(M, F, O, f) {
  if (f !== PJT_SET_F) return;
  F.pjtIntent = PJT_IN_NONE;
  if (F.pjtMode === PJT_FLOOR) return;
  pjtPlaceAt(M, F, F.x);
  F.pjtPlaces++;
  emit(M, 'pjtPlace', F, { x: F.pjtCx });
}
function pjtRecallScript(M, F, O, f) {
  if (f !== PJT_SET_F) return;
  F.pjtIntent = PJT_IN_NONE;
  if (F.pjtMode === PJT_FLOOR) { F.pjtRecalls++; pjtBackToHand(M, F, 'recall'); return; }
  // a luz já tinha voltado sozinha: o recolhimento termina sem plantar
  emit(M, 'pjtRecallVoid', F, { x: F.pjtCx });
  F.mf = charOf(F).moves[F.mv].total - 2;
}

Object.assign(PJT_DEF, {
  onTick: pjtOnTick, onStart: pjtOnStart, afterState: pjtAfterState, onContact: pjtOnContact,
});

// ---------- ajudas de roteiro (simétricas nos slots: a base é sempre o fim do quadro anterior) ----------
function pjtGoTo(F, tx, ty) {
  const lim = pjtLim();
  tx = clamp(tx, -lim, lim); ty = Math.min(0, ty);
  F.vx = (tx - F.x) / DT;
  F.vy = (ty - F.y) / DT - statsOf(F).gravity * F.grav * DT;
}
// segura o rival num ponto do mundo (atordoado, sem deslizar)
function pjtHoldAt(O, x, y, k, anim) {
  const Q = pjtFoe(O);
  if (O.st === 'hitstun') { setState(O, 'juggle'); O.stunT = 12; }
  O.x = lerp(Q.x, clamp(x, -pjtLim(), pjtLim()), k); O.y = Math.min(-2, lerp(Q.y, y, k));
  O.vx = 0; O.grav = 1; O.noPush = 1;
  // parado no ar no fim do quadro nos dois slots: se o rival ainda vai dar o passo dele (slot 1), a velocidade já
  // desconta a gravidade que o integrate soma; se ele já deu (slot 0), fica parado
  O.vy = O.slot === 1 ? -statsOf(O).gravity * (O.st === 'juggle' ? 0.92 + O.juggle * 0.045 : 1) * DT : 0;
  O.stunT = Math.max(O.stunT, O.sf + 8);
  if (anim && O.anim !== anim) playAnim(O, anim);
}
const PJT_HELD_ST = new Set(['hitstun', 'juggle']);
// o primeiro acerto do golpe entrou e o rival ainda está atordoado
const pjtCanHold = (F, O) => (F.hitMask & 1) && PJT_HELD_ST.has(O.st) && O.hp > 0 && F.connected && F.confirmed;
// segura o rival de pé onde está enquanto o eremita trabalha em volta dele
function pjtPin(M, F, O, f, f0, f1, anim) {
  if (f < f0 || f > f1 || !pjtCanHold(F, O)) return false;
  const Q = pjtFoe(O);
  if (Q.y < -2) { pjtHoldAt(O, Q.x, Q.y, 0.4, 'airHit'); return true; }
  O.x = Q.x; O.vx = 0; O.noPush = 1;
  O.stunT = Math.max(O.stunT, O.sf + 8);
  if (anim && O.anim !== anim) playAnim(O, anim);
  if (f === f1) O.noPush = 0;
  return true;
}
// leva o rival junto, à frente, a `gap`
function pjtCarryAhead(F, O, gap, k) {
  O.x = lerp(pjtFoe(O).x, clamp(F.x + F.face * gap, -pjtLim(), pjtLim()), k);
  O.vx = 0; O.noPush = 1;
  O.stunT = Math.max(O.stunT, O.sf + 8);
}

// ---------- poses dos golpes de base ----------
Object.assign(PJT_DEF.poses, pjtPoses({
  // nó dos dedos: a mão de trás (a livre) recolhe no peito e sai reta por cima do cajado
  pjtJabW: { hip: [-4, -84], ln: 2, hd: 4, hF: [30, 24], hB: [8, -4], fF: [32, 0], fB: [-30, 0] },
  pjtJab: { hip: [8, -82], ln: 16, hd: -4, hF: [26, 30], hB: [64, -6], fF: [42, 0], fB: [-30, 0] },
  pjtJabEnd: { hip: [4, -84], ln: 10, hd: 2, hF: [28, 26], hB: [40, 10], fF: [38, 0], fB: [-30, 0] },
  // palma da encosta: a palma aberta empurra de baixo para cima, o peso no pé da frente
  pjtPalmW: { hip: [-8, -82], ln: -4, hd: 6, hF: [30, 22], hB: [-12, 14], fF: [34, 0], fB: [-32, 0] },
  pjtPalm: { hip: [18, -78], ln: 22, hd: -6, hF: [22, 32], hB: [64, -2], fF: [54, 0], fB: [-30, -4] },
  // cajado que desce: as duas mãos erguem o cedro por trás da cabeça e o trazem de cima, o gancho na frente
  pjtOverW: { hip: [-8, -86], ln: -10, hd: 4, hF: [24, -40], hB: [6, -30], fF: [30, 0], fB: [-34, 0], sa: -140, sg: 60, sb: 22 },
  pjtOver: { hip: [18, -74], ln: 26, hd: -8, hF: [52, 4], hB: [36, 14], fF: [58, 0], fB: [-34, -4], sa: 12, sg: 44, sb: 16 },
  pjtOverEnd: { hip: [12, -76], ln: 18, hd: -4, hF: [44, 18], hB: [28, 22], fF: [54, 0], fB: [-34, 0], sa: 26, sg: 52, sb: 18 },
  // estocada do peregrino: o cedro deitado recua até o quadril e sai reto, a mão de trás empurrando a base
  pjtThrustW: { hip: [-10, -80], ln: -6, hd: 4, hF: [10, 20], hB: [-14, 22], fF: [34, 0], fB: [-36, 0], sa: -4, sg: 40, sb: 6 },
  pjtThrust: { hip: [22, -74], ln: 24, hd: -8, hF: [62, 4], hB: [42, 12], fF: [64, 0], fB: [-36, -2], sa: -2, sg: 24, sb: 4 },
  pjtThrustEnd: { hip: [16, -76], ln: 16, hd: -4, hF: [50, 10], hB: [28, 16], fF: [60, 0], fB: [-36, 0], sa: 4, sg: 34, sb: 8 },
  // ponta ao céu: o gancho sai rente ao chão e sobe pela frente até apontar para cima
  pjtSkyW: { hip: [-6, -64], ln: 18, hd: -2, hF: [40, 30], hB: [20, 36], fF: [40, 0], fB: [-34, 0], sa: 22, sg: 50, sb: 20 },
  pjtSkyMid: { hip: [8, -80], ln: 8, hd: -10, hF: [48, -6], hB: [28, 8], fF: [44, 0], fB: [-32, 0], sa: -34, sg: 48, sb: 20 },
  pjtSky: { hip: [10, -92], ln: -8, hd: -18, hF: [30, -46], hB: [18, -20], fF: [34, 0], fB: [-28, -6], sa: -100, sg: 56, sb: 24 },
  pjtSkyEnd: { hip: [4, -86], ln: -2, hd: -8, hF: [30, -26], hB: [14, -4], fF: [32, 0], fB: [-28, 0], sa: -96, sg: 84 },
  // toque de sandália: o joelho sobe e o pé estala para a frente (o cajado segura o equilíbrio)
  pjtKickW: { hip: [-4, -86], ln: -4, hd: 4, hF: [30, 20], hB: [10, 30], fF: [12, -30], fB: [-26, 0], sa: -84, sg: 104 },
  pjtKick: { hip: [-2, -88], ln: -16, hd: 6, hF: [30, 16], hB: [-18, 20], fF: [86, -50], fB: [-20, 0], sa: -88, sg: 104 },
  pjtKickEnd: { hip: [2, -86], ln: -4, hd: 2, hF: [30, 22], hB: [0, 34], fF: [40, -10], fB: [-24, 0] },
  // raiz do bambu: agacha apoiado no cajado e varre rente com o pé da frente
  pjtSweepKW: { hip: [-6, -62], ln: 24, hd: -4, hF: [40, 30], hB: [-10, 30], fF: [30, -4], fB: [-36, 0], sa: -70, sg: 68 },
  pjtSweepK: { hip: [8, -48], ln: 30, hd: -8, hF: [44, 34], hB: [-16, 34], fF: [96, -6], fB: [-40, 0], sa: -64, sg: 52 },
  // ---- no ar ----
  pjtAirChopW: { hip: [0, -90], ln: -6, hd: 0, hF: [30, -10], hB: [0, -40], fF: [20, -36], fB: [-12, -22], sa: -70, sg: 96 },
  pjtAirChop: { hip: [0, -88], ln: 18, hd: -8, hF: [30, 0], hB: [60, 22], fF: [22, -34], fB: [-14, -20], sa: -60, sg: 96 },
  pjtAirKneeW: { hip: [0, -90], ln: 0, hd: 2, hF: [32, -4], hB: [-20, 12], fF: [10, -40], fB: [-16, -24], sa: -60, sg: 90 },
  pjtAirKnee: { hip: [0, -90], ln: 14, hd: -6, hF: [36, -6], hB: [-24, 10], fF: [34, -58], fB: [-16, -24], sa: -40, sg: 80 },
  pjtAirOverW: { hip: [0, -92], ln: -12, hd: 6, hF: [22, -40], hB: [6, -32], fF: [18, -36], fB: [-14, -22], sa: -150, sg: 60, sb: 22 },
  pjtAirOver: { hip: [0, -88], ln: 26, hd: -10, hF: [50, 14], hB: [34, 22], fF: [24, -30], fB: [-16, -16], sa: 40, sg: 44, sb: 16 },
}));

MOVES.pujithy = {
  L1: {
    name: 'Nó dos Dedos', s: 5, a: 3, r: 11,
    anim: [[0, 'ready'], [2, 'pjtJabW', 'o'], [5, { p: 'pjtJab', gh: 0.3 }, 'snap'], [8, 'pjtJab'], [12, 'pjtJabEnd', 'o'], [19, 'ready', 'sine']],
    vel: [[0, 0], [2, 240], [6, 0]],
    hits: [{ f: 5, n: 3, seg: PJT_ARM_B, pad: 18, dmg: 30, stun: 18, bstun: 11, kb: [200, 0], stop: 5, h: 'mid', fx: 'pjtKnuckle', sfx: 'pjtKnuckle' }],
    ev: [[2, 'pjtStepFx'], [5, 'pjtHandFx']],
    cancel: ['L2', 'K', 'HF', 'HU', 'S', 'X'], cw: [5, 16],
  },
  L2: {
    name: 'Palma da Encosta', s: 6, a: 3, r: 13,
    anim: [[0, 'pjtJab'], [3, { p: 'pjtPalmW', gh: 0.2 }, 'o'], [6, { p: 'pjtPalm', gh: 0.5 }, 'snap'], [9, 'pjtPalm'], [14, 'pjtJabEnd', 'o'], [22, 'ready', 'sine']],
    vel: [[0, 0], [3, 280], [7, 0]],
    hits: [{ f: 6, n: 3, seg: PJT_ARM_B, pad: 20, dmg: 32, stun: 21, bstun: 12, kb: [240, 0], stop: 5, h: 'mid', fx: 'pjtPalm', sfx: 'pjtPalm' }],
    ev: [[3, 'pjtStepFx'], [6, 'pjtHandFx']],
    cancel: ['H', 'HF', 'HU', 'K', 'S', 'X'], cw: [6, 17],
  },
  // o cajado que desce: as duas mãos trazem o cedro de trás da cabeça; o gancho cai na frente
  H: {
    name: 'Cajado que Desce', s: 14, a: 4, r: 20,
    anim: [[0, 'ready'], [7, { p: 'pjtOverW', gh: 0.1 }, 'o'], [12, { p: 'pjtOverW', hip: [-12, -88] }, 'sine'], [14, { p: 'pjtOver', gh: 0.9 }, 'snap'], [18, 'pjtOver'], [27, 'pjtOverEnd', 'o'], [38, 'ready', 'sine']],
    vel: [[0, 0], [11, -20], [13, 360], [17, 80], [20, 0]],
    hits: [{ f: 14, n: 4, seg: PJT_STAFF, pad: 18, dmg: 74, stun: 26, bstun: 17, kb: [460, 0], stop: 9, h: 'mid', fx: 'pjtStaffBig', sfx: 'pjtWoodHeavy', big: 1, chip: 5 }],
    ev: [[7, 'pjtLiftFx'], [14, 'pjtStaffFx']],
    cancel: ['S', 'X'], cw: [14, 32],
  },
  // estocada do peregrino: o cutucão longo do plano (o cedro deitado sai reto)
  HF: {
    name: 'Estocada do Peregrino', s: 13, a: 4, r: 20,
    anim: [[0, 'ready'], [6, { p: 'pjtThrustW', gh: 0.1 }, 'o'], [11, { p: 'pjtThrustW', hip: [-14, -78] }, 'sine'], [13, { p: 'pjtThrust', gh: 0.9 }, 'snap'], [17, 'pjtThrust'], [26, 'pjtThrustEnd', 'o'], [37, 'ready', 'sine']],
    vel: [[0, 0], [10, -40], [12, 520], [16, 120], [19, 0]],
    hits: [{ f: 13, n: 4, seg: PJT_STAFF, pad: 16, dmg: 70, stun: 26, bstun: 16, kb: [620, 0], stop: 8, h: 'mid', fx: 'pjtStaff', sfx: 'pjtWood', big: 1, chip: 4 }],
    ev: [[6, 'pjtDrawFx'], [13, 'pjtThrustFx']],
    cancel: ['S', 'X'], cw: [13, 30],
  },
  // ponta ao céu: o gancho sobe rente pela frente — antiaéreo e lançador
  HU: {
    name: 'Ponta ao Céu', s: 11, a: 5, r: 21,
    anim: [[0, 'ready'], [6, { p: 'pjtSkyW', gh: 0.2 }, 'o'], [11, { p: 'pjtSkyMid', gh: 0.8 }, 'snap'], [14, { p: 'pjtSky', gh: 0.6 }, 'o'], [17, { p: 'pjtSky', gh: 0.2 }], [27, { p: 'pjtSkyEnd', gh: 0 }, 'o'], [37, 'ready', 'sine']],
    vel: [[0, 0], [5, 260], [11, 60], [13, 0]],
    hits: [{ f: 11, n: 5, seg: PJT_STAFF, pad: 20, dmg: 60, stun: 34, bstun: 14, kb: [60, -1040], akb: [60, -1000], stop: 8, h: 'mid', fx: 'pjtUp', sfx: 'pjtWood', big: 1, jp: 0 }],
    ev: [[6, 'pjtDrawFx'], [11, 'pjtSkyFx']],
    jc: true, cancel: ['S', 'X'], cw: [11, 27],
  },
  K: {
    name: 'Toque de Sandália', s: 7, a: 4, r: 14,
    anim: [[0, 'ready'], [3, 'pjtKickW', 'o'], [7, { p: 'pjtKick', gh: 0.4 }, 'o'], [11, 'pjtKick'], [16, { p: 'pjtKickEnd', gh: 0 }, 'o'], [25, 'ready', 'sine']],
    vel: [[0, 0], [3, 300], [7, 80], [9, 0]],
    hits: [{ f: 7, n: 4, seg: PJT_LEG, pad: 22, dmg: 46, stun: 19, bstun: 13, kb: [380, 0], stop: 6, h: 'mid', fx: 'pjtKick', sfx: 'pjtSandal' }],
    ev: [[3, 'pjtStepFx'], [7, 'pjtFootFx']],
    cancel: ['H', 'HF', 'HU', 'S', 'X'], cw: [7, 19],
  },
  KD: {
    name: 'Raiz do Bambu', s: 9, a: 5, r: 17,
    anim: [[0, 'ready'], [4, 'pjtSweepKW', 'o'], [9, { p: 'pjtSweepK', gh: 0.5 }, 'snap'], [14, 'pjtSweepK'], [22, 'pjtSweepKW', 'o'], [31, 'ready', 'sine']],
    vel: [[0, 0], [4, 180], [9, 0]],
    hits: [{ f: 9, n: 5, seg: PJT_LEG, pad: 22, dmg: 46, stun: 20, bstun: 12, kb: [200, 0], kd: true, stop: 6, h: 'low', fx: 'pjtSweep', sfx: 'pjtSweep' }],
    ev: [[4, 'pjtDustFx'], [9, 'pjtLeafFx']],
    cancel: ['S', 'X'], cw: [9, 22],
  },
  JL: {
    name: 'Mão que Desce', s: 5, a: 4, r: 11, air: true, landLag: 5,
    anim: [[0, 'pjtFall'], [3, 'pjtAirChopW', 'o'], [5, { p: 'pjtAirChop', gh: 0.5 }, 'snap'], [9, { p: 'pjtAirChop', gh: 0.2 }], [20, { p: 'pjtFall', gh: 0 }, 'sine']],
    hits: [{ f: 5, n: 4, seg: PJT_ARM_B, pad: 22, dmg: 32, stun: 18, kb: [220, -180], akb: [200, -320], stop: 5, h: 'high', fx: 'pjtKnuckle', sfx: 'pjtKnuckle' }],
    ev: [[5, 'pjtHandFx']],
    cancel: ['JK', 'JH', 'JS'], cw: [5, 16],
  },
  JK: {
    name: 'Joelho do Monte', s: 6, a: 5, r: 12, air: true, landLag: 5,
    anim: [[0, 'pjtFall'], [3, 'pjtAirKneeW', 'o'], [6, { p: 'pjtAirKnee', gh: 0.6 }, 'snap'], [11, { p: 'pjtAirKnee', gh: 0.2 }], [23, { p: 'pjtFall', gh: 0 }, 'sine']],
    hits: [{ f: 6, n: 5, seg: [PJT_KNEE, PJT_LEG], pad: 26, dmg: 44, stun: 20, kb: [320, -120], akb: [300, -320], stop: 6, h: 'high', fx: 'pjtKick', sfx: 'pjtSandal' }],
    ev: [[6, 'pjtFootFx']],
    cancel: ['JH', 'JS'], cw: [6, 17],
  },
  // o cajado no ar: de trás da cabeça para baixo, à frente — crava o rival no chão
  JH: {
    name: 'Cajado no Ar', s: 9, a: 7, r: 13, air: true, landLag: 9,
    anim: [[0, 'pjtFall'], [4, { p: 'pjtAirOverW', gh: 0.2 }, 'o'], [9, { p: 'pjtAirOver', gh: 0.9 }, 'snap'], [16, { p: 'pjtAirOver', gh: 0.4 }], [29, { p: 'pjtFall', gh: 0 }, 'sine']],
    impulse: [[9, 600, 120]],
    hits: [{ f: 9, n: 7, seg: PJT_STAFF, pad: 20, dmg: 60, stun: 22, kb: [240, -200], akb: [200, 820], gb: true, stop: 8, h: 'high', fx: 'pjtStaffBig', sfx: 'pjtWoodHeavy', big: 1 }],
    ev: [[4, 'pjtLiftFx'], [9, 'pjtStaffFx']],
  },
};
