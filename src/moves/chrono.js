// Golpes do Mestre das Horas (dados) — a base: os cortes com nome de hora (o ângulo do ponteiro no acerto é a hora do
// nome), a estocada dos minutos, a subida das seis ao meio-dia, o bico de bota, a rasteira de bancada e os aéreos. Os
// outros ficam em chrono-special.js (especiais, ↓/← pesado, supremo e IA), chrono-plus.js (direções, aéreos de ↓ e o
// combo neutro) e chrono-combos.js (sequências e o cadastro em CHAR_DEFS).
//
// MECÂNICA DE ASSINATURA — CORDA E PASSADO GUARDADO. Tudo é estado da simulação (determinístico), com o prefixo `hrs`:
//  - CORDA (F.hrsCorda, 0 a 12; o round começa em 4). Ganha +1 por acerto de leve ou chute, +2 por acerto de pesado ou
//    especial de corpo, +1 por acerto do mostrador do Rebobinar, +1 por acerto de combo fluido (até 3 por combo), +2 na
//    Chave de Corda (acerto ou bloqueio) e +1 a cada 150 quadros (o tique). Golpe bloqueado e apanhar não dão nada.
//  - O ATRASADO: a silhueta de onde ele estava 72 quadros atrás (histAt(F, 72), do motor). Só mostra o destino: não
//    bate, não apanha e não fica no palco.
//  - O GUARDADO (F.hrsSaved): floor(0,5 × (vida de 72 quadros atrás − vida de agora)), de 0 a 45 (taxa 0,6 com Corda
//    9 ou mais). É dano recente que ainda pode ser desfeito e envelhece: o que passou de 1,2 s some.
//  - RETROCEDER (SN, 3 de Corda): corre o próprio caminho em marcha à ré até o Atrasado, invulnerável, e recebe o
//    Guardado em vida. Ao chegar fica FORA DE HORA por 12 quadros: se apanhar ali, a Corda zera e o RELÓGIO PÁRA por 180
//    quadros (sem tique). REBOBINAR (SB, 4 de Corda): o mostrador arrasta o rival pelo passado dele. PARAR (SD, 3 de
//    Corda): o rival fica Suspenso 26 quadros (uma vez por sequência). Sem Corda sai a versão sem corda de cada um.
//  - MEIA-NOITE (Corda 12): o supremo ganha +2 de dano por ponto de Corda e leva toda a Corda.
//
// SIMETRIA (slot 0 e slot 1). Ordem do quadro: passo do slot 0, passo do slot 1, empurrões, projStep, combatStep,
// histPush. Por isso: (1) o passado de VIDA é escrito por uma entidade (PROJ.hrsRelogio) em projStep, depois dos dois
// passos — há rivais que tiram vida no próprio passo, e gravado no onTick o anel sairia um quadro adiantado no slot 1;
// (2) o estado do RIVAL só é lido e escrito em projStep (hrsDial, hrsStop, hrsDrag); os roteiros dos golpes só leem a
// posição dele do fim do quadro anterior (hrsFoe: histAt(O, 0)), que é a mesma para os dois lados.
//
// ENTIDADES SEM CORPO (o relógio, o arrasto e o mostrador da Hora Parada). Moram em M.projectiles só para andar em
// projStep, mas ninguém pode lê-las como tiro: a IA do motor e a de vários kits procuram "projétil do rival perto" só pelo
// dono e pela distância. Por isso elas são `solid` (o motor e as buscas pulam), ficam em x = 1e6 e y = -9000 (fora de
// qualquer caixa e de qualquer distância) e o DONO fica sendo o rival (P.owner = 1 - slot): quem procura "projétil do
// rival" não acha, e quem procura "projétil meu" pula o que é sólido. O slot do Mestre fica em P.hrs (hrsGhost).
'use strict';

const HRS_BACK = 72;                  // quadros de passado (1,2 s)
const HRS_PATH_N = 10;                // quadros que o corpo leva para correr o caminho de volta
const HRS_MAX = 12, HRS_START = 4, HRS_TICK = 150;
const HRS_COST_SN = 3, HRS_COST_SB = 4, HRS_COST_SD = 3;
const HRS_SAVE_MAX = 45, HRS_SAVE_K = 0.5, HRS_SAVE_K_HI = 0.6, HRS_SAVE_HI_AT = 9;
const HRS_OFF_T = 12, HRS_DEAD_T = 180, HRS_HANG_T = 26, HRS_LOG_N = HRS_BACK + 1;
const HRS_STOP_R = 190, HRS_STOP_LIFE = 60, HRS_UNDO_MAX = 40;
const HRS_X_PER_CORDA = 2, HRS_COMBO_GAIN_MAX = 3;
const HRS_FAR = -9000, HRS_OFF = 1e6;  // onde ficam as entidades sem corpo (relógio, arrasto, mostrador): fora de tudo

