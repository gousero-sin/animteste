// Golpes do Yǒng (dados) — a mecânica PEÇAS e a base: o punho de barro, o cotovelo de lamela, o martelo do oleiro, a
// ombrada de placas, o gancho do forno, a bota de bico, a rasteira de caneleira e os aéreos. Os outros ficam em
// yong-plus.js (direções, aéreos de ↓ e o combo neutro), yong-special.js (especiais, ↓ e ← pesado, supremo e IA),
// yong-combos.js (sequências) e yong-extra.js (o mundo MoveGo das peças, o gerente, as versões de toco e o cadastro).
//
// MECÂNICA DE ASSINATURA — PEÇAS. Tudo é estado da simulação (determinístico), no próprio lutador, com o prefixo `yng`:
//  - Três peças: braço da frente (0), braço de trás (1) e cabeça (2). Cada uma: presa (0), voando (1), no chão (2),
//    voltando pelo Chamado (3, acerta) ou voltando mansa (4, sem dano). F.yngS, F.yngT (quadros no estado).
//  - A física das peças é um MoveGoWorld de 7 corpos e 4 juntas guardado em F.yngW (Float64Array; o replay o copia com
//    structuredClone). Quem anda o mundo e testa os acertos é o gerente PROJ.yngMestre, em projStep, depois dos dois
//    slots (yong-extra.js). Aqui só ficam o estado, as rachaduras e os ganchos do lutador.
//  - RACHADURAS: golpe recebido racha a peça presa mais perto do ponto do golpe (+1 com 60 ou mais, ou a cada 90
//    acumulados). Com 3, o próximo golpe de 50 ou mais (ou uma queda) ARRANCA a peça com o impulso do golpe.
//  - SEM A PEÇA: os golpes daquele braço saem com o toco (versões `~F`, `~B`, `~FB` geradas em yong-extra.js: alcance
//    −40%, dano −30%, partida 2 quadros mais curta; nos combos fluidos, que não têm versão, o dano −30% entra no
//    yngModHit); sem a cabeça, o golpe que só pegaria a cabeça passa por cima do
//    pescoço (absorbHit). Cada peça fora: −8% de peso (onDefend) e +6% no andar (moveK).
'use strict';

