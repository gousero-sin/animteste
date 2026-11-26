// Golpes do Monge da Gravidade (dados) — a mecânica do PRUMO e os golpes de base: a palma no centro, o cotovelo que
// assenta, as duas palmas de ferro, o ombro do fardo, erguer o fardo, a canela de base, varrer a base e os aéreos. Os
// outros ficam em monk-plus.js (direções, aéreos de ↓ e o combo neutro), monk-special.js (especiais, ↓/← pesado, supremo
// e IA) e monk-combos.js (sequências e o cadastro em CHAR_DEFS).
//
// MECÂNICA DE ASSINATURA — O PRUMO. Estado da simulação (determinístico), escrito NO RIVAL, com o prefixo `grv`:
//  - PRUMO (O.grvPrumo, 0 a 100, sem sinal): o quanto o centro de gravidade do rival saiu de cima dos pés. Nunca move o
//    rival no palco: age no corpo dele. grvInit zera tudo quando M.round muda.
//  - GANHA no modHit (a cópia do golpe leva grvGain): campo `grv` do golpe ou pelo nível (leve 8, chute 11, pesado 16,
//    especial 20; combo fluido 6 por golpe), `h: 'low'` × 1,25. O onContact aplica só em 'hit' (cheio) e 'block' (40%);
//    'counter', 'parry', 'armor' e 'absorbed' não dão nada. Cada ganho segura o Prumo 40 quadros (O.grvHold).
//  - BLOQUEADO nunca passa de 99: a sobra vira dano à guarda (0,6 × sobra no g da cópia).
//  - PERDE no afterState do monge, uma vez por QUADRO NOVO do histórico do rival (o padrão do bhAfterState), só na luta,
//    fora da cinemática e do super flash: depois de 40 quadros sem ganho, −0,45 por quadro parado, andando, correndo ou
//    na guarda (−0,9 na guarda agachado: baixar o centro); −20 uma vez por dash (trava por O.aseq). Ao cair em `down`, o
//    Prumo vai a no máximo 60 e liga o descanso (O.grvRest 150): nesse tempo não passa de 60 e não há Tombo.
//  - VACILA (≥ 40): guarda × 1,5 nos golpes dele bloqueados; DESCIDA DE CHUMBO (no ar livre e descendo, acima de 60 do
//    chão, (Prumo − 30) × 0,04 por quadro a mais em O.y: deslocamento de posição, igual nos dois slots); POUSO PRESO
//    (landLag 8 a 12 no quadro novo do pouso).
//  - FORA DO PRUMO (≥ 70): guarda × 2, +3 de bstun e +3 de stun.
//  - TOMBO: o golpe que leva o Prumo a 100 de verdade (no chão, sem guarda, sem cinemática, sem descanso) ganha big 2,
//    stop 12, kd e +40 + 10 × o peso do rival de dano. O lado sai do embalo DO PRÓPRIO RIVAL no histórico: vindo para o
//    monge, cai de cara aos pés dele (gb); parado, agachado ou recuando, cai de costas (wb perto da parede). Aparo,
//    armadura e substituição continuam valendo (sem unblock). O onContact confirma só em 'hit'.
'use strict';

const GRV_FULL = 100, GRV_CAP = 99, GRV_VACILA = 40, GRV_FORA = 70, GRV_HOLD = 40;
const GRV_DECAY = 0.45, GRV_DECAY_LOW = 0.9, GRV_DASH_LOSS = 20, GRV_DOWN_CAP = 60, GRV_REST = 150;
// ganho por nível do golpe: 0 combo fluido, 1 leve, 2 chute, 3 pesado, 4 especial (o supremo não dá: cobra)
const GRV_TIER_GAIN = [6, 8, 11, 16, 20, 0];
const GRV_LOW_K = 1.25, GRV_BLOCK_K = 0.4, GRV_GUARD_K = 0.6;
const GRV_DROP_K = 0.04, GRV_DROP_FROM = 30, GRV_DROP_Y = -60;
const GRV_TOMBO_BASE = 40, GRV_TOMBO_W = 10, GRV_TOMBO_LABEL = 60, GRV_TOMBO_WALL = 220, GRV_LEAN_BACK = 4, GRV_LEAN_MIN = 4;
const GRV_DECAY_ST = new Set(['idle', 'walk', 'run', 'block', 'blockstun']);

