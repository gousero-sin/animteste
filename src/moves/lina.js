// Golpes de Lina (dados) — a mecânica LINHA ESTICADA e a base: o carimbo de palma, a vareta, o passo de ombro, o
// cotovelo de selo, o chute de correio, a rasteira de joelheira e os aéreos. Os outros ficam em lina-plus.js (direções e
// etapa 2), lina-special.js (especiais, a rasante, o supremo e a IA), lina-combos.js (os dez combos fluidos) e
// lina-extra.js (cinemática do supremo, câmera e o cadastro).
//
// MECÂNICA DE ASSINATURA — LINHA ESTICADA. Tudo é estado da simulação (determinístico), no próprio lutador, com `lna`:
//  - VIAGEM (F.lnaTrip): 0 sem viagem, 1 viva, 2 gasta até o pouso. Só um salto voluntário do chão a inicia (o quadro em
//    que o agachamento do pulo vira ar); o superpulo do cancelamento, o pulo de parede, o quique e qualquer impulso de
//    fora (rival, objeto, gêiser) nunca iniciam nem devolvem viagem. F.lnaApex guarda a maior altura real (-F.y) do
//    salto que armou a viagem. O SEGUNDO PULO (pulo duplo, maxJumps 2) é um pulo comum: não arma nem devolve viagem;
//    com a viagem viva ela continua, e o ápice fica congelado na altura de antes dele (F.lnaJ2), então a queda segue
//    medida desde o ápice do primeiro salto.
//  - FAIXA (lnaTier): a altura perdida desde o ápice, lida da posição real (sem somar quedas): de 48 u a menos de 112 u
//    libera a rasante curta, de 112 u em diante a longa; com menos de 40 u de altura, na subida ou sem viagem viva, nada.
//    O HUD e a variante usam a mesma função sobre o mesmo estado (o fim do quadro anterior), então sempre concordam.
//  - `JS` lê a faixa em onStart e, no mesmo quadro (afterState, como yngAfterState), troca pela versão pré-compilada:
//    JS (corte comum), JS~C (curta) ou JS~L (longa). A rasante gasta a viagem ao iniciar e fixa o sentido que Lina
//    encarava. Quatro quadros de abertura parada (vulnerável), depois o avanço a 840 u/s por 7 ou 12 quadros vivos
//    (98 ou 168 u em espaço livre). Na abertura e na passagem a queda fica entre 0 e 120 u/s DEPOIS da gravidade que o
//    integrate soma (o limite desconta g·dt): Lina nunca sobe, e os stats nunca mudam.
//  - O primeiro contato (acerto, defesa, armadura) ou a parede encerram o avanço; o golpe tem um acerto só. No fim
//    natural, a gravidade volta e o avanço amortece. O pouso corta a recuperação: 14 quadros se errou ou foi defendida,
//    9 se acertou. Pulo de parede, quique, golpe recebido, impulso de fora e combo aéreo (golpe aéreo que conecta)
//    encerram a viagem viva; o segundo pulo, não.
//  - Hitstop, cinemática e super flash não chamam o passo do lutador: não gastam percurso nem quadros.
//  - F.lnaCnt conta curtas, longas, erros, defendidas, acertos e punições no pouso (IA e equilíbrio); os outros campos
//    voltam ao começo a cada round.
'use strict';

const LNA_DROP_C = 48, LNA_DROP_L = 112, LNA_H_MIN = 40, LNA_EPS = 1e-6;
const LNA_V = 840, LNA_FALL = 120, LNA_DECAY = 0.55;
const LNA_LAND_MISS = 14, LNA_LAND_HIT = 9;
const LNA_VARIANT = ['JS', 'JS~C', 'JS~L'];
// estados que encerram a viagem viva (golpe recebido, parede, cinemática, agarrão)
const LNA_BREAK = new Set(['hitstun', 'juggle', 'airRecover', 'ko', 'koDown', 'down', 'getup', 'tech', 'cine', 'cineVictim', 'grabbed',
  'gbreak', 'frozen', 'thaw', 'stagger', 'parried', 'blockstun', 'wall', 'dizzy']);
const LNA_BREAK_ANIM = new Set(['wallJump', 'jump2', 'jump2b', 'wallSlide']);
const LNA_J2_ANIM = new Set(['jump2', 'jump2b']);

// linhas de juntas dos acertos
const LNA_ARM_F = ['sh', 'eF', 'hF'];
const LNA_ARM_B = ['sh', 'eB', 'hB'];
const LNA_LEG_F = ['kF', 'fF'];
const LNA_LEG_HIP_F = ['hip', 'kF', 'fF'];
const LNA_LEG_HIP_B = ['hip', 'kB', 'fB'];
const LNA_KNEE_F = ['hip', 'kF'];
const LNA_BODY = ['hip', 'chest', 'neck', 'sh'];