const HRS_LINE = ['sh', 'eF', 'hF', 'tip'];      // do ombro à ponta (acerta mesmo colado)
const HRS_BLADE = ['hF', 'tip'];                 // só o ponteiro
const HRS_BUTT = ['eF', 'hF', 'butt'];           // o contrapeso em anel
const HRS_STAFF = ['butt', 'hF', 'tip'];         // a haste inteira (de chapa)
const HRS_LEG = ['kF', 'fF'];
const HRS_LEG_HIP = ['hip', 'kF', 'fF'];
const HRS_HEEL = ['kB', 'fB'];
const HRS_HEEL_HIP = ['hip', 'kB', 'fB'];
const HRS_BACKHAND = ['sh', 'eB', 'hB'];

const hrsLim = () => ARENA.half - ARENA.wallPad;
const hrsLive = M => M.phase === 'fight' && !M.cine;
// o rival como estava no fim do quadro anterior (igual para os dois lados; ver SIMETRIA)
const hrsFoe = O => histAt(O, 0) || O;
const HRS_STUNNED = new Set(['hitstun', 'juggle']);

// ---------- estado ----------
function hrsInit(M, F) {
  if (F.hrsRound === M.round) return;
  F.hrsRound = M.round;
  F.hrsCorda = HRS_START; F.hrsTickT = 0; F.hrsLog = null; F.hrsLogI = 0; F.hrsLogAt = -1; F.hrsLogFill = 0; F.hrsSaved = 0;
  F.hrsPath = null; F.hrsFaceTo = 0; F.hrsOffT = 0; F.hrsDeadT = 0; F.hrsPaused = 0; F.hrsDry = 0; F.hrsHeal = 0;
  F.hrsCineSeen = 0; F.hrsComboN = 0; F.hrsKeyed = 0; F.hrsXCorda = 0; F.hrsUsed = 0; F.hrsOwn = null; F.hrsOwnI = 0;
}
// muda a Corda; toda mudança sai como evento (o tique, o gasto, a Meia-Noite)
function hrsAdd(M, F, d, why) {
  const from = F.hrsCorda, to = clamp(from + d, 0, HRS_MAX);
  if (to === from) return;
  F.hrsCorda = to;
  if (d < 0) F.hrsUsed += from - to;
  emit(M, 'hrsCorda', F, { corda: to, from, why: why || '' });
  if (to === HRS_MAX) emit(M, 'hrsMidnight', F, {});
}
// paga um verbo; false = sem corda (sai a versão sem corda)
function hrsPay(M, F, cost, why) {
  if (F.hrsCorda < cost) return false;
  hrsAdd(M, F, -cost, why);
  return true;
}
function hrsKillDrags(M, slot) {
  for (const Q of M.projectiles) if (!Q.dead && Q.type === 'hrsDrag' && Q.hrs === slot) hrsDragEnd(M, Q);
}
// entidade sem corpo (ver ENTIDADES SEM CORPO): sólida, longe de tudo e com o rival como dono; o Mestre fica em P.hrs
function hrsGhost(P, slot) {
  P.hrs = slot; P.owner = 1 - slot;
  P.x = HRS_OFF; P.y = HRS_FAR; P.vx = 0; P.vy = 0;
  return P;
}
function hrsSpawnGhost(M, F, O, type, o) { return hrsGhost(spawnProjectile(M, F, O, type, o), F.slot); }
const hrsGhostBox = () => [HRS_OFF, HRS_FAR, 1, 1];

