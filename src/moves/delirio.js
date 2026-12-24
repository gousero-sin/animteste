// Golpes do Delírio (dados) — a mecânica MUTAÇÃO FEBRIL e a base. Os outros ficam em
// delirio-plus.js (direções e aéreos de ↓), delirio-special.js (especiais, ↓ e ← pesado, supremo e IA),
// delirio-combos.js (sequências) e delirio-extra.js (o mundo MoveGo do tentáculo e da cauda, o gerente, as versões de
// forma dos golpes e o cadastro).
//
// MECÂNICA — MUTAÇÃO FEBRIL. Tudo é estado da simulação (determinístico, igual nos dois slots), com o prefixo `dlr`:
//  - Dois lugares: o BRAÇO da frente (Tentáculo 1 ou Pinça 2) e as COSTAS (Asas 3 ou Cauda 4). F.dlrArm, F.dlrBack, com
//    o tempo que falta (F.dlrArmT, F.dlrBackT: 600 quadros cada forma) e o quadro em que nasceram (para a transição).
//  - A RODA DA FEBRE: a fila F.dlrQ das próximas formas, embaralhada de 4 em 4 por um gerador congruente inteiro
//    (F.dlrSeed, Math.imul) que anda a cada mutação; o HUD mostra as duas próximas. Febre Alta (↓ especial), o último
//    acerto de cada combo fluido e o Abraço do Pesadelo (← pesado, o lugar vazio primeiro) tiram a próxima da fila e a
//    põem no lugar dela; lugar ocupado troca de forma (a velha cai em carne-fumaça).
//  - FEBRE: F.dlrFv em décimos (0 a 1000). Cada mutação +250; o Termômetro Quebrado +250; cai 1 décimo a cada 3 quadros.
//  - DELÍRIO (Febre 1000): 300 quadros com os dois lugares mutados nas próximas formas da fila; os golpes de base ganham
//    o ECO (+8 seis quadros depois, no ponto do acerto: a cópia violeta, testada pelo gerente) e ele leva +10% de dano.
//    Termina no DESPERTAR: as formas caem, a Febre zera e ele fica tonto 30 quadros.
//  - As formas mudam os golpes pelas versões `~T` (Tentáculo), `~P` (Pinça), `~C` (Cauda) e `~A` (Asas), trocadas no
//    primeiro quadro (afterState). As Asas também dão o pulo a mais, a queda 40% mais lenta e o planar segurando ↑.
'use strict';

const DLR_TENT = 1, DLR_PINCA = 2, DLR_ASAS = 3, DLR_CAUDA = 4;
const DLR_FORM_NAME = ['', 'TENTÁCULO', 'PINÇA', 'ASAS', 'CAUDA'];
const DLR_FORM_T = 600, DLR_FV_MAX = 1000, DLR_FV_MUT = 250, DLR_DEL_T = 300, DLR_DIZZY_T = 30, DLR_WAKE_WAIT = 90;
const DLR_ECHO_DMG = 8, DLR_ECHO_DT = 6, DLR_DEL_TAKE = 0.1, DLR_SEED0 = 0x5eed1e;
const DLR_WING_FALL = 0.4, DLR_GLIDE_VY = 170;
// modos do servo das cadeias físicas (tentáculo e cauda): usados nos literais de golpe
const DLR_M_REST = 0, DLR_M_COIL = 1, DLR_M_WHIP = 2, DLR_M_WRAP = 3, DLR_M_SWEEP = 4, DLR_M_OVER = 5, DLR_M_RAISE = 6;
const dlrIsArm = f => f === DLR_TENT || f === DLR_PINCA;

// linhas de juntas dos acertos
const DLR_ARM_F = ['sh', 'eF', 'hF'];
const DLR_ARM_B = ['sh', 'eB', 'hB'];
const DLR_LEG = ['kF', 'fF'];
const DLR_LEG_HIP = ['hip', 'kF', 'fF'];
const DLR_HEEL_HIP = ['hip', 'kB', 'fB'];
const DLR_KNEE = ['hip', 'kF'];

const dlrLim = () => ARENA.half - ARENA.wallPad;
// o contador do rival no slot 1 ainda não andou quando o roteiro o segura
const dlrLate = O => (O.slot === 1 ? 1 : 0);
// só o clarão do próprio supremo para o relógio dele: o do rival nasce no meio do quadro e dependeria do slot
const dlrLive = (M, F) => M.phase === 'fight' && !M.cine && !(M.freeze && M.freeze.slot === F.slot);
// o rival como estava no fim do quadro anterior (igual para os dois slots)
const dlrFoe = O => histAt(O, 0) || O;
// o lado de um empate (o sgn do motor dá 1 no zero; no espelho a direita é o outro lado)
const dlrSide = (d, fb) => (d > 0 ? 1 : d < 0 ? -1 : fb);
// gerador congruente de 32 bits (inteiro exato)
const dlrLcg = s => (Math.imul(s >>> 0, 1664525) + 1013904223) >>> 0;

