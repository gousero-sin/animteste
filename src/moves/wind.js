// Golpes do Monge do Vento (dados) — a mecânica Rumo do Vento e a base: o toque do tessen fechado, as costas da manga, a
// palma de proa, a estocada de ferro, o tessen que ergue, o chute de vela, a rasteira de convés, os aéreos e a Lufada. Os
// outros ficam em wind-plus.js (direções, aéreos de ↓ e o combo neutro), wind-special.js (especiais, ↓ e ← pesado,
// supremo e IA) e wind-combos.js (sequências e o cadastro em CHAR_DEFS).
//
// MECÂNICA DE ASSINATURA — RUMO DO VENTO. Tudo é estado da simulação (determinístico), no monge, com o prefixo `vnt`:
//  - F.vntRumo (+1 sopra para a direita do mundo, −1 para a esquerda) e F.vntForca (0 a 12). O round começa com Força 3 e
//    o rumo do monge para o rival.
//  - SOPRO de cada acerto (campo `vnt`: 'out', 'in' ou 'up'; sem o campo: pull, pullTo ou kb[0] < 0 valem 'in', o resto
//    'out'). No mundo, igual à `dir` do motor: golpe out = sgn(D.x − A.x) || A.face; projétil out = sgn(P.vx) || P.face;
//    in = −out. Calculado no modHit, com as posições do quadro.
//  - A FAVOR (sopro = rumo, resultado 'hit'): Força +1; pesado, especial de corpo e combo fluido +2; projétil +1. Uma vez
//    por golpe (F.vntMask guarda o quadro de início do golpe que já rendeu; o projétil guarda no próprio P).
//  - VIRADA (sopro contrário, 'hit'): o rumo inverte e a Força vira max(1, ⌊F/2⌋). Com Força 5+ e sem recarga: VENTO
//    CRUZADO — +2×Força de dano e +8 de atordoamento no modHit, o rival rodopia (vntSpun), recarga 120.
//  - VELA (afterState): a favor do vento, no dash, recuo, dash aéreo e nos quadros de `vel` dos golpes ele anda Força×12
//    u/s a mais; correndo, Força×6. Só em F.x dele mesmo; para na parede.
//  - CONTRAVENTO (onTick): todo projétil livre (sem hold, sem solid, sem passo próprio) dos dois donos voa mais rápido a
//    favor (até 880, nunca freia os rápidos) e emperra contra (até ×0,6). Idempotente: o fator fica guardado no projétil.
//  - DESGASTE: 180 quadros sem acertar, −1 a cada 90 até 3; cada golpe que leva −1 (pesado ou especial −2; o supremo do
//    rival zera). Em 0, CALMARIA: sem Vela e sem Contravento.
'use strict';

const VNT_MAX = 12, VNT_START = 3, VNT_CROSS_MIN = 5, VNT_CROSS_CD = 120, VNT_CROSS_SPIN = 14;
const VNT_IDLE_T = 180, VNT_DECAY_T = 90, VNT_DECAY_FLOOR = 3, VNT_HOLD_T = 180, VNT_TURN_LABEL_T = 45;
const VNT_SAIL_DASH = 12, VNT_SAIL_RUN = 6, VNT_SAIL_MINV = 60;
const VNT_FAVOR_K = 0.02, VNT_FAVOR_CAP = 880, VNT_AGAINST_K = 0.033, VNT_AGAINST_MIN = 0.6;
// faixas de Beaufort (só nome e desenho)
const VNT_BANDS = ['CALMARIA', 'BRISA', 'VENTO FRESCO', 'VENTANIA', 'TEMPESTADE', 'FURACÃO'];
const vntBandOf = v => (v <= 0 ? 0 : v <= 2 ? 1 : v <= 5 ? 2 : v <= 8 ? 3 : v <= 11 ? 4 : 5);
// golpes em que as mangas enchem como vela (desenho)
const VNT_SAIL = new Set(['LF', 'SF', 'LCF', 'SB', 'KCU', 'X']);
const VNT_SAIL_ST = new Set(['dash', 'backdash', 'airdash']);