const GRV_PALM = ['sh', 'eF', 'hF'];
const GRV_PALMS = [['sh', 'eF', 'hF'], ['sh', 'eB', 'hB']];
const GRV_ELB = ['sh', 'eB', 'hB'];
const GRV_BODY = [['hip', 'neck', 'sh'], ['sh', 'eF']];
const GRV_LEG = ['kF', 'fF'];
const GRV_LEG_HIP = ['hip', 'kF', 'fF'];
const GRV_HEEL = ['kB', 'fB'];
const GRV_HEEL_HIP = ['hip', 'kB', 'fB'];
const GRV_IRON = ['hF', 'sigil'];

const grvLim = () => ARENA.half - ARENA.wallPad;

// ---------- estado (no rival) ----------
function grvInit(M, O) {
  if (!O || O.grvRound === M.round) return;
  O.grvRound = M.round;
  O.grvPrumo = 0; O.grvHold = 0; O.grvRest = 0; O.grvSeen = null; O.grvDashSeq = -1; O.grvWasDown = false;
  O.grvTomboT = 0; O.grvTomboSide = ''; O.grvBand = 0; O.grvBy = -1;
}
const grvBandOf = v => (v >= GRV_FORA ? 2 : v >= GRV_VACILA ? 1 : 0);
// muda o Prumo do rival; atravessar 40 e 70 sai como evento (som, rótulo)
function grvSet(M, O, v, why) {
  O.grvPrumo = clamp(v, 0, GRV_FULL);
  const band = grvBandOf(O.grvPrumo);
  if (band !== O.grvBand) {
    emit(M, band > O.grvBand ? 'grvTilt' : 'grvSettle', O, { band, from: O.grvBand, prumo: Math.round(O.grvPrumo), why: why || '' });
    O.grvBand = band;
  }
}
// o lado do Tombo agora: o embalo do próprio rival nos últimos quatro quadros do histórico (para o monge = de cara)
function grvTopSide(A, D) {
  const h0 = histAt(D, 0), h4 = histAt(D, GRV_LEAN_BACK);
  const d = h0 && h4 ? h0.x - h4.x : 0;
  return d * (sgn(A.x - D.x) || A.face) > GRV_LEAN_MIN ? 'front' : 'back';
}
const grvLive = M => M.phase === 'fight' && !M.cine && !M.freeze;

// ---------- o estado do rival visto pelo monge, igual nos slots 0 e 1 ----------
// A simulação anda o slot 0 e depois o slot 1. Com o monge no slot 0, quando o afterState dele roda o rival ainda não
// andou neste quadro: O.st é o estado de antes do passo dele. Com o monge no slot 1, o rival já andou. Para os dois
// lados lerem a mesma coisa, vale sempre o estado de ANTES do passo do rival: no slot 1 é a foto tirada no fim do passo
// anterior do monge (grvSnap), refeita em todo contato entre os dois (onContact e onDefend), que é o que muda o rival
// entre um passo do monge e o seguinte.
function grvSnap(O) { O.grvSnapSt = O.st; O.grvSnapSeq = O.aseq; }
const grvPreSt = (F, O) => (F.slot < O.slot || O.grvSnapSt === undefined ? O.st : O.grvSnapSt);
const grvPreSeq = (F, O) => (F.slot < O.slot || O.grvSnapSeq === undefined ? O.aseq : O.grvSnapSeq);

