// Golpes da Ikra (dados) — a mecânica EIXO DO ESPELHO & CACOS DE PRATA e a base: o toque de prata, o revés espelhado, a
// lâmina lunar, o corte de mercúrio, o arco ascendente, o chute espelhado, a rasteira da lua nova e os aéreos. Os outros
// ficam em ikra-special.js (especiais, ↓ e ← pesado, supremo e IA), ikra-plus.js (direções, aéreos de ↓, o combo neutro e a
// Lâmina de Meia-Lua), ikra-combos.js (sequências) e ikra-extra.js (o mundo MoveGo dos Cacos, o gerente e o cadastro).
//
// MECÂNICA DE ASSINATURA. Tudo é estado da simulação (determinístico), no próprio lutador, com o prefixo `ikr`:
//  - EIXO DO ESPELHO: um plano vertical em x = F.ikrAxX que dura F.ikrAxT quadros vivos (SD: 360; combo: 90). Do outro
//    lado nasce o REFLEXO, em xRef = clamp(2·ax − x) olhando para −face, que espelha cada passo dela (a vista o desenha).
//  - Nos golpes espelháveis (`ikrR`), o Reflexo golpeia UM QUADRO DEPOIS com as caixas do golpe dela espelhadas no plano,
//    45% do dano. Quem testa é o gerente (ikra-extra.js), depois dos dois slots.
//  - PINÇA DE PRATA: se o golpe dela e o do Reflexo (ou as duas Lâminas de Meia-Lua) tocam o rival no mesmo golpe, em
//    até 4 quadros vivos (F.ikrClk), o segundo toque fecha a Pinça: o par soma 125% do golpe, +14 quadros de atordoamento
//    parado no lugar.
//  - O PLANO PARTIDO: o golpe corpo a corpo do rival com 45 ou mais de dano cujas caixas ativas cruzam a linha do Eixo
//    conta um impacto (uma vez por golpe); no segundo, o espelho cai em 4 Cacos sem gume.
//  - CACOS: 4 corpos de um MoveGoWorld guardado em F.ikrW (Float64Array). Estados por caco em F.ikrCS (fora, voando, no
//    chão, chamado), tempo F.ikrCT, já cortou neste voo F.ikrCH, gume F.ikrCE.
'use strict';

const IKR_AX_DIST = 170, IKR_AX_T = 360, IKR_AX_COMBO_T = 90, IKR_AX_PAD = 40;
const IKR_REF_K = 0.45, IKR_PIN_K = 1.25, IKR_PIN_WIN = 4, IKR_PIN_STUN = 14;
const IKR_AX_BREAK_DMG = 45, IKR_AX_BREAK_N = 2;
const IKR_NC = 4, IKR_C_OFF = 0, IKR_C_FLY = 1, IKR_C_REST = 2, IKR_C_CALL = 3;
const IKR_C_DMG = 26, IKR_C_CUT_V = 360, IKR_C_CALL_V = 1100, IKR_C_REST_T = 300;
const IKR_SB_TRAIL = 40, IKR_SB_NEAR = 60, IKR_HB_SLIDE = 540;

// linhas de juntas dos acertos (a meia-lua da palma estende o gume além da mão: o pad é largo)
const IKR_ARM_F = ['sh', 'eF', 'hF'];
const IKR_ARM_B = ['sh', 'eB', 'hB'];
const IKR_LEG = ['kF', 'fF'];
const IKR_LEG_HIP = ['hip', 'kF', 'fF'];
const IKR_HEEL_HIP = ['hip', 'kB', 'fB'];
const IKR_KNEE = ['hip', 'kF'];
const IKR_BODY = ['hip', 'chest', 'neck', 'sh'];

const ikrLim = () => ARENA.half - ARENA.wallPad;
// o rival como estava no fim do quadro anterior (igual para os dois slots)
const ikrFoe = O => histAt(O, 0) || O;
// o lado de um empate: com d exatamente 0 fica o lado de antes (o sgn do motor dá 1 no zero)
const ikrSide = (d, fb) => (d > 0 ? 1 : d < 0 ? -1 : fb);
const ikrIsIkra = F => !!F && F.ikrRound !== undefined && !!F.ikrCS;