// ---------- ganchos ----------
function hrsOnTick(M, F, O) {
  hrsInit(M, F);
  // a vítima de uma cinemática volta ao passo ainda com M.cine: a entidade iguala o anel na primeira escrita
  if (M.cine) { F.hrsCineSeen = 1; return; }
  if (!M.projectiles.some(P => !P.dead && P.type === 'hrsRelogio' && P.hrs === F.slot)) {
    // o relógio vai para o começo da lista: escreve a vida antes de qualquer tiro andar no projStep (igual nos dois slots)
    const P = hrsSpawnGhost(M, F, O, 'hrsRelogio', {});
    M.projectiles.splice(M.projectiles.indexOf(P), 1); M.projectiles.unshift(P);
  }
  if (F.hrsOffT > 0) F.hrsOffT--;
  if (!hrsLive(M)) return;
  if (F.hrsDeadT > 0) { if (--F.hrsDeadT === 0) emit(M, 'hrsRestart', F, {}); return; }
  if (++F.hrsTickT >= HRS_TICK) { F.hrsTickT = 0; hrsAdd(M, F, 1, 'tick'); }
}
// no começo do golpe: paga a Corda dos verbos ou marca a versão sem corda; os acertos de cada versão ficam mascarados
function hrsOnStart(M, F, O, id, mv) {
  hrsInit(M, F);
  F.hrsDry = 0; F.hrsComboN = 0; F.hrsKeyed = 0; F.hrsPath = null; F.hrsHeal = 0; F.hrsOwn = null;
  if (id === 'SN') {
    if (histAt(F, HRS_BACK) && hrsPay(M, F, HRS_COST_SN, 'SN')) { F.hrsHeal = F.hrsSaved; F.inv = Math.max(F.inv, 2); }
    else F.hrsDry = 1;
  } else if (id === 'SD') {
    if (!hrsPay(M, F, HRS_COST_SD, 'SD')) F.hrsDry = 1;
  }
  for (const h of mv.hits) if ((h.hrsDry && !F.hrsDry) || (h.hrsWet && F.hrsDry)) F.hitMask |= 1 << h.idx;
  if (F.hrsDry) emit(M, 'hrsDry', F, { mv: id });
}
function hrsOnContact(M, A, D, r, h, p, P) {
  hrsInit(M, A);
  if (!hrsLive(M)) return;
  // o mostrador rachado (sem corda) não rende: não há recarga de longe
  if (P) { if (P.type === 'hrsDial' && P.o.full && r === 'hit') hrsAdd(M, A, 1, 'dial'); return; }
  const id = A.mv, mv = moveOf(A);
  if (!mv) return;
  // a Chave de Corda só rende no contato: +2 no acerto ou no bloqueio, uma vez
  if (id === 'HD') { if ((r === 'hit' || r === 'block') && !A.hrsKeyed) { A.hrsKeyed = 1; hrsAdd(M, A, 2, 'key'); } return; }
  if (r !== 'hit') return;
  if (FIN_IDS.has(id)) { if (A.hrsComboN < HRS_COMBO_GAIN_MAX) { A.hrsComboN++; hrsAdd(M, A, 1, 'combo'); } return; }
  if (mv.tier === 1 || mv.tier === 2) hrsAdd(M, A, 1, 'hit');
  else if (mv.tier === 3 || mv.tier === 4) hrsAdd(M, A, 2, 'hit');
}
// Fora de Hora: apanhou logo depois de chegar — a Corda zera e o Relógio Pára
function hrsOnDefend(M, D, A, r) {
  hrsInit(M, D);
  if (r !== 'hit' || !(D.hrsOffT > 0) || M.phase !== 'fight') return;
  D.hrsOffT = 0; D.hrsTickT = 0; D.hrsDeadT = HRS_DEAD_T;
  const lost = D.hrsCorda;
  D.hrsCorda = 0;
  emit(M, 'hrsBroken', D, { lost, attacker: A.slot });
}
// o caminho do Retrocesso só existe dentro do Retrocesso
function hrsAfterState(M, F) {
  if (F.hrsPath && !(F.st === 'attack' && F.mv === 'SN')) F.hrsPath = null;
}
Object.assign(HRS_DEF, { onTick: hrsOnTick, onStart: hrsOnStart, onContact: hrsOnContact, onDefend: hrsOnDefend, afterState: hrsAfterState });

// ---------- o relógio de bolso: quem escreve o passado de vida ----------
PROJ.hrsRelogio = {
  life: 1e9, hits: 1, solid: true, noClash: true, noReflect: true,
  hit: { dmg: 999, stun: 1, kb: [0, 0] },
  // sem corpo (hrsGhost depois de nascer); "velho" de nascença e inativo, para nenhuma leitura o tomar por tiro
  init(M, P) { P.x = HRS_OFF; P.y = HRS_FAR; P.t = 1000; },
  active() { return false; },
  box: hrsGhostBox,
  step(M, P) {
    const F = M.fighters[P.hrs], D = M.fighters[1 - P.hrs];
    if (F.hrsRound !== M.round) return;
    if (!F.hrsLog || F.hrsCineSeen || F.hrsLogFill) {
      // anel novo, ou igualado à vida de agora: depois de uma cinemática (dano de cinemática não entra no Guardado) e
      // depois de um Retrocesso (o que foi devolvido não se recupera de novo)
      F.hrsLog = new Array(HRS_LOG_N).fill(F.hp); F.hrsLogI = 0;
      if (F.hrsCineSeen) { F.hrsOffT = 0; F.hrsDeadT = 0; hrsKillDrags(M, F.slot); }
      F.hrsCineSeen = 0; F.hrsLogFill = 0;
    }
    F.hrsLogI = (F.hrsLogI + 1) % HRS_LOG_N;
    F.hrsLog[F.hrsLogI] = F.hp;
    F.hrsLogAt = M.frame;
    const past = F.hrsLog[(F.hrsLogI + 1) % HRS_LOG_N];
    const k = F.hrsCorda >= HRS_SAVE_HI_AT ? HRS_SAVE_K_HI : HRS_SAVE_K;
    F.hrsSaved = M.phase === 'fight' ? clamp(Math.floor(k * (past - F.hp)), 0, HRS_SAVE_MAX) : 0;
    // a Hora Parada vale uma vez por sequência: volta a valer quando o rival sai do atordoamento
    if (F.hrsPaused && !HRS_STUNNED.has(D.st)) F.hrsPaused = 0;
  },
};

