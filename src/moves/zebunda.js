// Golpes do Zé Bunda (dados) — a mecânica DISPARADA DE CERDAS e a base: o tapa de casco, o tapa torto, o pilão de
// cocho, a ombrada de feira, o gancho de pernil, a patada, a rasteira de lama e os aéreos. Os outros ficam em
// zebunda-plus.js (direções, aéreos de ↓ e o combo neutro), zebunda-special.js (especiais, supremo, agarrão e IA),
// zebunda-combos.js (etapas 2 e combos fluidos) e zebunda-extra.js (o cadastro).
//
// MECÂNICA DE ASSINATURA — DISPARADA DE CERDAS (`SF`, ficha §3). Tudo é estado da simulação, no próprio lutador, com o
// prefixo `zbn`; cada corrida é uma ação (F.zbnAt = F.mvAt) e nada passa de uma para a outra:
//  - Preparo de 10 quadros com a direção travada no início (F.zbnDir); ativo de 20 quadros a 900 u/s (15 u por
//    quadro livre); recuperação de 22. O avanço conta do primeiro quadro ativo (F.zbnX0) pelo deslocamento efetivo no
//    sentido travado: empurrado por um corpo ou parado num obstáculo, não soma.
//  - CURTA antes de 120 u (48 de dano); LONGA a partir de 120 u inclusive (72, derruba) e, enquanto avança, ARMADURA
//    para um único impacto comum: o motor reatribui armorT a cada quadro de ataque, então o afterState a define pela
//    regra (e nunca depois de gasta) e o absorbHit a confere no instante do contato. onDefend com `armor` gasta.
//  - O primeiro contato (acerto, guarda, aparo, armadura rival, contra-golpe ou barreira que avisa com `connected`)
//    encerra o avanço: o golpe pula para a recuperação. A barreira que absorve calada não conta nada e a corrida segue.
//  - ERRO NA PAREDE: no onTick do quadro seguinte, se a corrida ainda está ativa, sem contato, e o javali está na borda
//    real (ARENA.half − ARENA.wallPad) do lado para onde corre, fica tonto 36 quadros (estado `parried` do motor, sem
//    dano). Contato no mesmo quadro vence. Rival encurralado, parede mágica, cenário e a separação máxima não chegam à
//    borda real. Interrupção, KO, fim da ação e troca de round limpam tudo.
'use strict';

const ZBN_SF = { s: 10, a: 20, r: 22, v: 900, long: 120, tonto: 36 };
const ZBN_EPS = 1e-6;
// o acerto longo (o curto é o próprio golpe compilado)
const ZBN_SF_LONG = { dmg: 72, stun: 30, kb: [560, 0], akb: [520, -420], kd: true, stop: 10, big: 2, fx: 'zbnGore', sfx: 'zbnRam', chip: 8, g: 40 };

// linhas de juntas dos acertos
const ZBN_ARM_F = ['sh', 'eF', 'hF'];
const ZBN_ARM_B = ['sh', 'eB', 'hB'];
const ZBN_LEG = ['kF', 'fF'];
const ZBN_LEG_HIP = ['hip', 'kF', 'fF'];
const ZBN_HEEL = ['hip', 'kB', 'fB'];
const ZBN_KNEE = ['hip', 'kF'];
const ZBN_BODY = ['hip', 'chest', 'neck', 'sh'];
const ZBN_HEAD = ['neck', 'head'];

const zbnLim = () => ARENA.half - ARENA.wallPad;
// o rival como estava no fim do quadro anterior (igual para os dois slots)
const zbnFoe = O => histAt(O, 0) || O;
// o lado de um empate: com d exatamente 0 fica o lado de antes
const zbnSide = (d, fb) => (d > 0 ? 1 : d < 0 ? -1 : fb);