const YNG_PC_F = 0, YNG_PC_B = 1, YNG_PC_H = 2, YNG_PCS = 3;
const YNG_ON = 0, YNG_FLY = 1, YNG_GROUND = 2, YNG_CALL = 3, YNG_HOME = 4;
const YNG_CRACK_MAX = 3, YNG_CRACK_HIT = 60, YNG_CRACK_ACC = 90, YNG_TEAR_MIN = 50, YNG_TORN_BACK = 2;
const YNG_WEIGHT_K = 0.08, YNG_WALK_K = 0.06;
const YNG_MOLD_T = 40, YNG_MOLD_MAX = 300;
const YNG_TOCO_REACH = 0.6, YNG_TOCO_DMG = 0.7, YNG_TOCO_SKIP = 2;
// tipos de voo: o que a peça faz quando acerta. dmg na velocidade cheia v (o dano escala com a velocidade, de 0,5 a 1,15;
// flat: dano fixo; 0: não acerta); hit: campos do acerto; kdV: acima dessa velocidade derruba; pull: puxa o rival até
// perto do Yǒng; back: pelas costas não se defende; grav: gravidade da peça no voo; down: só acerta descendo; pass:
// atravessa o rival em vez de quicar. Os combos acrescentam os deles
const YNG_K_SN = 1, YNG_K_SU = 2, YNG_K_SD = 3, YNG_K_JS = 4, YNG_K_JSD = 5, YNG_K_KICK = 6, YNG_K_CALL = 7, YNG_K_TORN = 8, YNG_K_RIVAL = 9;
const YNG_KINDS = {
  [YNG_K_SN]: { dmg: 70, v: 860, hit: { stun: 22, bstun: 15, kb: [440, 0], akb: [380, -360], stop: 7, h: 'mid', fx: 'yngShatter', sfx: 'yngShatter', chip: 6, big: 1 } },
  [YNG_K_SU]: { dmg: 80, v: 1250, hit: { stun: 30, bstun: 16, kb: [140, -560], akb: [140, -600], stop: 8, h: 'high', fx: 'yngShatter', sfx: 'yngMortar', chip: 6, big: 1 } },
  [YNG_K_SD]: { dmg: 55, v: 660, kdV: 540, hit: { stun: 22, bstun: 13, kb: [300, 0], akb: [260, -340], stop: 6, h: 'low', fx: 'yngRoll', sfx: 'yngHeadRoll', chip: 4 } },
  [YNG_K_JS]: { dmg: 60, v: 900, hit: { stun: 22, bstun: 14, kb: [380, 0], akb: [300, -300], stop: 7, h: 'high', fx: 'yngShatter', sfx: 'yngShatter', chip: 5, big: 1 } },
  [YNG_K_JSD]: { dmg: 50, v: 840, hit: { stun: 24, bstun: 13, kb: [140, 0], akb: [120, 520], gb: true, stop: 7, h: 'high', fx: 'yngRoll', sfx: 'yngHeadRoll', chip: 4 } },
  [YNG_K_KICK]: { dmg: 44, v: 700, hit: { stun: 20, bstun: 12, kb: [360, 0], akb: [300, -320], stop: 6, h: 'mid', fx: 'yngShatter', sfx: 'yngCeramic', chip: 3 } },
  // a volta do Chamado: dano fixo, puxa o rival para perto do Yǒng (o empurrão é calculado na hora); pelas costas não se
  // defende
  [YNG_K_CALL]: { dmg: 60, flat: true, pull: true, back: true, hit: { stun: 28, bstun: 16, kb: [200, 0], akb: [200, -340], stop: 7, h: 'mid', fx: 'yngCall', sfx: 'yngCord', big: 1, chip: 5 } },
};
// especiais que lançam: a peça preferida de cada versão (a primeira disponível sai)
const YNG_THROW_PREF = {
  SN: [YNG_PC_F, YNG_PC_B, YNG_PC_H], 'SN~F': [YNG_PC_B, YNG_PC_H], 'SN~FB': [YNG_PC_H],
  SU: [YNG_PC_B, YNG_PC_F, YNG_PC_H], 'SU~B': [YNG_PC_F, YNG_PC_H], 'SU~FB': [YNG_PC_H],
  SD: [YNG_PC_H, YNG_PC_F, YNG_PC_B], 'SD~H': [YNG_PC_F, YNG_PC_B],
  JS: [YNG_PC_F, YNG_PC_B, YNG_PC_H], 'JS~F': [YNG_PC_B, YNG_PC_H], 'JS~FB': [YNG_PC_H],
  JSD: [YNG_PC_H, YNG_PC_F, YNG_PC_B], 'JSD~H': [YNG_PC_F, YNG_PC_B],
};
// a versão de cada especial de lançar pela peça que sai primeiro
const YNG_THROW_VAR = {
  SN: ['SN', 'SN~F', 'SN~FB'], SU: ['SU~B', 'SU', 'SU~FB'], SD: ['SD~H', 'SD~H', 'SD'],
  JS: ['JS', 'JS~F', 'JS~FB'], JSD: ['JSD~H', 'JSD~H', 'JSD'],
};

// linhas de juntas dos acertos
const YNG_ARM_F = ['sh', 'eF', 'hF'];
const YNG_ARM_B = ['sh', 'eB', 'hB'];
const YNG_LEG = ['kF', 'fF'];
const YNG_LEG_HIP = ['hip', 'kF', 'fF'];
const YNG_HEEL_HIP = ['hip', 'kB', 'fB'];
const YNG_KNEE = ['hip', 'kF'];
const YNG_BODY = ['hip', 'chest', 'neck', 'sh'];

const yngLim = () => ARENA.half - ARENA.wallPad;
const yngLive = M => M.phase === 'fight' && !M.cine && !M.freeze;
// o rival como estava no fim do quadro anterior (igual para os dois slots)
const yngFoe = O => histAt(O, 0) || O;
// o lado de um empate: com d exatamente 0 fica o lado de antes (o sgn do motor dá 1 no zero, o que viraria o empate
// sempre para a direita, e no espelho a direita é o outro lado)
const yngSide = (d, fb) => (d > 0 ? 1 : d < 0 ? -1 : fb);

