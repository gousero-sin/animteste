// Golpes do Vendaval (dados) — a mecânica Correntes (estado, ganchos e constantes) e a base: a ponta do bambu, o revés do
// gomo, o sopro de flauta, a lança de ar, o bambu que gira, o chute de rajada, a rasteira de folhas, os aéreos e a
// Meia-Lua. As correntes como entidades ficam em vendaval-extra.js; direções, aéreos de ↓ e o combo neutro em
// vendaval-plus.js; especiais, supremo e IA em vendaval-special.js; sequências e o cadastro em vendaval-combos.js.
//
// MECÂNICA DE ASSINATURA — CORRENTES. Tudo é estado da simulação (determinístico), com o prefixo `vdv`:
//  - O bastão RISCA correntes de ar que ficam no palco: até 3 (a quarta apaga a mais velha), 360 quadros cada. FAIXA
//    (horizontal, 400 × 120 a 100 do chão, com sentido), COLUNA que sobe e DESCIDA (128 de largura, do chão a 600).
//  - Tudo o que entra numa corrente vai no sentido dela: os dois lutadores e os projéteis livres (vendaval-extra.js).
//  - Uma de cada, com os três centros dentro de 520, fecham o REDEMOINHO, que prende o rival no olho.
//  - Golpe grande ou especial que acerta o monge apaga a corrente mais nova; o supremo do rival apaga todas.
//  - F.vdvN: correntes vivas dele (lido pelo desenho: os talismãs que orbitam e o HUD).
// SIMETRIA (slot 0 e slot 1): as correntes só agem no projStep, depois dos dois passos (molde: chrono). Os roteiros dos
// golpes só mexem no próprio monge e no rival que ele já acertou (o motor resolve o acerto depois dos dois passos).
'use strict';

const VDV_MAX = 3, VDV_LIFE = 360, VDV_FADE = 30;
const VDV_BAND_LEN = 400, VDV_BAND_H = 60, VDV_BAND_Y = -100, VDV_BAND_V = 180, VDV_SURF_V = 300;
const VDV_COL_W = 64, VDV_COL_TOP = -600;
const VDV_UP_ACC = 3300, VDV_UP_ACC_SELF = 3900, VDV_UP_VMAX = 620, VDV_UP_VMAX_SELF = 760, VDV_LIFT_T = 50;
const VDV_DOWN_ACC = 2800, VDV_DOWN_DRAG = 0.9, VDV_DOWN_WALK = 0.7;
const VDV_P_BAND = 36, VDV_P_VMAX = 1000, VDV_P_UP = 30, VDV_P_UPMAX = 700, VDV_P_DOWN = 40, VDV_P_SHIFT = 6;
const VDV_WHIRL_SPAN = 520, VDV_WHIRL_R = 170, VDV_WHIRL_LIFE = 150, VDV_TRAP_T = 40, VDV_TRAP_HITS = 4, VDV_TRAP_Y = -60, VDV_TRAP_GRACE = 10;
const VDV_PULL_R = 480, VDV_PULL_V = 4;
const VDV_SHOT_LIFE = 600;              // acima disto, entidade permanente (não é tiro: a corrente não toca)
const VDV_OFF = 1e6, VDV_FAR = -9000;   // onde moram as entidades sem corpo (correntes e redemoinho): fora de tudo
const VDV_KINDS = ['faixa', 'sobe', 'desce'];

// linhas de juntas dos acertos
const VDV_TIP = ['sh', 'hF', 'tip'];           // do ombro à ponta (o bambu é comprido: acerta também colado)
const VDV_STAFF = ['butt', 'mid', 'tip'];      // o bambu inteiro
const VDV_BUTT = ['hB', 'butt'];               // a ponta de trás (o bocal)
const VDV_SLEEVE = ['sh', 'eB', 'hB'];
const VDV_LEG = ['kF', 'fF'];
const VDV_LEG_HIP = ['hip', 'kF', 'fF'];
const VDV_HEEL = ['kB', 'fB'];
const VDV_HEEL_HIP = ['hip', 'kB', 'fB'];

const vdvLim = () => ARENA.half - ARENA.wallPad;
const vdvLive = M => M.phase === 'fight' && !M.cine && !M.freeze;