// ---------- estado ----------
function dlrInit(M, F) {
  if (F.dlrRound === M.round && F.dlrQ) return;
  F.dlrRound = M.round;
  F.dlrSeed = (DLR_SEED0 + Math.imul(M.round | 0, 7919)) >>> 0;
  F.dlrQ = []; dlrRefill(F);
  F.dlrArm = 0; F.dlrBack = 0; F.dlrArmT = 0; F.dlrBackT = 0; F.dlrArmAt = -999; F.dlrBackAt = -999;
  F.dlrArmOld = 0; F.dlrBackOld = 0; F.dlrArmOff = -999; F.dlrBackOff = -999;
  F.dlrFv = 0; F.dlrDel = 0; F.dlrWake = 0; F.dlrSwapAt = -1; F.dlrWingJ = 0; F.dlrGlide = 0;
  F.dlrEchoAt = -1; F.dlrEchoX = 0; F.dlrEchoY = 0; F.dlrHp0 = 0;
  F.dlrCmb = 0; F.dlrCmbAt = -999; F.dlrCmbMv = -1; F.dlrR = 0;
  F.dlrW = typeof dlrWorldMake === 'function' ? dlrWorldMake(charOf(F).R) : null;
  F.dlrChainOn = [0, 0];
  // contadores (medidos no equilíbrio e nos testes)
  F.dlrMuts = 0; F.dlrSD = 0; F.dlrSig = 0; F.dlrSigHit = 0; F.dlrDelN = 0; F.dlrEchoes = 0; F.dlrLashHits = 0; F.dlrSigMv = -1;
}
// a fila ganha mais uma volta da Roda (as 4 formas embaralhadas; a primeira nova nunca repete a última da fila)
function dlrRefill(F) {
  while (F.dlrQ.length < 4) {
    const b = [DLR_TENT, DLR_PINCA, DLR_ASAS, DLR_CAUDA];
    for (let i = 3; i > 0; i--) {
      F.dlrSeed = dlrLcg(F.dlrSeed);
      const j = (F.dlrSeed >>> 8) % (i + 1), t = b[i]; b[i] = b[j]; b[j] = t;
    }
    if (F.dlrQ.length && b[0] === F.dlrQ[F.dlrQ.length - 1]) { const t = b[0]; b[0] = b[1]; b[1] = t; }
    for (const x of b) F.dlrQ.push(x);
  }
}
// a forma que o lugar tem agora (o combo pode mostrar outra por cima: F.dlrCmb)
// põe a forma no lugar dela; lugar ocupado troca (a velha cai)
function dlrSetForm(M, F, form, why) {
  const arm = dlrIsArm(form), old = arm ? F.dlrArm : F.dlrBack, T = F.dlrDel > 0 ? Math.max(DLR_DEL_T, F.dlrDel) : DLR_FORM_T;
  if (arm) { F.dlrArm = form; F.dlrArmT = T; if (old !== form) { F.dlrArmAt = M.frame; F.dlrArmOld = old; } }
  else { F.dlrBack = form; F.dlrBackT = T; if (old !== form) { F.dlrBackAt = M.frame; F.dlrBackOld = old; } }
  if (old !== form && typeof dlrChainArm === 'function') dlrChainArm(M, F);
  F.dlrMuts++;
  emit(M, 'dlrMutate', F, { form, old, arm, why: why || '' });
}
// a forma cai (o tempo acabou ou o Despertar)
function dlrShed(M, F, arm, why) {
  const old = arm ? F.dlrArm : F.dlrBack;
  if (!old) return;
  if (arm) { F.dlrArm = 0; F.dlrArmT = 0; F.dlrArmOld = old; F.dlrArmOff = M.frame; }
  else { F.dlrBack = 0; F.dlrBackT = 0; F.dlrBackOld = old; F.dlrBackOff = M.frame; }
  if (typeof dlrChainArm === 'function') dlrChainArm(M, F);
  emit(M, 'dlrShed', F, { form: old, arm, why: why || 'time' });
}
// tira a próxima forma da Roda (prefer 'empty': a primeira da fila que cabe num lugar vazio) e a põe no corpo
function dlrMutate(M, F, why, prefer) {
  dlrInit(M, F);
  let i = 0;
  if (prefer === 'empty') {
    for (let k = 0; k < F.dlrQ.length; k++) if (dlrIsArm(F.dlrQ[k]) ? !F.dlrArm : !F.dlrBack) { i = k; break; }
  }
  const form = F.dlrQ.splice(i, 1)[0];
  F.dlrSeed = dlrLcg(F.dlrSeed ^ (M.frame >>> 0));
  dlrRefill(F);
  dlrSetForm(M, F, form, why);
  dlrFever(M, F, DLR_FV_MUT);
  return form;
}
// a primeira forma da fila de um tipo (braço ou costas), tirada da fila
function dlrTakeKind(F, arm) {
  for (let k = 0; k < F.dlrQ.length; k++) if (dlrIsArm(F.dlrQ[k]) === arm) return F.dlrQ.splice(k, 1)[0];
  return arm ? DLR_TENT : DLR_ASAS;
}
function dlrFever(M, F, add) {
  if (F.dlrDel > 0 || F.dlrWake) return;
  const q0 = Math.floor(F.dlrFv / 250);
  F.dlrFv = Math.min(DLR_FV_MAX, F.dlrFv + add);
  const q1 = Math.floor(F.dlrFv / 250);
  if (q1 > q0) emit(M, 'dlrTic', F, { q: q1 });
  if (F.dlrFv >= DLR_FV_MAX) dlrEnterDelirio(M, F);
}
// Febre 100: os dois lugares mutam nas próximas formas da fila e o Delírio começa
function dlrEnterDelirio(M, F) {
  F.dlrDel = DLR_DEL_T; F.dlrDelN++;
  const a = dlrTakeKind(F, true), b = dlrTakeKind(F, false);
  F.dlrSeed = dlrLcg(F.dlrSeed ^ (M.frame >>> 0));
  dlrRefill(F);
  dlrSetForm(M, F, a, 'delirio'); dlrSetForm(M, F, b, 'delirio');
  emit(M, 'dlrDelirio', F, { arm: a, back: b });
}
// o Despertar: as formas caem, a Febre zera, e ele fica tonto quando estiver livre no chão
function dlrDespertar(M, F) {
  F.dlrDel = 0; F.dlrFv = 0;
  dlrShed(M, F, true, 'wake'); dlrShed(M, F, false, 'wake');
  F.dlrWake = DLR_WAKE_WAIT;
  emit(M, 'dlrWake', F, {});
}
const DLR_DIZZY_OK = new Set(['idle', 'walk', 'run', 'land', 'brake', 'crouch', 'dash', 'backdash', 'block', 'prejump']);

