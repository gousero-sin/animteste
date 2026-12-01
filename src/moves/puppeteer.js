// Golpes do Mestre das Marionetes (dados) — a base e a mecânica. Os outros ficam em puppeteer-special.js (especiais,
// ↓ e ← pesado, supremo e IA), puppeteer-plus.js (direções, aéreos e o combo neutro) e puppeteer-combos.js (sequências
// e o cadastro em CHAR_DEFS).
//
// MECÂNICA DE ASSINATURA — O FIO AFINADO. Tudo é estado da simulação (determinístico, igual nos dois slots, zera a
// cada round), com o prefixo `mrn`:
//  - ONDE ESTÁ O LASCA: NA MÃO (não há entidade; pende da cruzeta e bate pela junta `puppet`), NO PALCO (a entidade
//    PROJ.mrnDoll, que nunca morre sozinha) ou CAÍDO (a mesma entidade em `mode: 'heap'`, o fio cortado). Nunca há dois.
//  - BOTÕES: leve, pesado, SN, SU e JS são do boneco (`mrnDoll: true`, 20 golpes). Na mão, saem da pose do mestre. No
//    palco, quem bate é o boneco, DO LUGAR DELE: o onStart mascara os acertos de pose e os AGENDA na entidade (P.jobs);
//    quem aplica é o passo da entidade (projStep, depois dos dois lutadores: nenhum slot leva vantagem), com o mestre de
//    atacante e o empurrão para longe do BONECO. O mestre fica regendo no lugar: é o corpo vulnerável. Chute é dele.
//  - AFINAÇÃO T (0 a 100), CALCULADA e nunca guardada: T = clamp((d + mrnWind − 180) / 280, 0, 1) · 100, com d = distância
//    entre os pés dos dois corpos e mrnWind = fio enrolado na cruzeta (0, 90 ou 180; ↓ pesado). SURDO (< 25): o boneco
//    chega 4 quadros atrasado e bate 15% mais fraco. AFINADO (25 a 59): como na tabela. AGUDO (≥ 60): 3 quadros antes
//    (preparo mínimo de 3) e +2 de atordoamento. NO LIMITE: 100.
//  - FIM DO FIO: d nunca passa de 460 − mrnWind. Resolvido no passo da entidade, no mesmo quadro: o boneco é arrastado
//    (`mode: 'drag'`, sem agir até 8 quadros depois de parar) e o mestre anda a 60%.
//  - PINÇA: o rival está entre os dois corpos. DESCARGA: golpe remoto pesado (`mrnHeavy`) em Agudo bate 20% mais forte e
//    atordoa +4; em Pinça RACHA A GUARDA (g ×3; No Limite, quebra). Nada do boneco é imbloqueável. Todo contato de
//    Descarga (acerto ou bloqueio) GASTA a afinação: FIO SOLTO por 60 a 120 quadros (T vale 0, o enrolado volta a 0).
//  - FIO CORTADO: o boneco tem caixa de dano. Acertado com T < 60, é empurrado 120 e fica 30 quadros sem agir; acertado
//    em Agudo, ou depois de 45 quadros seguidos No Limite, o fio corta: sobram chutes, defesa e o ↓ especial (Reatar).
//    Volta passando a menos de 70 do boneco, reatando ou sozinho aos 420 quadros. O mestre apanhar NÃO corta (o boneco
//    só murcha 30 quadros); o risco dele é outro: aparar um golpe do boneco atordoa o MESTRE, de longe.
//  - COMBOS FLUIDOS: o roteiro leva o boneco aonde a cena pede (`mode: 'script'`); durante o combo o fio não corta e
//    nada gasta. A partida inteira é só dados (o replay copia M com structuredClone): os agendamentos guardam o id do
//    golpe e o índice do acerto, nunca o objeto.
'use strict';

const MRN_T0 = 180, MRN_TSPAN = 280, MRN_LEN = 460, MRN_WIND_STEP = 90, MRN_WIND_MAX = 180;
const MRN_T_AFIN = 25, MRN_T_AGUDO = 60, MRN_T_LIM = 99.5;
const MRN_LAG_SURDO = 4, MRN_LAG_AGUDO = 3, MRN_LAG_MIN = 3, MRN_SURDO_DMG = 0.85, MRN_AGUDO_STUN = 2;
const MRN_DISC_DMG = 1.2, MRN_DISC_STUN = 4, MRN_PINCA_G = 3;
const MRN_LOOSE_MIN = 60, MRN_LOOSE_K = 0.6;
const MRN_CUT_LIMIT = 45, MRN_CUT_AUTO = 420, MRN_CUT_PICK = 70, MRN_STRUCK_PUSH = 120, MRN_STRUCK_STUN = 30, MRN_SAG_T = 30;
const MRN_DRAG_REST = 8, MRN_DRAG_K = 0.6, MRN_TENSE_AT = 15;
const MRN_HURT_ST = new Set(['hitstun', 'juggle', 'down', 'gbreak', 'parried']);   // o mestre apanhando
const MRN_HURT = [-24, -100, 48, 100];        // caixa de dano do boneco de pé (referencial dele)
const MRN_HAND = [34, -96];                   // onde o boneco fica quando volta para a mão (à frente do mestre)

const MRN_LINE = ['hF', 'puppet'];            // o fio esticado da mão até o boneco
const MRN_LEG = ['kF', 'fF'];
const MRN_LEG_HIP = ['hip', 'kF', 'fF'];
const MRN_HEEL = ['kB', 'fB'];
const MRN_HEEL_HIP = ['hip', 'kB', 'fB'];

const mrnLim = () => ARENA.half - ARENA.wallPad;