const lnaLim = () => ARENA.half - ARENA.wallPad;
// o rival como estava no fim do quadro anterior (igual para os dois slots)
const lnaFoe = O => histAt(O, 0) || O;
// o lado de um empate: com d exatamente 0 fica o lado de antes
const lnaSide = (d, fb) => (d > 0 ? 1 : d < 0 ? -1 : fb);

// ---------- estado ----------
function lnaInit(M, F) {
  if (F.lnaRound === M.round && F.lnaCnt) return;
  F.lnaRound = M.round;
  F.lnaTrip = 0; F.lnaApex = 0; F.lnaDir = F.face || 1; F.lnaIntent = 0; F.lnaSwapAt = -1; F.lnaStop = false;
  F.lnaWas = F.st; F.lnaVy = 0; F.lnaVyP = 0; F.lnaSJ = false; F.lnaTierWas = 0; F.lnaLandF = -1; F.lnaWhy = '';
  F.lnaJ2 = false; F.lnaJumpsP = F.jumps || 0;
  // as contagens são da partida inteira (a IA e o equilíbrio leem no fim); o resto volta a cada round
  if (!F.lnaCnt) F.lnaCnt = { c: 0, l: 0, miss: 0, blk: 0, hit: 0, pun: 0, dive: 0, j2: 0 };
}
// a faixa da rasante que `JS` daria agora (0 corte comum, 1 curta, 2 longa); é também o que o HUD mostra
function lnaTier(F) {
  if (!F || F.lnaTrip !== 1) return 0;
  const h = -F.y;
  if (h < LNA_H_MIN - LNA_EPS) return 0;
  const drop = Math.max(F.lnaApex || 0, h) - h;
  return drop >= LNA_DROP_L - LNA_EPS ? 2 : drop >= LNA_DROP_C - LNA_EPS ? 1 : 0;
}
// a velocidade vertical que o integrate vai deixar (a mesma conta de src/engine/fighter.js): o que vier diferente no
// próximo quadro veio de fora (rival, objeto, gêiser)
function lnaPredictVy(F) {
  if (!(F.y < 0 || F.vy < 0)) return F.vy;
  const s = statsOf(F);
  let g = s.gravity * F.grav;
  if (F.st === 'juggle') g *= 0.92 + F.juggle * 0.045;
  if (F.st === 'cine' || F.st === 'cineVictim' || F.st === 'grabbed') g = 0;
  if (F.st === 'airdash') g *= 0.12;
  return Math.min(s.fallMax * (F.st === 'juggle' || F.st === 'ko' ? 1.4 : 1), F.vy + g * DT);
}
function lnaEndTrip(M, F, why) {
  if (!F.lnaTrip) return;
  const was = F.lnaTrip;
  F.lnaTrip = 0; F.lnaTierWas = 0; F.lnaWhy = why;
  emit(M, 'lnaTripEnd', F, { why, was });
}