// ---------- estado da corrida ----------
function zbnClear(F) {
  F.zbnAt = -1; F.zbnDir = 0; F.zbnX0 = 0; F.zbnAct = 0; F.zbnLong = 0;
  F.zbnArmorSpent = 0; F.zbnHit = 0; F.zbnHitAt = -1; F.zbnRun = 0;
}
function zbnInit(M, F) {
  if (F.zbnRound === M.round && F.zbnAt !== undefined) return;
  F.zbnRound = M.round;
  zbnClear(F);
}
// a Disparada desta ação está em curso
const zbnInSF = F => F.st === 'attack' && F.mv === 'SF' && F.zbnAt === F.mvAt && F.zbnAt !== undefined;
const zbnActive = F => zbnInSF(F) && F.mf >= ZBN_SF.s && F.mf < ZBN_SF.s + ZBN_SF.a;
// avanço efetivo no sentido travado desde o primeiro quadro ativo
const zbnProgress = F => (F.zbnAct ? Math.max(0, (F.x - F.zbnX0) * F.zbnDir) : 0);
const zbnLongNow = F => !!F.zbnLong || zbnProgress(F) >= ZBN_SF.long - ZBN_EPS;
// houve contato num quadro anterior (o contato deste mesmo quadro não tira a armadura de quem troca golpe: o resultado
// fica igual nos dois slots, seja qual for a ordem do combatStep)
const zbnTouched = (M, F) => !!F.zbnHit && (!M || F.zbnHitAt < M.frame);
// a armadura vale agora: corrida ativa, longa, sem contato e ainda não gasta
function zbnArmorNow(F, M) {
  if (!zbnActive(F) || F.zbnArmorSpent || zbnTouched(M, F)) return false;
  if (M && M.phase !== 'fight') return false;
  return zbnLongNow(F);
}

// ---------- passo por quadro ----------
function zbnTromba(M, F) {
  const dir = F.zbnDir;
  zbnClear(F);
  F.mv = null; F.vx = 0; F.armorT = 0;
  F.stunT = ZBN_SF.tonto;
  go(F, 'parried', 'zbnTonto');
  emit(M, 'zbnTromba', F, { dir, t: ZBN_SF.tonto });
}
function zbnOnTick(M, F) {
  zbnInit(M, F);
  if (!zbnInSF(F)) { if (F.zbnAt !== -1) zbnClear(F); return; }
  const f = F.mf;
  if (f < ZBN_SF.s || f >= ZBN_SF.s + ZBN_SF.a || !F.zbnAct) return;
  // o contato de uma barreira que avisa (connected sem onContact) também encerra o avanço
  if (!F.zbnHit && F.connected) { F.zbnHit = 1; F.zbnHitAt = M.frame - 1; }
  // o limiar vem antes do contato: a corrida que encosta no quadro em que cruza 120 u também eriça (sem armadura,
  // que o contato já encerrou)
  if (!F.zbnLong && zbnProgress(F) >= ZBN_SF.long - ZBN_EPS) {
    F.zbnLong = 1;
    emit(M, 'zbnFirme', F, { dir: F.zbnDir, armor: F.zbnArmorSpent || F.zbnHit ? 0 : 1 });
  }
  if (F.zbnHit) { if (F.mf < ZBN_SF.s + ZBN_SF.a - 1) F.mf = ZBN_SF.s + ZBN_SF.a - 1; return; }
  if (M.phase === 'fight' && F.x * F.zbnDir >= zbnLim() - 0.5) { zbnTromba(M, F); return; }
}
function zbnOnStart(M, F, O, id) {
  zbnInit(M, F);
  if (id !== 'SF') return;
  zbnClear(F);
  F.zbnAt = F.mvAt; F.zbnDir = F.face;
  emit(M, 'zbnInicio', F, { dir: F.face });
}
// a velocidade e a armadura da corrida (depois do estado, antes do integrate)
function zbnAfterState(M, F) {
  if (!zbnInSF(F)) return;
  const f = F.mf, end = ZBN_SF.s + ZBN_SF.a;
  F.face = F.zbnDir;
  if (f < ZBN_SF.s) { F.vx = 0; F.armorT = 0; return; }
  if (f < end) {
    if (!F.zbnAct) { F.zbnAct = 1; F.zbnX0 = F.x; }
    if (!F.zbnHit && !F.connected) { F.vx = F.zbnDir * ZBN_SF.v; F.zbnRun = 1; }
    // a previsão do fim deste quadro (o integrate ainda vai somar vx·DT); o absorbHit confere na hora do contato
    const ahead = F.zbnLong || ((F.x + F.vx * DT - F.zbnX0) * F.zbnDir) >= ZBN_SF.long - ZBN_EPS;
    F.armorT = !F.zbnArmorSpent && !zbnTouched(M, F) && !F.connected && ahead && M.phase === 'fight' ? 1 : 0;
    return;
  }
  F.armorT = 0;
  // erro sem parede: freia com os dois pés
  if (f === end && F.zbnRun && !F.zbnHit && !F.connected) F.vx = 0;
}
// a distância na hora do contato decide o dano
function zbnModHit(M, A, D, h, p, P) {
  if (P || !h.zbnSF || !zbnInSF(A)) return h;
  return zbnLongNow(A) ? Object.assign({}, h, ZBN_SF_LONG, { zbnLong: 1 }) : h;
}
function zbnOnContact(M, A, D, r, h, p, P) {
  if (P || !zbnInSF(A)) return;
  if (A.mf >= ZBN_SF.s && A.mf < ZBN_SF.s + ZBN_SF.a && !A.zbnHit) {
    // o salto para a recuperação fica para o onTick do quadro seguinte (depois da pausa de impacto): assim, na troca de
    // Disparadas, os dois javalis guardam o mesmo quadro de golpe seja qual for o slot que o combatStep aplicou antes
    A.zbnHit = 1; A.zbnHitAt = M.frame;
    // o contato no quadro em que cruza 120 u: o onTick desse quadro ainda viu menos de 120 u, então o FIRME (estalo e
    // crina) sai aqui, junto do acerto e antes dele, e não depois da pausa de impacto; armadura não há mais
    if (h.zbnLong && !A.zbnLong) { A.zbnLong = 1; emit(M, 'zbnFirme', A, { dir: A.zbnDir, armor: 0 }); }
    if (r === 'hit' && h.zbnLong) emit(M, 'zbnLonga', A, { target: D.slot, px: p[0], py: p[1] });
  }
}
// a armadura gasta no resultado `armor` e sai na hora; o quadro seguinte não a devolve
function zbnOnDefend(M, D, A, r, hit, p, P) {
  zbnInit(M, D);
  if (r !== 'armor' || !zbnInSF(D) || D.zbnArmorSpent) return;
  D.zbnArmorSpent = 1; D.armorT = 0;
  emit(M, 'zbnArmorGasta', D, { attacker: A.slot, px: p[0], py: p[1], proj: !!P });
}
// a regra exata no instante do contato (golpe ou projétil); nunca absorve nada
function zbnAbsorbHit(M, D, A, hit, p, P) {
  if (zbnInSF(D)) D.armorT = zbnArmorNow(D, M) ? 1 : 0;
  void A; void hit; void p; void P;
  return false;
}
Object.assign(ZBN_DEF, {
  onTick: zbnOnTick, onStart: zbnOnStart, afterState: zbnAfterState,
  modHit: zbnModHit, onContact: zbnOnContact, onDefend: zbnOnDefend, absorbHit: zbnAbsorbHit,
});