// ---------- o corpo do Lasca (dados): o rig pequeno e as poses dele. As caixas dos golpes remotos saem da pose (o que
// se vê é o que acerta); o desenho e o movimento ficam em draw-puppeteer-rig.js ----------
const MRN_DOLL_RIG = makeRig({ scale: 0.56, lw: 8, tw: 9, hr: 14 });
const MRN_DOLL_POSES = {
  // na mão: pendurado (olha o rival), pedalando no ar e esticado como pipa na corrida
  mrnDHang: { hip: [0, -84], ln: 4, hd: 8, hF: [10, 50], hB: [-6, 52], fF: [8, -8], fB: [-8, -2] },
  mrnDPedal1: { hip: [0, -84], ln: 8, hd: 2, hF: [-14, 44], hB: [16, 40], fF: [24, -34], fB: [-14, -4] },
  mrnDPedal2: { hip: [0, -84], ln: 8, hd: 2, hF: [16, 40], hB: [-14, 44], fF: [-10, -6], fB: [22, -32] },
  mrnDKite: { hip: [0, -84], ln: 72, hd: -30, hF: [44, -30], hB: [30, -44], fF: [-50, -76], fB: [-62, -66] },
  // no palco, parado, a postura é a nota: Surdo (murcho; senta se T < 10), Afinado (guarda alta, troca de apoio) e Agudo
  // (pendurado reto, um palmo fora do chão, braços armados)
  mrnDSag: { hip: [0, -62], ln: 24, hd: 30, hF: [10, 50], hB: [-4, 54], fF: [14, 0], fB: [-14, 0] },
  mrnDSit: { hip: [-6, -22], ln: -6, hd: 26, hF: [16, 40], hB: [-10, 44], fF: [50, 0], fB: [44, -4] },
  mrnDStand: { hip: [0, -86], ln: 2, hd: -2, hF: [32, -34], hB: [18, -26], fF: [16, 0], fB: [-16, 0] },
  mrnDStand2: { hip: [-6, -84], ln: -4, hd: 2, hF: [30, -38], hB: [14, -24], fF: [22, -4], fB: [-14, 0] },
  mrnDPronto: { hip: [0, -90], ln: 0, hd: -6, hF: [36, -44], hB: [-30, -40], fF: [8, -4], fB: [-8, -2] },
  // passo de marionete: o joelho sobe alto puxado pelo fio, o pé pende
  mrnDWalk1: { hip: [0, -86], ln: 6, hd: 0, hF: [-20, 30], hB: [26, 10], fF: [30, -52], fB: [-12, 0] },
  mrnDWalk2: { hip: [0, -86], ln: 6, hd: 0, hF: [26, 10], hB: [-20, 30], fF: [-10, 0], fB: [30, -52] },
  // voo: de cabeça, estrela e bola
  mrnDDive: { hip: [0, -84], ln: 80, hd: -20, hF: [40, -50], hB: [30, -56], fF: [-40, -90], fB: [-54, -80] },
  mrnDStar: { hip: [0, -84], ln: 0, hd: 0, hF: [56, -46], hB: [-56, -46], fF: [44, -20], fB: [-44, -20] },
  mrnDBall: { hip: [0, -70], ln: 40, hd: 40, hF: [20, 30], hB: [10, 34], fF: [20, -40], fB: [6, -36] },
  // contra-pose (o corpo vai para trás antes de bater; no Agudo não existe)
  mrnDWind: { hip: [-8, -80], ln: -14, hd: 4, hF: [-16, -10], hB: [-30, 6], fF: [14, 0], fB: [-20, 0] },
  // golpes
  mrnDToc: { hip: [8, -82], ln: 16, hd: -4, hF: [62, -6], hB: [-26, 20], fF: [26, 0], fB: [-20, 0] },
  mrnDToc2: { hip: [8, -82], ln: 14, hd: -4, hF: [-20, 16], hB: [62, -10], fF: [26, 0], fB: [-20, 0] },
  mrnDClog: { hip: [0, -86], ln: -18, hd: 4, hF: [14, 20], hB: [-30, 10], fF: [70, -96], fB: [-8, 0] },
  mrnDHead: { hip: [14, -70], ln: 62, hd: -20, hF: [-20, 30], hB: [-34, 20], fF: [30, 0], fB: [-30, 0] },
  mrnDUp: { hip: [0, -92], ln: -6, hd: -16, hF: [30, -58], hB: [10, -60], fF: [10, -6], fB: [-10, 0] },
  mrnDLow: { hip: [0, -60], ln: 20, hd: 6, hF: [20, 30], hB: [-24, 20], fF: [72, -6], fB: [-20, 0] },
  mrnDHug: { hip: [6, -82], ln: 12, hd: -4, hF: [58, -30], hB: [54, -14], fF: [20, 0], fB: [-18, 0] },
  mrnDStomp: { hip: [0, -80], ln: -40, hd: 10, hF: [-20, -30], hB: [-36, -20], fF: [80, -70], fB: [74, -56] },
  mrnDDrop: { hip: [0, -84], ln: 0, hd: 6, hF: [30, -50], hB: [-30, -50], fF: [10, 0], fB: [-10, 0] },
  mrnDSpin: { hip: [0, -84], ln: 0, hd: 0, hF: [60, -20], hB: [-60, -20], fF: [14, 0], fB: [-14, 0] },
  mrnDBaton: { hip: [4, -86], ln: 10, hd: -8, hF: [50, -50], hB: [-20, 16], fF: [18, 0], fB: [-16, 0] },
  mrnDKnee: { hip: [6, -88], ln: -6, hd: 0, hF: [-24, 24], hB: [28, 8], fF: [46, -44], fB: [-10, 0] },
  // apanhando (as juntas se espalham) e caído (um monte)
  mrnDClack: { hip: [0, -76], ln: -20, hd: -30, hF: [60, -40], hB: [-60, -30], fF: [50, -20], fB: [-46, -10] },
  mrnDHeap: { hip: [0, -14], ln: 84, hd: 30, hF: [20, 10], hB: [-30, 6], fF: [-40, -2], fB: [-20, -8] },
  // gestos: acena, copia a guarda do rival, cochila e a reverência
  mrnDWave: { hip: [0, -86], ln: -4, hd: -8, hF: [26, -62], hB: [-10, 40], fF: [14, 0], fB: [-14, 0] },
  mrnDMock: { hip: [-4, -80], ln: -6, hd: 6, hF: [30, -28], hB: [26, -8], fF: [22, 0], fB: [-22, 0] },
  mrnDNod: { hip: [0, -66], ln: 18, hd: 40, hF: [8, 52], hB: [-6, 54], fF: [14, 0], fB: [-14, 0] },
  mrnDBow: { hip: [-4, -78], ln: 44, hd: 20, hF: [30, 20], hB: [-36, -20], fF: [22, 0], fB: [-12, 0] },
};
const MRN_DOLL_VEC = {};
for (const k in MRN_DOLL_POSES) MRN_DOLL_VEC[k] = poseFromObject(MRN_DOLL_POSES[k]);
// caixa de um golpe do boneco, no referencial dele (x para a frente): as juntas que batem na pose do golpe, com folga
function mrnDollBox(dp, joints, pad) {
  const S = solvePose(MRN_DOLL_VEC[dp], MRN_DOLL_RIG, 0, 0, 1);
  let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
  for (const j of joints) { const p = S[j]; x0 = Math.min(x0, p[0]); y0 = Math.min(y0, p[1]); x1 = Math.max(x1, p[0]); y1 = Math.max(y1, p[1]); }
  return [x0 - pad, y0 - pad, x1 - x0 + pad * 2, y1 - y0 + pad * 2];
}
// acertos do boneco que não pertencem a um golpe em andamento (o voo do arremesso, a nota do Dedilhar, o empurrão do
// Soltar, a volta do Recolher...): tabela fixa, citada por nome nos agendamentos
const MRN_HITS = {};
function mrnFreeHit(key, def) {
  const h = Object.assign({}, HIT_DEFAULTS, { dj: ['head'], dpad: 20 }, def, { idx: 30, key });
  if (h.g === null) h.g = Math.round(h.dmg * 0.4);
  if (!h.akb) h.akb = [h.kb[0], Math.min(h.kb[1], -380)];
  h.dbox = mrnDollBox(h.dp, h.dj, h.dpad);
  MRN_HITS[key] = h;
}