// ---------- passo por quadro ----------
function lnaOnTick(M, F) {
  lnaInit(M, F);
  // superpulo (cancelamento do lançador): não inicia viagem
  F.lnaSJ = F.st === 'prejump' ? !!F.superJump : false;
  if (!F.lnaTrip) return;
  if (F.y >= 0) { lnaEndTrip(M, F, 'land'); return; }
  if (F.lnaTrip !== 1) return;
  const mv = F.st === 'attack' ? moveOf(F) : null;
  let why = null;
  if (LNA_BREAK.has(F.st)) why = 'hit';
  else if (F.st === 'air' && LNA_BREAK_ANIM.has(F.anim) && !(F.lnaJ2 && LNA_J2_ANIM.has(F.anim))) why = F.anim === 'jump2b' ? 'bounce' : 'wall';
  else if (mv && mv.air && !mv.lnaPass && F.connected) why = 'combo';
  else if ((F.st === 'air' || (mv && mv.air)) && F.vy < F.lnaVyP - 1) why = 'impulse';
  if (why) { lnaEndTrip(M, F, why); return; }
  // cada limiar estala uma vareta (e fecha ao sair da faixa viável)
  const t = lnaTier(F);
  if (t !== F.lnaTierWas) { emit(M, 'lnaSnap', F, { tier: t, up: t > F.lnaTierWas ? 1 : 0 }); F.lnaTierWas = t; }
}
function lnaOnStart(M, F, O, id) {
  lnaInit(M, F);
  if (id === 'JS') F.lnaIntent = lnaTier(F);
}
// abre a pipa: troca `JS` pela rasante pré-compilada da faixa e trava o sentido
function lnaOpen(M, F, tier) {
  const id = LNA_VARIANT[tier], mv = charOf(F).moves[id];
  if (!mv) return;
  F.mv = id;
  playAnim(F, mv.animId);
  F.lnaTrip = 2; F.lnaDir = F.face || 1; F.lnaStop = false; F.lnaTierWas = 0;
  F.lnaCnt[tier === 2 ? 'l' : 'c']++;
  emit(M, 'lnaOpen', F, { tier, dir: F.lnaDir, h: -F.y });
}
function lnaStopPass(M, F, why) {
  F.lnaStop = true;
  F.vx = 0;
  emit(M, 'lnaStop', F, { why });
}
// a passagem: abertura parada, avanço fixo, queda limitada; no contato ou na parede, para
function lnaPass(M, F) {
  const mv = moveOf(F), f = F.mf, end = mv.s + mv.a, dir = F.lnaDir;
  if (!F.lnaStop && f < end) {
    if (F.connected) lnaStopPass(M, F, 'contact');
    else if (f >= mv.s && Math.abs(F.x) >= lnaLim() - 1 && dir * F.x > 0) lnaStopPass(M, F, 'wall');
  }
  if (!F.lnaStop && f === end) emit(M, 'lnaEnd', F, {});
  if (F.lnaStop || f >= end) F.vx = Math.abs(F.vx) < 2 ? 0 : F.vx * LNA_DECAY;
  else F.vx = f < mv.s ? 0 : dir * LNA_V;
  if (!F.lnaStop && f < end) {
    // depois daqui o integrate soma g·dt: o limite já desconta, para a queda ficar entre 0 e 120 u/s
    const g = statsOf(F).gravity * F.grav * DT;
    F.vy = clamp(F.vy, -g, LNA_FALL - g);
  }
}
// o pouso corta a recuperação: 9 quadros se acertou, 14 se errou ou foi defendida (o rival pune)
function lnaPassLand(M, F) {
  const hit = !!F.confirmed;
  F.landLag = hit ? LNA_LAND_HIT : LNA_LAND_MISS;
  if (!F.connected) F.lnaCnt.miss++;
  F.lnaLandF = hit ? -1 : M.frame + F.landLag;
  lnaEndTrip(M, F, 'land');
  emit(M, 'lnaLand', F, { lag: F.landLag, hit: hit ? 1 : 0, blk: F.connected && !hit ? 1 : 0 });
}
// a troca pela variante e a passagem, depois do estado e antes do integrate
function lnaAfterState(M, F) {
  if (!F.lnaCnt) return;
  // o salto voluntário: o agachamento do pulo acabou de virar ar
  if (F.st === 'air' && F.sf === 0 && F.lnaWas === 'prejump' && !F.lnaSJ) {
    F.lnaTrip = 1; F.lnaApex = Math.max(0, -F.y); F.lnaTierWas = 0; F.lnaWhy = ''; F.lnaJ2 = false;
  }
  // o segundo pulo (o contador de pulos subiu no ar, fora do agachamento): congela o ápice, não mexe na viagem
  const j2 = F.st === 'air' && F.jumps > F.lnaJumpsP && F.lnaWas !== 'prejump' && LNA_J2_ANIM.has(F.anim);
  if (j2) { if (F.lnaTrip === 1) F.lnaJ2 = true; F.lnaCnt.j2++; emit(M, 'lnaJump2', F, { trip: F.lnaTrip }); }
  if (F.lnaTrip === 1 && !F.lnaJ2) F.lnaApex = Math.max(F.lnaApex, -F.y);
  // pulo de parede ou quique decididos neste quadro: a viagem acaba já (sem esperar o próximo onTick)
  if (!j2 && F.lnaTrip === 1 && F.st === 'air' && LNA_BREAK_ANIM.has(F.anim) && !(F.lnaJ2 && LNA_J2_ANIM.has(F.anim))) {
    lnaEndTrip(M, F, F.anim === 'jump2b' ? 'bounce' : 'wall');
  }
  if (F.st === 'attack' && F.mv && F.lnaSwapAt !== F.mvAt) {
    F.lnaSwapAt = F.mvAt;
    if (F.mv === 'JS' && F.lnaTrip === 1 && F.lnaIntent > 0) lnaOpen(M, F, F.lnaIntent);
    else if (F.mv === 'JSD' && F.lnaTrip === 1) { F.lnaTrip = 2; F.lnaTierWas = 0; F.lnaCnt.dive++; emit(M, 'lnaDive', F, {}); }
  }
  if (F.st === 'attack' && F.mv) { const mv = moveOf(F); if (mv && mv.lnaPass) lnaPass(M, F); }
  F.lnaWas = F.st; F.lnaJumpsP = F.jumps;
  F.lnaVyP = lnaPredictVy(F);
}
function lnaOnContact(M, A, D, r, h, p, P) {
  if (!A.lnaCnt || P) return;
  const mv = A.mv ? charOf(A).moves[A.mv] : null;
  // combo aéreo: o golpe aéreo comum que conecta encerra a viagem já no quadro do contato (o quique vem junto)
  if (A.lnaTrip === 1 && (!mv || (mv.air && !mv.lnaPass))) { lnaEndTrip(M, A, 'combo'); return; }
  if (!mv || !mv.lnaPass) return;
  if (r === 'hit') A.lnaCnt.hit++;
  else if (r === 'block') A.lnaCnt.blk++;
}
// o pouso punível: o golpe que entra enquanto ela ainda está no pouso da rasante errada conta como punição
function lnaOnDefend(M, D, A, r) {
  lnaInit(M, D);
  // queda interrompida: o golpe recebido (ou defendido no ar) encerra a viagem já no quadro do contato
  if (D.lnaTrip === 1 && (r === 'hit' || r === 'block')) lnaEndTrip(M, D, 'hit');
  if (r !== 'hit' || D.lnaLandF < 0) return;
  if (M.frame <= D.lnaLandF) { D.lnaCnt.pun++; emit(M, 'lnaPunished', D, { attacker: A.slot }); }
  D.lnaLandF = -1;
}
Object.assign(LNA_DEF, { onTick: lnaOnTick, onStart: lnaOnStart, afterState: lnaAfterState, onContact: lnaOnContact, onDefend: lnaOnDefend });