// ---------- estado ----------
function vdvInit(M, F) {
  if (F.vdvRound === M.round) return;
  F.vdvRound = M.round;
  F.vdvN = 0; F.vdvDrawn = 0; F.vdvWhirls = 0; F.vdvTurned = 0; F.vdvXN = 0; F.vdvLastKind = '';
  F.vdvLiftT = 0; F.vdvLiftF = -1; F.vdvTrapT = 0; F.vdvTrapW = -1;
}
// correntes vivas de um monge (em ordem de criação)
function vdvCurrents(M, slot) {
  const out = [];
  for (const P of M.projectiles) if (!P.dead && P.type === 'vdvCorrente' && P.vdv === slot) out.push(P);
  return out;
}

// ---------- ganchos ----------
function vdvOnTick(M, F, O) {
  vdvInit(M, F);
  F.vdvN = vdvCurrents(M, F.slot).length;
  // prisão de um redemoinho que já não existe (fim de round): o campo do rival fica limpo (só o projStep lê)
  if (O && O.vdvTrapT > 0 && !vdvTrapped(M, O)) { O.vdvTrapT = 0; O.vdvTrapW = -1; }
}
// golpe grande ou especial que acerta o monge quebra o fôlego: apaga a corrente mais nova; o supremo do rival, todas
function vdvOnDefend(M, D, A, r, hit, p, P) {
  vdvInit(M, D);
  if (r !== 'hit' || M.phase !== 'fight') return;
  const cur = vdvCurrents(M, D.slot);
  if (!cur.length) return;
  if (hit.cine) { for (const Q of cur) vdvKill(M, Q, 'super'); emit(M, 'vdvBreak', D, { all: 1, n: cur.length }); return; }
  const amv = P ? null : moveOf(A);
  if (!(hit.big || (amv && amv.special) || (P && hit.stop >= 7))) return;
  vdvKill(M, cur[cur.length - 1], 'break');
  emit(M, 'vdvBreak', D, { all: 0, n: 1 });
}
function vdvOnStart(M, F, O, id) { vdvInit(M, F); void O; void id; }
Object.assign(VDV_DEF, { onTick: vdvOnTick, onDefend: vdvOnDefend, onStart: vdvOnStart });