// ---------- passo por quadro ----------
function dlrOnTick(M, F, O) {
  dlrInit(M, F);
  if (typeof dlrEnsureMestre === 'function' && !M.cine) dlrEnsureMestre(M, F, O);
  if (!dlrLive(M, F)) return;
  if (F.dlrArm && --F.dlrArmT <= 0 && !(F.dlrDel > 0)) dlrShed(M, F, true, 'time');
  if (F.dlrBack && --F.dlrBackT <= 0 && !(F.dlrDel > 0)) dlrShed(M, F, false, 'time');
  if (F.dlrDel > 0) { if (--F.dlrDel <= 0) dlrDespertar(M, F); }
  else if (F.dlrFv > 0 && M.frame % 3 === 0) F.dlrFv--;
  if (F.dlrWake > 0) {
    if (F.dlrWake > 1) F.dlrWake--;
    if (DLR_DIZZY_OK.has(F.st) && F.y >= 0 && F.hp > 0) {
      F.dlrWake = 0; F.mv = null;
      setState(F, 'hitstun'); F.stunT = DLR_DIZZY_T; F.vx = 0;
      playAnim(F, 'dlrDizzy');
      emit(M, 'dlrDizzy', F, {});
    }
  }
}
function dlrOnStart(M, F, O, id) {
  dlrInit(M, F);
  // a jogada assinatura: um golpe da forma nova logo depois da Febre Alta
  if (id === 'SD') { F.dlrSD++; F.dlrSigMv = M.frame; }
  else if (F.dlrSigMv >= 0 && M.frame - F.dlrSigMv <= 90 && id !== 'SD') {
    const C = charOf(F), formV = (F.dlrArm === DLR_TENT && C.moves[id + '~T']) || (F.dlrArm === DLR_PINCA && C.moves[id + '~P']) ||
      (F.dlrBack === DLR_CAUDA && C.moves[id + '~C']) || (F.dlrBack === DLR_ASAS && C.moves[id + '~A']);
    if (formV) { F.dlrSig++; F.dlrSigMv = -2 - M.frame; }
  }
}
// a versão da forma de um golpe (a forma de agora decide; o braço vale antes das costas)
function dlrVariantOf(F, id) {
  const C = charOf(F);
  if (F.dlrArm === DLR_TENT && C.moves[id + '~T']) return id + '~T';
  if (F.dlrArm === DLR_PINCA && C.moves[id + '~P']) return id + '~P';
  if (F.dlrBack === DLR_CAUDA && C.moves[id + '~C']) return id + '~C';
  if (F.dlrBack === DLR_ASAS && C.moves[id + '~A']) return id + '~A';
  return id;
}
function dlrAfterState(M, F) {
  if (!F.dlrQ) return;
  if (F.y >= 0) F.dlrWingJ = 0;
  // a troca pela versão da forma no quadro em que o golpe começa
  if (F.st === 'attack' && F.mv && F.dlrSwapAt !== F.mvAt) {
    F.dlrSwapAt = F.mvAt;
    const vid = dlrVariantOf(F, F.mv);
    if (vid !== F.mv) {
      const mv = charOf(F).moves[vid];
      if (mv) { F.mv = vid; playAnim(F, mv.animId); }
    }
  }
  if (F.dlrBack === DLR_ASAS && dlrLive(M, F)) dlrWings(M, F);
  else if (F.anim === 'dlrGlide' && F.st === 'air') playAnim(F, 'fall');
}
// as asas: o pulo a mais (uma vez por voo), a queda 40% mais lenta e o planar segurando ↑
function dlrWings(M, F) {
  const s = statsOf(F);
  if (F.st === 'air' && F.jumps >= s.maxJumps && !F.dlrWingJ) { F.jumps = s.maxJumps - 1; F.dlrWingJ = 1; }
  const air = F.y < 0 && (F.st === 'air' || (F.st === 'attack' && moveOf(F) && moveOf(F).air));
  if (!air || F.vy <= 0) { if (F.anim === 'dlrGlide' && F.st === 'air') playAnim(F, 'fall'); F.dlrGlide = 0; return; }
  F.vy -= s.gravity * F.grav * DLR_WING_FALL * DT;
  F.vy = Math.min(F.vy, s.fallMax * 0.6);
  if (F.st === 'air' && held(F, IN.UP)) {
    F.vy = Math.min(F.vy, DLR_GLIDE_VY);
    if (F.anim !== 'dlrGlide') { playAnim(F, 'dlrGlide'); emit(M, 'dlrGlide', F, {}); }
    F.dlrGlide++;
  } else {
    if (F.anim === 'dlrGlide' && F.st === 'air') playAnim(F, 'fall');
    F.dlrGlide = 0;
  }
}
// o último acerto do combo fluido muta; o Abraço muta o lugar vazio; em Delírio o golpe de base agenda o eco
function dlrOnContact(M, A, D, r, h, p, P) {
  if (!A.dlrQ || M.phase !== 'fight') return;
  if (r === 'hit' && A.st === 'attack' && A.mv) {
    if (FIN_IDS.has(A.mv) && h.big === 2 && !h.dlrEcho) dlrMutate(M, A, 'combo');
    else if (A.mv === 'HB' && h.dlrHug) dlrMutate(M, A, 'hug', 'empty');
  }
  if (A.dlrSigMv < -1 && r === 'hit' && M.frame + A.dlrSigMv + 2 <= 60) { A.dlrSigHit++; A.dlrSigMv = -1; }
  if (!P && !h.dlrEcho && dlrEchoes(A)) dlrEchoMark(M, A, r, p);
}
// o golpe de agora ecoa? (em Delírio, golpe de base que não fecha combo); a marca é o ponto do acerto
function dlrEchoes(F) {
  const mv = F.dlrDel > 0 && F.st === 'attack' && moveOf(F);
  return !!mv && !mv.special && !mv.super && !FIN_IDS.has(mv.id.split('~')[0]) && mv.tier >= 1 && mv.tier <= 3;
}
function dlrEchoMark(M, F, r, p) {
  if (r === 'hit' || r === 'block') { F.dlrEchoAt = M.frame + DLR_ECHO_DT; F.dlrEchoX = p[0]; F.dlrEchoY = p[1]; }
}
// em Delírio ele leva +10%: o quanto o golpe tirou, medido entre o absorbHit e o onDefend
function dlrAbsorbHit(M, D) { D.dlrHp0 = D.hp; return false; }
function dlrOnDefend(M, D, A, r, hit) {
  if (r !== 'hit' || !(D.dlrDel > 0) || hit.cine || M.phase !== 'fight') return;
  const ex = Math.round(Math.max(0, D.dlrHp0 - D.hp) * DLR_DEL_TAKE);
  if (ex > 0 && D.hp - ex > 0) { D.hp -= ex; D.comboDmg = (D.comboDmg || 0) + ex; }
}
function dlrCanStart(M, F, id) {
  dlrInit(M, F);
  // o Despertar tonto não aceita golpe (o estado é o de atordoado: nada sai)
  return !(id === 'SD' && F.dlrWake > 0);
}
Object.assign(DLR_DEF, {
  onTick: dlrOnTick, onStart: dlrOnStart, afterState: dlrAfterState, canStart: dlrCanStart,
  onContact: dlrOnContact, onDefend: dlrOnDefend, absorbHit: dlrAbsorbHit,
});