// ---------- estado ----------
function mrnInit(M, F) {
  if (F.mrnRound === M.round) return;
  F.mrnRound = M.round;
  F.mrnWind = 0; F.mrnLoose = 0; F.mrnCut = 0; F.mrnCutT = 0; F.mrnLimT = 0; F.mrnSag = 0; F.mrnXBonus = 0;
  F.mrnRem = 0; F.mrnLag = 0; F.mrnNote = 1; F.mrnDisc = 0; F.mrnVar = 0;
}
function mrnDollOf(M, F) {
  for (const P of M.projectiles) if (!P.dead && P.type === 'mrnDoll' && P.owner === F.slot) return P;
  return null;
}
// a afinação: só existe com o boneco de pé no palco, o fio inteiro e sem estar solto
function mrnT(M, F, P) {
  if (P === undefined) P = mrnDollOf(M, F);
  if (!P || P.mode === 'heap' || P.mode === 'script' || F.mrnCut || F.mrnLoose > 0) return 0;
  return clamp((Math.abs(P.x - F.x) + (F.mrnWind || 0) - MRN_T0) / MRN_TSPAN, 0, 1) * 100;
}
const mrnNoteOf = T => (T >= MRN_T_LIM ? 3 : T >= MRN_T_AGUDO ? 2 : T >= MRN_T_AFIN ? 1 : 0);
// lado de a em relação a b (+1 ou −1); no empate, fb. O sgn do motor dá +1 no zero e empurraria os empates sempre para a
// direita (assimetria entre as duas paredes)
const mrnLado = (a, b, fb) => (a > b ? 1 : a < b ? -1 : fb);
function mrnPinch(F, P, O) {
  const a = mrnLado(P.x, O.x, 0), b = mrnLado(F.x, O.x, 0);
  return a !== 0 && b !== 0 && a === -b;
}
const mrnBusy = P => P.stun > 0 || P.mode === 'drag' || P.mode === 'air' || !!P.fl;
// preso no grilhão do Carcereiro: o destino de quem se desloca pelo fio é cortado no comprimento da corrente
function mrnBound(M, F, x) {
  const lim = mrnLim();
  x = clamp(x, -lim, lim);
  if (!(F.boundT > 0)) return x;
  const A = M.fighters[F.boundBy];
  return A && A !== F ? clamp(x, A.x - F.boundLen, A.x + F.boundLen) : x;
}
// gasta a afinação: o fio fica solto (T vale 0) e o enrolado volta a zero
function mrnSpend(M, F, T) {
  F.mrnLoose = MRN_LOOSE_MIN + Math.round(T * MRN_LOOSE_K);
  F.mrnWind = 0; F.mrnLimT = 0;
  emit(M, 'mrnSolto', F, { t: F.mrnLoose });
}
function mrnCutNow(M, F, P, why) {
  F.mrnCut = 1; F.mrnCutT = 0; F.mrnLimT = 0; F.mrnWind = 0; F.mrnRem = 0;
  P.mode = 'heap'; P.fl = null; P.jobs = []; P.stun = 0; P.pose = null;
  emit(M, 'mrnCorta', F, { px: P.x, py: P.y - 70, why });
}
function mrnMend(M, F, P, how) {
  // reatado No Limite, o fio ganha um segundo de folga antes de voltar a contar
  F.mrnCut = 0; F.mrnCutT = 0; F.mrnLimT = -60;
  emit(M, 'mrnReata', F, { how, px: P.x, py: P.y - 60 });
  if (how === 'pick') killProj(M, P, 'hand');
  else { P.mode = 'stand'; P.stun = 0; P.y = 0; }
}