// linhas de juntas dos acertos
const VNT_FAN = ['hF', 'sigil'];                 // o tessen (da mão à ponta)
const VNT_ARM = ['sh', 'eF', 'hF', 'sigil'];     // o braço inteiro com o tessen (estocadas que avançam)
const VNT_SLEEVE = ['sh', 'eB', 'hB'];           // a manga de trás
const VNT_LEG = ['kF', 'fF'];
const VNT_LEG_HIP = ['hip', 'kF', 'fF'];
const VNT_HEEL = ['kB', 'fB'];
const VNT_HEEL_HIP = ['hip', 'kB', 'fB'];

const vntLim = () => ARENA.half - ARENA.wallPad;

// ---------- estado ----------
function vntInit(M, F, O) {
  if (F.vntRound === M.round) return;
  F.vntRound = M.round;
  const Q = O || M.fighters[1 - F.slot];
  F.vntRumo = (Q && sgn(Q.x - F.x)) || F.face || 1;
  F.vntForca = VNT_START; F.vntIdleT = 0; F.vntCrossT = 0; F.vntHoldT = 0; F.vntMask = -1;
  F.vntTurnT = 0; F.vntSail = 0; F.vntArmorUsed = 0; F.vntAnchored = 0; F.vntXForca = 0;
}
const vntLive = M => M.phase === 'fight' && !M.cine && !M.freeze;
// muda a Força (0 a 12); a troca de faixa sai como evento
function vntSetForca(M, F, v, why) {
  const from = F.vntForca, to = clamp(Math.round(v), 0, VNT_MAX);
  if (to === from) return;
  F.vntForca = to;
  const b0 = vntBandOf(from), b1 = vntBandOf(to);
  if (b0 !== b1) emit(M, 'vntBand', F, { band: b1, from: b0, forca: to, rumo: F.vntRumo, why: why || '' });
  if (to === 0 && from > 0) emit(M, 'vntCalm', F, { forca: 0 });
}
// o sopro de um acerto no mundo (+1 / −1), ou 0 para 'up'
function vntBlowOf(A, D, h, P) {
  const tag = h.vnt || (h.pull || h.pullTo !== undefined || h.kb[0] < 0 ? 'in' : 'out');
  if (tag === 'up') return 0;
  const out = P ? (sgn(P.vx) || P.face || 1) : (sgn(D.x - A.x) || A.face || 1);
  return tag === 'in' ? -out : out;
}
// quanto um acerto a favor rende: projétil 1; pesado, especial de corpo e combo fluido 2; o resto 1
function vntGainOf(A, P) {
  if (P) return 1;
  const mv = moveOf(A);
  if (!mv) return 1;
  return mv.tier === 3 || mv.special || FIN_IDS.has(mv.id) ? 2 : 1;
}