// ---------- ajudas dos roteiros ----------
// corre até ficar a `gap` do rival (posição do fim do quadro anterior)
function lnaChase(F, O, gap, maxV) {
  const d = (lnaFoe(O).x - F.x) * F.face - gap;
  F.vx = F.face * clamp(d * 14, -maxV * 0.3, maxV);
}
const LNA_HELD = new Set(['hitstun', 'juggle']);
// o primeiro acerto do golpe entrou e o rival ainda está atordoado
const lnaCanHold = (F, O) => (F.hitMask & 1) && LNA_HELD.has(O.st) && O.hp > 0 && F.connected && F.confirmed;
// segura o rival de pé onde está enquanto ela trabalha em volta dele
function lnaPin(F, O, f, f0, f1, anim) {
  if (f < f0 || f > f1 || !lnaCanHold(F, O)) return false;
  const Q = lnaFoe(O);
  if (Q.y < -2) return false;
  O.x = Q.x; O.vx = 0; O.noPush = 1;
  O.stunT = Math.max(O.stunT, O.sf + 8);
  if (anim && O.anim !== anim) playAnim(O, anim);
  if (f === f1) O.noPush = 0;
  return true;
}
// leva o rival junto, à frente, a `gap`
function lnaCarry(F, O, gap, k) {
  const lim = lnaLim();
  O.x = lerp(lnaFoe(O).x, clamp(F.x + F.face * gap, -lim, lim), k);
  O.vx = 0; O.noPush = 1;
  O.stunT = Math.max(O.stunT, O.sf + 8);
}
// passa para o outro lado do rival em arco (de f0 a f1, chegando a `gap` do outro lado) e vira para ele na chegada;
// encostada na parede, para do lado de cá
function lnaVault(M, F, O, f, f0, f1, gap, peak) {
  if (f < f0 || f > f1) return;
  const lim = lnaLim();
  if (f === f0 || F.lnaVf !== f - 1) {
    const Q = lnaFoe(O), side = lnaSide(Q.x - F.x, F.face);
    let tx = Q.x + side * gap;
    if (Math.abs(tx) > lim) tx = Q.x - side * gap;
    F.lnaVx0 = F.x; F.lnaVtx = clamp(tx, -lim, lim);
    emit(M, 'mvfx', F, { name: 'lnaVaultFx', o: { x0: F.x, x1: F.lnaVtx }, mv: F.mv });
  }
  F.lnaVf = f;
  const u = (f - f0 + 1) / (f1 - f0 + 1), tx = lerp(F.lnaVx0, F.lnaVtx, Ease.sine(u)), ty = -peak * 4 * u * (1 - u);
  F.vx = (tx - F.x) / DT;
  F.vy = (Math.min(0, ty) - F.y) / DT - statsOf(F).gravity * F.grav * DT;
  if (f === f1) F.face = lnaSide(lnaFoe(O).x - F.x, -F.face);
}