// ---------- estado ----------
function yngInit(M, F) {
  if (F.yngRound === M.round && F.yngS) return;
  F.yngRound = M.round;
  F.yngS = [0, 0, 0]; F.yngT = [0, 0, 0]; F.yngCrack = [0, 0, 0]; F.yngAcc = [0, 0, 0];
  F.yngHit = [0, 0, 0]; F.yngKind = [0, 0, 0]; F.yngV0 = [1, 1, 1]; F.yngRest = [0, 0, 0];
  F.yngKickO = [-1, -1, -1]; F.yngKickF = [-1, -1, -1]; F.yngR = [0, 0, 0]; F.yngRet = [0, 0, 0]; F.yngTorn = [0, 0, 0];
  F.yngW = typeof yngWorldMake === 'function' ? yngWorldMake(charOf(F).R) : null;
  F.yngMoldT = 0; F.yngArmor = 0; F.yngSwapAt = -1; F.yngDownAt = -1; F.yngStrikeK = 0; F.yngStrikeAt = -1;
  F.yngThrows = 0; F.yngCalls = 0; F.yngCallHits = 0; F.yngBackHits = 0; F.yngPieceHits = 0; F.yngOffArms = 0;
}
const yngIsOff = (F, pc) => !!F.yngS && F.yngS[pc] !== YNG_ON;
function yngOffCount(F) {
  if (!F.yngS) return 0;
  let n = 0;
  for (let i = 0; i < YNG_PCS; i++) if (F.yngS[i] !== YNG_ON) n++;
  return n;
}
// a primeira peça presa de uma lista de preferência (-1 = nenhuma)
function yngFirstOn(F, pref) {
  for (const pc of pref) if (!yngIsOff(F, pc)) return pc;
  return -1;
}
// a versão de toco de um golpe (ou a versão de um especial de lançar) para as peças que faltam
function yngVariantOf(F, id) {
  const C = charOf(F);
  const tv = YNG_THROW_VAR[id];
  if (tv) {
    const pc = yngFirstOn(F, YNG_THROW_PREF[id]);
    return pc < 0 ? id : tv[pc];
  }
  const mv = C.moves[id];
  if (!mv || !mv.yngArms) return id;
  const key = (mv.yngArms & 1 && yngIsOff(F, YNG_PC_F) ? 'F' : '') + (mv.yngArms & 2 && yngIsOff(F, YNG_PC_B) ? 'B' : '');
  return key && C.moves[id + '~' + key] ? id + '~' + key : id;
}
// esqueleto da pose de guarda (o encaixe das peças e a peça mais perto de um golpe); cache por personagem
const YNG_SEED = {};
function yngSeedSkel(F) {
  const C = charOf(F);
  if (!YNG_SEED[C.id]) YNG_SEED[C.id] = solvePose(C.seed, C.R, 0, 0, 1);
  return YNG_SEED[C.id];
}

// ---------- passo por quadro ----------
function yngOnTick(M, F, O) {
  yngInit(M, F);
  if (typeof yngEnsureMestre === 'function' && !M.cine) yngEnsureMestre(M, F, O);
  // cada peça fora deixa o andar mais leve (o próprio passo: moveT ≤ 2; lentidão do rival com moveT ≥ 3 vence)
  const n = yngOffCount(F);
  if (n > 0 && F.moveT <= 2) { F.moveK = 1 + YNG_WALK_K * n; F.moveT = 2; }
  // queda: a peça com três rachaduras se solta no chão
  if ((F.st === 'down' || F.st === 'koDown') && F.sf === 1 && F.yngDownAt !== M.frame) {
    F.yngDownAt = M.frame;
    for (let pc = 0; pc < YNG_PCS; pc++) if (F.yngCrack[pc] >= YNG_CRACK_MAX && !yngIsOff(F, pc)) yngTear(M, F, pc, pc === YNG_PC_B ? -F.face : F.face, 30, 'fall');
  }
}
function yngOnStart(M, F, O, id) {
  yngInit(M, F);
  if (id === 'SF') F.yngArmor = 0;
  if (id === 'HD') F.yngMoldT = 0;
}
// a troca pela versão de toco (ou pela versão do especial com a peça que sobra) no quadro em que o golpe começa
function yngAfterState(M, F) {
  if (!F.yngS) return;
  if (F.st === 'attack' && F.mv === 'SF' && F.yngArmor) F.armorT = 0;
  if (F.st !== 'attack' || !F.mv || F.yngSwapAt === F.mvAt) return;
  F.yngSwapAt = F.mvAt;
  // os braços que já estavam fora quando o golpe começou (a regra do toco nos golpes sem versão de toco: yngModHit)
  F.yngOffArms = (yngIsOff(F, YNG_PC_F) ? 1 : 0) | (yngIsOff(F, YNG_PC_B) ? 2 : 0);
  const vid = yngVariantOf(F, F.mv);
  if (vid === F.mv) return;
  const mv = charOf(F).moves[vid];
  if (!mv) return;
  F.mv = vid;
  playAnim(F, mv.animId);
  if (mv.yngSkip && F.mf <= 1) { F.mf += mv.yngSkip; F.af = F.mf; }
}
function yngCanStart(M, F, id) {
  yngInit(M, F);
  if (YNG_THROW_PREF[id]) return yngFirstOn(F, YNG_THROW_PREF[id]) >= 0;
  return true;
}
// a regra do toco também nos golpes que não têm versão de toco (os combos fluidos e os que os combos chamam): o acerto
// do braço que já estava fora quando o golpe começou sai com 70% do dano. O braço que o próprio golpe lança faz parte da
// coreografia e não conta; a peça (P, o radar) e o supremo seguem como estão
function yngModHit(M, A, D, h, p, P) {
  if (P || h.yngPiece || h.cine || !A.yngOffArms || A.st !== 'attack' || !A.mv) return h;
  const mv = moveOf(A);
  if (!mv || mv.yngToco || mv.super || !(yngHitBits(h) & A.yngOffArms)) return h;
  return Object.assign({}, h, { dmg: Math.max(1, Math.round(h.dmg * YNG_TOCO_DMG)) });
}
function yngOnContact(M, A, D, r, h, p, P) {
  if (r !== 'hit' || !A.yngS) return;
  if (P && P.type === 'yngPeca') A.yngPieceHits++;
}