// ---------- passo por quadro ----------
function vntOnTick(M, F, O) {
  vntInit(M, F, O);
  if (F.vntTurnT > 0) F.vntTurnT--;
  if (!vntLive(M)) return;
  if (F.vntCrossT > 0) F.vntCrossT--;
  if (F.vntHoldT > 0) F.vntHoldT--;
  // calmaria: sem acertar, o vento cai devagar até 3 (ancorado, não cai)
  F.vntIdleT++;
  if (F.vntHoldT <= 0 && F.vntForca > VNT_DECAY_FLOOR && F.vntIdleT >= VNT_IDLE_T && (F.vntIdleT - VNT_IDLE_T) % VNT_DECAY_T === 0) vntSetForca(M, F, F.vntForca - 1, 'calm');
  vntCounterwind(M, F);
}
// contravento: o fator guardado no projétil desfaz o do quadro anterior antes de aplicar o novo (idempotente; sobrevive ao
// reflexo, que só vira o vx; no espelho os dois ventos se compõem, cada um com a sua chave)
function vntCounterwind(M, F) {
  const key = 'vntK' + F.slot, rumo = F.vntRumo, f = F.vntForca;
  for (const P of M.projectiles) {
    if (P.dead || P.hold) continue;
    const def = PROJ[P.type];
    if (!def || def.solid || def.step) continue;
    const raw = P.vx / (P[key] || 1);
    if (!raw) continue;
    const k = sgn(raw) === rumo ? Math.min(1 + VNT_FAVOR_K * f, Math.max(1, VNT_FAVOR_CAP / Math.abs(raw))) : Math.max(VNT_AGAINST_MIN, 1 - VNT_AGAINST_K * f);
    P.vx = raw * k;
    P[key] = k;
  }
}
// a Vela: depois do estado e antes do integrate, só em F.x dele mesmo (o rival nunca é deslocado pelo vento)
function vntAfterState(M, F) {
  F.vntSail = 0;
  // Ancorar: a armadura segura um golpe só
  if (F.vntArmorUsed && F.st === 'attack' && F.mv === 'SD') F.armorT = 0;
  if (!vntLive(M) || F.vntRound !== M.round || F.vntForca <= 0) return;
  if (sgn(F.vx) !== F.vntRumo || Math.abs(F.vx) <= VNT_SAIL_MINV) return;
  let v = 0;
  if (VNT_SAIL_ST.has(F.st)) v = F.vntForca * VNT_SAIL_DASH;
  else if (F.st === 'run') v = F.vntForca * VNT_SAIL_RUN;
  else if (F.st === 'attack') { const mv = moveOf(F); if (mv && mv.vel && velAt(mv.vel, F.mf) !== 0) v = F.vntForca * VNT_SAIL_DASH; }
  if (!v) return;
  const lim = vntLim() - 4, x = F.x + F.vntRumo * v * DT;
  if (Math.abs(x) > lim) return;
  F.x = x;
  F.vntSail = 1;
}

// o acerto: sopro, Vento Cruzado (dano e atordoamento) e os bônus dos golpes que leem a Força
function vntModHit(M, A, D, h, p, P) {
  vntInit(M, A, D);
  const blow = vntBlowOf(A, D, h, P);
  let out = Object.assign({}, h, { vntBlow: blow, vntCross: false });
  if (blow && blow !== A.vntRumo && !h.vntNoTurn && A.vntForca >= VNT_CROSS_MIN && A.vntCrossT <= 0 && vntLive(M)) {
    out.dmg = h.dmg + 2 * A.vntForca; out.stun = h.stun + 8; out.vntCross = true;
  }
  if (!P) {
    // Estouro de Proa: com Força 9+ e a favor, quica na parede
    if (A.mv === 'SF' && A.vntForca >= 9 && blow === A.vntRumo) out.wb = true;
    // Ancorar: se a armadura segurou, o tessen sai do chão mais forte
    if (A.mv === 'SD' && A.vntAnchored) { out.dmg += 20; out.wb = true; }
    // Varrida de Través: com Força 6+ o segundo tempo derruba
    if (A.mv === 'HD' && h.idx === 1 && A.vntForca >= 6) out.kd = true;
  }
  return out;
}
function vntOnContact(M, A, D, r, h, p, P) {
  vntInit(M, A, D);
  if (r !== 'hit' || !vntLive(M)) return;
  A.vntIdleT = 0;
  if (!h.vntBlow) return;
  if (h.vntBlow === A.vntRumo) {
    // a favor: uma vez por golpe
    if (P) { if (P.vntGave) return; P.vntGave = 1; } else { if (A.vntMask === A.mvAt) return; A.vntMask = A.mvAt; }
    const g = vntGainOf(A, P);
    vntSetForca(M, A, A.vntForca + g, 'favor');
    emit(M, 'vntGain', A, { forca: A.vntForca, gain: g, rumo: A.vntRumo, px: p[0], py: p[1] });
    return;
  }
  if (h.vntNoTurn) return;
  // virada
  const from = A.vntForca;
  A.vntRumo = h.vntBlow;
  A.vntTurnT = VNT_TURN_LABEL_T;
  vntSetForca(M, A, Math.max(1, Math.floor(from / 2)), 'turn');
  emit(M, 'vntTurn', A, { rumo: A.vntRumo, forca: A.vntForca, from, px: p[0], py: p[1] });
  if (h.vntCross) {
    A.vntCrossT = VNT_CROSS_CD;
    if (D.st === 'hitstun' && D.hp > 0) { playAnim(D, 'vntSpun'); D.stunT = Math.max(D.stunT, VNT_CROSS_SPIN + 4); }
    emit(M, 'vntCross', A, { target: D.slot, rumo: A.vntRumo, forca: from, px: p[0], py: p[1] });
  }
}
// o que ele leva: −1, pesado ou especial −2, o supremo do rival zera; a armadura do Ancorar segura e soma
function vntOnDefend(M, D, A, r, hit, p, P) {
  vntInit(M, D, A);
  if (r === 'armor' && D.st === 'attack' && D.mv === 'SD' && !D.vntArmorUsed) {
    D.vntArmorUsed = 1; D.vntAnchored = 1; D.connected = true;
    D.vntHoldT = VNT_HOLD_T;
    if (vntLive(M)) vntSetForca(M, D, D.vntForca + 2, 'anchor');
    emit(M, 'vntAnchorHold', D, { attacker: A.slot, forca: D.vntForca });
    return;
  }
  if (r !== 'hit' || M.phase !== 'fight') return;
  if (hit.cine) { vntSetForca(M, D, 0, 'super'); return; }
  const amv = P ? null : moveOf(A);
  const heavy = hit.big || hit.stop >= 7 || P || (amv && amv.special);
  vntSetForca(M, D, D.vntForca - (heavy ? 2 : 1), 'hurt');
}
function vntOnStart(M, F, O, id) {
  vntInit(M, F, O);
  if (id === 'SD') { F.vntArmorUsed = 0; F.vntAnchored = 0; }
}
Object.assign(VNT_DEF, {
  onTick: vntOnTick, afterState: vntAfterState, modHit: vntModHit, onContact: vntOnContact, onDefend: vntOnDefend, onStart: vntOnStart,
});