// ---------- o tempo do Prumo: volta, descida de chumbo e pouso preso ----------
function grvAfterState(M, F, O) {
  if (!O) return;
  grvInit(M, O);
  // o agarrão só existe enquanto o monge segura (se ele apanhar no meio, o rival cai)
  if (O.st === 'grabbed' && O.grvBy === F.slot && !(F.st === 'attack' && F.mv === 'HB')) { setState(O, 'juggle'); O.stunT = 10; O.vy = -200; playAnim(O, 'airHit'); }
  grvTime(M, F, O);
  grvSnap(O);
}
// uma vez por quadro novo do histórico (hitstop, cinemática e o flash do supremo não gravam). Depois de um buraco
// (quadros sem o passo normal dos dois), o estado de antes do rival não é conhecido nos dois slots: só o relógio anda.
function grvTime(M, F, O) {
  const h0 = histAt(O, 0);
  if (!h0 || h0 === O.grvSeen) return;
  O.grvSeen = h0;
  const gap = M.frame - (O.grvProcF || 0) > 1;
  O.grvProcF = M.frame;
  if (M.phase !== 'fight' || M.cine) return;
  if (O.grvTomboT > 0) O.grvTomboT--;
  if (O.grvRest > 0) O.grvRest--;
  if (O.grvHold > 0) O.grvHold--;
  if (gap) return;
  const st = grvPreSt(F, O), seq = grvPreSeq(F, O);
  // caiu: no máximo 60 e o descanso (não existe Tombo garantido no levantar)
  const down = st === 'down';
  if (down && !O.grvWasDown) { if (O.grvPrumo > GRV_DOWN_CAP) grvSet(M, O, GRV_DOWN_CAP, 'down'); O.grvRest = GRV_REST; }
  O.grvWasDown = down;
  if (O.grvRest > 0 && O.grvPrumo > GRV_DOWN_CAP) grvSet(M, O, GRV_DOWN_CAP, 'rest');
  // o dash custa de uma vez; parado, a volta é lenta (agachado na guarda, o dobro)
  if ((st === 'dash' || st === 'backdash') && O.grvDashSeq !== seq) {
    O.grvDashSeq = seq;
    if (O.grvPrumo > 0) { grvSet(M, O, O.grvPrumo - GRV_DASH_LOSS, 'dash'); emit(M, 'grvShake', O, { prumo: Math.round(O.grvPrumo) }); }
  } else if (O.grvHold <= 0 && O.grvPrumo > 0 && GRV_DECAY_ST.has(st)) {
    const low = (st === 'block' || st === 'blockstun') && held(O, IN.DOWN);
    grvSet(M, O, O.grvPrumo - (low ? GRV_DECAY_LOW : GRV_DECAY), 'volta');
  }
  if (O.grvPrumo < GRV_VACILA) return;
  const h1 = histAt(O, 1);
  if (!h1) return;
  // descida de chumbo: sobe igual, desce mais rápido (o ápice não muda); longe do chão, nunca provoca o pouso
  if (st === 'air' && h0.y > h1.y && h0.y < GRV_DROP_Y) O.y += (O.grvPrumo - GRV_DROP_FROM) * GRV_DROP_K;
  // pouso preso: o quadro novo do histórico mostra o pouso; o motor já não deixa agir do quadro 2 com landLag > 6
  if (st === 'land' && h1.y < -2 && h0.y >= -2) {
    const lag = Math.min(12, 8 + Math.floor((O.grvPrumo - GRV_VACILA) / 8));
    O.landLag = Math.max(O.landLag, lag);
    playAnim(O, 'grvHeavyLand');
    emit(M, 'grvHeavyLand', O, { by: F.slot, lag, prumo: Math.round(O.grvPrumo) });
  }
}