// ---------- ajudas dos roteiros ----------
// leva o Delírio até (tx, ty) neste quadro, compensando a gravidade
function dlrGoTo(F, tx, ty) {
  const lim = dlrLim();
  tx = clamp(tx, -lim, lim); ty = Math.min(0, ty);
  F.vx = (tx - F.x) / DT;
  F.vy = (ty - F.y) / DT - statsOf(F).gravity * F.grav * DT;
}
// segura o rival num ponto do mundo (atordoado, sem deslizar); a base do lerp é a posição do fim do quadro anterior
function dlrHoldAt(O, x, y, k, anim) {
  const Q = dlrFoe(O);
  if (O.st === 'hitstun') { setState(O, 'juggle'); O.sf = 1 - dlrLate(O); O.stunT = 12; }
  O.x = lerp(Q.x, clamp(x, -dlrLim(), dlrLim()), k); O.y = Math.min(-2, lerp(Q.y, y, k));
  O.vx = 0; O.grav = 1; O.noPush = 1;
  O.vy = O.slot === 1 ? -statsOf(O).gravity * (O.st === 'juggle' ? 0.92 + O.juggle * 0.045 : 1) * DT : 0;
  O.stunT = Math.max(O.stunT, O.sf + 8 + dlrLate(O));
  if (anim && O.anim !== anim) playAnim(O, anim);
}
const DLR_HELD_ST = new Set(['hitstun', 'juggle']);
const dlrCanHold = (F, O) => (F.hitMask & 1) && DLR_HELD_ST.has(O.st) && O.hp > 0 && F.connected && F.confirmed;
// segura o rival de pé onde está
function dlrPin(M, F, O, f, f0, f1, anim) {
  if (f < f0 || f > f1 || !dlrCanHold(F, O)) return false;
  const Q = dlrFoe(O);
  if (Q.y < -2) { dlrHoldAt(O, Q.x, Q.y, 0.4, 'airHit'); return true; }
  O.x = Q.x; O.vx = 0; O.noPush = 1;
  O.stunT = Math.max(O.stunT, O.sf + 8 + dlrLate(O));
  if (anim && O.anim !== anim) playAnim(O, anim);
  if (f === f1) O.noPush = 0;
  return true;
}
// leva o rival junto, à frente, a `gap`
function dlrCarryAhead(F, O, gap, k) {
  O.x = lerp(dlrFoe(O).x, clamp(F.x + F.face * gap, -dlrLim(), dlrLim()), k);
  O.vx = 0; O.noPush = 1;
  O.stunT = Math.max(O.stunT, O.sf + 8 + dlrLate(O));
}
// a forma do combo: cresce no quadro f0 e some no fim do golpe (o desenho lê F.dlrCmb; a física do tentáculo e da
// cauda acorda junto)
function dlrComboForm(M, F, form, f, f0) {
  if (f !== f0) return;
  F.dlrCmb = form; F.dlrCmbAt = M.frame; F.dlrCmbMv = F.mvAt;
  if (typeof dlrChainArm === 'function') dlrChainArm(M, F);
  emit(M, 'dlrGrow', F, { form, arm: dlrIsArm(form) });
}
// a forma do combo ainda vale (mesmo golpe)
const dlrCmbOf = F => (F.dlrCmb && F.dlrCmbMv === F.mvAt && F.st === 'attack' ? F.dlrCmb : 0);