// ---------- ajudas dos roteiros ----------
// IGUAL NOS DOIS SLOTS (molde: capoeira). O roteiro roda no passo do próprio monge: com ele no slot 0 o rival ainda não
// andou neste quadro; no slot 1, já andou. Tudo que lê ou mexe no rival parte de onde ele estava no FIM DO QUADRO PASSADO
// (o histórico, gravado depois dos dois) e compensa o passo que ele ainda vai dar (`pre`), para o quadro terminar igual.
const vdvPre = O => (O.slot === 1 ? 1 : 0);
const vdvOx = O => { const h = histAt(O, 0); return h ? h.x : O.x; };
const vdvOy = O => { const h = histAt(O, 0); return h ? h.y : O.y; };
// leva o monge até (tx, ty) neste quadro, compensando a gravidade (caminho desenhado à mão)
function vdvGoTo(F, tx, ty) {
  const lim = vdvLim();
  tx = clamp(tx, -lim, lim); ty = Math.min(0, ty);
  F.vx = (tx - F.x) / DT;
  F.vy = (ty - F.y) / DT - statsOf(F).gravity * F.grav * DT;
}
// corre até ficar a `gap` do rival (o chaseTo comum lê o rival no meio do quadro)
function vdvChase(F, O, gap, maxV) {
  const d = (vdvOx(O) - F.x) * F.face - gap;
  F.vx = F.face * clamp(d * 14, -maxV * 0.3, maxV);
}
// salta atrás do rival lançado
function vdvLeap(F, O, vy, maxVx) { F.vy = vy; F.vx = clamp((vdvOx(O) - F.x) * 3, -maxVx, maxVx); }
// segura o oponente num ponto do mundo (atordoado, sem deslizar); se ele ainda vai andar neste quadro, a gravidade do
// passo dele se anula aqui (ele termina o quadro onde foi posto)
function vdvHoldAt(O, x, y, k, anim) {
  const pre = vdvPre(O);
  if (O.st === 'hitstun') { setState(O, 'juggle'); O.stunT = 12; }
  O.x = lerp(vdvOx(O), clamp(x, -vdvLim(), vdvLim()), k); O.y = Math.min(-2, lerp(Math.min(vdvOy(O), -2), y, k));
  O.vx = 0; O.grav = 1; O.noPush = 1;
  O.vy = pre ? -statsOf(O).gravity * (0.92 + O.juggle * 0.045) * DT : 0;
  O.stunT = Math.max(O.stunT, O.sf + 8 + pre);
  if (anim && O.anim !== anim) playAnim(O, anim);
}
const VDV_HELD_ST = new Set(['hitstun', 'juggle']);
// o primeiro acerto entrou e o oponente ainda está atordoado
const vdvCanHold = (F, O) => (F.hitMask & 1) && VDV_HELD_ST.has(O.st) && O.hp > 0 && F.connected && F.confirmed;
// segura o oponente de pé onde está enquanto o monge trabalha em volta dele
function vdvPin(M, F, O, f, f0, f1, anim) {
  if (f < f0 || f > f1 || !vdvCanHold(F, O)) return false;
  if (vdvOy(O) < -2) { vdvHoldAt(O, vdvOx(O), vdvOy(O), 0.4, 'airHit'); return true; }
  O.x = vdvOx(O); O.vx = 0; O.noPush = 1;
  O.stunT = Math.max(O.stunT, O.sf + 8 + vdvPre(O));
  if (anim && O.anim !== anim) playAnim(O, anim);
  if (f === f1) O.noPush = 0;
  return true;
}
// sobe (ou desce) carregando o rival na frente; a origem é guardada no primeiro quadro em que segura
const vdvFresh = (F, f, f0, f1, key) => f >= f0 && f <= f1 && (f === f0 || (F[key] !== f - 1 && F[key] !== f));
function vdvCarryUp(F, O, f, f0, f1, y1, dx, dy, ease, anim) {
  if (f < f0 || f > f1) return;
  if (vdvFresh(F, f, f0, f1, 'vdvCf')) { F.vdvCy0 = F.y; F.vdvCx0 = F.x; }
  F.vdvCf = f;
  const u = (Ease[ease || 'o'])((f - f0 + 1) / (f1 - f0 + 1));
  vdvGoTo(F, F.vdvCx0, lerp(F.vdvCy0, y1, u));
  vdvHoldAt(O, F.x + F.face * dx, F.y + dy, 0.6, anim || 'airHit');
}
// leva o rival junto, à frente, a `gap` (a corrente empurra os dois), sem passar da parede
function vdvCarryAhead(F, O, gap, k) {
  const lim = vdvLim();
  O.x = lerp(vdvOx(O), clamp(F.x + F.face * gap, -lim, lim), k);
  O.vx = 0; O.noPush = 1;
  O.stunT = Math.max(O.stunT, O.sf + 8);
}