// ---------- o golpe: ganho, guarda e Tombo (sempre numa cópia) ----------
function grvGainOf(A, h) {
  const mv = moveOf(A);
  if (!mv || mv.super) return 0;
  let g = h.grv !== undefined ? h.grv : (GRV_TIER_GAIN[mv.tier] || 0);
  if (h.h === 'low') g *= GRV_LOW_K;
  return g;
}
function grvModHit(M, A, D, h, p, P) {
  grvInit(M, D);
  if (P || h.cine || M.cine || A.st !== 'attack') return h;
  const gain = grvGainOf(A, h);
  const P0 = D.grvPrumo, out = Object.assign({}, h, { grvGain: gain });
  // o rival pesado guarda mal: vacila × 1,5; fora do prumo × 2 e mais atordoamento
  if (P0 >= GRV_FORA) { out.g = Math.round(out.g * 2); out.bstun += 3; out.stun += 3; }
  else if (P0 >= GRV_VACILA) out.g = Math.round(out.g * 1.5);
  // o Quadril que Gira cobra o Prumo como dano (até 110 no total) e não derruba pelo Tombo
  if (h.grvTake) out.dmg += Math.min(40, Math.round(P0 * 0.4));
  if (isBlocking(D)) {
    const over = P0 + gain * GRV_BLOCK_K - GRV_CAP;
    if (over > 0) out.g += Math.round(GRV_GUARD_K * over);
    return out;
  }
  if (h.grvNoTombo || h.grvTake || D.st === 'block' || D.st === 'blockstun' || D.st === 'grabbed' || D.y < -2 || D.grvRest > 0 || P0 + gain < GRV_FULL) return out;
  // TOMBO: o lado é do embalo dele
  const side = grvTopSide(A, D), w = statsOf(D).weight || 1;
  Object.assign(out, { dmg: h.dmg + Math.round(GRV_TOMBO_BASE + GRV_TOMBO_W * w), big: 2, stop: 12, kd: true, grvTombo: side, pull: undefined, pullTo: undefined });
  if (side === 'front') Object.assign(out, { kb: [-120, -300], akb: [-120, -300], gb: true, wb: false });
  else {
    // de costas; com a parede a menos de 220 atrás, o tombo chega nela e quica (wb)
    const away = sgn(D.x - A.x) || A.face, wall = grvLim() - away * D.x < GRV_TOMBO_WALL;
    const kb = wall ? [760, -460] : [520, -380];
    Object.assign(out, { kb, akb: kb, gb: false, wb: wall });
  }
  return out;
}
function grvOnContact(M, A, D, r, h, p, P) {
  grvInit(M, D);
  grvSnap(D);
  if (P || h.grvGain === undefined || !grvLive(M)) return;
  if (r === 'hit') {
    D.grvBy = A.slot;
    if (h.grvTombo) {
      grvSet(M, D, 0, 'tombo');
      D.grvRest = GRV_REST; D.grvTomboT = GRV_TOMBO_LABEL; D.grvTomboSide = h.grvTombo; D.grvHold = 0;
      playAnim(D, h.grvTombo === 'front' ? 'grvTopFront' : 'grvTopBack');
      emit(M, 'grvTopple', D, { by: A.slot, side: h.grvTombo, dmg: h.dmg });
      return;
    }
    if (h.grvTake) {
      const had = Math.round(D.grvPrumo);
      grvSet(M, D, 0, 'take');
      emit(M, 'grvTake', D, { by: A.slot, had });
      return;
    }
    if (h.grvGain > 0) { grvSet(M, D, Math.min(GRV_CAP, D.grvPrumo + h.grvGain), 'hit'); D.grvHold = GRV_HOLD; }
    // o Calço: o pé pesa e ele não sai do chão (60 + 0,6 × Prumo, até 120)
    if (h.grvShim) {
      D.noJump = Math.max(D.noJump || 0, Math.min(120, Math.round(60 + 0.6 * D.grvPrumo)));
      emit(M, 'grvShimmed', D, { by: A.slot, t: D.noJump });
    }
  } else if (r === 'block' && h.grvGain > 0) {
    grvSet(M, D, Math.min(GRV_CAP, D.grvPrumo + h.grvGain * GRV_BLOCK_K), 'block');
    D.grvHold = GRV_HOLD;
  }
}
// o monge espelha o estado no próprio corpo também (um monge contra outro: cada um escreve só no rival)
function grvOnTick(M, F, O) { grvInit(M, F); if (O) grvInit(M, O); }
// o rival acertou o monge: o que o contato mudou nele entra na foto (o estado de antes do passo dele)
function grvOnDefend(M, D, A) { if (A) grvSnap(A); }
Object.assign(GRV_DEF, { onTick: grvOnTick, afterState: grvAfterState, modHit: grvModHit, onContact: grvOnContact, onDefend: grvOnDefend });