// ---------- estado ----------
function ikrInit(M, F) {
  if (F.ikrRound === M.round && F.ikrCS) return;
  F.ikrRound = M.round;
  F.ikrClk = 0;
  F.ikrAxT = 0; F.ikrAxX = 0; F.ikrAxMax = 0; F.ikrAxHits = 0; F.ikrAxHitMv = -1; F.ikrAxWhy = 0;
  F.ikrRefMv = -1; F.ikrRefMask = 0;
  F.ikrPinMv = -1; F.ikrPinClk = -99; F.ikrPinSrc = -1; F.ikrPinDmg = 0; F.ikrPinDone = -1;
  F.ikrCS = [0, 0, 0, 0]; F.ikrCT = [0, 0, 0, 0]; F.ikrCH = [0, 0, 0, 0]; F.ikrCE = [0, 0, 0, 0]; F.ikrCR = [0, 0, 0, 0];
  F.ikrCRest = [0, 0, 0, 0]; F.ikrCSer = [0, 0, 0, 0]; F.ikrSer = 0;
  F.ikrW = typeof ikrWorldMake === 'function' ? ikrWorldMake(charOf(F).R) : null;
  F.ikrSwapPend = 0; F.ikrSwapX0 = 0; F.ikrSwapX1 = 0; F.ikrSwapMv = -1;
  F.ikrHbAt = -1; F.ikrLandAt = -1;
  // contadores (medidas da IA e dos testes)
  F.ikrAxes = 0; F.ikrSwaps = 0; F.ikrPincas = 0; F.ikrShatters = 0; F.ikrBreaks = 0; F.ikrCacoHits = 0; F.ikrRefHits = 0;
  F.ikrCalls = 0; F.ikrAbsorbs = 0; F.ikrTrailHits = 0;
}
const ikrAxOn = F => !!F.ikrAxT;
// o x do Reflexo (preso dentro da arena)
function ikrRefX(F) {
  const lim = ikrLim();
  return clamp(2 * F.ikrAxX - F.x, -lim, lim);
}
// abre o Eixo em x (preso dentro da arena) por t quadros; why: 1 o especial, 2 um combo
function ikrAxisOpen(M, F, x, t, why) {
  ikrInit(M, F);
  const lim = ikrLim() - IKR_AX_PAD;
  F.ikrAxX = clamp(x, -lim, lim); F.ikrAxT = t; F.ikrAxMax = t; F.ikrAxHits = 0; F.ikrAxHitMv = -1; F.ikrAxWhy = why;
  F.ikrRefMv = -1; F.ikrRefMask = 0;
  F.ikrAxes++;
  emit(M, 'ikrAxis', F, { ax: F.ikrAxX, t, why, refx: ikrRefX(F) });
}
function ikrAxisClose(M, F, why) {
  if (!F.ikrAxT) return;
  const ax = F.ikrAxX;
  F.ikrAxT = 0; F.ikrRefMask = 0;
  emit(M, 'ikrAxisEnd', F, { ax, why });
}
// o espelho se parte em 4 Cacos (ikra-extra.js): mode 'hd' (explodem com gume), 'break' (o rival partiu: caem sem gume),
// 'combo' (sem gume, ficam no chão como munição)
function ikrShatter(M, F, mode) {
  if (!F.ikrAxT) return false;
  const ax = F.ikrAxX;
  ikrAxisClose(M, F, mode);
  if (typeof ikrCacosFromAxis === 'function') ikrCacosFromAxis(M, F, ax, mode);
  if (mode === 'break') F.ikrBreaks++; else F.ikrShatters++;
  emit(M, 'ikrShatter', F, { ax, mode });
  return true;
}