// ---------- poses de base ----------
Object.assign(LNA_DEF.poses, lnaPoses({
  // carimbo curto: a palma da frente sai reta, a base do punho carimba
  lnaJabW: { hip: [-6, -76], ln: 2, hd: -2, hF: [16, -14], hB: [12, 18], fF: [34, 0], fB: [-36, 0] },
  lnaJab: { hip: [8, -74], ln: 14, hd: -6, hF: [62, -14], hB: [-10, 20], fF: [48, 0], fB: [-34, -2] },
  lnaJabEnd: { hip: [6, -75], ln: 10, hd: -4, hF: [44, -6], hB: [-8, 18], fF: [46, 0], fB: [-34, 0] },
  // contracarimbo: a palma de trás cruza e carimba por cima do braço da frente
  lnaJab2W: { hip: [-4, -75], ln: 4, hd: -2, hF: [30, -6], hB: [4, -4], fF: [36, 0], fB: [-36, 0] },
  lnaJab2: { hip: [12, -73], ln: 20, hd: -8, hF: [14, 6], hB: [62, -18], fF: [52, 0], fB: [-32, -2] },
  lnaJab2End: { hip: [10, -74], ln: 14, hd: -6, hF: [18, 8], hB: [42, -6], fF: [50, 0], fB: [-32, 0] },
  // vareta cruzada: puxa uma vareta da armação por cima do ombro e corta em diagonal
  lnaRodW: { hip: [-10, -76], ln: -8, hd: 4, hF: [-14, -42], hB: [16, -8], fF: [32, 0], fB: [-40, 0], nk: 1 },
  lnaRod: { hip: [14, -70], ln: 26, hd: -8, hF: [58, 4], hB: [-20, 16], fF: [56, 0], fB: [-34, -4], nk: 1 },
  lnaRodEnd: { hip: [10, -72], ln: 18, hd: -6, hF: [40, 26], hB: [-16, 14], fF: [52, 0], fB: [-34, 0], nk: 1 },
  // passo de remetente: os braços recolhidos, o ombro da bolsa na frente, o corpo inteiro atrás
  lnaShoulderW: { hip: [-14, -70], ln: 16, hd: -4, hF: [6, 14], hB: [-12, 18], fF: [30, 0], fB: [-52, 0] },
  lnaShoulder: { hip: [26, -66], ln: 32, hd: -14, hF: [14, 22], hB: [-12, 24], fF: [70, 0], fB: [-30, -10] },
  lnaShoulderEnd: { hip: [22, -68], ln: 22, hd: -10, hF: [24, 16], hB: [-10, 22], fF: [66, 0], fB: [-32, 0] },
  // cotovelo de selo: agacha e o cotovelo da frente sobe como quem carimba o céu
  lnaElbowUpW: { hip: [-4, -54], ln: 24, hd: -6, hF: [18, 30], hB: [-20, 14], fF: [38, 0], fB: [-38, 0] },
  lnaElbowUp: { hip: [10, -90], ln: -6, hd: -16, hF: [30, -50], hB: [-26, 2], fF: [40, 0], fB: [-28, -8] },
  lnaElbowTop: { hip: [6, -92], ln: -12, hd: -20, hF: [18, -58], hB: [-28, 8], fF: [38, 0], fB: [-24, -12] },
  // chute de correio: o chute reto de sola, empurrando
  lnaKickW: { hip: [-8, -80], ln: 2, hd: -4, hF: [28, -12], hB: [-20, 10], fF: [22, -30], fB: [-30, 0] },
  lnaKick: { hip: [6, -82], ln: -16, hd: 2, hF: [24, -18], hB: [-32, 0], fF: [88, -50], fB: [-28, 0] },
  lnaKickEnd: { hip: [8, -80], ln: -6, hd: -2, hF: [28, -12], hB: [-28, 6], fF: [60, -20], fB: [-28, 0] },
  // rasteira de joelheira: o joelho de trás no chão, a perna da frente varre rente
  lnaSweepW: { hip: [-6, -54], ln: 22, hd: -6, hF: [32, 16], hB: [-12, 22], fF: [34, 0], fB: [-40, 0] },
  lnaSweep: { hip: [6, -34], ln: 36, hd: -10, hF: [34, 28], hB: [-26, 14], fF: [100, -4], fB: [-30, 0] },
  // ---- no ar ----
  lnaAirSlapW: { hip: [0, -90], ln: 4, hd: -4, hF: [14, -22], hB: [-24, 6], fF: [22, -38], fB: [-10, -22] },
  lnaAirSlap: { hip: [0, -88], ln: 22, hd: -10, hF: [58, 12], hB: [-30, 8], fF: [24, -36], fB: [-12, -16] },
  lnaAirKneeW: { hip: [0, -92], ln: 10, hd: -2, hF: [26, -16], hB: [-26, -4], fF: [6, -46], fB: [-16, -30] },
  lnaAirKnee: { hip: [0, -88], ln: -10, hd: 2, hF: [22, -22], hB: [-30, -10], fF: [46, -54], fB: [-20, -28] },
  lnaAirRodW: { hip: [0, -92], ln: -20, hd: 12, hF: [-10, -54], hB: [8, -40], fF: [20, -36], fB: [-14, -22], nk: 1 },
  lnaAirRod: { hip: [0, -88], ln: 36, hd: -12, hF: [54, 26], hB: [-24, 10], fF: [-18, -46], fB: [-34, -30], nk: 1 },
  lnaAirPalmW: { hip: [0, -94], ln: -8, hd: 8, hF: [20, -40], hB: [-20, -30], fF: [16, -40], fB: [-16, -30] },
  lnaAirPalm: { hip: [0, -96], ln: 30, hd: -6, hF: [36, 44], hB: [-14, 30], fF: [-14, -50], fB: [-30, -40] },
  lnaAirStampW: { hip: [0, -94], ln: -18, hd: 12, hF: [10, -58], hB: [2, -56], fF: [20, -34], fB: [-14, -22] },
  lnaAirStamp: { hip: [0, -90], ln: 40, hd: -12, hF: [44, 40], hB: [38, 42], fF: [-20, -46], fB: [-34, -32] },
  lnaAirStompW: { hip: [0, -98], ln: 4, hd: -4, hF: [20, -30], hB: [-26, -20], fF: [10, -50], fB: [-12, -40] },
  lnaAirStomp: { hip: [0, -98], ln: -6, hd: 6, hF: [24, -34], hB: [-28, -24], fF: [16, -10], fB: [-16, -46] },
}));