// ---------- ajudas dos roteiros ----------
// leva o monge até (tx, ty) neste quadro, compensando a gravidade (caminho desenhado à mão)
function grvGoTo(F, tx, ty) {
  const lim = grvLim();
  tx = clamp(tx, -lim, lim); ty = Math.min(0, ty);
  F.vx = (tx - F.x) / DT;
  F.vy = (ty - F.y) / DT - statsOf(F).gravity * F.grav * DT;
}
// segura o oponente num ponto do mundo (atordoado, sem deslizar)
function grvHoldAt(O, x, y, k, anim) {
  if (O.st === 'hitstun') { setState(O, 'juggle'); O.stunT = 12; }
  O.x = lerp(O.x, clamp(x, -grvLim(), grvLim()), k); O.y = Math.min(-2, lerp(O.y, y, k));
  O.vx = 0; O.vy = 0; O.grav = 1; O.noPush = 1;
  O.stunT = Math.max(O.stunT, O.sf + 8);
  if (anim && O.anim !== anim) playAnim(O, anim);
}
// abre espaço entre os dois corpos (no chão): o rival recua até d do monge; se ele estiver na parede, quem recua é o
// monge. Só afasta, nunca aproxima; simétrico (usa F.face) e sem sorteio
function grvSpace(F, O, d, k = 0.5) {
  const lim = grvLim(), gap = (O.x - F.x) * F.face;
  if (gap >= d) return;
  const want = F.x + F.face * d, ox = clamp(lerp(O.x, want, k), -lim, lim);
  O.x = ox; O.vx = 0;
  const left = d - (O.x - F.x) * F.face;
  if (left > 0.5) F.x = clamp(F.x - F.face * left * k, -lim, lim);
}
const GRV_HELD_ST = new Set(['hitstun', 'juggle']);
// o primeiro acerto entrou e o oponente ainda está atordoado
const grvCanHold = (F, O) => (F.hitMask & 1) && GRV_HELD_ST.has(O.st) && O.hp > 0 && F.connected && F.confirmed;
// segura o oponente onde está enquanto o monge trabalha em volta dele
function grvPin(M, F, O, f, f0, f1, anim) {
  if (f < f0 || f > f1 || !grvCanHold(F, O)) return false;
  if (O.y < -2) { grvHoldAt(O, O.x, O.y, 0.4, 'airHit'); return true; }
  O.vx = 0; O.noPush = 1;
  O.stunT = Math.max(O.stunT, O.sf + 8);
  if (anim && O.anim !== anim) playAnim(O, anim);
  if (f === f1) O.noPush = 0;
  return true;
}
const grvFaceO = (F, O) => { F.face = sgn(O.x - F.x) || F.face; };
// empurra o rival junto, sem passar da parede
function grvShove(F, O, dx) { O.x = clamp(O.x + F.face * dx, -grvLim(), grvLim()); O.vx = 0; }