// ---------- ajudas dos roteiros ----------
// leva o Zé até (tx, ty) neste quadro, compensando a gravidade
function zbnGoTo(F, tx, ty) {
  const lim = zbnLim();
  tx = clamp(tx, -lim, lim); ty = Math.min(0, ty);
  F.vx = (tx - F.x) / DT;
  F.vy = (ty - F.y) / DT - statsOf(F).gravity * F.grav * DT;
}
const ZBN_HELD_ST = new Set(['hitstun', 'juggle']);
// o primeiro acerto do golpe entrou e o rival ainda está atordoado
const zbnCanHold = (F, O) => (F.hitMask & 1) && ZBN_HELD_ST.has(O.st) && O.hp > 0 && F.connected && F.confirmed;
// segura o rival num ponto do mundo (a base do lerp é a posição do fim do quadro anterior: igual nos dois slots)
function zbnHoldAt(O, x, y, k, anim) {
  const Q = zbnFoe(O);
  if (O.st === 'hitstun') { setState(O, 'juggle'); O.stunT = 12; }
  O.x = lerp(Q.x, clamp(x, -zbnLim(), zbnLim()), k); O.y = Math.min(-2, lerp(Q.y, y, k));
  O.vx = 0; O.grav = 1; O.noPush = 1;
  O.vy = O.slot === 1 ? -statsOf(O).gravity * (O.st === 'juggle' ? 0.92 + O.juggle * 0.045 : 1) * DT : 0;
  O.stunT = Math.max(O.stunT, O.sf + 8);
  if (anim && O.anim !== anim) playAnim(O, anim);
}
// segura o rival de pé onde está enquanto o Zé trabalha em volta dele
function zbnPin(M, F, O, f, f0, f1, anim) {
  if (f < f0 || f > f1 || !zbnCanHold(F, O)) return false;
  const Q = zbnFoe(O);
  if (Q.y < -2) { zbnHoldAt(O, Q.x, Q.y, 0.4, 'airHit'); return true; }
  O.x = Q.x; O.vx = 0; O.noPush = 1;
  O.stunT = Math.max(O.stunT, O.sf + 8);
  if (anim && O.anim !== anim) playAnim(O, anim);
  if (f === f1) O.noPush = 0;
  return true;
}
// leva o rival junto, à frente, a `gap`
function zbnCarryAhead(F, O, gap, k) {
  O.x = lerp(zbnFoe(O).x, clamp(F.x + F.face * gap, -zbnLim(), zbnLim()), k);
  O.vx = 0; O.noPush = 1;
  O.stunT = Math.max(O.stunT, O.sf + 8);
}
// passa para o outro lado do rival num arco, de f0 a f1, até `gap` do outro lado; na chegada vira para ele
function zbnVault(M, F, O, f, f0, f1, gap, peak) {
  if (f < f0 || f > f1) return;
  if (f === f0 || F.zbnVf !== f - 1) {
    F.zbnVx0 = F.x;
    const Q = zbnFoe(O);
    let tx = Q.x + zbnSide(Q.x - F.x, F.face) * gap;
    if (Math.abs(tx) > zbnLim()) tx = Q.x - zbnSide(Q.x - F.x, F.face) * Math.min(gap, 40);
    F.zbnVtx = clamp(tx, -zbnLim(), zbnLim());
    emit(M, 'mvfx', F, { name: 'zbnVaultFx', o: { x0: F.x, x1: F.zbnVtx }, mv: F.mv });
  }
  F.zbnVf = f;
  const u = (f - f0 + 1) / (f1 - f0 + 1);
  zbnGoTo(F, lerp(F.zbnVx0, F.zbnVtx, Ease.sine(u)), -peak * 4 * u * (1 - u));
  if (f === f1) F.face = zbnSide(zbnFoe(O).x - F.x, -F.face);
}