// ---------- a entidade ----------
function mrnSpawn(M, F, O, x, y, mode) { return spawnProjectile(M, F, O, 'mrnDoll', { x, y, mode }); }
// deslocamento do boneco: sempre um passo ou um salto de n quadros (nunca desliza)
function mrnFly(P, x1, y1, n, o) {
  const lim = mrnLim();
  P.fl = Object.assign({ x0: P.x, y0: P.y, x1: clamp(x1, -lim, lim), y1: Math.min(0, y1), t: 0, n: Math.max(1, n), arc: 0, pose: 'mrnDDive', to: 'stand', hit: null, dmg: 0, done: 0, bounce: 0, carry: 0, ease: 'l' }, o);
  P.mode = 'fly';
}
// tenta um acerto do boneco onde ele está; devolve true se houve contato. O mestre é o atacante; o empurrão sai para
// longe do boneco. A afinação e a Pinça são medidas aqui
function mrnTryHit(M, P, F, O, base, job) {
  if (O.hp <= 0 || !base || !base.dbox) return false;
  const b = base.dbox;
  const box = base.both ? [P.x - b[0] - b[2], P.y + b[1], (b[0] + b[2]) * 2, b[3]]
    : P.face > 0 ? [P.x + b[0], P.y + b[1], b[2], b[3]] : [P.x - b[0] - b[2], P.y + b[1], b[2], b[3]];
  let p = null;
  for (const hu of hurtboxes(O)) { p = overlapBox(box, hu); if (p) break; }
  if (!p) return false;
  // a carga do pesado vem guardada no agendamento (mrnOnTick), e não do estado do mestre na hora do acerto
  const lv = job && job.tag ? job.cl || 0 : 0;
  const h = Object.assign({}, lv ? effectiveHit({ chargeLv: lv }, base) : base, {
    dir: mrnLado(O.x, P.x, P.face), mrnRemote: 1, mrnT: mrnT(M, F, P), mrnPin: mrnPinch(F, P, O) ? 1 : 0,
    mrnNote: job && job.note !== undefined ? job.note : 1, mrnFinHit: job && job.fin ? 1 : 0,
  });
  if (job && job.dmg) h.dmg = job.dmg;
  const vx = F.vx, r = applyContact(M, F, O, h, p, null);
  if (r === 'block') F.vx = vx;
  emit(M, 'mrnBate', F, { px: p[0], py: p[1], dx: P.x, dy: P.y, r, dp: base.dp });
  return true;
}
function mrnHitBase(F, j) { return j.k ? MRN_HITS[j.k] : charOf(F).moves[j.mv].hits[j.i]; }
function mrnGoJob(M, P, F, O, j) {
  let x1 = P.x, y1 = j.y || 0;
  if (j.to === 'foe') { const s = mrnLado(O.x, P.x, P.face); P.face = s; x1 = P.x + s * clamp(Math.abs(O.x - P.x) - (j.gap || 0), 0, j.max); }
  else if (j.to === 'rel') x1 = P.x + P.face * j.dx;
  else if (j.to === 'away') { const s = mrnLado(P.x, O.x, -P.face); x1 = P.x + s * j.dx; }
  else if (j.to === 'behind') { const s = mrnLado(O.x, F.x, F.face); x1 = O.x + s * j.gap; }
  else if (j.to === 'chase') { const s = mrnLado(O.x, P.x, P.face); x1 = O.x - s * 24; y1 = Math.min(-30, O.y - 10); }
  const max = MRN_LEN - (F.mrnWind || 0);
  x1 = clamp(x1, F.x - max, F.x + max);
  mrnFly(P, x1, y1, j.n, { arc: j.arc || 0, pose: j.pose || 'mrnDDive', to: j.end || 'stand', hit: j.hit || null, dmg: j.dmg || 0, carry: j.carry || 0, bounce: j.bounce || 0, ease: j.ease || 'l' });
  if (j.to === 'behind') P.face = mrnLado(O.x, P.fl.x1, P.face);
}
function mrnJobs(M, P, F, O) {
  if (!P.jobs.length) return;
  // boneco atordoado, arrastado ou caído larga o que ia fazer; carregando o pesado, os relógios esperam o mestre
  if (P.stun > 0 || P.mode === 'drag' || P.mode === 'heap') { P.jobs = []; return; }
  const hold = F.st === 'attack' && F.mvAt === F.mrnRem && F.chargeT > 0 && !F.chargeDone;
  const keep = [];
  for (const j of P.jobs) {
    if (j.tag && hold) { keep.push(j); continue; }
    if (j.t > 0) { j.t--; keep.push(j); continue; }
    if (j.go) { mrnGoJob(M, P, F, O, j); continue; }
    if (mrnTryHit(M, P, F, O, mrnHitBase(F, j), j)) continue;
    if (--j.n > 0) keep.push(j);
  }
  P.jobs = keep;
}
function mrnFlyStep(M, P, F, O) {
  const fl = P.fl;
  fl.t++;
  if (fl.to === 'hand') { fl.x1 = clamp(F.x + F.face * MRN_HAND[0], -mrnLim(), mrnLim()); fl.y1 = Math.min(0, F.y + MRN_HAND[1]); }
  const u = Math.min(1, fl.t / fl.n), w = Ease[fl.ease](u), px = P.x;
  P.x = lerp(fl.x0, fl.x1, w); P.y = Math.min(0, lerp(fl.y0, fl.y1, w) - Math.sin(Math.PI * u) * fl.arc);
  if (Math.abs(P.x - px) > 0.5 && fl.to !== 'hand') P.face = sgn(P.x - px);
  if (fl.hit && !fl.done && mrnTryHit(M, P, F, O, MRN_HITS[fl.hit], { k: fl.hit, dmg: fl.dmg, note: 1 })) {
    fl.done = 1;
    // acertou em voo: quica um pouco para trás e fica (a não ser que esteja voltando para a mão)
    if (fl.bounce && fl.to !== 'hand') { const s = mrnLado(fl.x1, fl.x0, P.face); mrnFly(P, P.x - s * fl.bounce, 0, 8, { arc: 34, pose: 'mrnDStar' }); P.face = s; return; }
  }
  // Recolher: quem foi pego vai na frente do boneco por alguns quadros
  if (fl.carry > 0 && fl.done && (O.st === 'hitstun' || O.st === 'juggle')) { O.vx = (P.x - px) / DT; fl.carry--; }
  if (fl.t < fl.n) return;
  P.fl = null;
  if (fl.to !== 'hand') { P.x = fl.x1; P.y = fl.y1; }
  if (fl.to === 'hand') { emit(M, 'mrnMao', F, { px: P.x, py: P.y }); killProj(M, P, 'hand'); return; }
  P.mode = P.y < -1 ? 'air' : 'stand';
  if (P.mode === 'stand') { P.face = mrnLado(O.x, P.x, P.face); emit(M, 'mrnPlanta', F, { px: P.x }); }
}
// o boneco apanha: lê o golpe do rival quadro a quadro, uma vez por golpe, sem gastar o acerto dele
function mrnStruck(M, P, F, O) {
  if (O.st !== 'attack' || !O.mv || P.struckAt === O.mvAt) return;
  const mv = moveOf(O);
  if (!mv) return;
  const hb = [P.x + MRN_HURT[0], P.y + MRN_HURT[1], MRN_HURT[2], MRN_HURT[3]];
  for (const h of mv.hits) {
    const k = O.mf - h.f;
    // no espelho, o acerto que o boneco do rival aplica de longe não mora na pose do mestre dele
    if (k < 0 || k >= h.n || (h.dbox && O.mrnRem)) continue;
    for (const b of h.boxes[k]) {
      const p = overlapBox(worldBox(O, b), hb);
      if (!p) continue;
      P.struckAt = O.mvAt;
      if (mrnT(M, F, P) >= MRN_T_AGUDO) { mrnCutNow(M, F, P, 'golpe'); return; }
      const s = mrnLado(P.x, O.x, O.face);
      P.jobs = []; P.stun = MRN_STRUCK_STUN;
      mrnFly(P, P.x + s * MRN_STRUCK_PUSH, 0, 9, { arc: 26, pose: 'mrnDClack', ease: 'o' });
      emit(M, 'mrnClack', F, { px: p[0], py: p[1], dir: s });
      return;
    }
  }
}
function mrnTether(M, P, F) {
  const max = MRN_LEN - (F.mrnWind || 0), d = P.x - F.x;
  if (Math.abs(d) > max + 0.01) {
    P.x = F.x + sgn(d) * max;
    if (P.mode !== 'drag') emit(M, 'mrnArrasta', F, { px: P.x });
    P.mode = 'drag'; P.rest = MRN_DRAG_REST; P.y = 0;
    // (moveT 3: quem regula o passo do rival a cada quadro, como a água da Iara, só escreve com moveT <= 2; assim o
    // arrasto vale igual nos dois slots, venha o passo dela antes ou depois do dele)
    if (F.moveT <= 3) { F.moveK = MRN_DRAG_K; F.moveT = 3; }
  } else if (P.mode === 'drag' && --P.rest <= 0) P.mode = 'stand';
}
function mrnDollStep(M, P) {
  const F = M.fighters[P.owner], O = M.fighters[1 - P.owner], lim = mrnLim(), x0 = P.x, y0 = P.y;
  if (P.stun > 0) P.stun--;
  if (P.mode === 'heap') { P.y = Math.min(0, P.y + 34); P.vx = 0; P.vy = 0; return; }
  if (P.mode !== 'script') {
    if (P.fl) mrnFlyStep(M, P, F, O);
    if (P.dead) return;
    if (!P.fl && P.mode === 'stand' && P.stun <= 0) P.face = mrnLado(O.x, P.x, P.face);
    // pendurado no alto sem ordem de descer (o golpe que o alçou acabou ou foi interrompido): cai de tamancos
    if (!P.fl && P.mode === 'air' && !P.jobs.some(j => j.go) && ++P.rest > 8) { P.rest = 0; mrnFly(P, P.x, 0, 6, { pose: 'mrnDDrop', ease: 'i2' }); }
  }
  mrnJobs(M, P, F, O);
  if (P.mode !== 'script' && !(P.fl && P.fl.to === 'hand')) mrnStruck(M, P, F, O);
  if (P.mode !== 'script' && P.mode !== 'heap' && !P.fl) {
    mrnTether(M, P, F);
    // No Limite por tempo demais, o fio não aguenta. O mestre apanhar NÃO corta: enquanto ele está preso no golpe do
    // rival (ou o boneco murcho, até 30 quadros depois) a conta para onde está
    if (mrnT(M, F, P) >= MRN_T_LIM) {
      if (!(F.mrnSag > 0) && !MRN_HURT_ST.has(F.st) && ++F.mrnLimT === MRN_TENSE_AT) emit(M, 'mrnTenso', F, { px: P.x });
      if (F.mrnLimT >= MRN_CUT_LIMIT) mrnCutNow(M, F, P, 'limite');
    } else if (F.mrnLimT > 0) F.mrnLimT = 0;
  }
  P.x = clamp(P.x, -lim, lim); P.y = Math.min(0, P.y);
  P.vx = (P.x - x0) / DT; P.vy = (P.y - y0) / DT;
}
PROJ.mrnDoll = {
  life: 1e9, hits: 1, w: 48, h: 100, noClash: true, noReflect: true,
  active() { return false; },
  init(M, P, F, O, o) {
    P.x = clamp(o.x, -mrnLim(), mrnLim()); P.y = Math.min(0, o.y || 0); P.face = F.face; P.mode = o.mode || 'stand';
    P.jobs = []; P.fl = null; P.stun = 0; P.struckAt = -1; P.rest = 0; P.pose = null; P.rot = 0; P.end = 'stand'; P.born = 0; P.hide = 0; P.o = null;
  },
  step: mrnDollStep,
  box(P) { return [P.x + MRN_HURT[0], P.y + MRN_HURT[1], MRN_HURT[2], MRN_HURT[3]]; },
};