// ---------- ganchos ----------
function ikrOnTick(M, F, O) {
  ikrInit(M, F);
  if (typeof ikrEnsureMestre === 'function' && !M.cine) ikrEnsureMestre(M, F, O);
  F.ikrClk++;
  if (F.ikrAxT > 0 && --F.ikrAxT === 0) emit(M, 'ikrAxisEnd', F, { ax: F.ikrAxX, why: 'time' });
}
function ikrOnStart(M, F, O, id) {
  ikrInit(M, F);
  if (id === 'HB') F.ikrHbAt = -1;
}
function ikrCanStart(M, F, id) {
  ikrInit(M, F);
  return true;
}
// a chave do par da Pinça: o golpe (mvAt) e o lado (0 ela, 1 o Reflexo); null se o toque não entra na Pinça
function ikrPairOf(A, h, P) {
  if (h.ikrRef) return { key: h.ikrKey, src: 1, base: h.ikrBase };
  if (P && P.type === 'ikrLamina' && P.o.pair) return { key: P.o.key, src: P.o.twin ? 1 : 0, base: P.o.base };
  if (P || A.st !== 'attack' || !A.ikrAxT) return null;
  const mv = moveOf(A);
  if (!mv || !(mv.ikrR || h.ikrR)) return null;
  return { key: A.mvAt, src: 0, base: h.ikrBase || h.dmg };
}
// a Pinça de Prata: o segundo toque do par completa 125% do golpe, atordoa mais 14 quadros e segura o rival no lugar
function ikrModHit(M, A, D, h, p, P) {
  if (!A.ikrCS) return h;
  const pr = ikrPairOf(A, h, P);
  if (!pr) return h;
  if (A.ikrPinMv === pr.key && A.ikrPinSrc === 1 - pr.src && A.ikrPinDone !== pr.key && A.ikrClk - A.ikrPinClk <= IKR_PIN_WIN) {
    const dmg = Math.max(1, Math.round(pr.base * IKR_PIN_K) - A.ikrPinDmg);
    // no fecho de combo (mv.ikrPinKb) as duas metades do espelho fecham e arremessam o rival para longe dela (parede)
    const mv = !P || h.ikrRef ? moveOf(A) : null, pk = A.st === 'attack' && mv && mv.ikrPinKb;
    return Object.assign({}, h, {
      dmg, stun: h.stun + IKR_PIN_STUN, kb: pk || [0, 0], akb: pk || [0, -150], stop: Math.max(h.stop, 9), fx: 'ikrPinca', sfx: 'ikrPinca', big: 2,
      ikrPin: 1, ikrKey: pr.key, ikrSrc: pr.src, onHit: null, cine: null,
    }, pk ? { wb: true, dir: ikrSide(D.x - A.x, A.face) } : null);
  }
  return Object.assign({}, h, { ikrKey: pr.key, ikrSrc: pr.src });
}
function ikrOnContact(M, A, D, r, h, p, P) {
  if (!A.ikrCS) return;
  if (r === 'hit' && h.ikrRef) A.ikrRefHits++;
  if (r === 'hit' && P && P.type === 'ikrCaco') A.ikrCacoHits++;
  if (h.ikrKey === undefined || r !== 'hit') return;
  if (h.ikrPin) {
    A.ikrPinDone = h.ikrKey; A.ikrPincas++;
    if (D.hp > 0 && (D.st === 'hitstun' || D.st === 'juggle') && !h.wb) playAnim(D, 'ikrPinched');
    emit(M, 'ikrPinca', A, { px: p[0], py: p[1], ax: A.ikrAxT ? A.ikrAxX : p[0], target: D.slot, refx: A.ikrAxT ? ikrRefX(A) : A.x });
    return;
  }
  A.ikrPinMv = h.ikrKey; A.ikrPinSrc = h.ikrSrc; A.ikrPinClk = A.ikrClk; A.ikrPinDmg = h.dmg;
}
// Espelho Líquido: o golpe corpo a corpo que bate no espelho oval (de frente, nos quadros 4 a 16) some; ela desliza para
// trás e deixa um Caco cravado onde estava
function ikrAbsorbHit(M, D, A, hit, p, P) {
  if (P || D.st !== 'attack' || D.mv !== 'HB' || D.mf < 4 || D.mf > 16 || D.ikrHbAt === D.mvAt) return false;
  if (hit.unblock || hit.cine || !hit.dmg) return false;
  if (ikrSide(A.x - D.x, D.face) !== D.face) return false;
  D.ikrHbAt = D.mvAt; D.ikrAbsorbs++;
  if (hit.idx !== undefined) A.hitMask |= 1 << hit.idx;
  const x0 = D.x;
  D.vx = -D.face * IKR_HB_SLIDE;
  if (typeof ikrCacoPlant === 'function') ikrCacoPlant(M, D, x0 + D.face * 20, -D.face);
  M.hitstop = Math.max(M.hitstop, 6);
  emit(M, 'ikrAbsorb', D, { px: p[0], py: p[1], attacker: A.slot, x0 });
  return true;
}
Object.assign(IKR_DEF, {
  onTick: ikrOnTick, onStart: ikrOnStart, canStart: ikrCanStart,
  modHit: ikrModHit, onContact: ikrOnContact, absorbHit: ikrAbsorbHit,
});