// ---------- poses de base ----------
Object.assign(VDV_DEF.poses, vdvPoses({
  // ponta do bambu: a estocada curta, as duas mãos empurram o bambu pela pegada
  vdvJabW: { hip: [-8, -78], ln: 2, hd: -2, hF: [14, 4], hB: [-18, 22], fF: [40, 0], fB: [-46, 0], sa: -12, sg: 98, sb: 40 },
  vdvJab: { hip: [12, -74], ln: 18, hd: -10, hF: [56, -2], hB: [18, 8], fF: [54, 0], fB: [-40, -2], sa: -6, sg: 98, sb: 52 },
  vdvJabEnd: { hip: [8, -76], ln: 12, hd: -8, hF: [44, 4], hB: [6, 14], fF: [52, 0], fB: [-40, 0], sa: -14, sg: 98, sb: 46 },
  // gomo de revés: o bambu vira nas mãos e a ponta de trás (o bocal) vem de revés
  vdvRevW: { hip: [-6, -76], ln: 4, hd: -2, hF: [30, -12], hB: [8, -22], fF: [36, 0], fB: [-42, 0], sa: -64, sg: 98, sb: 40 },
  vdvRev: { hip: [14, -72], ln: 22, hd: -10, hF: [10, 20], hB: [50, 0], fF: [56, 0], fB: [-38, -4], sa: 160, sg: 120, sb: 70 },
  vdvRevEnd: { hip: [12, -74], ln: 16, hd: -8, hF: [14, 22], hB: [44, 8], fF: [54, 0], fB: [-38, -2], sa: 150, sg: 120, sb: 70 },
  // sopro de flauta: o bocal na boca, o bambu reto para a frente como zarabatana; o cone de ar sai da ponta
  vdvBlowW: { hip: [-8, -80], ln: -2, hd: 2, hF: [58, -12], hB: [38, -14], fF: [38, 0], fB: [-46, 0], sa: 4, sg: 40, sb: 18, glow: 0.3 },
  vdvBlow: { hip: [6, -78], ln: 8, hd: -2, hF: [62, -12], hB: [40, -14], fF: [48, 0], fB: [-44, -2], sa: 2, sg: 40, sb: 18, glow: 1, aux: 1 },
  vdvBlowEnd: { hip: [4, -78], ln: 6, hd: 0, hF: [56, -8], hB: [34, -10], fF: [46, 0], fB: [-44, 0], sa: 10, sg: 40, sb: 18, glow: 0.3, aux: 0.4 },
  // lança de ar: recolhe e estoca com o corpo inteiro; a lança de ar sai da ponta
  vdvLanceW: { hip: [-18, -66], ln: 20, hd: -6, hF: [-2, 10], hB: [-30, 20], fF: [28, 0], fB: [-58, 0], sa: -2, sg: 110, sb: 60 },
  vdvLance: { hip: [34, -62], ln: 40, hd: -18, hF: [60, -6], hB: [12, 4], fF: [82, 0], fB: [-34, -10], sa: -2, sg: 110, sb: 60, glow: 0.7, aux: 0.8 },
  vdvLanceEnd: { hip: [28, -64], ln: 30, hd: -14, hF: [52, 4], hB: [6, 10], fF: [76, 0], fB: [-36, 0], sa: 6, sg: 110, sb: 60 },
  // bambu que gira: agacha, sobe e gira o bambu acima da cabeça (o redemoinho curto)
  vdvSpinW: { hip: [-4, -54], ln: 26, hd: -8, hF: [28, 28], hB: [-12, 30], fF: [40, 0], fB: [-40, 0], sa: 20, sg: 96, sb: 40 },
  vdvSpinUp: { hip: [8, -92], ln: -10, hd: -20, hF: [16, -58], hB: [-34, -22], fF: [44, 0], fB: [-30, -8], sa: 0, sg: 88, sb: -1, glow: 0.6, aux: 0.8, bl: 1 },
  vdvSpinTop: { hip: [4, -94], ln: -16, hd: -24, hF: [12, -60], hB: [-36, -18], fF: [40, 0], fB: [-26, -14], sa: 0, sg: 88, sb: -1, aux: 0.6, bl: 1 },
  // chute de rajada: a perna sobe reta, o bambu atrás numa mão como contrapeso
  vdvKickW: { hip: [-8, -82], ln: 0, hd: -4, hF: [24, -4], hB: [-26, 8], fF: [26, -26], fB: [-30, 0], sa: -110, sg: 70, sb: -1 },
  vdvKick: { hip: [8, -84], ln: -18, hd: 4, hF: [14, 12], hB: [-40, -4], fF: [90, -58], fB: [-28, 0], sa: -150, sg: 70, sb: -1, aux: 0.5 },
  vdvKickEnd: { hip: [10, -82], ln: -8, hd: -2, hF: [28, -8], hB: [-36, 4], fF: [64, -22], fB: [-30, 0], sa: -120, sg: 70, sb: -1 },
  // rasteira de folhas: baixa, a perna varre e o bambu raspa o chão atrás
  vdvSweepW: { hip: [-6, -54], ln: 26, hd: -8, hF: [30, 26], hB: [-18, 22], fF: [36, 0], fB: [-42, 0], sa: 10, sg: 96, sb: 40 },
  vdvSweep: { hip: [6, -36], ln: 40, hd: -12, hF: [26, 40], hB: [-32, 14], fF: [104, -4], fB: [-30, 0], sa: 170, sg: 80, sb: -1, aux: 0.6 },
  // no ar
  vdvAirJabW: { hip: [0, -90], ln: 6, hd: -6, hF: [12, -10], hB: [-20, 4], fF: [22, -40], fB: [-10, -22], sa: -40, sg: 98, sb: 40 },
  vdvAirJab: { hip: [0, -88], ln: 22, hd: -12, hF: [54, 8], hB: [16, 10], fF: [26, -38], fB: [-14, -14], sa: 14, sg: 98, sb: 50 },
  vdvTopKickW: { hip: [0, -90], ln: 24, hd: -2, hF: [38, -12], hB: [-24, -2], fF: [-8, -50], fB: [-22, -42], sa: -120, sg: 70, sb: -1 },
  vdvTopKick: { hip: [0, -88], ln: -24, hd: 4, hF: [16, 22], hB: [-36, 6], fF: [84, -24], fB: [-24, -40], sa: -140, sg: 70, sb: -1 },
  vdvSmashW: { hip: [0, -92], ln: -22, hd: 18, hF: [10, -58], hB: [-8, -50], fF: [20, -36], fB: [-14, -22], sa: -120, sg: 110, sb: 60 },
  vdvSmash: { hip: [0, -88], ln: 46, hd: -18, hF: [56, 24], hB: [20, 14], fF: [-26, -48], fB: [-40, -34], sa: 64, sg: 110, sb: 60, glow: 0.7, aux: 0.7 },
}));