// ---------- poses de base ----------
Object.assign(ZBN_DEF.poses, zbnPoses({
  // tapa de casco: o punho da frente sai curto e reto, o ombro acompanha
  zbnJabW: { hip: [-6, -74], ln: 12, hd: -6, hF: [18, -6], hB: [16, 16], fF: [38, 0], fB: [-42, 0] },
  zbnJab: { hip: [10, -70], ln: 24, hd: -10, hF: [62, -10], hB: [-10, 22], fF: [52, 0], fB: [-38, -2] },
  zbnJabEnd: { hip: [6, -72], ln: 18, hd: -8, hF: [44, -2], hB: [-6, 20], fF: [50, 0], fB: [-38, 0] },
  // tapa torto: o braço de trás vem de lado, aberto, e o quadril gira junto
  zbnHookW: { hip: [-8, -72], ln: 8, hd: -4, hF: [30, -4], hB: [-30, -16], fF: [36, 0], fB: [-44, 0] },
  zbnHook: { hip: [12, -70], ln: 26, hd: -12, hF: [6, 18], hB: [58, -14], fF: [54, 0], fB: [-36, -4] },
  zbnHookEnd: { hip: [8, -72], ln: 20, hd: -8, hF: [14, 16], hB: [40, 8], fF: [52, 0], fB: [-38, 0] },
  // pilão de cocho: os dois punhos sobem juntos acima da cabeça e descem como pilão
  zbnPestleW: { hip: [-12, -80], ln: -16, hd: 8, hF: [8, -60], hB: [2, -58], fF: [36, 0], fB: [-46, 0], glow: 0.3 },
  zbnPestle: { hip: [18, -60], ln: 40, hd: -4, hF: [56, 24], hB: [50, 28], fF: [62, 0], fB: [-40, -4], glow: 0.7 },
  zbnPestleEnd: { hip: [16, -60], ln: 32, hd: -2, hF: [50, 34], hB: [44, 36], fF: [60, 0], fB: [-40, 0] },
  // ombrada de feira: em pé, o ombro da frente na ponta, os punhos recolhidos no peito
  zbnShoulderW: { hip: [-16, -76], ln: -4, hd: 4, hF: [10, 8], hB: [-8, 12], fF: [30, 0], fB: [-54, 0] },
  zbnShoulder: { hip: [30, -76], ln: 10, hd: -6, hF: [14, 16], hB: [-6, 20], fF: [74, 0], fB: [-30, -8], glow: 0.6 },
  zbnShoulderEnd: { hip: [26, -76], ln: 8, hd: -4, hF: [22, 12], hB: [-6, 18], fF: [70, 0], fB: [-34, 0] },
  // gancho de pernil: agacha e o punho sobe girando o ombro
  zbnUpperW: { hip: [-4, -52], ln: 28, hd: -6, hF: [20, 36], hB: [-20, 18], fF: [40, 0], fB: [-40, 0], glow: 0.3 },
  zbnUpper: { hip: [12, -88], ln: -6, hd: -20, hF: [38, -52], hB: [-28, 4], fF: [42, 0], fB: [-30, -8], glow: 1 },
  zbnUpperTop: { hip: [6, -90], ln: -12, hd: -24, hF: [24, -60], hB: [-28, 8], fF: [40, 0], fB: [-26, -12], glow: 0.6 },
  // patada de casco: o chute frontal com a sola enfaixada
  zbnKickW: { hip: [-8, -80], ln: 4, hd: -4, hF: [30, -8], hB: [-20, 12], fF: [24, -30], fB: [-30, 0] },
  zbnKick: { hip: [6, -82], ln: -14, hd: 0, hF: [26, -14], hB: [-32, 2], fF: [88, -46], fB: [-28, 0] },
  zbnKickEnd: { hip: [8, -80], ln: -4, hd: -2, hF: [30, -8], hB: [-30, 8], fF: [60, -18], fB: [-30, 0] },
  // rasteira de lama: desce e varre com a perna da frente rente ao chão
  zbnSweepW: { hip: [-6, -52], ln: 24, hd: -6, hF: [34, 18], hB: [-12, 24], fF: [36, 0], fB: [-42, 0] },
  zbnSweep: { hip: [6, -34], ln: 38, hd: -10, hF: [36, 32], hB: [-26, 16], fF: [98, -4], fB: [-30, 0] },
  // no ar
  zbnAirJabW: { hip: [0, -88], ln: 6, hd: -4, hF: [16, -18], hB: [-24, 8], fF: [22, -38], fB: [-10, -22] },
  zbnAirJab: { hip: [0, -86], ln: 24, hd: -10, hF: [58, 18], hB: [-30, 10], fF: [24, -36], fB: [-12, -16] },
  zbnAirKneeW: { hip: [0, -90], ln: 12, hd: -2, hF: [26, -14], hB: [-26, -2], fF: [6, -46], fB: [-16, -30] },
  zbnAirKnee: { hip: [0, -86], ln: -8, hd: 2, hF: [22, -18], hB: [-30, -6], fF: [46, -52], fB: [-20, -28] },
  zbnAirPestleW: { hip: [0, -90], ln: -20, hd: 14, hF: [12, -60], hB: [4, -56], fF: [20, -36], fB: [-14, -22], glow: 0.3 },
  zbnAirPestle: { hip: [0, -86], ln: 42, hd: -14, hF: [52, 32], hB: [46, 36], fF: [-20, -46], fB: [-36, -32], glow: 0.8 },
  // ---- a Disparada: a cabeça baixa, o lombo na linha, as cerdas em pé (aux = focinho enterrado) ----
  zbnSFScrape: { hip: [-8, -60], ln: 40, hd: 8, hF: [30, 22], hB: [16, 30], fF: [40, 0], fB: [-58, -4], aux: 0.8, glow: 0.6 },
  zbnSFScrapeB: { hip: [-6, -60], ln: 40, hd: 8, hF: [30, 22], hB: [16, 30], fF: [40, 0], fB: [-30, -12], aux: 0.8, glow: 0.6 },
  zbnSFLow: { hip: [-12, -54], ln: 52, hd: 14, hF: [26, 30], hB: [-10, 34], fF: [44, 0], fB: [-52, 0], aux: 1, glow: 0.8 },
  zbnSFRun: { hip: [16, -58], ln: 58, hd: 20, hF: [12, 36], hB: [-28, 28], fF: [40, 0], fB: [-44, -14], aux: 1, glow: 1 },
  zbnSFRun2: { hip: [16, -60], ln: 56, hd: 18, hF: [-6, 32], hB: [18, 34], fF: [14, -18], fB: [-30, 0], aux: 1, glow: 1 },
  zbnSFHit: { hip: [10, -62], ln: 44, hd: 4, hF: [30, 18], hB: [-14, 26], fF: [52, 0], fB: [-32, 0], aux: 0.6, glow: 0.8 },
  zbnSFStop: { hip: [-10, -58], ln: -8, hd: 14, hF: [44, 6], hB: [-24, -6], fF: [54, 0], fB: [16, 0], aux: 0.2, glow: 0.3 },
}));