// ---------- ajudas dos roteiros ----------
// leva a Ikra até (tx, ty) neste quadro, compensando a gravidade
function ikrGoTo(F, tx, ty) {
  const lim = ikrLim();
  tx = clamp(tx, -lim, lim); ty = Math.min(0, ty);
  F.vx = (tx - F.x) / DT;
  F.vy = (ty - F.y) / DT - statsOf(F).gravity * F.grav * DT;
}
// segura o rival num ponto do mundo (atordoado, sem deslizar); a base do lerp é a posição do fim do quadro anterior
function ikrHoldAt(O, x, y, k, anim) {
  const Q = ikrFoe(O);
  if (O.st === 'hitstun') { setState(O, 'juggle'); O.stunT = 12; }
  O.x = lerp(Q.x, clamp(x, -ikrLim(), ikrLim()), k); O.y = Math.min(-2, lerp(Q.y, y, k));
  O.vx = 0; O.grav = 1; O.noPush = 1;
  // parado no ar no fim do quadro nos dois slots: se o rival ainda vai dar o passo dele (slot 1), a velocidade já desconta
  // a gravidade que o integrate soma; se ele já deu (slot 0), fica parado
  O.vy = O.slot === 1 ? -statsOf(O).gravity * (O.st === 'juggle' ? 0.92 + O.juggle * 0.045 : 1) * DT : 0;
  O.stunT = Math.max(O.stunT, O.sf + 8);
  if (anim && O.anim !== anim) playAnim(O, anim);
}
const IKR_HELD_ST = new Set(['hitstun', 'juggle']);
// o primeiro acerto do golpe entrou e o rival ainda está atordoado
const ikrCanHold = (F, O) => (F.hitMask & 1) && IKR_HELD_ST.has(O.st) && O.hp > 0 && F.connected && F.confirmed;
// segura o rival de pé onde está enquanto a Ikra trabalha em volta dele
function ikrPin(M, F, O, f, f0, f1, anim) {
  if (f < f0 || f > f1 || !ikrCanHold(F, O)) return false;
  const Q = ikrFoe(O);
  if (Q.y < -2) { ikrHoldAt(O, Q.x, Q.y, 0.4, 'airHit'); return true; }
  O.x = Q.x; O.vx = 0; O.noPush = 1;
  O.stunT = Math.max(O.stunT, O.sf + 8);
  if (anim && O.anim !== anim) playAnim(O, anim);
  if (f === f1) O.noPush = 0;
  return true;
}
// leva o rival junto, à frente, a `gap`
function ikrCarryAhead(F, O, gap, k) {
  O.x = lerp(ikrFoe(O).x, clamp(F.x + F.face * gap, -ikrLim(), ikrLim()), k);
  O.vx = 0; O.noPush = 1;
  O.stunT = Math.max(O.stunT, O.sf + 8);
}