MOVES.vendaval = {
  L1: {
    name: 'Ponta do Bambu', s: 5, a: 3, r: 11,
    anim: [[0, 'ready'], [3, 'vdvJabW', 'o'], [5, { p: 'vdvJab', gh: 0.4 }, 'snap'], [8, 'vdvJab'], [12, 'vdvJabEnd', 'o'], [19, 'ready', 'sine']],
    vel: [[0, 0], [3, 200], [6, 0]],
    hits: [{ f: 5, n: 3, seg: VDV_TIP, pad: 16, dmg: 30, stun: 18, bstun: 11, kb: [200, 0], stop: 4, h: 'mid', fx: 'vdvTap', sfx: 'vdvKnock' }],
    ev: [[5, 'vdvTipFx']],
    cancel: ['L2', 'K', 'HF', 'HU', 'S', 'X'], cw: [5, 15],
  },
  L2: {
    name: 'Gomo de Revés', s: 6, a: 3, r: 13,
    anim: [[0, 'vdvJab'], [3, { p: 'vdvRevW', gh: 0.2 }, 'o'], [6, { p: 'vdvRev', gh: 0.7 }, 'snap'], [9, 'vdvRev'], [14, 'vdvRevEnd', 'o'], [22, 'ready', 'sine']],
    vel: [[0, 0], [3, 240], [7, 0]],
    hits: [{ f: 6, n: 3, seg: [VDV_BUTT, ['hF', 'hB']], pad: 20, dmg: 32, stun: 21, bstun: 12, kb: [230, 0], stop: 5, h: 'mid', fx: 'vdvTap', sfx: 'vdvWhistle' }],
    ev: [[6, 'vdvRevFx']],
    cancel: ['H', 'HF', 'HU', 'K', 'S', 'X'], cw: [6, 17],
  },
  // sopro de flauta: o bocal na boca e o cone de ar que sai da ponta (alcance de 260)
  H: {
    name: 'Sopro de Flauta', s: 12, a: 5, r: 20,
    anim: [[0, 'ready'], [6, { p: 'vdvBlowW', gh: 0.1 }, 'o'], [11, { p: 'vdvBlowW', hip: [-10, -80], glow: 0.6 }, 'sine'], [12, { p: 'vdvBlow', gh: 0.6 }, 'snap'], [17, 'vdvBlow'], [26, 'vdvBlowEnd', 'o'], [37, 'ready', 'sine']],
    vel: [[0, 0], [10, -60], [12, 160], [15, 0]],
    hits: [{ f: 12, n: 5, box: [40, -175, 220, 140], dmg: 64, stun: 26, bstun: 17, kb: [520, -60], stop: 9, h: 'mid', fx: 'vdvBlast', sfx: 'vdvBlow', big: 1, chip: 4 }],
    ev: [[6, 'vdvBreathFx'], [12, 'vdvBlowFx']],
    cancel: ['S', 'X'], cw: [12, 31],
  },
  // lança de ar: a estocada solta uma lança de ar que vai a 240 da ponta
  HF: {
    name: 'Lança de Ar', s: 13, a: 5, r: 20,
    anim: [[0, 'ready'], [8, { p: 'vdvLanceW', gh: 0.2 }, 'o'], [11, { p: 'vdvLanceW', hip: [-22, -64] }], [13, { p: 'vdvLance', gh: 1 }, 'snap'], [18, 'vdvLance'], [26, 'vdvLanceEnd', 'o'], [38, 'ready', 'sine']],
    vel: [[0, 0], [10, 0], [12, 700], [17, 300], [21, 0]],
    hits: [{ f: 13, n: 5, box: [30, -150, 250, 70], dmg: 68, stun: 28, bstun: 16, kb: [700, -120], stop: 9, h: 'mid', fx: 'vdvPierce', sfx: 'vdvLance', big: 1, chip: 4 }],
    ev: [[11, 'vdvRushFx'], [13, 'vdvLanceFx']],
    cancel: ['S', 'X'], cw: [13, 29],
  },
  // bambu que gira: o bambu gira acima da cabeça e o redemoinho curto ergue
  HU: {
    name: 'Bambu que Gira', s: 10, a: 6, r: 21,
    anim: [[0, 'ready'], [5, { p: 'vdvSpinW', gh: 0.2 }, 'o'], [10, { p: 'vdvSpinUp', ba: 0, gh: 0.8 }, 'snap'], [13, { p: 'vdvSpinTop', ba: 200 }, 'l'], [16, { p: 'vdvSpinTop', ba: 400, gh: 0.3 }, 'l'],
      [20, { p: 'vdvSpinTop', ba: 580 }, 'l'], [26, { p: 'vdvFall', ba: 700, gh: 0 }, 'o'], [37, 'ready', 'sine']],
    vel: [[0, 0], [5, 300], [10, 60], [12, 0]],
    hits: [{ f: 10, n: 6, box: [-30, -300, 190, 250], dmg: 56, stun: 34, bstun: 14, kb: [50, -1060], stop: 7, h: 'mid', fx: 'vdvUp', sfx: 'vdvSwirl', big: 1, jp: 0 }],
    ev: [[5, 'vdvDustFx'], [10, 'vdvSpinFx']],
    jc: true, cancel: ['S', 'X'], cw: [10, 26],
  },
  K: {
    name: 'Chute de Rajada', s: 7, a: 4, r: 14,
    anim: [[0, 'ready'], [4, 'vdvKickW', 'o'], [7, { p: 'vdvKick', gh: 0.5 }, 'snap'], [11, 'vdvKick'], [16, { p: 'vdvKickEnd', gh: 0 }, 'o'], [25, 'ready', 'sine']],
    vel: [[0, 0], [3, 360], [8, 100], [10, 0]],
    hits: [{ f: 7, n: 4, seg: VDV_LEG_HIP, pad: 26, dmg: 48, stun: 18, bstun: 13, kb: [380, 0], stop: 6, h: 'mid', fx: 'vdvKick', sfx: 'vdvGust' }],
    ev: [[7, 'vdvKickArc']],
    cancel: ['H', 'HF', 'HU', 'S', 'X'], cw: [7, 19],
  },
  KD: {
    name: 'Rasteira de Folhas', s: 8, a: 5, r: 17,
    anim: [[0, 'ready'], [4, 'vdvSweepW', 'o'], [8, { p: 'vdvSweep', gh: 0.6 }, 'snap'], [13, 'vdvSweep'], [21, 'vdvSweepW', 'o'], [30, 'ready', 'sine']],
    vel: [[0, 0], [4, 170], [9, 0]],
    hits: [{ f: 8, n: 5, seg: VDV_LEG, pad: 22, dmg: 48, stun: 20, bstun: 12, kb: [190, 0], kd: true, stop: 6, h: 'low', fx: 'vdvLeaf', sfx: 'vdvSweep' }],
    ev: [[8, 'vdvLeafSweepFx']],
    cancel: ['S', 'X'], cw: [8, 21],
  },
  JL: {
    name: 'Ponta no Ar', s: 5, a: 4, r: 11, air: true, landLag: 4,
    anim: [[0, 'vdvFall'], [3, 'vdvAirJabW', 'o'], [5, { p: 'vdvAirJab', gh: 0.6 }, 'snap'], [9, { p: 'vdvAirJab', gh: 0.3 }], [20, { p: 'vdvFall', gh: 0 }, 'sine']],
    hits: [{ f: 5, n: 4, seg: VDV_TIP, pad: 20, dmg: 34, stun: 18, kb: [220, -180], akb: [200, -340], stop: 4, h: 'high', fx: 'vdvTap', sfx: 'vdvKnock' }],
    ev: [[5, 'vdvTipFx']],
    cancel: ['JK', 'JH', 'JS'], cw: [5, 16],
  },
  JK: {
    name: 'Chute do Alto Vento', s: 6, a: 6, r: 11, air: true, landLag: 5,
    anim: [[0, 'vdvFall'], [3, 'vdvTopKickW', 'o'], [6, { p: 'vdvTopKick', gh: 0.7 }, 'snap'], [12, { p: 'vdvTopKick', gh: 0.3 }], [23, { p: 'vdvFall', gh: 0 }, 'sine']],
    hits: [{ f: 6, n: 6, seg: VDV_LEG_HIP, pad: 22, dmg: 44, stun: 20, kb: [320, -120], akb: [300, -320], stop: 5, h: 'high', fx: 'vdvKick', sfx: 'vdvGust' }],
    ev: [[6, 'vdvKickArc']],
    cancel: ['JH', 'JS'], cw: [6, 18],
  },
  // bambu que cai: o bambu desce de cima com a rajada junto
  JH: {
    name: 'Bambu que Cai', s: 8, a: 8, r: 13, air: true, landLag: 9,
    anim: [[0, 'vdvFall'], [4, { p: 'vdvSmashW', gh: 0.2 }, 'o'], [8, { p: 'vdvSmash', gh: 0.9 }, 'snap'], [16, { p: 'vdvSmash', gh: 0.4 }], [29, { p: 'vdvFall', gh: 0 }, 'sine']],
    impulse: [[8, 820, 160]],
    hits: [{ f: 8, n: 8, seg: VDV_STAFF, pad: 22, dmg: 60, stun: 22, kb: [260, -220], akb: [180, 900], gb: true, stop: 8, h: 'high', fx: 'vdvHeavy', sfx: 'vdvKnockHeavy', big: 1 }],
    ev: [[4, 'vdvBreathFx'], [8, 'vdvSmashFx']],
  },
};