// ---------- ajudas dos roteiros ----------
// leva o monge até (tx, ty) neste quadro, compensando a gravidade (caminho desenhado à mão)
function vntGoTo(F, tx, ty) {
  const lim = vntLim();
  tx = clamp(tx, -lim, lim); ty = Math.min(0, ty);
  F.vx = (tx - F.x) / DT;
  F.vy = (ty - F.y) / DT - statsOf(F).gravity * F.grav * DT;
}
// segura o oponente num ponto do mundo (atordoado, sem deslizar)
function vntHoldAt(O, x, y, k, anim) {
  if (O.st === 'hitstun') { setState(O, 'juggle'); O.stunT = 12; }
  O.x = lerp(O.x, clamp(x, -vntLim(), vntLim()), k); O.y = Math.min(-2, lerp(O.y, y, k));
  O.vx = 0; O.vy = 0; O.grav = 1; O.noPush = 1;
  O.stunT = Math.max(O.stunT, O.sf + 8);
  if (anim && O.anim !== anim) playAnim(O, anim);
}
const VNT_HELD_ST = new Set(['hitstun', 'juggle']);
// o primeiro acerto entrou e o oponente ainda está atordoado
const vntCanHold = (F, O) => (F.hitMask & 1) && VNT_HELD_ST.has(O.st) && O.hp > 0 && F.connected && F.confirmed;
// segura o oponente de pé onde está enquanto o monge trabalha em volta dele
function vntPin(M, F, O, f, f0, f1, anim) {
  if (f < f0 || f > f1 || !vntCanHold(F, O)) return false;
  if (O.y < -2) { vntHoldAt(O, O.x, O.y, 0.4, 'airHit'); return true; }
  O.vx = 0; O.noPush = 1;
  O.stunT = Math.max(O.stunT, O.sf + 8);
  if (anim && O.anim !== anim) playAnim(O, anim);
  if (f === f1) O.noPush = 0;
  return true;
}