// ---------- ganchos ----------
const MRN_FREE_ST = new Set(['idle', 'walk', 'run', 'brake', 'land', 'block', 'dash', 'backdash']);
// o roteiro do combo acabou (ou foi interrompido): o boneco vai para onde a cena manda (mão ou palco)
function mrnScriptEnd(M, F, P) {
  P.pose = null; P.rot = 0; P.hide = 0; P.jobs = P.jobs.filter(j => !j.tag);
  if (P.end === 'hand') mrnFly(P, F.x, F.y, 8, { to: 'hand', pose: 'mrnDKite', ease: 'io' });
  else if (P.y < -1) mrnFly(P, P.x, 0, 5, { pose: 'mrnDDrop', ease: 'i2' });
  else { P.mode = 'stand'; emit(M, 'mrnPlanta', F, { px: P.x }); }
}
function mrnDropSchedule(M, F, P) {
  F.mrnRem = 0;
  if (!P) return;
  P.jobs = P.jobs.filter(j => !j.tag);
  if (P.mode === 'script') mrnScriptEnd(M, F, P);
}
function mrnOnTick(M, F) {
  mrnInit(M, F);
  if (F.mrnLoose > 0) F.mrnLoose--;
  if (F.mrnSag > 0) F.mrnSag--;
  const P = mrnDollOf(M, F);
  // agendamento velho: o golpe que mandou acabou ou foi interrompido (só aqui, no quadro seguinte: a troca do espelho
  // aplica os dois acertos do mesmo quadro)
  if (F.mrnRem && !(F.st === 'attack' && F.mvAt === F.mrnRem)) mrnDropSchedule(M, F, P);
  if (!P) { F.mrnCut = 0; F.mrnLimT = 0; return; }
  if (!F.mrnCut) return;
  F.mrnCutT++;
  if (F.y >= 0 && MRN_FREE_ST.has(F.st) && Math.abs(P.x - F.x) < MRN_CUT_PICK) mrnMend(M, F, P, 'pick');
  else if (F.mrnCutT >= MRN_CUT_AUTO) mrnMend(M, F, P, 'auto');
}
// fio cortado: sobram chutes, defesa e o ↓ especial (Reatar). Boneco ocupado não recebe ordem nova
function mrnCanStart(M, F, id, mv) {
  mrnInit(M, F);
  if (F.mrnCut) return id === 'SD' || ((id[0] === 'K' || id.startsWith('JK')) && !mv.mrnFin);
  if (!mv.mrnDoll && !mv.mrnThread) return true;
  const P = mrnDollOf(M, F);
  return !P || !mrnBusy(P);
}
function mrnOnStart(M, F, O, id, mv) {
  mrnInit(M, F);
  let P = mrnDollOf(M, F);
  if (F.mrnRem) mrnDropSchedule(M, F, P);
  F.mrnVar = 0;
  // combo fluido: o boneco entra em cena (sai da mão se preciso) e o roteiro manda nele
  if (mv.mrnFin) {
    const born = !P;
    if (!P) P = mrnSpawn(M, F, O, F.x + F.face * MRN_HAND[0], F.y + MRN_HAND[1], 'script');
    P.fl = null; P.mode = 'script'; P.stun = 0; P.born = born ? 1 : 0; P.pose = 'mrnDStand';
    P.end = mv.mrnEnd === 'home' ? (born ? 'hand' : 'stand') : mv.mrnEnd || 'hand';
    F.mrnRem = F.mvAt;
    for (const h of mv.hits) if (h.dbox) { F.hitMask |= 1 << h.idx; P.jobs.push({ t: h.f, n: h.n, mv: id, i: h.idx, tag: 1, note: 1, fin: 1 }); }
    return;
  }
  const remote = !!P && P.mode !== 'heap';
  for (const h of mv.hits) {
    // do boneco: no palco quem aplica é a entidade; `stage` só existe no palco, `hand` só na mão, `rem` é do corpo do
    // mestre e só vale com o boneco no palco
    if ((h.dbox && (remote || h.stage)) || (h.hand && remote) || (h.rem && !remote)) F.hitMask |= 1 << h.idx;
  }
  if (!remote || !mv.mrnDoll) return;
  const note = mrnNoteOf(mrnT(M, F, P));
  let first = 99;
  for (const h of mv.hits) if (h.dbox) first = Math.min(first, h.f);
  const lag = note === 0 ? MRN_LAG_SURDO : note >= 2 ? -Math.min(MRN_LAG_AGUDO, Math.max(0, first - MRN_LAG_MIN)) : 0;
  F.mrnRem = F.mvAt; F.mrnLag = lag; F.mrnNote = note;
  for (const h of mv.hits) if (h.dbox) P.jobs.push({ t: Math.max(0, h.f + lag), n: h.n, mv: id, i: h.idx, tag: 1, note });
  for (const g of mv.mrnGo || []) P.jobs.push(Object.assign({ go: 1, tag: 1 }, g, { t: Math.max(0, g.f + lag) }));
  emit(M, 'mrnRege', F, { id, note, lag, px: P.x, py: P.y });
}
// Pressa (a nota lida no começo do golpe) e Descarga (a afinação e a Pinça medidas na hora do acerto)
function mrnModHit(M, A, D, h) {
  if (h.cine) { A.mrnXBonus = Math.min(20, Math.floor(mrnT(M, A) / 5)); return h; }
  if (!h.mrnRemote || h.mrnFinHit) return h;
  const out = Object.assign({}, h);
  if (h.mrnNote === 0) out.dmg = Math.round(h.dmg * MRN_SURDO_DMG);
  else if (h.mrnNote >= 2) out.stun = h.stun + MRN_AGUDO_STUN;
  if (h.mrnHeavy && h.mrnT >= MRN_T_AGUDO) {
    out.dmg = Math.round(out.dmg * MRN_DISC_DMG); out.stun += MRN_DISC_STUN; out.mrnDisc = 1;
    if (h.mrnPin) { out.g = h.g * MRN_PINCA_G; if (h.mrnT >= MRN_T_LIM) out.gbreak = true; }
  }
  return out;
}
function mrnOnContact(M, A, D, r, h, p) {
  if (!h.mrnDisc || (r !== 'hit' && r !== 'block')) return;
  A.mrnDisc = (A.mrnDisc || 0) + 1;
  emit(M, 'mrnDescarga', A, { px: p[0], py: p[1], pin: h.mrnPin, lim: h.mrnT >= MRN_T_LIM ? 1 : 0, T: Math.round(h.mrnT), r, target: D.slot });
  mrnSpend(M, A, h.mrnT);
}
// o mestre apanhou: o boneco só murcha. Pego por um supremo, o que estava agendado some (o afterState não roda na cena)
function mrnOnDefend(M, D, A, r, hit) {
  if (r !== 'hit') return;
  D.mrnSag = MRN_SAG_T;
  if (hit.cine) mrnDropSchedule(M, D, mrnDollOf(M, D));
}
function mrnAfterState(M, F) {
  // regendo: o golpe é do boneco, o mestre fica no lugar. O nível de carga vai junto com o agendamento aqui, depois do
  // passo do estado (o motor só o calcula quando o botão é solto, e em Agudo o boneco bate nesse mesmo quadro) e antes de
  // os bonecos baterem no projStep: no espelho o mestre do outro já pode estar apanhando quando o segundo boneco bate, e a
  // troca tem de ser igual
  if (F.mrnRem && F.st === 'attack' && F.mvAt === F.mrnRem) {
    const mv = moveOf(F), P = mrnDollOf(M, F);
    if (mv && mv.mrnDoll && !mv.air) F.vx = 0;
    if (P) for (const j of P.jobs) if (j.tag) j.cl = F.chargeLv || 0;
  }
  if (F.hp > 0 && M.phase === 'fight') return;
  // nocaute: o boneco desaba; fim de round de pé: ele volta para a mão (a reverência é dos dois)
  const P = mrnDollOf(M, F);
  if (!P) return;
  P.jobs = [];
  if (F.hp <= 0) { P.mode = 'heap'; P.fl = null; } else if (P.mode !== 'heap' && !(P.fl && P.fl.to === 'hand') && F.y >= 0) mrnFly(P, F.x, F.y, 12, { to: 'hand', pose: 'mrnDKite', ease: 'io' });
}
Object.assign(MRN_DEF, {
  onTick: mrnOnTick, canStart: mrnCanStart, onStart: mrnOnStart, modHit: mrnModHit, onContact: mrnOnContact, onDefend: mrnOnDefend, afterState: mrnAfterState,
});