MOVES.zebunda = {
  L1: {
    name: 'Tapa de Casco', s: 5, a: 3, r: 11,
    anim: [[0, 'ready'], [2, 'zbnJabW', 'o'], [5, { p: 'zbnJab', gh: 0.3 }, 'snap'], [8, 'zbnJab'], [12, 'zbnJabEnd', 'o'], [19, 'ready', 'sine']],
    vel: [[0, 0], [2, 240], [6, 0]],
    hits: [{ f: 5, n: 3, seg: ZBN_ARM_F, pad: 20, dmg: 34, stun: 18, bstun: 11, kb: [200, 0], stop: 5, h: 'mid', fx: 'zbnSlap', sfx: 'zbnSlap' }],
    ev: [[2, 'zbnPushFx'], [5, 'zbnPunchFx']],
    cancel: ['L2', 'K', 'HF', 'HU', 'S', 'X'], cw: [5, 15],
  },
  L2: {
    name: 'Tapa Torto', s: 6, a: 3, r: 13,
    anim: [[0, 'zbnJab'], [3, { p: 'zbnHookW', gh: 0.2 }, 'o'], [6, { p: 'zbnHook', gh: 0.5 }, 'snap'], [9, 'zbnHook'], [14, 'zbnHookEnd', 'o'], [22, 'ready', 'sine']],
    vel: [[0, 0], [3, 260], [7, 0]],
    hits: [{ f: 6, n: 3, seg: ZBN_ARM_B, pad: 22, dmg: 32, stun: 21, bstun: 12, kb: [230, 0], stop: 5, h: 'mid', fx: 'zbnSlap', sfx: 'zbnSlap' }],
    ev: [[3, 'zbnPushFx'], [6, 'zbnPunchFx']],
    cancel: ['H', 'HF', 'HU', 'K', 'S', 'X'], cw: [6, 17],
  },
  // o pilão de cocho: os dois punhos juntos descem com o peso todo da barriga
  H: {
    name: 'Pilão de Cocho', s: 14, a: 4, r: 20,
    anim: [[0, 'ready'], [7, { p: 'zbnPestleW', gh: 0.1 }, 'o'], [12, { p: 'zbnPestleW', hip: [-14, -82] }, 'sine'], [14, { p: 'zbnPestle', gh: 0.9 }, 'snap'], [18, 'zbnPestle'], [27, 'zbnPestleEnd', 'o'], [38, 'ready', 'sine']],
    vel: [[0, 0], [11, -30], [13, 300], [17, 60], [20, 0]],
    hits: [{ f: 14, n: 4, seg: [ZBN_ARM_F, ZBN_ARM_B], pad: 24, dmg: 82, stun: 26, bstun: 17, kb: [460, 0], stop: 9, h: 'mid', fx: 'zbnHeavy', sfx: 'zbnHeavy', big: 1, chip: 5 }],
    ev: [[7, 'zbnHuffFx'], [14, 'zbnPestleFx']],
    cancel: ['S', 'X'], cw: [14, 32],
  },
  // a ombrada de feira: em pé, de ombro, abrindo caminho na fila (o contrário da cabeça baixa da Disparada)
  HF: {
    name: 'Ombrada de Feira', s: 13, a: 5, r: 20,
    anim: [[0, 'ready'], [7, { p: 'zbnShoulderW', gh: 0.2 }, 'o'], [11, { p: 'zbnShoulderW', hip: [-20, -74] }], [13, { p: 'zbnShoulder', gh: 1 }, 'snap'], [18, 'zbnShoulder'], [26, 'zbnShoulderEnd', 'o'], [38, 'ready', 'sine']],
    vel: [[0, 0], [10, 0], [12, 1250], [17, 760], [21, 0]],
    hits: [{ f: 13, n: 5, seg: ZBN_BODY, pad: 30, dmg: 76, stun: 28, bstun: 16, kb: [620, 0], stop: 9, h: 'mid', fx: 'zbnShove', sfx: 'zbnShove', big: 1, chip: 5 }],
    ev: [[10, 'zbnRushFx'], [13, 'zbnShoveFx']],
    cancel: ['S', 'X'], cw: [13, 30],
  },
  // o gancho de pernil: o punho sobe girando o ombro e lança
  HU: {
    name: 'Gancho de Pernil', s: 11, a: 5, r: 21,
    anim: [[0, 'ready'], [5, { p: 'zbnUpperW', gh: 0.2 }, 'o'], [11, { p: 'zbnUpper', gh: 0.9 }, 'snap'], [14, 'zbnUpperTop'], [17, { p: 'zbnUpperTop', gh: 0.3 }], [27, { p: 'zbnFall', gh: 0 }, 'o'], [37, 'ready', 'sine']],
    vel: [[0, 0], [5, 460], [11, 190], [14, 0]],
    hits: [{ f: 11, n: 5, seg: ZBN_ARM_F, pad: 26, dmg: 66, stun: 34, bstun: 14, kb: [60, -1050], akb: [60, -1000], stop: 8, h: 'mid', fx: 'zbnUp', sfx: 'zbnUp', big: 1, jp: 0 }],
    ev: [[5, 'zbnHuffFx'], [11, 'zbnUpperFx']],
    jc: true, cancel: ['S', 'X'], cw: [11, 27],
  },
  K: {
    name: 'Patada de Casco', s: 8, a: 4, r: 14,
    anim: [[0, 'ready'], [4, 'zbnKickW', 'o'], [8, { p: 'zbnKick', gh: 0.4 }, 'o'], [12, 'zbnKick'], [17, { p: 'zbnKickEnd', gh: 0 }, 'o'], [26, 'ready', 'sine']],
    vel: [[0, 0], [3, 360], [8, 90], [10, 0]],
    hits: [{ f: 8, n: 4, seg: ZBN_LEG_HIP, pad: 22, dmg: 52, stun: 19, bstun: 13, kb: [400, 0], stop: 6, h: 'mid', fx: 'zbnHoof', sfx: 'zbnHoof' }],
    ev: [[4, 'zbnPushFx'], [8, 'zbnHoofFx']],
    cancel: ['H', 'HF', 'HU', 'S', 'X'], cw: [8, 20],
  },
  KD: {
    name: 'Rasteira de Lama', s: 9, a: 5, r: 17,
    anim: [[0, 'ready'], [4, 'zbnSweepW', 'o'], [9, { p: 'zbnSweep', gh: 0.5 }, 'snap'], [14, 'zbnSweep'], [22, 'zbnSweepW', 'o'], [31, 'ready', 'sine']],
    vel: [[0, 0], [3, 400], [9, 150], [13, 0]],
    hits: [{ f: 9, n: 5, seg: ZBN_LEG, pad: 22, dmg: 50, stun: 20, bstun: 12, kb: [200, 0], kd: true, stop: 6, h: 'low', fx: 'zbnMud', sfx: 'zbnSweep' }],
    ev: [[4, 'zbnPushFx'], [9, 'zbnMudFx']],
    cancel: ['S', 'X'], cw: [9, 22],
  },
  JL: {
    name: 'Tapa do Alto', s: 5, a: 4, r: 11, air: true, landLag: 5,
    anim: [[0, 'zbnFall'], [3, 'zbnAirJabW', 'o'], [5, { p: 'zbnAirJab', gh: 0.5 }, 'snap'], [9, { p: 'zbnAirJab', gh: 0.2 }], [20, { p: 'zbnFall', gh: 0 }, 'sine']],
    hits: [{ f: 5, n: 4, seg: ZBN_ARM_F, pad: 22, dmg: 34, stun: 18, kb: [220, -180], akb: [200, -320], stop: 5, h: 'high', fx: 'zbnSlap', sfx: 'zbnSlap' }],
    ev: [[5, 'zbnPunchFx']],
    cancel: ['JK', 'JH', 'JS'], cw: [5, 16],
  },
  JK: {
    name: 'Joelho de Leitão', s: 6, a: 5, r: 12, air: true, landLag: 5,
    anim: [[0, 'zbnFall'], [3, 'zbnAirKneeW', 'o'], [6, { p: 'zbnAirKnee', gh: 0.6 }, 'snap'], [11, { p: 'zbnAirKnee', gh: 0.2 }], [23, { p: 'zbnFall', gh: 0 }, 'sine']],
    hits: [{ f: 6, n: 5, seg: [ZBN_KNEE], pad: 26, dmg: 46, stun: 20, kb: [320, -120], akb: [300, -320], stop: 6, h: 'high', fx: 'zbnHoof', sfx: 'zbnHoof' }],
    ev: [[6, 'zbnHoofFx']],
    cancel: ['JH', 'JS'], cw: [6, 17],
  },
  JH: {
    name: 'Pilão no Ar', s: 9, a: 7, r: 13, air: true, landLag: 9,
    anim: [[0, 'zbnFall'], [4, { p: 'zbnAirPestleW', gh: 0.2 }, 'o'], [9, { p: 'zbnAirPestle', gh: 0.9 }, 'snap'], [16, { p: 'zbnAirPestle', gh: 0.4 }], [29, { p: 'zbnFall', gh: 0 }, 'sine']],
    impulse: [[9, 700, 140]],
    hits: [{ f: 9, n: 7, seg: [ZBN_ARM_F, ZBN_ARM_B], pad: 26, dmg: 62, stun: 22, kb: [260, -220], akb: [200, 820], gb: true, stop: 8, h: 'high', fx: 'zbnHeavy', sfx: 'zbnHeavy', big: 1 }],
    ev: [[4, 'zbnHuffFx'], [9, 'zbnPestleFx']],
  },
  // ================= a Disparada =================
  SF: {
    name: 'Disparada de Cerdas', special: true, s: ZBN_SF.s, a: ZBN_SF.a, r: ZBN_SF.r,
    desc: 'Raspa o casco, baixa a cabeça e dispara em linha reta. Depois de 120 u de corrida o golpe derruba e aguenta um impacto sem parar; se o rival pular e o javali der de cara na parede, quem fica tonto é ele.',
    anim: [
      [0, 'ready'], [2, 'zbnSFScrape', 'o'], [5, 'zbnSFScrapeB', 'sine'], [8, 'zbnSFLow', 'o'], [10, { p: 'zbnSFRun', gh: 0.8 }, 'snap'],
      [13, { p: 'zbnSFRun2', gh: 0.6 }, 'sine'], [16, { p: 'zbnSFRun', gh: 0.8 }, 'sine'], [19, { p: 'zbnSFRun2', gh: 0.7 }, 'sine'], [22, { p: 'zbnSFRun', gh: 0.9 }, 'sine'],
      [25, { p: 'zbnSFRun2', gh: 0.9 }, 'sine'], [28, { p: 'zbnSFRun', gh: 1 }, 'sine'], [29, { p: 'zbnSFRun', gh: 1 }],
      [30, { p: 'zbnSFHit', gh: 0.4 }, 'snap'], [36, { p: 'zbnSFStop', gh: 0 }, 'o'], [44, 'zbnBrake', 'sine'], [52, 'ready', 'sine'],
    ],
    hits: [{ f: ZBN_SF.s, n: ZBN_SF.a, box: [0, -150, 86, 130], dmg: 48, stun: 22, bstun: 14, kb: [360, 0], akb: [300, -380], stop: 7, h: 'mid', fx: 'zbnBump', sfx: 'zbnBump', chip: 4, zbnSF: 1 }],
    ev: [[1, 'zbnSnortFx'], [2, 'zbnScrapeFx'], [5, 'zbnScrapeFx'], [10, 'zbnLaunchFx'], [13, 'zbnStrideFx'], [17, 'zbnStrideFx'], [20, 'zbnStrideFx'], [23, 'zbnStrideFx'], [25, 'zbnStrideFx'], [27, 'zbnStrideFx'], [29, 'zbnStrideFx']],
    cancel: ['X'], cw: [10, 40],
  },
};