// ---------- caminhos ----------
// as posições gravadas pelo motor, da mais nova até `back` quadros atrás, em n passos (presas ao palco)
function hrsPathBack(F, back, n) {
  if (!histAt(F, back)) return null;
  const lim = hrsLim(), path = [];
  for (let i = 1; i <= n; i++) {
    const p = histAt(F, Math.round(back * i / n));
    path.push([clamp(p.x, -lim, lim), Math.min(p.y, 0)]);
  }
  return path;
}
// de (x0, y0) por uma lista de pontos [x, y, quadros, curva]
function hrsBuildPath(x0, y0, pts) {
  const lim = hrsLim(), path = [];
  let px = x0, py = y0;
  for (const [x, y, n, e] of pts) {
    const tx = clamp(x, -lim, lim), ty = Math.min(y, 0), ease = Ease[e || 'sine'] || Ease.sine;
    for (let i = 1; i <= n; i++) { const u = ease(i / n); path.push([lerp(px, tx, u), lerp(py, ty, u)]); }
    px = tx; py = ty;
  }
  return path;
}
// Retrocesso: no quadro f0 guarda o caminho; nos seguintes o corpo corre por ele em marcha à ré e, ao chegar, recebe o
// Guardado (o valor já travado no começo do golpe, nunca a vida lida aqui)
function hrsSelfRewind(M, F, f, f0) {
  if (f === f0) {
    F.hrsPath = hrsPathBack(F, HRS_BACK, HRS_PATH_N);
    if (!F.hrsPath) return;
    const q = F.hrsPath[F.hrsPath.length - 1];
    F.hrsFaceTo = histAt(F, HRS_BACK).face;
    emit(M, 'hrsRewind', F, { x0: F.x, y0: F.y, x1: q[0], y1: q[1], n: HRS_PATH_N, heal: F.hrsHeal });
  }
  const path = F.hrsPath, i = f - f0 - 1;
  if (!path || i < 0 || i >= path.length) return;
  F.x = path[i][0]; F.y = path[i][1]; F.vx = 0; F.vy = 0;
  if (i < path.length - 1) return;
  F.face = F.hrsFaceTo; F.hrsPath = null;
  const heal = Math.min(F.hrsHeal, F.hpMax - F.hp);
  if (heal > 0) F.hp += heal;
  F.hrsHeal = 0; F.hrsSaved = 0; F.hrsLogFill = 1; F.hrsOffT = HRS_OFF_T;
  emit(M, 'hrsArrive', F, { heal, px: F.x, py: F.y });
}