// ---------- o que ele leva: rachaduras, peça arrancada, peso mais leve ----------
// a peça presa mais perto do ponto do golpe (no referencial da guarda; -1 = nenhuma presa)
function yngNearestPiece(D, px, py) {
  const S = yngSeedSkel(D), f = D.face || 1, rx = (px - D.x) * f, ry = py - D.y;
  const segD = (a, b) => {
    const dx = b[0] - a[0], dy = b[1] - a[1], L2 = dx * dx + dy * dy || 1;
    const u = clamp(((rx - a[0]) * dx + (ry - a[1]) * dy) / L2, 0, 1), qx = a[0] + dx * u - rx, qy = a[1] + dy * u - ry;
    return qx * qx + qy * qy;
  };
  const d = [segD(S.sh, S.hF) * 0.9, segD(S.sh, S.hB), segD(S.head, S.head) * 0.8];
  let best = -1, bd = Infinity;
  for (let pc = 0; pc < YNG_PCS; pc++) if (!yngIsOff(D, pc) && d[pc] < bd) { bd = d[pc]; best = pc; }
  return best;
}
function yngCrackHit(M, D, A, hit, p) {
  const pc = yngNearestPiece(D, p[0], p[1]);
  if (pc < 0) return;
  const dmg = hit.dmg || 0;
  if (D.yngCrack[pc] >= YNG_CRACK_MAX && dmg >= YNG_TEAR_MIN && D.hp > 0) {
    const dir = yngSide(D.x - A.x, -D.face);
    yngTear(M, D, pc, dir, dmg, 'hit');
    return;
  }
  let up = dmg >= YNG_CRACK_HIT ? 1 : 0;
  D.yngAcc[pc] += dmg;
  if (D.yngAcc[pc] >= YNG_CRACK_ACC) { D.yngAcc[pc] -= YNG_CRACK_ACC; up++; }
  if (!up || D.yngCrack[pc] >= YNG_CRACK_MAX) return;
  D.yngCrack[pc] = Math.min(YNG_CRACK_MAX, D.yngCrack[pc] + up);
  emit(M, 'yngCrack', D, { pc, lv: D.yngCrack[pc], px: p[0], py: p[1] });
}
// arranca a peça: ela sai do corpo com o impulso do golpe e cai onde cair (o mundo das peças está em yong-extra.js)
function yngTear(M, D, pc, dir, dmg, why) {
  if (yngIsOff(D, pc) || typeof yngLaunch !== 'function') return;
  const v = [dir * (300 + dmg * 2.5), -(420 + dmg * 2)], w = dir * (10 + dmg / 10);
  if (why === 'fall') { v[0] = dir * 150; v[1] = -240; }
  yngLaunch(M, D, pc, v[0], v[1], w, YNG_K_TORN);
  D.yngTorn[pc] = 1;
  emit(M, 'yngTear', D, { pc, why, dir });
}
function yngOnDefend(M, D, A, r, hit, p, P) {
  yngInit(M, D);
  if (r === 'armor' && D.st === 'attack' && D.mv === 'SF' && !D.yngArmor) {
    D.yngArmor = 1;
    emit(M, 'yngArmorHold', D, { attacker: A.slot });
    return;
  }
  if (r !== 'hit' || M.phase !== 'fight' || hit.cine) return;
  // cada peça fora: −8% de peso (o empurrão do motor usou o peso cheio; corrige a velocidade)
  const n = yngOffCount(D);
  if (n > 0 && D.hp > 0 && hit.pullTo === undefined && !hit.pull) {
    const k = 1 / (1 - YNG_WEIGHT_K * n);
    D.vx *= k;
    if (D.st === 'juggle' && D.vy < 0) D.vy *= Math.sqrt(k);
  }
  yngCrackHit(M, D, A, hit, p);
}
// sem a cabeça: o golpe cujas caixas só tocam a faixa da cabeça passa por cima do pescoço (o projétil segue)
function yngAbsorbHit(M, D, A, hit, p, P) {
  if (!yngIsOff(D, YNG_PC_H)) return false;
  let boxes = null;
  if (P) boxes = [projBox(P)];
  else if (hit.boxes) { const bs = hit.boxes[A.mf - hit.f]; if (bs) boxes = bs.map(b => worldBox(A, b)); }
  if (!boxes) return false;
  const R = charOf(D).R, cut = (2 * R.hr + 6) * sizeOf(D), hb = hurtboxes(D);
  for (let i = 0; i < hb.length; i++) {
    const h = hb[i], top = i === 0 ? h[1] + cut : h[1], low = [h[0], top, h[2], h[1] + h[3] - top];
    if (low[3] <= 0) continue;
    for (const b of boxes) if (overlapBox(b, low)) return false;
  }
  if (P) P.hits++;
  return true;
}
Object.assign(YNG_DEF, {
  onTick: yngOnTick, onStart: yngOnStart, afterState: yngAfterState, canStart: yngCanStart,
  modHit: yngModHit, onContact: yngOnContact, onDefend: yngOnDefend, absorbHit: yngAbsorbHit,
});