// ---------- poses de base ----------
Object.assign(GRV_DEF.poses, grvPoses({
  // palma no centro: a mão da frente sai reta do ventre para o peito do rival, o quadril empurra
  grvPalmW: { hip: [-6, -68], ln: 0, hd: 6, hF: [8, 22], hB: [26, 20], fF: [42, 0], fB: [-42, 0] },
  grvPalm: { hip: [16, -66], ln: 4, hd: 4, hF: [62, -2], hB: [-12, 30], fF: [58, 0], fB: [-36, 0] },
  grvPalmEnd: { hip: [12, -68], ln: 2, hd: 6, hF: [50, 8], hB: [-6, 28], fF: [56, 0], fB: [-36, 0] },
  // cotovelo que assenta: o cotovelo de trás sobe e desce com o corpo inteiro afundando
  grvElbowW: { hip: [-4, -74], ln: -4, hd: 4, hF: [32, 12], hB: [10, -32], fF: [46, 0], fB: [-38, 0] },
  grvElbow: { hip: [18, -58], ln: 8, hd: 10, hF: [26, 22], hB: [34, 4], fF: [60, 0], fB: [-36, 0] },
  grvElbowEnd: { hip: [14, -62], ln: 6, hd: 8, hF: [30, 22], hB: [24, 16], fF: [58, 0], fB: [-36, 0] },
  // duas palmas de ferro: as duas mãos juntas no peito do rival, o pé de trás empurra o chão
  grvTwinW: { hip: [-12, -66], ln: -2, hd: 8, hF: [16, 16], hB: [10, 20], fF: [40, 0], fB: [-46, 0] },
  grvTwin: { hip: [22, -62], ln: 6, hd: 4, hF: [62, 0], hB: [58, 8], fF: [66, 0], fB: [-36, 0], glow: 0.4 },
  grvTwinEnd: { hip: [18, -64], ln: 4, hd: 6, hF: [52, 10], hB: [48, 16], fF: [64, 0], fB: [-38, 0] },
  // ombro do fardo: entra de ombro, tronco reto, como quem carrega um fardo e atravessa a porta
  grvShoulderW: { hip: [-14, -68], ln: -4, hd: 10, hF: [-4, 28], hB: [-20, 22], fF: [38, 0], fB: [-48, 0] },
  grvShoulder: { hip: [28, -62], ln: 10, hd: 6, hF: [8, 34], hB: [-28, 28], fF: [72, 0], fB: [-34, -4], glow: 0.5 },
  grvShoulderEnd: { hip: [22, -64], ln: 6, hd: 6, hF: [20, 30], hB: [-24, 26], fF: [68, 0], fB: [-36, 0] },
  // erguer o fardo: agacha fundo e as duas palmas sobem por baixo do queixo do rival
  grvLiftW: { hip: [-2, -46], ln: 6, hd: 10, hF: [26, 40], hB: [18, 44], fF: [44, 0], fB: [-44, 0] },
  grvLift: { hip: [10, -84], ln: -6, hd: -14, hF: [42, -40], hB: [34, -44], fF: [42, 0], fB: [-30, -4], glow: 0.4 },
  grvLiftTop: { hip: [8, -86], ln: -8, hd: -18, hF: [30, -52], hB: [22, -54], fF: [40, 0], fB: [-28, -6] },
  // canela de base: a canela da frente bate de lado na altura do joelho do rival
  grvShinW: { hip: [-6, -74], ln: -2, hd: 6, hF: [32, 10], hB: [-20, 20], fF: [22, -22], fB: [-38, 0] },
  grvShin: { hip: [8, -76], ln: -8, hd: 6, hF: [36, 4], hB: [-30, 14], fF: [86, -36], fB: [-30, 0] },
  grvShinEnd: { hip: [6, -74], ln: -4, hd: 6, hF: [34, 8], hB: [-26, 16], fF: [60, -16], fB: [-32, 0] },
  // varrer a base: afunda e a perna varre rente ao chão
  grvSweepW: { hip: [-4, -50], ln: 6, hd: 8, hF: [36, 30], hB: [-10, 34], fF: [42, 0], fB: [-40, 0] },
  grvSweep: { hip: [4, -38], ln: 10, hd: 6, hF: [42, 40], hB: [-30, 30], fF: [92, -4], fB: [-30, 0] },
  // no ar
  grvAirPalmW: { hip: [0, -90], ln: 0, hd: 4, hF: [16, -30], hB: [-20, 10], fF: [22, -40], fB: [-10, -24] },
  grvAirPalm: { hip: [0, -88], ln: 8, hd: 12, hF: [52, 36], hB: [-26, 14], fF: [24, -36], fB: [-12, -18] },
  grvAirKneeW: { hip: [0, -90], ln: -4, hd: 4, hF: [26, 10], hB: [-22, 12], fF: [18, -30], fB: [-12, -20] },
  grvAirKnee: { hip: [0, -88], ln: 4, hd: 6, hF: [30, 18], hB: [-24, 10], fF: [44, -62], fB: [-14, -18] },
  grvHammerW: { hip: [0, -92], ln: -8, hd: -6, hF: [18, -56], hB: [10, -56], fF: [20, -40], fB: [-12, -26] },
  grvHammer: { hip: [0, -86], ln: 14, hd: 12, hF: [50, 30], hB: [44, 34], fF: [22, -30], fB: [-14, -16], glow: 0.5 },
}));