// ---------- poses de base ----------
Object.assign(DLR_DEF.poses, dlrPoses({
  // toque febril: a mão da frente sai aberta, os dedos tortos espalmados
  dlrPokeW: { hip: [-8, -80], ln: 4, hd: 10, hF: [14, -2], hB: [8, 28], fF: [38, 0], fB: [-42, 0] },
  dlrPoke: { hip: [10, -76], ln: 18, hd: 2, hF: [62, -14], hB: [-10, 26], fF: [52, 0], fB: [-40, -2], aux: 1 },
  dlrPokeEnd: { hip: [6, -78], ln: 12, hd: 6, hF: [46, -4], hB: [-8, 26], fF: [50, 0], fB: [-40, 0] },
  // unha torta: a mão de trás sobe pelo ombro e arranha em diagonal para baixo
  dlrClawW: { hip: [-6, -80], ln: 0, hd: 14, hF: [26, 10], hB: [14, -44], fF: [38, 0], fB: [-44, 0] },
  dlrClaw: { hip: [14, -74], ln: 24, hd: -4, hF: [2, 22], hB: [58, 8], fF: [56, 0], fB: [-38, -4], aux: 1 },
  dlrClawEnd: { hip: [12, -76], ln: 18, hd: 2, hF: [8, 18], hB: [44, 20], fF: [54, 0], fB: [-38, -2] },
  // punho de febre: as mãos entrelaçadas sobem por cima da cabeça e descem com o corpo inteiro
  dlrFistW: { hip: [-12, -84], ln: -16, hd: -10, hF: [10, -60], hB: [4, -58], fF: [36, 0], fB: [-46, 0], glow: 0.3 },
  dlrFist: { hip: [18, -64], ln: 36, hd: 6, hF: [58, 16], hB: [52, 20], fF: [62, 0], fB: [-40, -4], glow: 0.8 },
  dlrFistEnd: { hip: [16, -64], ln: 30, hd: 12, hF: [52, 30], hB: [46, 32], fF: [60, 0], fB: [-40, 0] },
  // empurrão do pesadelo: as palmas no peito do rival e o corpo inteiro atrás, torto
  dlrShoveW: { hip: [-16, -74], ln: 16, hd: 14, hF: [6, 6], hB: [2, 12], fF: [30, 0], fB: [-56, 0] },
  dlrShove: { hip: [28, -72], ln: 30, hd: -2, hF: [62, -10], hB: [58, -2], fF: [72, 0], fB: [-36, -8], glow: 0.5, aux: 1 },
  dlrShoveEnd: { hip: [24, -74], ln: 22, hd: 6, hF: [48, 0], hB: [44, 6], fF: [70, 0], fB: [-36, 0] },
  // gancho delirante: agacha torcido e a mão sobe girando o corpo
  dlrUpW: { hip: [-4, -58], ln: 26, hd: 10, hF: [20, 36], hB: [-22, 16], fF: [40, 0], fB: [-40, 0], glow: 0.3 },
  dlrUp: { hip: [12, -92], ln: -10, hd: -20, hF: [36, -56], hB: [-30, 2], fF: [42, 0], fB: [-30, -8], glow: 1, aux: 1 },
  dlrUpTop: { hip: [6, -94], ln: -16, hd: -24, hF: [22, -62], hB: [-30, 8], fF: [40, 0], fB: [-26, -12], glow: 0.6 },
  // chute descalço: reto, o dedão virado para cima
  dlrKickW: { hip: [-8, -84], ln: 2, hd: 10, hF: [30, -10], hB: [-22, 10], fF: [24, -32], fB: [-30, 0] },
  dlrKick: { hip: [6, -86], ln: -18, hd: 14, hF: [24, -20], hB: [-36, -4], fF: [90, -50], fB: [-28, 0] },
  dlrKickEnd: { hip: [8, -84], ln: -8, hd: 10, hF: [30, -12], hB: [-30, 6], fF: [62, -18], fB: [-30, 0] },
  // rasteira de camisola: a barra varre o chão junto
  dlrSweepW: { hip: [-6, -56], ln: 24, hd: 8, hF: [34, 18], hB: [-12, 24], fF: [36, 0], fB: [-42, 0] },
  dlrSweep: { hip: [6, -38], ln: 38, hd: 0, hF: [36, 30], hB: [-26, 14], fF: [102, -4], fB: [-30, 0] },
  // no ar
  dlrAirPokeW: { hip: [0, -92], ln: 4, hd: 8, hF: [16, -22], hB: [-24, 6], fF: [22, -40], fB: [-10, -24] },
  dlrAirPoke: { hip: [0, -90], ln: 24, hd: -4, hF: [58, 18], hB: [-30, 8], fF: [24, -38], fB: [-12, -18], aux: 1 },
  dlrAirKneeW: { hip: [0, -94], ln: 10, hd: 8, hF: [26, -16], hB: [-26, -4], fF: [6, -46], fB: [-16, -30] },
  dlrAirKnee: { hip: [0, -90], ln: -12, hd: 12, hF: [22, -22], hB: [-30, -10], fF: [48, -54], fB: [-20, -28] },
  dlrAirHugW: { hip: [0, -94], ln: -20, hd: 4, hF: [14, -58], hB: [-20, -54], fF: [20, -38], fB: [-14, -24], glow: 0.3 },
  dlrAirHug: { hip: [0, -90], ln: 40, hd: -8, hF: [52, 32], hB: [44, 36], fF: [-20, -48], fB: [-36, -34], glow: 0.8, aux: 1 },
}));