// ---------- poses de base ----------
Object.assign(VNT_DEF.poses, vntPoses({
  // toque do tessen fechado: a ponta sai reta do peito, como quem bate na amurada
  vntJabW: { hip: [-8, -78], ln: 2, hd: -2, hF: [16, -14], hB: [10, 20], fF: [40, 0], fB: [-46, 0], pa: -20 },
  vntJab: { hip: [12, -74], ln: 18, hd: -10, hF: [58, -14], hB: [-20, 22], fF: [54, 0], fB: [-40, -2], pa: -6 },
  vntJabEnd: { hip: [8, -76], ln: 12, hd: -8, hF: [44, -4], hB: [-16, 20], fF: [52, 0], fB: [-40, 0], pa: -30 },
  // costas da manga: a mão de trás cruza o corpo e a manga larga estala de dorso
  vntSleeveW: { hip: [-6, -76], ln: 4, hd: -2, hF: [30, -6], hB: [30, -28], fF: [36, 0], fB: [-42, 0], pa: -40 },
  vntSleeve: { hip: [16, -72], ln: 24, hd: -12, hF: [-8, 14], hB: [60, -12], fF: [56, 0], fB: [-38, -4], pa: 60 },
  vntSleeveEnd: { hip: [14, -74], ln: 18, hd: -10, hF: [2, 14], hB: [46, 6], fF: [54, 0], fB: [-38, -2], pa: 40 },
  // palma de proa: recolhe o tessen fechado atrás do quadril e entra de peito; o leque abre no impacto
  vntProwW: { hip: [-16, -74], ln: -8, hd: 6, hF: [-14, 14], hB: [26, -4], fF: [32, 0], fB: [-48, 0], pa: 150 },
  vntProw: { hip: [26, -68], ln: 30, hd: -10, hF: [62, -10], hB: [-30, 16], fF: [66, 0], fB: [-38, -6], pa: -10, aux: 1, glow: 0.5 },
  vntProwEnd: { hip: [20, -70], ln: 22, hd: -8, hF: [52, 4], hB: [-28, 16], fF: [62, 0], fB: [-40, 0], pa: 10, aux: 0.7 },
  // estocada de ferro: o tessen fechado de ponta, o braço inteiro e o corpo atrás dele
  vntThrustW: { hip: [-18, -66], ln: 20, hd: -6, hF: [-6, 6], hB: [24, 4], fF: [28, 0], fB: [-58, 0], pa: 0 },
  vntThrust: { hip: [34, -62], ln: 40, hd: -18, hF: [64, -6], hB: [-38, 10], fF: [82, 0], fB: [-34, -10], pa: 0, glow: 0.6 },
  vntThrustEnd: { hip: [28, -64], ln: 30, hd: -14, hF: [54, 4], hB: [-34, 12], fF: [76, 0], fB: [-36, 0], pa: 10 },
  // tessen que ergue: agacha, o tessen aberto varre de baixo para cima e levanta
  vntLiftW: { hip: [-4, -52], ln: 28, hd: -8, hF: [26, 42], hB: [-30, 22], fF: [40, 0], fB: [-40, 0], pa: 110, aux: 0.3 },
  vntLift: { hip: [12, -90], ln: -10, hd: -20, hF: [44, -40], hB: [-30, -6], fF: [44, 0], fB: [-32, -8], pa: -80, aux: 1, glow: 0.6 },
  vntLiftTop: { hip: [6, -94], ln: -18, hd: -24, hF: [24, -58], hB: [-32, 2], fF: [40, 0], fB: [-26, -14], pa: -100, aux: 0.8 },
  // chute de vela: a perna da frente sobe reta, o corpo deita para trás como vela cheia
  vntKickW: { hip: [-8, -82], ln: 0, hd: -4, hF: [32, -12], hB: [-26, 8], fF: [26, -26], fB: [-30, 0], pa: -60 },
  vntKick: { hip: [8, -84], ln: -18, hd: 4, hF: [30, -20], hB: [-40, -4], fF: [90, -58], fB: [-28, 0], pa: -70, aux: 0.4 },
  vntKickEnd: { hip: [10, -82], ln: -8, hd: -2, hF: [32, -12], hB: [-36, 4], fF: [64, -22], fB: [-30, 0], pa: -60 },
  // rasteira de convés: baixa, a perna varre rente como quem escorrega no convés molhado
  vntSweepW: { hip: [-6, -54], ln: 26, hd: -8, hF: [36, 24], hB: [-18, 22], fF: [36, 0], fB: [-42, 0], pa: 30 },
  vntSweep: { hip: [6, -36], ln: 40, hd: -12, hF: [32, 40], hB: [-32, 14], fF: [104, -4], fB: [-30, 0], pa: 60 },
  // no ar
  vntAirFanW: { hip: [0, -90], ln: 6, hd: -6, hF: [4, -24], hB: [-24, 6], fF: [22, -40], fB: [-10, -22], pa: -90 },
  vntAirFan: { hip: [0, -88], ln: 22, hd: -12, hF: [60, 2], hB: [-30, 10], fF: [26, -38], fB: [-14, -14], pa: 0, aux: 0.6 },
  vntTopKickW: { hip: [0, -90], ln: 24, hd: -2, hF: [24, -12], hB: [-24, -2], fF: [-8, -50], fB: [-22, -42], pa: -40 },
  vntTopKick: { hip: [0, -88], ln: -24, hd: 4, hF: [18, -6], hB: [-36, 6], fF: [84, -24], fB: [-24, -40], pa: -60 },
  vntHammerW: { hip: [0, -92], ln: -22, hd: 18, hF: [16, -60], hB: [6, -40], fF: [20, -36], fB: [-14, -22], pa: -110 },
  vntHammer: { hip: [0, -88], ln: 50, hd: -18, hF: [50, 30], hB: [-26, 18], fF: [-26, -48], fB: [-40, -34], pa: 70, glow: 0.7 },
}));