// ---------- arrasto: leva o rival por um caminho, um ponto por quadro (roda em projStep) ----------
function hrsDragEnd(M, P) {
  if (P.dead) return;
  M.fighters[1 - P.hrs].noPush = 0;
  killProj(M, P, 'drag');
}
PROJ.hrsDrag = {
  life: 1e9, hits: 1, solid: true, noClash: true, noReflect: true,
  hit: { dmg: 999, stun: 1, kb: [0, 0] },
  // sem corpo (hrsGhost); dois arrastos no mesmo alvo: o mais novo mata o mais velho
  init(M, P, F) { P.x = HRS_OFF; P.y = HRS_FAR; P.t = 1000; P.k = 0; hrsKillDrags(M, F.slot); },
  active() { return false; },
  box: hrsGhostBox,
  step(M, P) {
    const D = M.fighters[1 - P.hrs], o = P.o;
    if (!HRS_STUNNED.has(D.st) || D.hp <= 0) { hrsDragEnd(M, P); return; }
    if (!P.path) {
      P.path = o.path ? o.path : hrsBuildPath(D.x, D.y, o.pts);
      P.n = P.path.length;
      const q = P.path[P.n - 1];
      emit(M, 'hrsDragged', M.fighters[P.hrs], { target: D.slot, x0: D.x, y0: D.y, x1: q[0], y1: q[1], n: P.n, past: !!o.past });
    }
    const hold = o.hold || 0, i = P.k++, q = P.path[Math.min(i, P.n - 1)], left = P.n + hold - i;
    if (q[1] < -2 && D.st === 'hitstun') { setState(D, 'juggle'); playAnim(D, 'airHit'); }
    D.x = q[0]; D.y = D.st === 'juggle' ? Math.min(q[1], -2) : 0;
    D.vx = 0; D.vy = 0; D.noPush = 1;
    D.stunT = Math.max(D.stunT, D.sf + left + (o.stun === undefined ? 10 : o.stun));
    if (o.anim && D.anim !== o.anim) playAnim(D, o.anim);
    if (left <= 1) hrsDragEnd(M, P);
  },
};
// Rebobinar: leva o alvo de volta a onde ele estava 72 quadros antes (chamado em projStep, no contato do mostrador)
function hrsRewindTarget(M, A, D) {
  const path = hrsPathBack(D, HRS_BACK, HRS_PATH_N);
  if (!path) return false;
  hrsSpawnGhost(M, A, D, 'hrsDrag', { path, past: 1, stun: 12, anim: 'hrsDragged' });
  return true;
}
// arrasto curto dos combos: em linha até (x, y) em n quadros, sem ler o passado; o caminho nasce em projStep
function hrsDragTo(M, A, D, x, y, n, o) {
  return hrsSpawnGhost(M, A, D, 'hrsDrag', Object.assign({ pts: [[x, y, n]] }, o));
}
// segura o rival por uma lista de pontos (os combos que o levam de marca em marca)
function hrsDragPath(M, A, D, pts, o) {
  return hrsSpawnGhost(M, A, D, 'hrsDrag', Object.assign({ pts }, o));
}

// ---------- ajudas dos roteiros (só estado próprio e o rival do quadro anterior) ----------
// o primeiro acerto do golpe entrou de verdade
const hrsHit1 = F => (F.hitMask & 1) && F.connected && F.confirmed;
// corre até ficar a `gap` do rival
function hrsChase(F, O, gap, maxV) {
  const d = (hrsFoe(O).x - F.x) * F.face - gap;
  F.vx = F.face * clamp(d * 14, -maxV * 0.3, maxV);
}
// leva o Mestre até (tx, ty) neste quadro, compensando a gravidade
function hrsGoTo(F, tx, ty) {
  const lim = hrsLim();
  F.vx = (clamp(tx, -lim, lim) - F.x) / DT;
  F.vy = (Math.min(0, ty) - F.y) / DT - statsOf(F).gravity * F.grav * DT;
}