MOVES.delirio = {
  L1: {
    name: 'Toque Febril', s: 5, a: 3, r: 12,
    anim: [[0, 'ready'], [3, 'dlrPokeW', 'o'], [5, { p: 'dlrPoke', gh: 0.3 }, 'snap'], [8, 'dlrPoke'], [12, 'dlrPokeEnd', 'o'], [20, 'ready', 'sine']],
    vel: [[0, 0], [3, 240], [6, 0]],
    hits: [{ f: 5, n: 3, seg: DLR_ARM_F, pad: 18, dmg: 32, stun: 18, bstun: 11, kb: [200, 0], stop: 5, h: 'mid', fx: 'dlrSlap', sfx: 'dlrSlap' }],
    ev: [[3, 'dlrPushFx'], [5, 'dlrHandFx']],
    cancel: ['L2', 'K', 'HF', 'HU', 'S', 'X'], cw: [5, 15],
  },
  L2: {
    name: 'Unha Torta', s: 6, a: 3, r: 13,
    anim: [[0, 'dlrPoke'], [3, { p: 'dlrClawW', gh: 0.2 }, 'o'], [6, { p: 'dlrClaw', gh: 0.5 }, 'snap'], [9, 'dlrClaw'], [13, 'dlrClawEnd', 'o'], [22, 'ready', 'sine']],
    vel: [[0, 0], [3, 260], [7, 0]],
    hits: [{ f: 6, n: 3, seg: DLR_ARM_B, pad: 20, dmg: 34, stun: 21, bstun: 12, kb: [230, 0], stop: 5, h: 'mid', fx: 'dlrScratch', sfx: 'dlrScratch' }],
    ev: [[3, 'dlrPushFx'], [6, 'dlrClawFx']],
    cancel: ['H', 'HF', 'HU', 'K', 'S', 'X'], cw: [6, 16],
  },
  H: {
    name: 'Punho de Febre', s: 13, a: 4, r: 20,
    anim: [[0, 'ready'], [6, { p: 'dlrFistW', gh: 0.1 }, 'o'], [11, { p: 'dlrFistW', hip: [-14, -86] }, 'sine'], [13, { p: 'dlrFist', gh: 0.9 }, 'snap'], [17, 'dlrFist'], [26, 'dlrFistEnd', 'o'], [37, 'ready', 'sine']],
    vel: [[0, 0], [10, -30], [12, 420], [16, 100], [19, 0]],
    hits: [{ f: 13, n: 4, seg: [DLR_ARM_F, DLR_ARM_B], pad: 24, dmg: 78, stun: 26, bstun: 17, kb: [470, 0], stop: 9, h: 'mid', fx: 'dlrHeavy', sfx: 'dlrThud', big: 1, chip: 5 }],
    ev: [[6, 'dlrFeverFx'], [13, 'dlrHeavyFx']],
    cancel: ['S', 'X'], cw: [13, 31],
  },
  HF: {
    name: 'Empurrão do Pesadelo', s: 14, a: 5, r: 20,
    anim: [[0, 'ready'], [8, { p: 'dlrShoveW', gh: 0.2 }, 'o'], [12, { p: 'dlrShoveW', hip: [-20, -70] }], [14, { p: 'dlrShove', gh: 1 }, 'snap'], [19, 'dlrShove'], [27, 'dlrShoveEnd', 'o'], [39, 'ready', 'sine']],
    vel: [[0, 0], [11, 0], [13, 820], [18, 340], [22, 0]],
    hits: [{ f: 14, n: 5, seg: [DLR_ARM_F, DLR_ARM_B], pad: 28, dmg: 74, stun: 28, bstun: 16, kb: [640, 0], stop: 9, h: 'mid', fx: 'dlrHeavy', sfx: 'dlrThud', big: 1, chip: 5 }],
    ev: [[11, 'dlrRushFx'], [14, 'dlrHeavyFx']],
    cancel: ['S', 'X'], cw: [14, 30],
  },
  HU: {
    name: 'Gancho Delirante', s: 10, a: 5, r: 21,
    anim: [[0, 'ready'], [5, { p: 'dlrUpW', gh: 0.2 }, 'o'], [10, { p: 'dlrUp', gh: 0.9 }, 'snap'], [13, 'dlrUpTop'], [16, { p: 'dlrUpTop', gh: 0.3 }], [26, { p: 'dlrFall', gh: 0 }, 'o'], [36, 'ready', 'sine']],
    vel: [[0, 0], [5, 320], [10, 60], [12, 0]],
    hits: [{ f: 10, n: 5, seg: DLR_ARM_F, pad: 26, dmg: 64, stun: 34, bstun: 14, kb: [60, -1050], akb: [60, -1000], stop: 8, h: 'mid', fx: 'dlrUpFx', sfx: 'dlrThud', big: 1, jp: 0 }],
    ev: [[5, 'dlrFeverFx'], [10, 'dlrUpperFx']],
    jc: true, cancel: ['S', 'X'], cw: [10, 26],
  },
  K: {
    name: 'Chute Descalço', s: 8, a: 4, r: 14,
    anim: [[0, 'ready'], [4, 'dlrKickW', 'o'], [8, { p: 'dlrKick', gh: 0.4 }, 'o'], [12, 'dlrKick'], [17, { p: 'dlrKickEnd', gh: 0 }, 'o'], [26, 'ready', 'sine']],
    vel: [[0, 0], [3, 360], [8, 90], [10, 0]],
    hits: [{ f: 8, n: 4, seg: DLR_LEG_HIP, pad: 22, dmg: 50, stun: 19, bstun: 13, kb: [390, 0], stop: 6, h: 'mid', fx: 'dlrKick', sfx: 'dlrKick' }],
    ev: [[4, 'dlrPushFx'], [8, 'dlrKickFx']],
    cancel: ['H', 'HF', 'HU', 'S', 'X'], cw: [8, 20],
  },
  KD: {
    name: 'Rasteira de Camisola', s: 9, a: 5, r: 17,
    anim: [[0, 'ready'], [4, 'dlrSweepW', 'o'], [9, { p: 'dlrSweep', gh: 0.5 }, 'snap'], [14, 'dlrSweep'], [22, 'dlrSweepW', 'o'], [31, 'ready', 'sine']],
    vel: [[0, 0], [4, 170], [9, 0]],
    hits: [{ f: 9, n: 5, seg: DLR_LEG, pad: 20, dmg: 48, stun: 20, bstun: 12, kb: [200, 0], kd: true, stop: 6, h: 'low', fx: 'dlrKick', sfx: 'dlrSweep' }],
    ev: [[4, 'dlrPushFx'], [9, 'dlrSweepFx']],
    cancel: ['S', 'X'], cw: [9, 22],
  },
  JL: {
    name: 'Mão que Cai', s: 5, a: 4, r: 11, air: true, landLag: 5,
    anim: [[0, 'dlrFall'], [3, 'dlrAirPokeW', 'o'], [5, { p: 'dlrAirPoke', gh: 0.5 }, 'snap'], [9, { p: 'dlrAirPoke', gh: 0.2 }], [20, { p: 'dlrFall', gh: 0 }, 'sine']],
    hits: [{ f: 5, n: 4, seg: DLR_ARM_F, pad: 22, dmg: 34, stun: 18, kb: [220, -180], akb: [200, -320], stop: 5, h: 'high', fx: 'dlrSlap', sfx: 'dlrSlap' }],
    ev: [[5, 'dlrHandFx']],
    cancel: ['JK', 'JH', 'JS'], cw: [5, 16],
  },
  JK: {
    name: 'Joelho no Ar', s: 6, a: 5, r: 12, air: true, landLag: 5,
    anim: [[0, 'dlrFall'], [3, 'dlrAirKneeW', 'o'], [6, { p: 'dlrAirKnee', gh: 0.6 }, 'snap'], [11, { p: 'dlrAirKnee', gh: 0.2 }], [23, { p: 'dlrFall', gh: 0 }, 'sine']],
    hits: [{ f: 6, n: 5, seg: [DLR_KNEE], pad: 26, dmg: 46, stun: 20, kb: [320, -120], akb: [300, -320], stop: 6, h: 'high', fx: 'dlrKick', sfx: 'dlrKick' }],
    ev: [[6, 'dlrKickFx']],
    cancel: ['JH', 'JS'], cw: [6, 17],
  },
  JH: {
    name: 'Abraço Despencado', s: 9, a: 7, r: 13, air: true, landLag: 9,
    anim: [[0, 'dlrFall'], [4, { p: 'dlrAirHugW', gh: 0.2 }, 'o'], [9, { p: 'dlrAirHug', gh: 0.9 }, 'snap'], [16, { p: 'dlrAirHug', gh: 0.4 }], [29, { p: 'dlrFall', gh: 0 }, 'sine']],
    impulse: [[9, 700, 140]],
    hits: [{ f: 9, n: 7, seg: [DLR_ARM_F, DLR_ARM_B], pad: 26, dmg: 62, stun: 22, kb: [260, -220], akb: [200, 820], gb: true, stop: 8, h: 'high', fx: 'dlrHeavy', sfx: 'dlrThud', big: 1 }],
    ev: [[4, 'dlrFeverFx'], [9, 'dlrHeavyFx']],
  },
};