// ---------- poses de base (o mestre) ----------
Object.assign(MRN_DEF.poses, mrnPoses({
  // Toc: o pulso recua um nada e estala a cruzeta; o boneco bate curto, como quem bate à porta
  mrnTocW: { hip: [-6, -86], ln: -6, hd: 2, hF: [14, -30], hB: [-18, 28], fF: [12, 0], fB: [-14, 0], pl: 30, pa: 80 },
  mrnToc: { hip: [4, -84], ln: 8, hd: -2, hF: [44, -10], hB: [-22, 26], fF: [20, 0], fB: [-16, 0], pl: 84, pa: 30, aux: 1 },
  mrnTocEnd: { hip: [2, -85], ln: 4, hd: 0, hF: [36, -24], hB: [-20, 28], fF: [18, 0], fB: [-14, 0], pl: 50, pa: 60 },
  // Toc-Toc: a cruzeta vira no pulso e o boneco bate de revés, um pouco mais longe
  mrnToc2W: { hip: [-2, -85], ln: 0, hd: 0, hF: [26, -34], hB: [-16, 26], fF: [16, 0], fB: [-14, 0], pl: 44, pa: 100, aux: 1 },
  mrnToc2: { hip: [8, -83], ln: 12, hd: -4, hF: [50, -6], hB: [-24, 24], fF: [26, 0], fB: [-18, 0], pl: 96, pa: 24, aux: 2 },
  // Tamancada: a cruzeta sobe acima da cartola (o boneco vai ao alto) e desce cravando o tamanco
  mrnClogW: { hip: [-6, -88], ln: -10, hd: -8, hF: [10, -62], hB: [-18, 20], fF: [14, 0], fB: [-16, 0], pl: 90, pa: -84, aux: 3, glow: 0.3 },
  mrnClogUp: { hip: [-8, -88], ln: -14, hd: -12, hF: [4, -63], hB: [-20, 16], fF: [14, 0], fB: [-18, 0], pl: 104, pa: -88, aux: 3, glow: 0.6 },
  mrnClog: { hip: [10, -72], ln: 24, hd: 4, hF: [46, 0], hB: [-14, 30], fF: [30, 0], fB: [-22, 0], pl: 110, pa: 48, aux: 3, glow: 1 },
  // Cabeça de Pau: passo longo, e o boneco voa reto, de cabeça
  mrnHeadW: { hip: [-12, -82], ln: -8, hd: 2, hF: [-6, -34], hB: [-16, 26], fF: [14, 0], fB: [-26, 0], pl: 44, pa: 160, aux: 4, glow: 0.4 },
  mrnHead: { hip: [22, -72], ln: 22, hd: -8, hF: [58, -6], hB: [-24, 28], fF: [52, 0], fB: [-36, 0], pl: 130, pa: 10, aux: 4, glow: 1 },
  mrnHeadEnd: { hip: [16, -76], ln: 14, hd: -4, hF: [44, -16], hB: [-22, 28], fF: [44, 0], fB: [-30, 0], pl: 70, pa: 50 },
  // Pulo do Guizo: a cruzeta baixa e sobe de uma vez; o boneco pula de braços para cima (o guizo estala)
  mrnBellW: { hip: [-2, -70], ln: 16, hd: 4, hF: [34, 6], hB: [-14, 34], fF: [16, 0], fB: [-16, 0], pl: 70, pa: 70, aux: 5 },
  mrnBell: { hip: [4, -88], ln: -6, hd: -10, hF: [40, -20], hB: [-20, 22], fF: [16, 0], fB: [-14, 0], pl: 90, pa: -20, aux: 5, glow: 0.6 },
  mrnBellTop: { hip: [2, -90], ln: -10, hd: -14, hF: [30, -52], hB: [-20, 18], fF: [14, 0], fB: [-14, 0], pl: 80, pa: -50, aux: 5 },
  // Ponta de Sapato: o chute seco de bico, a cruzeta fica erguida (o boneco nem balança)
  mrnKickW: { hip: [-4, -88], ln: -6, hd: 2, hF: [26, -48], hB: [-16, 24], fF: [26, -40], fB: [-10, 0] },
  mrnKick: { hip: [-6, -86], ln: -18, hd: 6, hF: [22, -52], hB: [-24, 18], fF: [84, -66], fB: [-10, 0] },
  mrnKickEnd: { hip: [-2, -86], ln: -8, hd: 2, hF: [26, -48], hB: [-18, 24], fF: [44, -24], fB: [-10, 0] },
  // Verniz no Chão: desce num joelho e o sapato de verniz varre
  mrnSweepW: { hip: [-4, -58], ln: 16, hd: 2, hF: [26, -30], hB: [-10, 36], fF: [20, 0], fB: [-20, 0] },
  mrnSweep: { hip: [2, -44], ln: 24, hd: -6, hF: [20, -40], hB: [-20, 30], fF: [86, -4], fB: [-24, 0] },
  // no ar
  mrnSwingW: { hip: [0, -90], ln: -4, hd: 0, hF: [10, -40], hB: [-20, 10], fF: [16, -36], fB: [-8, -20], pl: 40, pa: 120, aux: 1 },
  mrnSwing: { hip: [0, -88], ln: 14, hd: -6, hF: [44, 4], hB: [-24, 14], fF: [14, -34], fB: [-10, -16], pl: 90, pa: 40, aux: 1 },
  mrnScissorW: { hip: [0, -90], ln: 10, hd: 0, hF: [22, -46], hB: [-22, 6], fF: [10, -46], fB: [-20, -36] },
  mrnScissor: { hip: [0, -88], ln: -22, hd: 6, hF: [16, -50], hB: [-30, 10], fF: [80, -28], fB: [-40, -20] },
  mrnHammerW: { hip: [0, -92], ln: -18, hd: -10, hF: [6, -62], hB: [-20, 4], fF: [16, -36], fB: [-10, -22], pl: 96, pa: -90, aux: 3, glow: 0.4 },
  mrnHammer: { hip: [0, -88], ln: 26, hd: 4, hF: [44, 10], hB: [-22, 16], fF: [14, -40], fB: [-12, -22], pl: 110, pa: 60, aux: 3, glow: 1 },
}));