// ---------- poses de base ----------
Object.assign(HRS_DEF.poses, hrsPoses({
  // doze horas: o ponteiro no alto, armando (dar corda: o tronco torce ao contrário)
  hrsC12: { hip: [-8, -84], ln: -6, hd: 8, hF: [8, -48], hB: [-20, 28], fF: [32, 0], fB: [-30, 0], sa: -96, sg: 58, glow: 0.2 },
  // três horas: corte reto à frente
  hrsC3: { hip: [14, -76], ln: 16, hd: 4, hF: [58, -6], hB: [-26, 28], fF: [52, 0], fB: [-40, 0], sa: 0, sg: 58, glow: 0.5 },
  hrsC3End: { hip: [12, -78], ln: 12, hd: 6, hF: [54, -2], hB: [-24, 30], fF: [50, 0], fB: [-40, 0], sa: 8, sg: 62, glow: 0.2 },
  // uma hora: o ponteiro arma em diagonal para o corte seguinte
  hrsC1W: { hip: [4, -80], ln: 2, hd: 6, hF: [34, -42], hB: [-22, 28], fF: [46, 0], fB: [-38, 0], sa: -64, sg: 58, glow: 0.3 },
  // quatro e meia: o corte desce em diagonal
  hrsC45: { hip: [18, -72], ln: 22, hd: 6, hF: [54, -20], hB: [-22, 30], fF: [58, 0], fB: [-44, 0], sa: 45, sg: 58, glow: 0.6 },
  hrsC45End: { hip: [16, -74], ln: 18, hd: 8, hF: [50, -18], hB: [-22, 30], fF: [56, 0], fB: [-44, 0], sa: 52, sg: 64, glow: 0.2 },
  // meio-dia: arma atrás com as duas mãos e o ponteiro vem de chapa, de pé, ao meio-dia exato
  hrsNoonW: { hip: [-12, -84], ln: -12, hd: 4, hF: [-8, -30], fF: [32, 0], fB: [-34, 0], sa: -150, sg: 58, sb: 20, sbw: 1, glow: 0.4 },
  hrsNoon: { hip: [20, -78], ln: 14, hd: 2, hF: [60, -12], fF: [60, 0], fB: [-46, 0], sa: -89, sg: 70, sb: 22, sbw: 1, glow: 1 },
  hrsNoonEnd: { hip: [18, -78], ln: 10, hd: 6, hF: [56, -6], fF: [58, 0], fB: [-46, 0], sa: -78, sg: 74, sb: 22, sbw: 1, glow: 0.3 },
  // estocada dos minutos: a mão no contrapeso, o corpo atrás do ponteiro
  hrsThrustW: { hip: [-16, -74], ln: -6, hd: 8, hF: [-14, 2], hB: [22, -10], fF: [32, 0], fB: [-48, 0], sa: 0, sg: 34, glow: 0.5 },
  hrsThrust: { hip: [26, -68], ln: 22, hd: 2, hF: [60, -8], hB: [-36, 18], fF: [78, 0], fB: [-52, 0], sa: 0, sg: 34, glow: 1 },
  // das seis ao meio-dia: a ponta sai de baixo, à frente, e sobe
  hrsRiseW: { hip: [-4, -60], ln: 20, hd: 10, hF: [36, 4], fF: [40, 0], fB: [-40, 0], sa: 80, sg: 104, sb: 20, sbw: 1, glow: 0.5 },
  hrsRiseHit: { hip: [8, -84], ln: -4, hd: -4, hF: [48, -16], fF: [38, -2], fB: [-20, 0], sa: -50, sg: 58, sb: 18, sbw: 1, glow: 1 },
  hrsRiseTop: { hip: [6, -88], ln: -8, hd: -10, hF: [26, -56], fF: [30, -4], fB: [-16, 0], sa: -90, sg: 58, sb: 18, sbw: 1, glow: 0.8 },
  // bico de bota: o guarda-pó abre e a bota sai reta, o ponteiro recolhido no alto
  hrsKickW: { hip: [-6, -86], ln: -4, hd: 10, hF: [28, -6], hB: [-18, 30], fF: [30, -40], fB: [-12, 0], sa: -114 },
  hrsKick: { hip: [-8, -84], ln: -18, hd: 14, hF: [24, -12], hB: [-22, 26], fF: [86, -58], fB: [-12, 0], sa: -128 },
  // rasteira de bancada: agacha como quem procura uma peça no chão e a perna varre
  hrsSweepW: { hip: [-4, -58], ln: 20, hd: 8, hF: [36, -18], hB: [-6, 34], fF: [38, 0], fB: [-40, 0], sa: -104, sg: 100 },
  hrsSweep: { hip: [4, -44], ln: 30, hd: 4, hF: [40, -24], hB: [-8, 36], fF: [96, -4], fB: [-24, 0], sa: -100, sg: 100 },
  // no ar
  hrsAirCutW: { hip: [0, -90], ln: -6, hd: 4, hF: [8, -46], hB: [-20, 8], fF: [24, -36], fB: [-14, -16], sa: -100, sg: 58, glow: 0.2 },
  hrsAirCut: { hip: [0, -88], ln: 16, hd: 6, hF: [50, 16], hB: [-24, -4], fF: [28, -24], fB: [-24, -14], sa: 40, sg: 58, glow: 0.5 },
  hrsAirKickW: { hip: [0, -90], ln: -4, hd: 6, hF: [30, -24], hB: [-20, 8], fF: [28, -46], fB: [-10, -20], sa: -100, sg: 96 },
  hrsAirKick: { hip: [0, -88], ln: -18, hd: 10, hF: [28, -28], hB: [-24, 4], fF: [80, -28], fB: [-8, -38], sa: -116, sg: 96 },
  hrsAirNoonW: { hip: [0, -92], ln: -14, hd: 0, hF: [-4, -52], fF: [20, -40], fB: [-18, -18], sa: -150, sg: 58, sb: 18, sbw: 1, glow: 0.5 },
  hrsAirNoon: { hip: [0, -88], ln: 16, hd: 4, hF: [58, -10], fF: [32, -28], fB: [-28, -22], sa: -86, sg: 84, sb: 20, sbw: 1, glow: 1 },
}));