MOVES.wind = {
  L1: {
    name: 'Toque do Tessen Fechado', s: 5, a: 3, r: 11,
    anim: [[0, 'ready'], [3, 'vntJabW', 'o'], [5, { p: 'vntJab', gh: 0.4 }, 'snap'], [8, 'vntJab'], [12, 'vntJabEnd', 'o'], [19, 'ready', 'sine']],
    vel: [[0, 0], [3, 220], [6, 0]],
    hits: [{ f: 5, n: 3, seg: VNT_ARM, pad: 17, dmg: 32, stun: 18, bstun: 11, kb: [200, 0], stop: 4, h: 'mid', fx: 'vntTap', sfx: 'vntSnap' }],
    ev: [[5, 'vntTapFx']],
    cancel: ['L2', 'K', 'HF', 'HU', 'S', 'X'], cw: [5, 15],
  },
  L2: {
    name: 'Costas da Manga', s: 6, a: 3, r: 13,
    anim: [[0, 'vntJab'], [3, { p: 'vntSleeveW', gh: 0.2 }, 'o'], [6, { p: 'vntSleeve', gh: 0.6 }, 'snap'], [9, 'vntSleeve'], [14, 'vntSleeveEnd', 'o'], [22, 'ready', 'sine']],
    vel: [[0, 0], [3, 250], [7, 0]],
    hits: [{ f: 6, n: 3, seg: VNT_SLEEVE, pad: 22, dmg: 34, stun: 21, bstun: 12, kb: [230, 0], stop: 5, h: 'mid', fx: 'vntSleeve', sfx: 'vntSail' }],
    ev: [[6, 'vntSleeveFx']],
    cancel: ['H', 'HF', 'HU', 'K', 'S', 'X'], cw: [6, 17],
  },
  // a palma de proa: o peito entra como a proa na onda e o tessen abre no impacto
  H: {
    name: 'Palma de Proa', s: 12, a: 4, r: 20,
    anim: [[0, 'ready'], [6, { p: 'vntProwW', gh: 0.1 }, 'o'], [10, { p: 'vntProwW', hip: [-18, -72] }, 'sine'], [12, { p: 'vntProw', gh: 1 }, 'snap'], [16, 'vntProw'], [25, 'vntProwEnd', 'o'], [36, 'ready', 'sine']],
    vel: [[0, 0], [9, -40], [11, 440], [15, 120], [18, 0]],
    hits: [{ f: 12, n: 4, seg: [['sh', 'eF', 'hF'], VNT_FAN], pad: 26, dmg: 70, stun: 26, bstun: 17, kb: [460, 0], stop: 9, h: 'mid', fx: 'vntHeavy', sfx: 'vntHeavy', big: 1, chip: 4 }],
    ev: [[6, 'vntCoilFx'], [12, 'vntFanOpenFx']],
    cancel: ['S', 'X'], cw: [12, 30],
  },
  // a estocada de ferro: o tessen fechado de ponta, o corpo inteiro atrás
  HF: {
    name: 'Estocada de Ferro', s: 13, a: 5, r: 20,
    anim: [[0, 'ready'], [8, { p: 'vntThrustW', gh: 0.2 }, 'o'], [11, { p: 'vntThrustW', hip: [-22, -64] }], [13, { p: 'vntThrust', gh: 1 }, 'snap'], [18, 'vntThrust'], [26, 'vntThrustEnd', 'o'], [38, 'ready', 'sine']],
    vel: [[0, 0], [10, 0], [12, 800], [17, 380], [21, 0]],
    hits: [{ f: 13, n: 5, seg: VNT_ARM, pad: 22, dmg: 72, stun: 28, bstun: 16, kb: [720, -120], stop: 9, h: 'mid', fx: 'vntPierce', sfx: 'vntHeavy', big: 1, chip: 4 }],
    ev: [[11, 'vntRushFx'], [13, 'vntPierceFx']],
    cancel: ['S', 'X'], cw: [13, 29],
  },
  // o tessen que ergue: agacha e o leque aberto varre de baixo para cima — lança
  HU: {
    name: 'Tessen que Ergue', s: 10, a: 5, r: 21,
    anim: [[0, 'ready'], [5, { p: 'vntLiftW', gh: 0.2 }, 'o'], [10, { p: 'vntLift', gh: 0.9 }, 'snap'], [13, 'vntLiftTop'], [16, { p: 'vntLiftTop', gh: 0.3 }], [26, { p: 'vntFall', gh: 0 }, 'o'], [36, 'ready', 'sine']],
    vel: [[0, 0], [5, 340], [10, 60], [12, 0]],
    hits: [{ f: 10, n: 5, seg: [VNT_ARM], pad: 26, dmg: 58, stun: 34, bstun: 14, kb: [50, -1060], stop: 7, h: 'mid', fx: 'vntUp', sfx: 'vntSweep', big: 1, jp: 0, vnt: 'up' }],
    ev: [[5, 'vntFloorFx'], [10, 'vntCrescentFx']],
    jc: true, cancel: ['S', 'X'], cw: [10, 26],
  },
  K: {
    name: 'Chute de Vela', s: 7, a: 4, r: 14,
    anim: [[0, 'ready'], [4, 'vntKickW', 'o'], [7, { p: 'vntKick', gh: 0.5 }, 'snap'], [11, 'vntKick'], [16, { p: 'vntKickEnd', gh: 0 }, 'o'], [25, 'ready', 'sine']],
    vel: [[0, 0], [3, 380], [8, 100], [10, 0]],
    hits: [{ f: 7, n: 4, seg: VNT_LEG_HIP, pad: 22, dmg: 50, stun: 18, bstun: 13, kb: [380, 0], stop: 6, h: 'mid', fx: 'vntKick', sfx: 'vntGust' }],
    ev: [[7, 'vntKickArc']],
    cancel: ['H', 'HF', 'HU', 'S', 'X'], cw: [7, 19],
  },
  KD: {
    name: 'Rasteira de Convés', s: 8, a: 5, r: 17,
    anim: [[0, 'ready'], [4, 'vntSweepW', 'o'], [8, { p: 'vntSweep', gh: 0.6 }, 'snap'], [13, 'vntSweep'], [21, 'vntSweepW', 'o'], [30, 'ready', 'sine']],
    vel: [[0, 0], [4, 170], [9, 0]],
    hits: [{ f: 8, n: 5, seg: VNT_LEG, pad: 20, dmg: 50, stun: 20, bstun: 12, kb: [190, 0], kd: true, stop: 6, h: 'low', fx: 'vntKick', sfx: 'vntSweep' }],
    ev: [[8, 'vntSweepFx']],
    cancel: ['S', 'X'], cw: [8, 21],
  },
  JL: {
    name: 'Tessen no Ar', s: 5, a: 4, r: 11, air: true, landLag: 4,
    anim: [[0, 'vntFall'], [3, 'vntAirFanW', 'o'], [5, { p: 'vntAirFan', gh: 0.6 }, 'snap'], [9, { p: 'vntAirFan', gh: 0.3 }], [20, { p: 'vntFall', gh: 0 }, 'sine']],
    hits: [{ f: 5, n: 4, seg: VNT_ARM, pad: 22, dmg: 36, stun: 18, kb: [220, -180], akb: [200, -340], stop: 4, h: 'high', fx: 'vntTap', sfx: 'vntSnap' }],
    ev: [[5, 'vntTapFx']],
    cancel: ['JK', 'JH', 'JS'], cw: [5, 16],
  },
  JK: {
    name: 'Chute de Gávea', s: 6, a: 6, r: 11, air: true, landLag: 5,
    anim: [[0, 'vntFall'], [3, 'vntTopKickW', 'o'], [6, { p: 'vntTopKick', gh: 0.7 }, 'snap'], [12, { p: 'vntTopKick', gh: 0.3 }], [23, { p: 'vntFall', gh: 0 }, 'sine']],
    hits: [{ f: 6, n: 6, seg: VNT_LEG_HIP, pad: 22, dmg: 44, stun: 20, kb: [320, -120], akb: [300, -320], stop: 5, h: 'high', fx: 'vntKick', sfx: 'vntGust' }],
    ev: [[6, 'vntKickArc']],
    cancel: ['JH', 'JS'], cw: [6, 18],
  },
  // martelo de ferro: o tessen fechado desce de cima como martelo
  JH: {
    name: 'Martelo de Ferro', s: 8, a: 8, r: 13, air: true, landLag: 9,
    anim: [[0, 'vntFall'], [4, { p: 'vntHammerW', gh: 0.2 }, 'o'], [8, { p: 'vntHammer', gh: 0.9 }, 'snap'], [16, { p: 'vntHammer', gh: 0.4 }], [29, { p: 'vntFall', gh: 0 }, 'sine']],
    impulse: [[8, 880, 160]],
    hits: [{ f: 8, n: 8, seg: VNT_ARM, pad: 26, dmg: 62, stun: 22, kb: [260, -220], akb: [180, 900], gb: true, stop: 8, h: 'high', fx: 'vntHeavy', sfx: 'vntHeavy', big: 1 }],
    ev: [[4, 'vntCoilFx'], [8, 'vntPierceFx']],
  },
};