MOVES.puppeteer = {
  L1: {
    name: 'Toc', s: 5, a: 3, r: 11, mrnDoll: true,
    anim: [[0, 'ready'], [3, 'mrnTocW', 'o'], [5, { p: 'mrnToc', gh: 0.3 }, 'snap'], [8, 'mrnToc'], [13, 'mrnTocEnd', 'o'], [19, 'ready', 'sine']],
    vel: [[0, 0], [3, 150], [6, 0]],
    hits: [{ f: 5, n: 3, seg: MRN_LINE, pad: 22, dmg: 30, stun: 18, bstun: 11, kb: [190, 0], stop: 4, h: 'mid', fx: 'mrnToc', sfx: 'mrnToc', dp: 'mrnDToc', dj: ['hF'] }],
    ev: [[5, 'mrnPulso']],
    cancel: ['L2', 'K', 'HF', 'HU', 'S', 'X'], cw: [5, 16],
  },
  L2: {
    name: 'Toc-Toc', s: 6, a: 3, r: 12, mrnDoll: true,
    anim: [[0, 'mrnToc'], [3, { p: 'mrnToc2W', gh: 0.2 }, 'o'], [6, { p: 'mrnToc2', gh: 0.4 }, 'snap'], [9, 'mrnToc2'], [14, 'mrnTocEnd', 'o'], [21, 'ready', 'sine']],
    vel: [[0, 0], [3, 160], [7, 0]],
    hits: [{ f: 6, n: 3, seg: MRN_LINE, pad: 22, dmg: 33, stun: 21, bstun: 12, kb: [230, 0], stop: 5, h: 'mid', fx: 'mrnToc', sfx: 'mrnToc', dp: 'mrnDToc2', dj: ['hB'] }],
    ev: [[6, 'mrnPulso']],
    cancel: ['H', 'HF', 'HU', 'K', 'S', 'X'], cw: [6, 18],
  },
  // a Tamancada: segure para carregar (cheia, quebra a guarda)
  H: {
    name: 'Tamancada', s: 14, a: 4, r: 22, mrnDoll: true,
    anim: [[0, 'ready'], [6, 'mrnClogW', 'o'], [10, 'mrnClogUp'], [14, { p: 'mrnClog', gh: 0.8 }, 'snap'], [18, 'mrnClog'], [28, 'mrnHeadEnd', 'o'], [40, 'ready', 'sine']],
    vel: [[0, 0], [11, 0], [14, 180], [17, 0]],
    charge: { at: 10, min: 18, max: 45, btn: IN.HEAVY },
    hits: [{
      f: 14, n: 4, seg: MRN_LINE, pad: 24, dmg: 72, stun: 24, bstun: 17, kb: [360, 0], stop: 8, h: 'high', fx: 'mrnTamanco', sfx: 'mrnTamanco', g: 30, big: 1, mrnHeavy: true, dp: 'mrnDClog', dj: ['fF'], dpad: 24,
      ch: { dmg: 104, gbreak: true, kb: [560, -460], stop: 11, g: 100, big: 2 },
    }],
    ev: [[6, 'mrnPuxao'], [14, 'mrnPoeira']],
    cancel: ['S', 'X'], cw: [14, 30],
  },
  HF: {
    name: 'Cabeça de Pau', s: 12, a: 5, r: 22, mrnDoll: true,
    anim: [[0, 'ready'], [7, 'mrnHeadW', 'o'], [12, { p: 'mrnHead', gh: 1 }, 'snap'], [17, 'mrnHead'], [27, 'mrnHeadEnd', 'o'], [39, 'ready', 'sine']],
    vel: [[0, 0], [8, 0], [10, 900], [16, 420], [20, 0]],
    hits: [{ f: 12, n: 5, seg: MRN_LINE, pad: 24, dmg: 70, stun: 26, bstun: 16, kb: [640, -120], stop: 8, h: 'mid', fx: 'mrnTamanco', sfx: 'mrnTamanco', big: 1, mrnHeavy: true, dp: 'mrnDHead', dj: ['head'], dpad: 24 }],
    // no palco, o Lasca é que avança 150, de cabeça
    mrnGo: [{ f: 6, to: 'foe', max: 150, gap: 36, n: 6, arc: 12, pose: 'mrnDDive' }],
    ev: [[7, 'mrnPuxao'], [12, 'mrnPulso']],
    cancel: ['S', 'X'], cw: [12, 28],
  },
  HU: {
    name: 'Pulo do Guizo', s: 9, a: 5, r: 22, mrnDoll: true,
    anim: [[0, 'ready'], [5, 'mrnBellW', 'o'], [9, { p: 'mrnBell', gh: 0.8 }, 'snap'], [13, 'mrnBellTop'], [24, 'mrnTocEnd', 'o'], [36, 'ready', 'sine']],
    vel: [[0, 0], [5, 200], [10, 0]],
    hits: [{ f: 9, n: 5, seg: MRN_LINE, pad: 24, dmg: 56, stun: 34, bstun: 14, kb: [40, -1000], stop: 7, h: 'mid', fx: 'mrnTamanco', sfx: 'mrnGuizo', big: 1, jp: 0, mrnHeavy: true, dp: 'mrnDUp', dj: ['hF', 'hB'], dpad: 22 }],
    mrnGo: [{ f: 7, to: 'rel', dx: 24, n: 9, arc: 74, pose: 'mrnDUp' }],
    ev: [[9, 'mrnGuizoFx']],
    jc: true, cancel: ['S', 'X'], cw: [9, 26],
  },
  K: {
    name: 'Ponta de Sapato', s: 7, a: 3, r: 13,
    anim: [[0, 'ready'], [4, 'mrnKickW', 'o'], [7, { p: 'mrnKick', gh: 0.4 }, 'snap'], [10, 'mrnKick'], [15, 'mrnKickEnd', 'o'], [23, 'ready', 'sine']],
    vel: [[0, 0], [3, 300], [8, 60], [10, 0]],
    hits: [{ f: 7, n: 3, seg: MRN_LEG, pad: 20, dmg: 46, stun: 18, bstun: 12, kb: [300, 0], stop: 5, h: 'mid', fx: 'mrnSapato', sfx: 'mrnSapato' }],
    ev: [[7, 'mrnChute']],
    cancel: ['H', 'HF', 'HU', 'S', 'X'], cw: [7, 18],
  },
  KD: {
    name: 'Verniz no Chão', s: 9, a: 4, r: 18,
    anim: [[0, 'ready'], [5, 'mrnSweepW', 'o'], [9, { p: 'mrnSweep', gh: 0.5 }, 'snap'], [13, 'mrnSweep'], [21, 'mrnSweepW', 'o'], [31, 'ready', 'sine']],
    vel: [[0, 0], [5, 160], [10, 0]],
    hits: [{ f: 9, n: 4, seg: MRN_LEG, pad: 20, dmg: 48, stun: 20, bstun: 12, kb: [190, 0], kd: true, stop: 6, h: 'low', fx: 'mrnSapato', sfx: 'mrnSapato' }],
    ev: [[9, 'mrnRasteira']],
    cancel: ['S', 'X'], cw: [9, 22],
  },
  JL: {
    name: 'Boneco no Balanço', s: 6, a: 3, r: 11, air: true, landLag: 4, mrnDoll: true,
    anim: [[0, 'mrnFall'], [3, 'mrnSwingW', 'o'], [6, { p: 'mrnSwing', gh: 0.5 }, 'snap'], [9, 'mrnSwing'], [20, 'mrnFall', 'sine']],
    hits: [{ f: 6, n: 3, seg: MRN_LINE, pad: 24, dmg: 32, stun: 18, kb: [210, -160], akb: [200, -320], stop: 4, h: 'high', fx: 'mrnToc', sfx: 'mrnToc', dp: 'mrnDToc', dj: ['hF'] }],
    ev: [[6, 'mrnPulso']],
    cancel: ['JK', 'JH', 'JS'], cw: [6, 16],
  },
  JK: {
    name: 'Tesoura de Fraque', s: 7, a: 4, r: 11, air: true, landLag: 5,
    anim: [[0, 'mrnFall'], [4, 'mrnScissorW', 'o'], [7, { p: 'mrnScissor', gh: 0.6 }, 'snap'], [11, 'mrnScissor'], [22, 'mrnFall', 'sine']],
    hits: [{ f: 7, n: 4, seg: MRN_LEG_HIP, pad: 22, dmg: 44, stun: 20, kb: [300, -120], akb: [280, -320], stop: 5, h: 'mid', fx: 'mrnSapato', sfx: 'mrnSapato' }],
    ev: [[7, 'mrnChute']],
    cancel: ['JH', 'JS'], cw: [7, 18],
  },
  JH: {
    name: 'Martelo de Pano', s: 10, a: 4, r: 13, air: true, landLag: 8, mrnDoll: true,
    anim: [[0, 'mrnFall'], [5, 'mrnHammerW', 'o'], [10, { p: 'mrnHammer', gh: 0.9 }, 'snap'], [14, 'mrnHammer'], [27, 'mrnFall', 'sine']],
    hits: [{ f: 10, n: 4, seg: MRN_LINE, pad: 26, dmg: 60, stun: 22, kb: [260, -200], akb: [180, 800], gb: true, stop: 7, h: 'high', fx: 'mrnTamanco', sfx: 'mrnTamanco', big: 1, mrnHeavy: true, dp: 'mrnDClog', dj: ['fF'], dpad: 24 }],
    ev: [[5, 'mrnPuxao']],
  },
};