// ---------- ajudas dos roteiros ----------
// leva o Yǒng até (tx, ty) neste quadro, compensando a gravidade
function yngGoTo(F, tx, ty) {
  const lim = yngLim();
  tx = clamp(tx, -lim, lim); ty = Math.min(0, ty);
  F.vx = (tx - F.x) / DT;
  F.vy = (ty - F.y) / DT - statsOf(F).gravity * F.grav * DT;
}
// segura o rival num ponto do mundo (atordoado, sem deslizar)
// (a base do lerp é a posição do fim do quadro anterior: igual nos dois slots, seja qual for a ordem do passo)
function yngHoldAt(O, x, y, k, anim) {
  const Q = yngFoe(O);
  if (O.st === 'hitstun') { setState(O, 'juggle'); O.stunT = 12; }
  O.x = lerp(Q.x, clamp(x, -yngLim(), yngLim()), k); O.y = Math.min(-2, lerp(Q.y, y, k));
  O.vx = 0; O.grav = 1; O.noPush = 1;
  // parado no ar no fim do quadro nos dois slots: se o rival ainda vai dar o passo dele (slot 1), a velocidade já desconta
  // a gravidade que o integrate soma (a mesma conta do fighter.js); se ele já deu (slot 0), fica parado
  O.vy = O.slot === 1 ? -statsOf(O).gravity * (O.st === 'juggle' ? 0.92 + O.juggle * 0.045 : 1) * DT : 0;
  O.stunT = Math.max(O.stunT, O.sf + 8);
  if (anim && O.anim !== anim) playAnim(O, anim);
}
const YNG_HELD_ST = new Set(['hitstun', 'juggle']);
// o primeiro acerto do golpe entrou e o rival ainda está atordoado
const yngCanHold = (F, O) => (F.hitMask & 1) && YNG_HELD_ST.has(O.st) && O.hp > 0 && F.connected && F.confirmed;
// segura o rival de pé onde está enquanto o Yǒng trabalha em volta dele
function yngPin(M, F, O, f, f0, f1, anim) {
  if (f < f0 || f > f1 || !yngCanHold(F, O)) return false;
  const Q = yngFoe(O);
  if (Q.y < -2) { yngHoldAt(O, Q.x, Q.y, 0.4, 'airHit'); return true; }
  O.x = Q.x; O.vx = 0; O.noPush = 1;
  O.stunT = Math.max(O.stunT, O.sf + 8);
  if (anim && O.anim !== anim) playAnim(O, anim);
  if (f === f1) O.noPush = 0;
  return true;
}
// leva o rival junto, à frente, a `gap`
function yngCarryAhead(F, O, gap, k) {
  O.x = lerp(yngFoe(O).x, clamp(F.x + F.face * gap, -yngLim(), yngLim()), k);
  O.vx = 0; O.noPush = 1;
  O.stunT = Math.max(O.stunT, O.sf + 8);
}