MOVES.monk = {
  L1: {
    name: 'Palma no Centro', s: 5, a: 3, r: 12,
    anim: [[0, 'ready'], [3, 'grvPalmW', 'o'], [5, { p: 'grvPalm', gh: 0.3 }, 'snap'], [8, 'grvPalm'], [12, 'grvPalmEnd', 'o'], [20, 'ready', 'sine']],
    vel: [[0, 0], [3, 230], [6, 0]],
    hits: [{ f: 5, n: 3, seg: GRV_PALM, pad: 20, dmg: 34, stun: 18, bstun: 11, kb: [190, 0], stop: 5, h: 'mid', fx: 'grvPalm', sfx: 'grvPalm' }],
    ev: [[5, 'grvPalmFx']],
    cancel: ['L2', 'K', 'HF', 'HU', 'S', 'X'], cw: [5, 15],
  },
  L2: {
    name: 'Cotovelo que Assenta', s: 6, a: 3, r: 13,
    anim: [[0, 'grvPalm'], [3, { p: 'grvElbowW', gh: 0.2 }, 'o'], [6, { p: 'grvElbow', gh: 0.5, sq: 0.94 }, 'snap'], [9, { p: 'grvElbow', sq: 1 }], [14, 'grvElbowEnd', 'o'], [22, 'ready', 'sine']],
    vel: [[0, 0], [3, 250], [7, 0]],
    hits: [{ f: 6, n: 3, seg: GRV_ELB, pad: 22, dmg: 34, stun: 21, bstun: 12, kb: [210, 0], stop: 6, h: 'mid', fx: 'grvPalm', sfx: 'grvHeavy' }],
    ev: [[6, 'grvSettleFx']],
    cancel: ['H', 'HF', 'HU', 'K', 'S', 'X'], cw: [6, 17],
  },
  // as duas palmas de ferro: o corpo inteiro atrás das mãos; empurra longe
  H: {
    name: 'Duas Palmas de Ferro', s: 12, a: 4, r: 21,
    anim: [[0, 'ready'], [6, { p: 'grvTwinW', gh: 0.1 }, 'o'], [10, { p: 'grvTwinW', hip: [-14, -64] }, 'sine'], [12, { p: 'grvTwin', gh: 0.8 }, 'snap'], [16, 'grvTwin'], [25, 'grvTwinEnd', 'o'], [37, 'ready', 'sine']],
    vel: [[0, 0], [9, -40], [11, 420], [15, 120], [18, 0]],
    hits: [{ f: 12, n: 4, seg: GRV_PALMS, pad: 26, dmg: 72, stun: 26, bstun: 17, kb: [620, 0], stop: 9, h: 'mid', fx: 'grvHeavy', sfx: 'grvHeavy', big: 1 }],
    ev: [[6, 'grvGatherFx'], [12, 'grvTwinFx']],
    cancel: ['S', 'X'], cw: [12, 30],
  },
  // o ombro do fardo: entra de ombro a prumo e atravessa; joga na parede
  HF: {
    name: 'Ombro do Fardo', s: 13, a: 5, r: 20,
    anim: [[0, 'ready'], [8, { p: 'grvShoulderW', gh: 0.2 }, 'o'], [11, { p: 'grvShoulderW', hip: [-18, -66] }], [13, { p: 'grvShoulder', gh: 1 }, 'snap'], [18, 'grvShoulder'], [26, 'grvShoulderEnd', 'o'], [38, 'ready', 'sine']],
    vel: [[0, 0], [10, 0], [12, 760], [17, 380], [21, 0]],
    hits: [{ f: 13, n: 5, seg: GRV_BODY, pad: 28, dmg: 74, stun: 28, bstun: 16, kb: [820, -140], stop: 9, wb: true, h: 'mid', fx: 'grvHeavy', sfx: 'grvHeavy', big: 1, chip: 4 }],
    ev: [[10, 'grvStepFx'], [13, 'grvShoulderFx']],
    cancel: ['S', 'X'], cw: [13, 28],
  },
  // erguer o fardo: agacha e as palmas sobem por baixo do queixo — lança
  HU: {
    name: 'Erguer o Fardo', s: 10, a: 5, r: 21,
    anim: [[0, 'ready'], [5, { p: 'grvLiftW', gh: 0.2 }, 'o'], [10, { p: 'grvLift', gh: 0.8 }, 'snap'], [14, 'grvLiftTop'], [24, { p: 'grvLiftTop', gh: 0 }, 'o'], [36, 'ready', 'sine']],
    vel: [[0, 0], [5, 300], [10, 40], [12, 0]],
    hits: [{ f: 10, n: 5, seg: GRV_PALMS, pad: 26, dmg: 58, stun: 34, bstun: 14, kb: [40, -1080], stop: 7, h: 'mid', fx: 'grvLift', sfx: 'grvHeavy', big: 1, jp: 0 }],
    ev: [[5, 'grvSinkFx'], [10, 'grvLiftFx']],
    jc: true, cancel: ['S', 'X'], cw: [10, 26],
  },
  K: {
    name: 'Canela de Base', s: 7, a: 4, r: 14,
    anim: [[0, 'ready'], [4, 'grvShinW', 'o'], [7, { p: 'grvShin', gh: 0.4 }, 'snap'], [11, 'grvShin'], [16, { p: 'grvShinEnd', gh: 0 }, 'o'], [25, 'ready', 'sine']],
    vel: [[0, 0], [3, 300], [8, 80], [10, 0]],
    hits: [{ f: 7, n: 4, seg: GRV_LEG_HIP, pad: 22, dmg: 50, stun: 18, bstun: 13, kb: [340, 0], stop: 6, h: 'mid', fx: 'grvShin', sfx: 'grvPalm' }],
    ev: [[7, 'grvKickArc']],
    cancel: ['H', 'HF', 'HU', 'S', 'X'], cw: [7, 19],
  },
  KD: {
    name: 'Varrer a Base', s: 8, a: 5, r: 17,
    anim: [[0, 'ready'], [4, 'grvSweepW', 'o'], [8, { p: 'grvSweep', gh: 0.5 }, 'snap'], [13, 'grvSweep'], [21, 'grvSweepW', 'o'], [30, 'ready', 'sine']],
    vel: [[0, 0], [4, 150], [9, 0]],
    hits: [{ f: 8, n: 5, seg: GRV_LEG, pad: 20, dmg: 50, stun: 20, bstun: 12, kb: [180, 0], kd: true, stop: 6, h: 'low', fx: 'grvShin', sfx: 'grvStomp' }],
    ev: [[8, 'grvSweepFx']],
    cancel: ['S', 'X'], cw: [8, 21],
  },
  JL: {
    name: 'Palma de Telhado', s: 5, a: 4, r: 11, air: true, landLag: 5,
    anim: [[0, 'grvFall'], [3, 'grvAirPalmW', 'o'], [5, { p: 'grvAirPalm', gh: 0.4 }, 'snap'], [9, 'grvAirPalm'], [20, 'grvFall', 'sine']],
    hits: [{ f: 5, n: 4, seg: GRV_PALM, pad: 22, dmg: 36, stun: 18, kb: [200, -160], akb: [190, -300], stop: 5, h: 'high', fx: 'grvPalm', sfx: 'grvPalm' }],
    ev: [[5, 'grvPalmFx']],
    cancel: ['JK', 'JH', 'JS'], cw: [5, 16],
  },
  JK: {
    name: 'Joelho de Chumbo', s: 6, a: 5, r: 12, air: true, landLag: 6,
    anim: [[0, 'grvFall'], [3, 'grvAirKneeW', 'o'], [6, { p: 'grvAirKnee', gh: 0.5 }, 'snap'], [11, 'grvAirKnee'], [23, 'grvFall', 'sine']],
    hits: [{ f: 6, n: 5, seg: GRV_LEG_HIP, pad: 24, dmg: 44, stun: 20, kb: [280, -120], akb: [260, -260], stop: 6, h: 'high', fx: 'grvShin', sfx: 'grvHeavy' }],
    ev: [[6, 'grvKickArc']],
    cancel: ['JH', 'JS'], cw: [6, 18],
  },
  // martelo de templo: as duas mãos fechadas descem juntas; crava quem está embaixo
  JH: {
    name: 'Martelo de Templo', s: 8, a: 8, r: 13, air: true, landLag: 10,
    anim: [[0, 'grvFall'], [4, { p: 'grvHammerW', gh: 0.2 }, 'o'], [8, { p: 'grvHammer', gh: 0.8 }, 'snap'], [16, { p: 'grvHammer', gh: 0.3 }], [29, { p: 'grvFall', gh: 0 }, 'sine']],
    impulse: [[8, 900, 140]],
    hits: [{ f: 8, n: 8, seg: GRV_PALMS, pad: 26, dmg: 62, stun: 22, kb: [240, -200], akb: [160, 900], gb: true, stop: 9, h: 'high', fx: 'grvHeavy', sfx: 'grvHeavy', big: 1 }],
    ev: [[4, 'grvGatherFx'], [8, 'grvHammerFx']],
  },
};