MOVES.lina = {
  L1: {
    name: 'Carimbo Curto', s: 5, a: 3, r: 9,
    anim: [[0, 'ready'], [2, 'lnaJabW', 'o'], [5, { p: 'lnaJab', gh: 0.3 }, 'snap'], [8, 'lnaJab'], [11, 'lnaJabEnd', 'o'], [17, 'ready', 'sine']],
    vel: [[0, 0], [2, 60], [6, 0]],
    hits: [{ f: 5, n: 3, seg: LNA_ARM_F, pad: 18, dmg: 34, stun: 17, bstun: 11, kb: [200, 0], stop: 5, h: 'mid', fx: 'lnaStamp', sfx: 'lnaPalm' }],
    ev: [[5, 'lnaPalmFx']],
    cancel: ['S', 'X'], cw: [5, 14],
  },
  L2: {
    name: 'Contracarimbo', s: 5, a: 3, r: 11,
    anim: [[0, 'lnaJab'], [2, { p: 'lnaJab2W', gh: 0.2 }, 'o'], [5, { p: 'lnaJab2', gh: 0.4 }, 'snap'], [8, 'lnaJab2'], [12, 'lnaJab2End', 'o'], [19, 'ready', 'sine']],
    vel: [[0, 0], [2, 60], [6, 0]],
    hits: [{ f: 5, n: 3, seg: LNA_ARM_B, pad: 19, dmg: 34, stun: 20, bstun: 12, kb: [230, 0], stop: 5, h: 'mid', fx: 'lnaStamp', sfx: 'lnaPalm' }],
    ev: [[5, 'lnaPalmFx']],
    cancel: ['S', 'X'], cw: [5, 15],
  },
  // a vareta cruzada: sai da armação por cima do ombro e corta em diagonal (a caixa cobre a vareta, não o braço)
  H: {
    name: 'Vareta Cruzada', s: 9, a: 4, r: 18,
    anim: [[0, 'ready'], [5, { p: 'lnaRodW', gh: 0.1 }, 'o'], [9, { p: 'lnaRod', gh: 0.9 }, 'snap'], [13, 'lnaRod'], [20, 'lnaRodEnd', 'o'], [31, 'ready', 'sine']],
    vel: [[0, 0], [6, -20], [8, 80], [12, 0]],
    hits: [{ f: 9, n: 4, box: [10, -160, 132, 108], dmg: 80, stun: 26, bstun: 16, kb: [470, 0], stop: 9, h: 'mid', fx: 'lnaRod', sfx: 'lnaRod', big: 1, chip: 5 }],
    ev: [[5, 'lnaRodDrawFx'], [9, 'lnaRodFx']],
    cancel: ['S', 'X'], cw: [9, 26],
  },
  // passo de remetente: avança ~110 u com o ombro da bolsa na frente
  HF: {
    name: 'Passo de Remetente', s: 11, a: 4, r: 18,
    anim: [[0, 'ready'], [6, { p: 'lnaShoulderW', gh: 0.2 }, 'o'], [10, { p: 'lnaShoulderW', hip: [-18, -68] }], [11, { p: 'lnaShoulder', gh: 1 }, 'snap'], [15, 'lnaShoulder'], [22, 'lnaShoulderEnd', 'o'], [33, 'ready', 'sine']],
    vel: [[0, 0], [5, 0], [6, 950], [11, 780], [14, 260], [16, 0]],
    hits: [{ f: 11, n: 4, seg: LNA_BODY, pad: 22, dmg: 74, stun: 26, bstun: 16, kb: [620, 0], stop: 9, h: 'mid', fx: 'lnaShoulder', sfx: 'lnaBag', big: 1, chip: 5 }],
    ev: [[9, 'lnaRushFx'], [11, 'lnaBagFx']],
    cancel: ['S', 'X'], cw: [11, 26],
  },
  // cotovelo de selo: antiaéreo de chão; lança e cancela em superpulo (que não arma viagem)
  HU: {
    name: 'Cotovelo de Selo', s: 7, a: 5, r: 20,
    anim: [[0, 'ready'], [3, { p: 'lnaElbowUpW', gh: 0.2 }, 'o'], [7, { p: 'lnaElbowUp', gh: 0.9 }, 'snap'], [10, 'lnaElbowTop'], [13, { p: 'lnaElbowTop', gh: 0.3 }], [22, { p: 'lnaFall', gh: 0 }, 'o'], [32, 'ready', 'sine']],
    vel: [[0, 0], [3, 340], [8, 60], [10, 0]],
    hits: [{ f: 7, n: 5, seg: LNA_ARM_F, pad: 26, dmg: 64, stun: 34, bstun: 14, kb: [60, -1040], akb: [60, -1000], stop: 8, h: 'mid', fx: 'lnaSeal', sfx: 'lnaElbow', big: 1 }],
    ev: [[3, 'lnaPushFx'], [7, 'lnaElbowFx']],
    jc: true, cancel: ['S', 'X'], cw: [7, 22],
  },
  K: {
    name: 'Chute de Correio', s: 7, a: 3, r: 13,
    anim: [[0, 'ready'], [3, 'lnaKickW', 'o'], [7, { p: 'lnaKick', gh: 0.4 }, 'o'], [10, 'lnaKick'], [15, { p: 'lnaKickEnd', gh: 0 }, 'o'], [23, 'ready', 'sine']],
    vel: [[0, 0], [3, 340], [7, 90], [9, 0]],
    hits: [{ f: 7, n: 3, seg: LNA_LEG_HIP_F, pad: 20, dmg: 50, stun: 19, bstun: 13, kb: [380, 0], stop: 6, h: 'mid', fx: 'lnaKick', sfx: 'lnaKick' }],
    ev: [[3, 'lnaPushFx'], [7, 'lnaKickFx']],
    cancel: ['S', 'X'], cw: [7, 17],
  },
  KD: {
    name: 'Rasteira de Joelheira', s: 8, a: 4, r: 16,
    anim: [[0, 'ready'], [4, 'lnaSweepW', 'o'], [8, { p: 'lnaSweep', gh: 0.5 }, 'snap'], [12, 'lnaSweep'], [19, 'lnaSweepW', 'o'], [28, 'ready', 'sine']],
    vel: [[0, 0], [4, 420], [8, 0]],
    hits: [{ f: 8, n: 4, seg: LNA_LEG_F, pad: 24, dmg: 48, stun: 20, bstun: 12, kb: [200, 0], kd: true, stop: 6, h: 'low', fx: 'lnaKick', sfx: 'lnaSweep' }],
    ev: [[4, 'lnaPushFx'], [8, 'lnaSweepFx']],
    cancel: ['S', 'X'], cw: [8, 20],
  },
  // ---- aéreos: nenhum cancela (o combo aéreo encerra a viagem viva) ----
  JL: {
    name: 'Tapa no Vento', s: 4, a: 4, r: 10, air: true, landLag: 5, cancel: [], tierCancel: false,
    anim: [[0, 'lnaFall'], [2, 'lnaAirSlapW', 'o'], [4, { p: 'lnaAirSlap', gh: 0.5 }, 'snap'], [8, { p: 'lnaAirSlap', gh: 0.2 }], [18, { p: 'lnaFall', gh: 0 }, 'sine']],
    hits: [{ f: 4, n: 4, seg: LNA_ARM_F, pad: 22, dmg: 34, stun: 18, kb: [220, -160], akb: [200, -320], stop: 5, h: 'high', fx: 'lnaStamp', sfx: 'lnaPalm' }],
    ev: [[4, 'lnaPalmFx']],
  },
  JK: {
    name: 'Joelho de Pipa', s: 5, a: 5, r: 12, air: true, landLag: 6, cancel: [], tierCancel: false,
    anim: [[0, 'lnaFall'], [3, 'lnaAirKneeW', 'o'], [5, { p: 'lnaAirKnee', gh: 0.6 }, 'snap'], [10, { p: 'lnaAirKnee', gh: 0.2 }], [22, { p: 'lnaFall', gh: 0 }, 'sine']],
    hits: [{ f: 5, n: 5, seg: LNA_KNEE_F, pad: 26, dmg: 46, stun: 20, kb: [320, -120], akb: [300, -320], stop: 6, h: 'high', fx: 'lnaKick', sfx: 'lnaKnee' }],
    ev: [[5, 'lnaKickFx']],
  },
  JH: {
    name: 'Vareta Descendente', s: 7, a: 4, r: 14, air: true, landLag: 8, cancel: [], tierCancel: false,
    anim: [[0, 'lnaFall'], [3, { p: 'lnaAirRodW', gh: 0.2 }, 'o'], [7, { p: 'lnaAirRod', gh: 0.9 }, 'snap'], [11, { p: 'lnaAirRod', gh: 0.4 }], [25, { p: 'lnaFall', gh: 0 }, 'sine']],
    hits: [{ f: 7, n: 4, box: [8, -132, 124, 150], dmg: 62, stun: 22, kb: [300, -160], akb: [260, -300], stop: 8, h: 'high', fx: 'lnaRod', sfx: 'lnaRod', big: 1 }],
    ev: [[3, 'lnaRodDrawFx'], [7, 'lnaRodFx']],
  },
  // palma ao chão: mergulho curto de palma; o pouso termina o golpe
  JLD: {
    name: 'Palma ao Chão', s: 6, a: 14, r: 4, air: true, landLag: 8, cancel: [], tierCancel: false,
    anim: [[0, 'lnaFall'], [4, 'lnaAirPalmW', 'o'], [6, { p: 'lnaAirPalm', gh: 0.7 }, 'snap'], [20, { p: 'lnaAirPalm', gh: 0.4 }], [24, 'lnaAirPalm']],
    impulse: [[6, 900, 140]],
    hits: [{ f: 6, n: 14, seg: LNA_ARM_F, pad: 22, dmg: 44, stun: 18, kb: [200, 0], akb: [160, 300], stop: 5, h: 'high', fx: 'lnaStamp', sfx: 'lnaPalm' }],
    ev: [[6, 'lnaDiveFx']],
  },
  // carimbo aéreo: as duas palmas descem juntas e cravam o rival no chão (quica)
  JHD: {
    name: 'Carimbo Aéreo', s: 8, a: 6, r: 14, air: true, landLag: 9, cancel: [], tierCancel: false,
    anim: [[0, 'lnaFall'], [4, { p: 'lnaAirStampW', gh: 0.2 }, 'o'], [8, { p: 'lnaAirStamp', gh: 0.9 }, 'snap'], [14, { p: 'lnaAirStamp', gh: 0.4 }], [28, { p: 'lnaFall', gh: 0 }, 'sine']],
    impulse: [[8, 640, 120]],
    hits: [{ f: 8, n: 6, seg: [LNA_ARM_F, LNA_ARM_B], pad: 24, dmg: 66, stun: 22, kb: [240, -200], akb: [200, 820], gb: true, stop: 8, h: 'high', fx: 'lnaSeal', sfx: 'lnaStampHeavy', big: 1 }],
    ev: [[4, 'lnaPushFx'], [8, 'lnaStampFx']],
  },
  // pisão de rabiola: pisa no rival e quica para cima (o quique encerra a viagem)
  JKD: {
    name: 'Pisão de Rabiola', s: 6, a: 6, r: 14, air: true, landLag: 6, cancel: [], tierCancel: false, hitBounce: [200, 760],
    anim: [[0, 'lnaFall'], [3, 'lnaAirStompW', 'o'], [6, { p: 'lnaAirStomp', gh: 0.6 }, 'snap'], [12, { p: 'lnaAirStomp', gh: 0.2 }], [26, { p: 'lnaFall', gh: 0 }, 'sine']],
    impulse: [[6, 520, 60]],
    hits: [{ f: 6, n: 6, seg: LNA_LEG_HIP_F, pad: 22, dmg: 48, stun: 20, kb: [160, -120], akb: [140, 380], stop: 6, h: 'high', fx: 'lnaKick', sfx: 'lnaStomp' }],
    ev: [[6, 'lnaKickFx']],
  },
};