// ---------- poses de base ----------
Object.assign(YNG_DEF.poses, yngPoses({
  // punho de barro: o punho da frente sai reto do peito
  yngJabW: { hip: [-8, -78], ln: 2, hd: -2, hF: [18, -12], hB: [14, 20], fF: [40, 0], fB: [-46, 0] },
  yngJab: { hip: [10, -74], ln: 16, hd: -8, hF: [62, -16], hB: [-14, 24], fF: [54, 0], fB: [-40, -2] },
  yngJabEnd: { hip: [6, -76], ln: 10, hd: -6, hF: [44, -6], hB: [-10, 22], fF: [52, 0], fB: [-40, 0] },
  // cotovelo de lamela: o braço de trás cruza o corpo e o cotovelo entra de lado
  yngElbowW: { hip: [-6, -76], ln: 4, hd: -2, hF: [30, -10], hB: [6, -6], fF: [38, 0], fB: [-44, 0] },
  yngElbow: { hip: [14, -72], ln: 22, hd: -10, hF: [12, 10], hB: [52, -16], fF: [56, 0], fB: [-38, -4] },
  yngElbowEnd: { hip: [12, -74], ln: 16, hd: -8, hF: [18, 8], hB: [40, 0], fF: [54, 0], fB: [-38, -2] },
  // martelo do oleiro: os dois punhos sobem juntos e descem como o pilão
  yngHammerW: { hip: [-12, -82], ln: -14, hd: 6, hF: [10, -60], hB: [4, -56], fF: [36, 0], fB: [-46, 0], glow: 0.3 },
  yngHammer: { hip: [18, -62], ln: 34, hd: -6, hF: [58, 18], hB: [52, 22], fF: [62, 0], fB: [-40, -4], glow: 0.8 },
  yngHammerEnd: { hip: [16, -62], ln: 28, hd: -4, hF: [52, 30], hB: [46, 32], fF: [60, 0], fB: [-40, 0] },
  // ombrada de placas: os braços recolhidos, o ombro de placas na frente, o corpo inteiro atrás
  yngShoulderW: { hip: [-16, -70], ln: 18, hd: -4, hF: [6, 12], hB: [-14, 16], fF: [30, 0], fB: [-56, 0] },
  yngShoulder: { hip: [30, -66], ln: 34, hd: -14, hF: [14, 22], hB: [-12, 24], fF: [74, 0], fB: [-34, -10], glow: 0.5 },
  yngShoulderEnd: { hip: [26, -68], ln: 24, hd: -10, hF: [24, 16], hB: [-10, 22], fF: [70, 0], fB: [-36, 0] },
  // gancho do forno: agacha e o punho sobe com a brasa acesa
  yngUpperW: { hip: [-4, -56], ln: 24, hd: -6, hF: [20, 36], hB: [-22, 16], fF: [40, 0], fB: [-40, 0], glow: 0.3 },
  yngUpper: { hip: [12, -90], ln: -8, hd: -18, hF: [38, -52], hB: [-30, 0], fF: [42, 0], fB: [-30, -8], glow: 1 },
  yngUpperTop: { hip: [6, -92], ln: -14, hd: -22, hF: [24, -60], hB: [-30, 6], fF: [40, 0], fB: [-26, -12], glow: 0.6 },
  // bota de bico: o chute reto com a ponta virada
  yngKickW: { hip: [-8, -82], ln: 2, hd: -4, hF: [30, -10], hB: [-22, 10], fF: [24, -30], fB: [-30, 0] },
  yngKick: { hip: [6, -84], ln: -16, hd: 2, hF: [26, -16], hB: [-34, 0], fF: [88, -48], fB: [-28, 0] },
  yngKickEnd: { hip: [8, -82], ln: -6, hd: -2, hF: [30, -10], hB: [-30, 6], fF: [60, -18], fB: [-30, 0] },
  // rasteira de caneleira
  yngSweepW: { hip: [-6, -54], ln: 22, hd: -6, hF: [34, 18], hB: [-12, 24], fF: [36, 0], fB: [-42, 0] },
  yngSweep: { hip: [6, -36], ln: 36, hd: -10, hF: [36, 30], hB: [-26, 14], fF: [100, -4], fB: [-30, 0] },
  // no ar
  yngAirJabW: { hip: [0, -90], ln: 4, hd: -4, hF: [16, -20], hB: [-24, 6], fF: [22, -38], fB: [-10, -22] },
  yngAirJab: { hip: [0, -88], ln: 22, hd: -10, hF: [58, 16], hB: [-30, 8], fF: [24, -36], fB: [-12, -16] },
  yngAirKneeW: { hip: [0, -92], ln: 10, hd: -2, hF: [26, -16], hB: [-26, -4], fF: [6, -46], fB: [-16, -30] },
  yngAirKnee: { hip: [0, -88], ln: -10, hd: 2, hF: [22, -20], hB: [-30, -8], fF: [46, -52], fB: [-20, -28] },
  yngAirHammerW: { hip: [0, -92], ln: -20, hd: 14, hF: [12, -60], hB: [4, -56], fF: [20, -36], fB: [-14, -22], glow: 0.3 },
  yngAirHammer: { hip: [0, -88], ln: 40, hd: -14, hF: [52, 30], hB: [46, 34], fF: [-20, -46], fB: [-36, -32], glow: 0.8 },
}));