MOVES.chrono = {
  // três horas: o ponteiro desce do alto e pára às três em ponto
  L1: {
    name: 'Três Horas', s: 4, a: 2, r: 9,
    anim: [[0, 'ready'], [2, 'hrsC12', 'o'], [4, { p: 'hrsC3', gh: 0.5 }, 'snap'], [6, 'hrsC3'], [9, 'hrsC3End', 'o'], [15, 'ready', 'sine']],
    vel: [[0, 0], [2, 220], [5, 0]],
    hits: [{ f: 4, n: 2, seg: HRS_LINE, pad: 14, dmg: 32, stun: 17, bstun: 10, kb: [190, 0], stop: 4, h: 'mid', fx: 'hrsCut', sfx: 'hrsCut' }],
    ev: [[4, 'hrsArcFx', { a0: -96, a1: 0 }]],
    cancel: ['L2', 'K', 'HF', 'HU', 'S', 'X'], cw: [4, 13],
  },
  // quatro e meia: volta à uma e desce em diagonal
  L2: {
    name: 'Quatro e Meia', s: 5, a: 2, r: 11,
    anim: [[0, 'hrsC3'], [3, { p: 'hrsC1W', gh: 0.2 }, 'o'], [5, { p: 'hrsC45', gh: 0.7 }, 'snap'], [7, 'hrsC45'], [11, 'hrsC45End', 'o'], [18, 'ready', 'sine']],
    vel: [[0, 0], [3, 240], [6, 0]],
    hits: [{ f: 5, n: 2, seg: HRS_LINE, pad: 15, dmg: 36, stun: 21, bstun: 12, kb: [230, 0], stop: 5, h: 'mid', fx: 'hrsCut', sfx: 'hrsCut' }],
    ev: [[5, 'hrsArcFx', { a0: -64, a1: 45 }]],
    cancel: ['H', 'HF', 'HU', 'K', 'S', 'X'], cw: [5, 15],
  },
  // meio-dia: o ponteiro de pé, ao meio-dia exato, bate de chapa como porta que fecha
  H: {
    name: 'Meio-Dia', s: 13, a: 4, r: 22,
    anim: [[0, 'ready'], [5, { p: 'hrsNoonW', gh: 0.2 }, 'o'], [11, { p: 'hrsNoonW', hip: [-14, -84], ln: -14 }], [13, { p: 'hrsNoon', gh: 1 }, 'snap'], [17, 'hrsNoon'], [24, 'hrsNoonEnd', 'o'], [39, 'ready', 'sine']],
    vel: [[0, 0], [10, 0], [12, 420], [15, 120], [18, 0]],
    hits: [{ f: 13, n: 4, seg: [HRS_STAFF, HRS_LINE], pad: 20, dmg: 88, stun: 26, bstun: 18, kb: [400, 0], stop: 8, h: 'high', fx: 'hrsCutBig', sfx: 'hrsCutBig', g: 40, big: 1, chip: 4 }],
    ev: [[5, 'hrsWindFx'], [13, 'hrsNoonFx']],
    cancel: ['S', 'X'], cw: [13, 30],
  },
  // estocada dos minutos: um passo longo e o ponteiro entra reto, às três, de ponta
  HF: {
    name: 'Estocada dos Minutos', s: 12, a: 3, r: 21,
    anim: [[0, 'ready'], [6, { p: 'hrsThrustW', gh: 0.2 }, 'o'], [10, { p: 'hrsThrustW', hip: [-20, -72] }], [12, { p: 'hrsThrust', gh: 1 }, 'snap'], [15, 'hrsThrust'], [22, { p: 'hrsC3', gh: 0.2 }, 'o'], [36, 'ready', 'sine']],
    vel: [[0, 0], [9, 0], [11, 640], [15, 300], [18, 0]],
    hits: [{ f: 12, n: 3, seg: HRS_LINE, pad: 16, dmg: 82, stun: 28, bstun: 17, kb: [820, -150], stop: 9, wb: true, h: 'mid', fx: 'hrsCutBig', sfx: 'hrsCutBig', big: 1, chip: 4 }],
    ev: [[6, 'hrsWindFx'], [12, 'hrsThrustFx']],
    cancel: ['S', 'X'], cw: [12, 28],
  },
  // das seis ao meio-dia: a ponta sai de baixo e sobe meia volta, levando o rival (pule para perseguir)
  HU: {
    name: 'Das Seis ao Meio-Dia', s: 9, a: 5, r: 22,
    anim: [[0, 'ready'], [5, { p: 'hrsRiseW', gh: 0.2 }, 'o'], [9, { p: 'hrsRiseHit', gh: 0.9 }, 'snap'], [12, { p: 'hrsRiseTop', gh: 0.8 }], [16, { p: 'hrsRiseTop', gh: 0.3 }], [26, { p: 'hrsApex', gh: 0, aux: 0 }, 'o'], [36, 'ready', 'sine']],
    vel: [[0, 0], [5, 200], [9, 0]],
    hits: [{ f: 9, n: 5, seg: HRS_LINE, pad: 18, dmg: 66, stun: 30, bstun: 15, kb: [70, -1150], stop: 8, h: 'mid', fx: 'hrsCutBig', sfx: 'hrsCutBig', big: 1, jp: 0, chip: 3 }],
    ev: [[9, 'hrsArcFx', { a0: 80, a1: -90, r: 1.2 }]],
    jc: true, cancel: ['S', 'X'], cw: [9, 26],
  },
  // bico de bota: chute reto e seco, de quem não gosta de chegar perto
  K: {
    name: 'Bico de Bota', s: 6, a: 3, r: 12,
    anim: [[0, 'ready'], [3, 'hrsKickW', 'o'], [6, { p: 'hrsKick', gh: 0.5 }, 'snap'], [9, 'hrsKick'], [21, 'ready', 'sine']],
    vel: [[0, 0], [3, 200], [7, 0]],
    hits: [{ f: 6, n: 3, seg: HRS_LEG, pad: 21, dmg: 48, stun: 18, bstun: 13, kb: [330, 0], stop: 6, h: 'mid', fx: 'hrsButt', sfx: 'hrsTock' }],
    cancel: ['H', 'HF', 'HU', 'S', 'X'], cw: [6, 17],
  },
  // rasteira de bancada: agacha e a perna varre rente ao chão; o ponteiro fica no alto
  KD: {
    name: 'Rasteira de Bancada', s: 8, a: 3, r: 16,
    anim: [[0, 'ready'], [4, 'hrsSweepW', 'o'], [8, { p: 'hrsSweep', gh: 0.6 }, 'snap'], [11, 'hrsSweep'], [19, 'hrsSweepW', 'o'], [27, 'ready', 'sine']],
    vel: [[0, 0], [4, 160], [9, 0]],
    hits: [{ f: 8, n: 3, seg: HRS_LEG, pad: 20, dmg: 52, stun: 20, bstun: 12, kb: [200, 0], kd: true, stop: 6, h: 'low', fx: 'hrsButt', sfx: 'hrsTock' }],
    cancel: ['S', 'X'], cw: [8, 20],
  },
  JL: {
    name: 'Corte Suspenso', s: 5, a: 3, r: 11, air: true, landLag: 5,
    anim: [[0, 'hrsFall'], [3, 'hrsAirCutW', 'o'], [5, { p: 'hrsAirCut', gh: 0.6 }, 'snap'], [8, 'hrsAirCut'], [19, 'hrsFall', 'sine']],
    hits: [{ f: 5, n: 3, seg: HRS_LINE, pad: 16, dmg: 32, stun: 16, kb: [120, 0], akb: [140, -200], stop: 4, h: 'high', fx: 'hrsCut', sfx: 'hrsCut' }],
    cancel: ['JK', 'JH', 'JS', 'JSD'], cw: [5, 15],
  },
  JK: {
    name: 'Bota do Relojoeiro', s: 6, a: 4, r: 12, air: true, landLag: 5,
    anim: [[0, 'hrsFall'], [3, 'hrsAirKickW', 'o'], [6, { p: 'hrsAirKick', gh: 0.6 }, 'snap'], [10, 'hrsAirKick'], [22, 'hrsFall', 'sine']],
    hits: [{ f: 6, n: 4, seg: HRS_LEG_HIP, pad: 22, dmg: 46, stun: 18, kb: [220, -60], akb: [260, -160], stop: 5, h: 'mid', fx: 'hrsButt', sfx: 'hrsTock' }],
    cancel: ['JH', 'JS', 'JSD'], cw: [6, 17],
  },
  // meio-dia no ar: o mesmo ponteiro de pé, de chapa, só que de cima
  JH: {
    name: 'Meio-Dia no Ar', s: 9, a: 4, r: 15, air: true, landLag: 7,
    anim: [[0, 'hrsFall'], [5, { p: 'hrsAirNoonW', gh: 0.2 }, 'o'], [9, { p: 'hrsAirNoon', gh: 1 }, 'snap'], [13, 'hrsAirNoon'], [28, 'hrsFall', 'sine']],
    hits: [{ f: 9, n: 4, seg: [HRS_STAFF, HRS_LINE], pad: 20, dmg: 64, stun: 22, kb: [300, -160], akb: [260, 560], stop: 7, h: 'high', fx: 'hrsCutBig', sfx: 'hrsCutBig', big: 1 }],
    ev: [[9, 'hrsNoonFx']],
    cancel: ['JS', 'JSD'], cw: [9, 21],
  },
};