// ---------- poses de base ----------
Object.assign(IKR_DEF.poses, ikrPoses({
  // toque de prata: a palma com a meia-lua corta reto na altura do peito
  ikrTouchW: { hip: [-8, -82], ln: 0, hd: 0, hF: [20, -20], hB: [18, -14], fF: [32, 0], fB: [-34, 0], glow: 0.8 },
  ikrTouch: { hip: [10, -80], ln: 14, hd: -6, hF: [64, -14], hB: [-6, -4], fF: [44, 0], fB: [-30, 0], glow: 1 },
  ikrTouchEnd: { hip: [6, -82], ln: 10, hd: -4, hF: [54, -8], hB: [0, -6], fF: [42, 0], fB: [-30, 0], glow: 0.8 },
  // revés espelhado: o dorso da mão de trás volta pelo mesmo arco, invertido
  ikrBackhandW: { hip: [6, -82], ln: 10, hd: -4, hF: [40, -4], hB: [-24, -20], fF: [40, 0], fB: [-32, 0], glow: 0.6 },
  ikrBackhand: { hip: [12, -80], ln: 16, hd: -8, hF: [-8, 8], hB: [62, -20], fF: [46, 0], fB: [-30, -2], glow: 0.9 },
  ikrBackhandEnd: { hip: [8, -82], ln: 10, hd: -6, hF: [10, 4], hB: [50, -10], fF: [44, 0], fB: [-30, 0], glow: 0.6 },
  // lâmina lunar: a meia-lua vira foice; a mão sobe atrás da cabeça e desce num arco largo por cima, até a frente
  ikrScytheW: { hip: [-14, -84], ln: -12, hd: 6, hF: [-14, -58], hB: [20, -6], fF: [30, 0], fB: [-40, 0], glow: 0.9 },
  ikrScytheTop: { hip: [0, -86], ln: -4, hd: -6, hF: [40, -54], hB: [6, -8], fF: [38, 0], fB: [-36, 0], glow: 1 },
  ikrScythe: { hip: [18, -76], ln: 24, hd: -10, hF: [62, 4], hB: [-20, -14], fF: [52, 0], fB: [-32, -4], glow: 1 },
  ikrScytheEnd: { hip: [14, -76], ln: 20, hd: -8, hF: [40, 30], hB: [-20, -8], fF: [50, 0], fB: [-32, 0], glow: 0.6 },
  // corte de mercúrio: desliza à frente rente e a mão desce em diagonal
  ikrMercW: { hip: [-10, -74], ln: 8, hd: 0, hF: [10, -52], hB: [24, -4], fF: [36, 0], fB: [-44, 0], glow: 0.7 },
  ikrMerc: { hip: [30, -64], ln: 32, hd: -12, hF: [64, 24], hB: [-30, -12], fF: [74, 0], fB: [-36, -8], glow: 1 },
  ikrMercEnd: { hip: [24, -66], ln: 26, hd: -10, hF: [46, 36], hB: [-28, -6], fF: [70, 0], fB: [-38, 0], glow: 0.6 },
  // arco ascendente: agacha e a palma sobe num arco de luz
  ikrRiseW: { hip: [-4, -56], ln: 22, hd: -4, hF: [20, 40], hB: [-16, 14], fF: [38, 0], fB: [-38, 0], glow: 0.6 },
  ikrRiseCut: { hip: [10, -92], ln: -8, hd: -18, hF: [46, -48], hB: [-26, -2], fF: [40, 0], fB: [-26, -10], glow: 1 },
  ikrRiseTop: { hip: [6, -94], ln: -14, hd: -22, hF: [22, -62], hB: [-28, 4], fF: [36, 0], fB: [-24, -14], glow: 0.7 },
  // chute espelhado: o chute de lado alto, a canela deixa o brilho
  ikrKickW: { hip: [-8, -84], ln: -2, hd: -2, hF: [36, -20], hB: [-20, 6], fF: [22, -36], fB: [-30, 0], glow: 0.5 },
  ikrKick: { hip: [4, -86], ln: -18, hd: 4, hF: [30, -24], hB: [-34, -4], fF: [92, -70], fB: [-28, 0], glow: 0.7 },
  ikrKickEnd: { hip: [6, -84], ln: -8, hd: 0, hF: [36, -16], hB: [-30, 2], fF: [62, -30], fB: [-30, 0], glow: 0.5 },
  // rasteira da lua nova: varre rente ao chão em meia-lua
  ikrSweepW: { hip: [-6, -52], ln: 24, hd: -6, hF: [36, 20], hB: [-10, 26], fF: [36, 0], fB: [-42, 0], glow: 0.4 },
  ikrSweep: { hip: [4, -34], ln: 40, hd: -12, hF: [30, 34], hB: [-30, 20], fF: [104, -4], fB: [-30, 0], glow: 0.7 },
  // no ar
  ikrAirCutW: { hip: [0, -90], ln: 2, hd: -4, hF: [10, -30], hB: [-22, 4], fF: [22, -38], fB: [-10, -22], glow: 0.6 },
  ikrAirCut: { hip: [0, -88], ln: 18, hd: -8, hF: [62, 10], hB: [-30, -6], fF: [24, -36], fB: [-12, -16], glow: 1 },
  ikrAirKneeW: { hip: [0, -92], ln: 8, hd: -2, hF: [28, -18], hB: [-24, -4], fF: [6, -46], fB: [-16, -30], glow: 0.4 },
  ikrAirKnee: { hip: [0, -88], ln: -10, hd: 2, hF: [24, -22], hB: [-30, -8], fF: [46, -54], fB: [-20, -28], glow: 0.6 },
  ikrAirSpinW: { hip: [0, -92], ln: -16, hd: 8, hF: [-20, -44], hB: [20, -10], fF: [20, -40], fB: [-14, -22], glow: 0.7 },
  ikrAirSpin: { hip: [0, -88], ln: 20, hd: -8, hF: [50, -10], hB: [-26, 8], fF: [14, -32], fB: [-24, -16], glow: 1 },
}));