// ---------- projéteis ----------
// a Meia-Lua de Vento: lâmina de ar em meia-lua. Sem passo próprio: as correntes mexem no vx/vy dela (acelera na faixa,
// sobe na coluna, rasa o chão na descida)
const VDV_MOON_V = 640;
PROJ.vdvMoon = {
  life: 80, hits: 1, w: 60, h: 108, limit: 1,
  hit: { dmg: 44, stun: 22, bstun: 12, kb: [380, 0], akb: [360, -300], stop: 6, h: 'mid', fx: 'vdvGust', sfx: 'vdvGust', chip: 4 },
  init(M, P, F) { P.x = F.x + F.face * 80; P.y = F.y - 112; P.vx = F.face * VDV_MOON_V; P.face = F.face; },
};
// a Bala de Ar: soprada pelo bambu no ar, em diagonal para baixo (acaba no chão)
PROJ.vdvBullet = {
  life: 46, hits: 1, w: 40, h: 40, limit: 1, vdvRide: true,
  hit: { dmg: 36, stun: 20, bstun: 11, kb: [300, -80], akb: [300, -300], stop: 5, h: 'high', fx: 'vdvGust', sfx: 'vdvBlow', chip: 3 },
  init(M, P, F) { P.x = F.x + F.face * 96; P.y = F.y - 100; P.vx = F.face * 760; P.vy = 420; P.face = F.face; },
  step(M, P) {
    P.x += P.vx * DT; P.y += P.vy * DT;
    if (P.y > -18) { P.y = -18; killProj(M, P, 'ground'); }
  },
};