// ---------- projéteis ----------
// a Lufada do Tessen: uma lâmina de ar larga. SEM passo próprio: voa no vx que o Contravento ajusta (720 de base; a
// favor até 880, contra até 432)
const VNT_GUST_V = 720;
PROJ.vntGust = {
  life: 70, hits: 1, w: 56, h: 100, limit: 1,
  hit: { dmg: 44, stun: 22, bstun: 12, kb: [380, 0], akb: [360, -300], stop: 6, h: 'mid', fx: 'vntGust', sfx: 'vntGust', chip: 4, vnt: 'out' },
  init(M, P, F) { P.x = F.x + F.face * 72; P.y = F.y - 110; P.vx = F.face * VNT_GUST_V; P.face = F.face; },
};
// a Lufada curta da Vela à Ré
PROJ.vntGustShort = {
  life: 40, hits: 1, w: 50, h: 86, limit: 1,
  hit: { dmg: 30, stun: 20, bstun: 11, kb: [320, 0], akb: [300, -280], stop: 5, h: 'mid', fx: 'vntGust', sfx: 'vntGust', chip: 3, vnt: 'out' },
  init(M, P, F) { P.x = F.x + F.face * 64; P.y = F.y - 104; P.vx = F.face * VNT_GUST_V; P.face = F.face; },
};
// a Asa de Ferro: o corte horizontal no ar
PROJ.vntGustAir = {
  life: 50, hits: 1, w: 40, h: 70, limit: 1,
  hit: { dmg: 34, stun: 20, bstun: 11, kb: [320, -120], akb: [320, -320], stop: 5, h: 'high', fx: 'vntGust', sfx: 'vntGust', chip: 3, vnt: 'out' },
  init(M, P, F) { P.x = F.x + F.face * 60; P.y = F.y - 96; P.vx = F.face * VNT_GUST_V; P.face = F.face; },
};