MOVES.ikra = {
  L1: {
    name: 'Toque de Prata', s: 5, a: 3, r: 10,
    anim: [[0, 'ready'], [2, 'ikrTouchW', 'o'], [5, { p: 'ikrTouch', gh: 0.3 }, 'snap'], [8, 'ikrTouch'], [12, 'ikrTouchEnd', 'o'], [18, 'ready', 'sine']],
    vel: [[0, 0], [2, 220], [6, 0]],
    hits: [{ f: 5, n: 3, seg: IKR_ARM_F, pad: 18, dmg: 32, stun: 18, bstun: 11, kb: [200, 0], stop: 5, h: 'mid', fx: 'ikrSilver', sfx: 'ikrChime' }],
    ev: [[5, 'ikrPalmFx']],
    cancel: ['L2', 'K', 'HF', 'HU', 'S', 'X'], cw: [5, 15],
  },
  L2: {
    name: 'Revés Espelhado', s: 5, a: 3, r: 12,
    anim: [[0, 'ikrTouch'], [2, 'ikrBackhandW', 'o'], [5, { p: 'ikrBackhand', gh: 0.4 }, 'snap'], [8, 'ikrBackhand'], [13, 'ikrBackhandEnd', 'o'], [20, 'ready', 'sine']],
    vel: [[0, 0], [2, 240], [6, 0]],
    hits: [{ f: 5, n: 3, seg: IKR_ARM_B, pad: 18, dmg: 30, stun: 20, bstun: 11, kb: [230, 0], stop: 5, h: 'mid', fx: 'ikrSilver', sfx: 'ikrChime' }],
    ev: [[5, 'ikrBackFx']],
    cancel: ['H', 'HF', 'HU', 'K', 'S', 'X'], cw: [5, 16],
  },
  // a lâmina lunar: a meia-lua cresce em foice e desce por cima num arco largo (espelhável)
  H: {
    name: 'Lâmina Lunar', s: 12, a: 4, r: 18, ikrR: true,
    anim: [[0, 'ready'], [6, { p: 'ikrScytheW', gh: 0.1 }, 'o'], [10, { p: 'ikrScytheW', hip: [-16, -86] }, 'sine'], [12, { p: 'ikrScytheTop', gh: 0.8 }, 'snap'], [15, { p: 'ikrScythe', gh: 1 }, 'o'],
      [20, 'ikrScythe'], [26, 'ikrScytheEnd', 'o'], [34, 'ready', 'sine']],
    vel: [[0, 0], [10, -20], [12, 360], [16, 80], [19, 0]],
    hits: [{ f: 12, n: 4, seg: IKR_ARM_F, pad: 28, dmg: 76, stun: 26, bstun: 16, kb: [460, 0], stop: 8, h: 'mid', fx: 'ikrLunar', sfx: 'ikrBlade', big: 1, chip: 5 }],
    ev: [[6, 'ikrGatherFx'], [12, 'ikrArcFx']],
    cancel: ['S', 'X'], cw: [12, 28],
  },
  // o corte de mercúrio: desliza à frente como mercúrio e corta em diagonal descendente (espelhável)
  HF: {
    name: 'Corte de Mercúrio', s: 12, a: 4, r: 19, ikrR: true,
    anim: [[0, 'ready'], [6, { p: 'ikrMercW', gh: 0.2 }, 'o'], [10, { p: 'ikrMercW', hip: [-12, -72] }, 'sine'], [12, { p: 'ikrMerc', hF: [60, -30], gh: 0.8 }, 'snap'], [15, { p: 'ikrMerc', gh: 1 }, 'o'],
      [20, 'ikrMerc'], [27, 'ikrMercEnd', 'o'], [35, 'ready', 'sine']],
    vel: [[0, 0], [10, 0], [12, 880], [16, 300], [21, 0]],
    hits: [{ f: 12, n: 4, seg: IKR_ARM_F, pad: 26, dmg: 74, stun: 26, bstun: 16, kb: [600, 0], stop: 8, h: 'mid', fx: 'ikrMercury', sfx: 'ikrBlade', big: 1, chip: 5 }],
    ev: [[6, 'ikrGatherFx'], [10, 'ikrSlideFx'], [12, 'ikrArcFx']],
    cancel: ['S', 'X'], cw: [12, 29],
  },
  // o arco ascendente: agacha e a palma sobe num arco de luz — lança (espelhável)
  HU: {
    name: 'Arco Ascendente', s: 10, a: 5, r: 19, ikrR: true,
    anim: [[0, 'ready'], [5, { p: 'ikrRiseW', gh: 0.2 }, 'o'], [10, { p: 'ikrRiseCut', gh: 0.9 }, 'snap'], [13, 'ikrRiseTop'], [16, { p: 'ikrRiseTop', gh: 0.3 }], [25, { p: 'ikrFall', gh: 0 }, 'o'], [34, 'ready', 'sine']],
    vel: [[0, 0], [5, 300], [10, 60], [12, 0]],
    hits: [{ f: 10, n: 5, seg: IKR_ARM_F, pad: 26, dmg: 66, stun: 34, bstun: 14, kb: [60, -1040], akb: [60, -1000], stop: 8, h: 'mid', fx: 'ikrRise', sfx: 'ikrBlade', big: 1, jp: 0 }],
    ev: [[5, 'ikrGatherFx'], [10, 'ikrRiseFx']],
    jc: true, cancel: ['S', 'X'], cw: [10, 25],
  },
  K: {
    name: 'Chute Espelhado', s: 8, a: 4, r: 14,
    anim: [[0, 'ready'], [4, 'ikrKickW', 'o'], [8, { p: 'ikrKick', gh: 0.4 }, 'o'], [12, 'ikrKick'], [17, { p: 'ikrKickEnd', gh: 0 }, 'o'], [26, 'ready', 'sine']],
    vel: [[0, 0], [3, 300], [8, 80], [10, 0]],
    hits: [{ f: 8, n: 4, seg: IKR_LEG_HIP, pad: 22, dmg: 50, stun: 19, bstun: 13, kb: [380, 0], stop: 6, h: 'mid', fx: 'ikrShin', sfx: 'ikrKick' }],
    ev: [[8, 'ikrKickFx']],
    cancel: ['H', 'HF', 'HU', 'S', 'X'], cw: [8, 20],
  },
  KD: {
    name: 'Rasteira da Lua Nova', s: 9, a: 4, r: 17,
    anim: [[0, 'ready'], [4, 'ikrSweepW', 'o'], [9, { p: 'ikrSweep', gh: 0.5 }, 'snap'], [13, 'ikrSweep'], [21, 'ikrSweepW', 'o'], [30, 'ready', 'sine']],
    vel: [[0, 0], [4, 170], [9, 0]],
    hits: [{ f: 9, n: 4, seg: IKR_LEG, pad: 20, dmg: 50, stun: 20, bstun: 12, kb: [200, 0], kd: true, stop: 6, h: 'low', fx: 'ikrSweep', sfx: 'ikrSweep' }],
    ev: [[9, 'ikrSweepFx']],
    cancel: ['S', 'X'], cw: [9, 22],
  },
  JL: {
    name: 'Gume no Ar', s: 5, a: 4, r: 10, air: true, landLag: 5,
    anim: [[0, 'ikrFall'], [2, 'ikrAirCutW', 'o'], [5, { p: 'ikrAirCut', gh: 0.5 }, 'snap'], [9, { p: 'ikrAirCut', gh: 0.2 }], [19, { p: 'ikrFall', gh: 0 }, 'sine']],
    hits: [{ f: 5, n: 4, seg: IKR_ARM_F, pad: 22, dmg: 34, stun: 18, kb: [220, -180], akb: [200, -320], stop: 5, h: 'high', fx: 'ikrSilver', sfx: 'ikrChime' }],
    ev: [[5, 'ikrPalmFx']],
    cancel: ['JK', 'JH', 'JS'], cw: [5, 15],
  },
  JK: {
    name: 'Joelho de Vidro', s: 6, a: 5, r: 11, air: true, landLag: 5,
    anim: [[0, 'ikrFall'], [3, 'ikrAirKneeW', 'o'], [6, { p: 'ikrAirKnee', gh: 0.6 }, 'snap'], [11, { p: 'ikrAirKnee', gh: 0.2 }], [22, { p: 'ikrFall', gh: 0 }, 'sine']],
    hits: [{ f: 6, n: 5, seg: [IKR_KNEE], pad: 26, dmg: 46, stun: 20, kb: [320, -120], akb: [300, -320], stop: 6, h: 'high', fx: 'ikrShin', sfx: 'ikrKick' }],
    ev: [[6, 'ikrKickFx']],
    cancel: ['JH', 'JS'], cw: [6, 17],
  },
  // a meia-lua aérea: dá uma volta inteira no ar e a palma corta o círculo (a meia-lua deixa o rastro)
  JH: {
    name: 'Meia-Lua Aérea', s: 9, a: 6, r: 13, air: true, landLag: 9,
    anim: [[0, 'ikrFall'], [4, { p: 'ikrAirSpinW', gh: 0.2 }, 'o'], [9, { p: 'ikrAirSpin', rot: 20, gh: 0.9 }, 'snap'], [12, { p: 'ikrAirSpin', rot: 160, gh: 0.6 }],
      [15, { p: 'ikrAirSpin', rot: 300, gh: 0.4 }], [18, { p: 'ikrAirSpin', rot: 360, gh: 0.2 }, 'sine'], [28, { p: 'ikrFall', rot: 360, gh: 0 }, 'sine']],
    hits: [{ f: 9, n: 6, seg: IKR_ARM_F, pad: 28, dmg: 64, stun: 22, kb: [260, -220], akb: [220, -420], stop: 8, h: 'high', fx: 'ikrLunar', sfx: 'ikrBlade', big: 1 }],
    ev: [[4, 'ikrGatherFx'], [9, 'ikrSpinFx']],
  },
};