MOVES.yong = {
  L1: {
    name: 'Punho de Barro', s: 6, a: 3, r: 12,
    anim: [[0, 'ready'], [3, 'yngJabW', 'o'], [6, { p: 'yngJab', gh: 0.3 }, 'snap'], [9, 'yngJab'], [13, 'yngJabEnd', 'o'], [21, 'ready', 'sine']],
    vel: [[0, 0], [3, 230], [7, 0]],
    hits: [{ f: 6, n: 3, seg: YNG_ARM_F, pad: 18, dmg: 34, stun: 18, bstun: 11, kb: [210, 0], stop: 5, h: 'mid', fx: 'yngClay', sfx: 'yngCeramic' }],
    ev: [[3, 'yngPushFx'], [6, 'yngPunchFx']],
    cancel: ['L2', 'K', 'HF', 'HU', 'S', 'X'], cw: [6, 16],
  },
  L2: {
    name: 'Cotovelo de Lamela', s: 6, a: 3, r: 14,
    anim: [[0, 'yngJab'], [3, { p: 'yngElbowW', gh: 0.2 }, 'o'], [6, { p: 'yngElbow', gh: 0.5 }, 'snap'], [9, 'yngElbow'], [14, 'yngElbowEnd', 'o'], [23, 'ready', 'sine']],
    vel: [[0, 0], [3, 260], [7, 0]],
    hits: [{ f: 6, n: 3, seg: YNG_ARM_B, pad: 20, dmg: 34, stun: 21, bstun: 12, kb: [240, 0], stop: 5, h: 'mid', fx: 'yngClay', sfx: 'yngCeramic' }],
    ev: [[3, 'yngPushFx'], [6, 'yngPunchFx']],
    cancel: ['H', 'HF', 'HU', 'K', 'S', 'X'], cw: [6, 17],
  },
  // o martelo do oleiro: os dois punhos juntos descem com o peso todo
  H: {
    name: 'Martelo do Oleiro', s: 14, a: 4, r: 20,
    anim: [[0, 'ready'], [7, { p: 'yngHammerW', gh: 0.1 }, 'o'], [12, { p: 'yngHammerW', hip: [-14, -84] }, 'sine'], [14, { p: 'yngHammer', gh: 0.9 }, 'snap'], [18, 'yngHammer'], [27, 'yngHammerEnd', 'o'], [38, 'ready', 'sine']],
    vel: [[0, 0], [11, -30], [13, 420], [17, 100], [20, 0]],
    hits: [{ f: 14, n: 4, seg: [YNG_ARM_F, YNG_ARM_B], pad: 24, dmg: 80, stun: 26, bstun: 17, kb: [480, 0], stop: 9, h: 'mid', fx: 'yngHeavy', sfx: 'yngHeavy', big: 1, chip: 5 }],
    ev: [[7, 'yngEmberFx'], [14, 'yngHammerFx']],
    cancel: ['S', 'X'], cw: [14, 32],
  },
  // a ombrada de placas: os braços recolhidos, só o ombro e o peso (sai igual sem os braços)
  HF: {
    name: 'Ombrada de Placas', s: 14, a: 5, r: 20,
    anim: [[0, 'ready'], [8, { p: 'yngShoulderW', gh: 0.2 }, 'o'], [12, { p: 'yngShoulderW', hip: [-20, -68] }], [14, { p: 'yngShoulder', gh: 1 }, 'snap'], [19, 'yngShoulder'], [27, 'yngShoulderEnd', 'o'], [39, 'ready', 'sine']],
    vel: [[0, 0], [11, 0], [13, 820], [18, 360], [22, 0]],
    hits: [{ f: 14, n: 5, seg: YNG_BODY, pad: 30, dmg: 76, stun: 28, bstun: 16, kb: [640, 0], stop: 9, h: 'mid', fx: 'yngPlate', sfx: 'yngPlates', big: 1, chip: 5 }],
    ev: [[11, 'yngRushFx'], [14, 'yngPlateFx']],
    cancel: ['S', 'X'], cw: [14, 30],
  },
  // o gancho do forno: a brasa acende no punho e ele sobe — lança
  HU: {
    name: 'Gancho do Forno', s: 11, a: 5, r: 21,
    anim: [[0, 'ready'], [5, { p: 'yngUpperW', gh: 0.2 }, 'o'], [11, { p: 'yngUpper', gh: 0.9 }, 'snap'], [14, 'yngUpperTop'], [17, { p: 'yngUpperTop', gh: 0.3 }], [27, { p: 'yngFall', gh: 0 }, 'o'], [37, 'ready', 'sine']],
    vel: [[0, 0], [5, 320], [11, 60], [13, 0]],
    hits: [{ f: 11, n: 5, seg: YNG_ARM_F, pad: 26, dmg: 64, stun: 34, bstun: 14, kb: [60, -1050], akb: [60, -1000], stop: 8, h: 'mid', fx: 'yngUp', sfx: 'yngEmber', big: 1, jp: 0 }],
    ev: [[5, 'yngEmberFx'], [11, 'yngUpperFx']],
    jc: true, cancel: ['S', 'X'], cw: [11, 27],
  },
  K: {
    name: 'Bota de Bico', s: 8, a: 4, r: 14,
    anim: [[0, 'ready'], [4, 'yngKickW', 'o'], [8, { p: 'yngKick', gh: 0.4 }, 'o'], [12, 'yngKick'], [17, { p: 'yngKickEnd', gh: 0 }, 'o'], [26, 'ready', 'sine']],
    vel: [[0, 0], [3, 360], [8, 90], [10, 0]],
    hits: [{ f: 8, n: 4, seg: YNG_LEG_HIP, pad: 22, dmg: 52, stun: 19, bstun: 13, kb: [400, 0], stop: 6, h: 'mid', fx: 'yngKick', sfx: 'yngBoot' }],
    ev: [[4, 'yngPushFx'], [8, 'yngBootFx']],
    cancel: ['H', 'HF', 'HU', 'S', 'X'], cw: [8, 20],
  },
  KD: {
    name: 'Rasteira de Caneleira', s: 9, a: 5, r: 17,
    anim: [[0, 'ready'], [4, 'yngSweepW', 'o'], [9, { p: 'yngSweep', gh: 0.5 }, 'snap'], [14, 'yngSweep'], [22, 'yngSweepW', 'o'], [31, 'ready', 'sine']],
    vel: [[0, 0], [4, 170], [9, 0]],
    hits: [{ f: 9, n: 5, seg: YNG_LEG, pad: 20, dmg: 50, stun: 20, bstun: 12, kb: [200, 0], kd: true, stop: 6, h: 'low', fx: 'yngKick', sfx: 'yngSweep' }],
    ev: [[4, 'yngPushFx'], [9, 'yngSweepFx']],
    cancel: ['S', 'X'], cw: [9, 22],
  },
  JL: {
    name: 'Punho que Cai', s: 5, a: 4, r: 11, air: true, landLag: 5,
    anim: [[0, 'yngFall'], [3, 'yngAirJabW', 'o'], [5, { p: 'yngAirJab', gh: 0.5 }, 'snap'], [9, { p: 'yngAirJab', gh: 0.2 }], [20, { p: 'yngFall', gh: 0 }, 'sine']],
    hits: [{ f: 5, n: 4, seg: YNG_ARM_F, pad: 22, dmg: 34, stun: 18, kb: [220, -180], akb: [200, -320], stop: 5, h: 'high', fx: 'yngClay', sfx: 'yngCeramic' }],
    ev: [[5, 'yngPunchFx']],
    cancel: ['JK', 'JH', 'JS'], cw: [5, 16],
  },
  JK: {
    name: 'Joelho de Barro', s: 6, a: 5, r: 12, air: true, landLag: 5,
    anim: [[0, 'yngFall'], [3, 'yngAirKneeW', 'o'], [6, { p: 'yngAirKnee', gh: 0.6 }, 'snap'], [11, { p: 'yngAirKnee', gh: 0.2 }], [23, { p: 'yngFall', gh: 0 }, 'sine']],
    hits: [{ f: 6, n: 5, seg: [YNG_KNEE], pad: 26, dmg: 46, stun: 20, kb: [320, -120], akb: [300, -320], stop: 6, h: 'high', fx: 'yngKick', sfx: 'yngBoot' }],
    ev: [[6, 'yngBootFx']],
    cancel: ['JH', 'JS'], cw: [6, 17],
  },
  JH: {
    name: 'Martelo no Ar', s: 9, a: 7, r: 13, air: true, landLag: 9,
    anim: [[0, 'yngFall'], [4, { p: 'yngAirHammerW', gh: 0.2 }, 'o'], [9, { p: 'yngAirHammer', gh: 0.9 }, 'snap'], [16, { p: 'yngAirHammer', gh: 0.4 }], [29, { p: 'yngFall', gh: 0 }, 'sine']],
    impulse: [[9, 700, 140]],
    hits: [{ f: 9, n: 7, seg: [YNG_ARM_F, YNG_ARM_B], pad: 26, dmg: 62, stun: 22, kb: [260, -220], akb: [200, 820], gb: true, stop: 8, h: 'high', fx: 'yngHeavy', sfx: 'yngHeavy', big: 1 }],
    ev: [[4, 'yngEmberFx'], [9, 'yngHammerFx']],
  },
};
