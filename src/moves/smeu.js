// Golpes do Smeu (dados) — a base: dedos longos, mão de fumaça, mordida curta, abraço do manto, mão estendida, manto que sobe,
// canela de fumaça e rasteira do véu. Os outros ficam em smeu-special.js (especiais, engolir, aéreos, supremo), smeu-plus.js
// (direções, combo neutro e IA) e smeu-combos.js (sequências).
//
// MECÂNICA DE ASSINATURA — A FOME. Tudo é estado da simulação (determinístico, nada sorteado):
//  - SACIEDADE (F.smuFull, 0 a 100). Começa o round em 40. Cai sozinha (a fome volta) e cai a cada ponto de dano que ele leva
//    (papel-moeda escapa do corpo). Sobe comendo: cada acerto dele, a mordida que acerta (`bite` no acerto, a mais), engolir
//    o oponente (no gole e em cada mastigada), projétil engolido (pelo dano dele) e o próprio ouro comido de volta no chão.
//    Os valores estão em SMU_TUNE, medidos em partidas de CPU para as três faixas aparecerem em quase toda luta.
//  - FAIXAS (F.smuBand): FAMINTO (< 30), SACIADO (30 a 69), CHEIO (≥ 70), com 2 pontos de folga na descida para não piscar.
//    Faminto: tamanho 0,9, anda 12% mais rápido, 92% do dano, o Devorar alcança mais longe (desespero) e o pulo é um pouco mais
//    alto. Saciado: 96% do dano. Cheio: tamanho 1,22 (caixas de acerto e de dano maiores, alcance maior), anda a 86%, 100% do
//    dano, pulo mais baixo, sem dash no ar e os pesados aguentam um golpe (armadura de um acerto). A troca de faixa incha ou murcha numa mola (o tamanho
//    passa um pouco do ponto e volta) sem travar o controle.
//  - TAMANHO: F.sizeK, o gancho genérico do motor (worldBox, empurrão, saída dos projéteis e o desenho inteiro).
//  - GANANCIOSO (O.smuGreedT): o oponente atingido pelo ouro da Oferenda ou que pisa num lingote no chão. Contra ele o Devorar
//    puxa de muito mais longe.
'use strict';

// a fome: o que custa e o que rende. Medido em partidas de CPU (o Smeu contra o elenco inteiro, dos dois lados, níveis 4, 6 e
// 8): faminto 28–30% do tempo, cheio 22–32%, as três faixas em 83–92% das partidas (RELATORIO-smeu.md). O cheio digere rápido
// (o tamanho é um pico que volta), o faminto quase não cai mais; comer vem sobretudo dos acertos e das mordidas
const SMU_TUNE = {
  start: 40,                       // saciedade no começo de cada round
  decay: [0.003, 0.006, 0.035],    // a fome volta sozinha, por quadro de luta, em cada faixa
  hurt: 0.018,                     // perdida por ponto de dano levado (o papel-moeda que escapa)
  hit: 4,                          // cada acerto dele (golpe ou projétil)
  bite: 7,                         // a mordida que acerta, além do acerto
  gulp: 8,                         // ao engolir e a cada mastigada (três)
  gold: 18,                        // o próprio lingote comido de volta (a Oferenda custa 12)
  proj: [6, 0.3, 20],              // projétil engolido: mínimo, por ponto de dano, máximo
};
const SMU_OFFER_COST = 12;          // a Oferenda
const SMU_PURGE_MIN = 30;           // o Expurgo
const SMU_PURGE_LEFT = 6;           // o que sobra depois de vomitar tudo
const SMU_GREED_T = 240;            // quadros de ganância
const SMU_HUNGRY = 30, SMU_FULL = 70, SMU_HYST = 2;
const SMU_SIZE = [0.9, 1, 1.22];    // tamanho por faixa (F.sizeK)
const SMU_SPEED = [1.12, 1, 0.86];  // caminhada e corrida por faixa
const SMU_JUMP = [1.04, 1, 0.86];   // altura do pulo por faixa
const SMU_DMG = [0.92, 0.96, 1];    // dano por faixa (o cheio bate mais; medido para 48–55% no nível 4 e ~45% nos 6 e 8)
const SMU_BAND_NAME = ['FAMINTO', 'SACIADO', 'CHEIO'];
// o Devorar: alcance da sucção por faixa (o faminto se estica de desespero; o cheio alcança pelo tamanho) e com ganância
const SMU_SUCK_R = [400, 320, 360];
const SMU_GREED_REACH = 260;
const SMU_HEAVY = new Set(['H', 'HF', 'HU', 'HD', 'HB', 'HBc']);
const SMU_NO_PULL = new Set(['down', 'getup', 'tech', 'ko', 'koDown', 'cine', 'cineVictim', 'grabbed', 'intro', 'victory', 'timeLose', 'airRecover']);
const SMU_FREE_ST = new Set(['idle', 'walk', 'run', 'land', 'brake', 'block']);

const SMU_HAND = ['sh', 'eF', 'hF', 'sigil'];
const SMU_ARM = ['sh', 'eF', 'hF'];
const SMU_BACKH = ['sh', 'eB', 'hB'];
const SMU_LEG = ['kF', 'fF'];
const SMU_LEG_HIP = ['hip', 'kF', 'fF'];
const SMU_HEEL = ['kB', 'fB'];
const SMU_HEEL_HIP = ['hip', 'kB', 'fB'];
const SMU_MAW = ['neck', 'head'];

const smuLim = () => ARENA.half - ARENA.wallPad;

// ---------- estado ----------
function smuBandOf(full, cur) {
  if (cur === 2) return full >= SMU_FULL - SMU_HYST ? 2 : full >= SMU_HUNGRY - SMU_HYST ? 1 : 0;
  if (cur === 1) return full >= SMU_FULL ? 2 : full >= SMU_HUNGRY - SMU_HYST ? 1 : 0;
  return full >= SMU_FULL ? 2 : full >= SMU_HUNGRY ? 1 : 0;
}
// round novo: createFighter não conhece estes campos
function smuInit(M, F) {
  if (F.smuRound === M.round) return;
  F.smuRound = M.round;
  F.smuFull = SMU_TUNE.start; F.smuBand = smuBandOf(SMU_TUNE.start, 1);
  F.sizeK = SMU_SIZE[F.smuBand]; F.smuSizeV = 0;
  F.smuLastHp = F.hp; F.smuDenyT = 0; F.smuArmor = 0; F.smuAte = 0; F.smuPurged = 0;
}
// muda a saciedade e, se cruzar a faixa, avisa (a apresentação incha ou murcha)
function smuAdd(M, F, amt, why) {
  smuInit(M, F);
  F.smuFull = clamp(F.smuFull + amt, 0, 100);
  const b = smuBandOf(F.smuFull, F.smuBand);
  if (b !== F.smuBand) {
    const from = F.smuBand;
    F.smuBand = b;
    emit(M, 'smuBand', F, { from, to: b, why: why || '', full: F.smuFull });
  }
  return F.smuFull;
}
const smuBand = F => (F.smuBand === undefined ? 1 : F.smuBand);
// boca do Smeu no mundo (frente da lanterna), no tamanho dele
const smuMouth = F => [F.x + F.face * 24 * sizeOf(F), F.y - 168 * sizeOf(F)];
// projétil que dá para engolir: do oponente, ativo, que acerta (nada de parede, armadilha apagada ou coluna de vento)
function smuEdible(F, P) {
  if (P.dead || P.owner === F.slot || P.hold) return false;
  const def = PROJ[P.type];
  if (!def || def.solid || def.hits === 0) return false;
  return !(def.active && !def.active(P));
}
const smuGolds = (M, F) => M.projectiles.filter(P => !P.dead && P.owner === F.slot && P.type === 'smuGold' && P.o.floor);

// ---------- o tamanho: mola até o tamanho da faixa (passa um pouco do ponto e volta) ----------
function smuSizeStep(F) {
  const tgt = SMU_SIZE[smuBand(F)];
  F.smuSizeV = (F.smuSizeV + (tgt - F.sizeK) * 0.045) * 0.8;
  F.sizeK += F.smuSizeV;
  if (Math.abs(F.sizeK - tgt) < 1e-4 && Math.abs(F.smuSizeV) < 1e-4) { F.sizeK = tgt; F.smuSizeV = 0; }
}

// ---------- a recusa: Oferenda sem nada para dar, Expurgo sem o que vomitar ----------
function smuDenyCheck(M, F) {
  if (F.smuDenyT > 0) F.smuDenyT--;
  if (F.smuDenyT > 0 || M.phase !== 'fight' || !SMU_FREE_ST.has(F.st) || F.y < -2) return;
  if (!pressed(M, F, IN.SPECIAL, 1)) return;
  const f = held(F, fwdBit(F)), d = held(F, IN.DOWN);
  if (f && F.smuFull < SMU_OFFER_COST) { F.smuDenyT = 26; emit(M, 'smuDeny', F, { id: 'SF', need: SMU_OFFER_COST, have: Math.floor(F.smuFull) }); }
  else if (d && !f && F.smuFull < SMU_PURGE_MIN) { F.smuDenyT = 26; emit(M, 'smuDeny', F, { id: 'SD', need: SMU_PURGE_MIN, have: Math.floor(F.smuFull) }); }
}

// ---------- o engolido: escondido dentro dele (F.hideT, gancho de apresentação), sem empurrão e sem projétil ----------
function smuHold(M, F, O, inside) {
  const k = sizeOf(F), lim = smuLim();
  O.hideT = 3; O.pinv = 1; O.noPush = 1; O.vx = 0; O.vy = 0; O.y = 0;
  O.x = clamp(lerp(O.x, F.x + F.face * inside * k, 0.45), -lim, lim);
  if (O.st === 'hitstun') O.stunT = Math.max(O.stunT, O.sf + 12);
  else if (O.st !== 'ko' && O.hp > 0) { O.mv = null; setState(O, 'hitstun'); O.stunT = 12; playAnim(O, 'smuGulped'); }
}
function smuRelease(M, F, O, why) {
  if (O.smuIn !== F.slot) return;
  O.smuIn = -1; O.hideT = 0; O.noPush = 0; O.pinv = 0;
  emit(M, 'smuRelease', F, { target: O.slot, why });
}

// ---------- passo por quadro ----------
function smuOnTick(M, F, O) {
  smuInit(M, F);
  const band = smuBand(F);
  // o dano levado faz o papel-moeda escapar
  if (F.hp < F.smuLastHp) {
    const loss = F.smuLastHp - F.hp;
    smuAdd(M, F, -loss * SMU_TUNE.hurt, 'hurt');
    emit(M, 'smuSpill', F, { n: Math.round(loss * SMU_TUNE.hurt * 10) / 10, dmg: loss });
  }
  F.smuLastHp = F.hp;
  // a fome volta sozinha (não enquanto come)
  if (M.phase === 'fight' && !(F.st === 'attack' && F.mv === 'SG')) smuAdd(M, F, -SMU_TUNE.decay[band], 'decay');
  smuSizeStep(F);
  // velocidade da faixa: um lento de fora (água, mancha, sono) manda enquanto durar
  if (!(F.moveT > 0)) F.moveK = SMU_SPEED[smuBand(F)];
  // cheio não dá dash no ar
  if (band === 2 && F.y < -2) F.airDash = Math.max(F.airDash, statsOf(F).airDashes);
  smuDenyCheck(M, F);
  // o próprio ouro no chão: passando por cima, come de volta
  if (F.y > -6 && !['hitstun', 'juggle', 'down', 'getup', 'tech', 'ko', 'koDown', 'cine', 'cineVictim', 'intro'].includes(F.st)) {
    for (const P of smuGolds(M, F)) {
      if (P.t < 30 || Math.abs(P.x - F.x) > 30 * sizeOf(F)) continue;
      killProj(M, P, 'eaten');
      smuAdd(M, F, SMU_TUNE.gold, 'gold');
      emit(M, 'smuEatGold', F, { px: P.x });
    }
  }
  // a ganância do oponente passa
  if (O.smuGreedT > 0 && --O.smuGreedT === 0) emit(M, 'smuGreedEnd', O, { by: F.slot });
  // o engolido: o gancho de esconder conta para baixo; fora do Engolir, ele sai
  if (O.hideT > 0) O.hideT--;
  if (O.smuIn === F.slot && !(F.st === 'attack' && F.mv === 'SG')) {
    smuRelease(M, F, O, 'cut');
    if (O.st === 'hitstun') O.stunT = Math.min(O.stunT, O.sf + 8);
  }
}

// depois do estado: altura do pulo pela faixa e a armadura dos pesados quando cheio
function smuAfterState(M, F) {
  const band = smuBand(F);
  if (band !== 1 && F.vy < 0) {
    for (const e of M.events) {
      if (e.slot !== F.slot || (e.type !== 'jump' && e.type !== 'wallJump')) continue;
      F.vy *= SMU_JUMP[band];
      break;
    }
  }
  if (F.st === 'attack' && F.smuArmor > 0) {
    const mv = moveOf(F);
    if (mv && SMU_HEAVY.has(mv.id) && F.mf <= mv.s + 1) F.armorT = 1;
  }
}

function smuCanStart(M, F, id) {
  smuInit(M, F);
  if (id === 'SF') return F.smuFull >= SMU_OFFER_COST;
  if (id === 'SD') return F.smuFull >= SMU_PURGE_MIN;
  // → ou ↓ com especial recusados não caem no Devorar (o especial parado não pede direção): a recusa aparece e nada sai
  if (id === 'SN' && F.ib) {
    if (F.smuFull < SMU_PURGE_MIN && held(F, IN.DOWN)) return false;
    if (F.smuFull < SMU_OFFER_COST && held(F, fwdBit(F))) return false;
  }
  return true;
}
function smuOnStart(M, F, O, id) {
  smuInit(M, F);
  F.smuArmor = smuBand(F) === 2 && SMU_HEAVY.has(id) ? 1 : 0;
  if (F.smuArmor) emit(M, 'smuArmorOn', F, { id });
}
// o dano pela faixa (golpes e projéteis dele)
function smuModHit(M, A, D, h, p, P) {
  smuInit(M, A);
  if (h.smuFlat) return h;   // o Expurgo já vem pesado pela saciedade gasta
  const k = SMU_DMG[smuBand(A)];
  return k === 1 ? h : Object.assign({}, h, { dmg: Math.max(1, Math.round(h.dmg * k)) });
}
function smuOnContact(M, A, D, r, h, p, P) {
  if (r !== 'hit') return;
  // cada acerto alimenta (menos a lama do Expurgo: vomitar não enche)
  if (SMU_TUNE.hit && !(P && P.type === 'smuPurge')) smuAdd(M, A, SMU_TUNE.hit, 'hit');
  if (h.bite) { smuAdd(M, A, SMU_TUNE.bite, 'bite'); emit(M, 'smuBite', A, { px: p[0], py: p[1], target: D.slot }); }
  if (h.smuGreed && D.hp > 0) { D.smuGreedT = SMU_GREED_T; emit(M, 'smuGreed', D, { by: A.slot, px: D.x, how: 'hit' }); }
}
function smuOnDefend(M, D, A, r) {
  if (r === 'armor' && D.smuArmor > 0) { D.smuArmor = 0; emit(M, 'smuArmorBreak', D, {}); }
}
Object.assign(CHAR_DEFS.smeu, { onTick: smuOnTick, afterState: smuAfterState, canStart: smuCanStart, onStart: smuOnStart, modHit: smuModHit, onContact: smuOnContact, onDefend: smuOnDefend });

// ---------- a pegada dos combos ----------
function smuJointAt(F, f, joint) {
  const C = charOf(F), S = sampleSkel(C, C.anims['mv.' + F.mv], f);
  return S[joint] || null;
}
const SMU_HELD_ST = new Set(['hitstun', 'juggle']);
// entre f0 e f1 o oponente fica preso no ponto da pose (a mão, a boca), desde que o primeiro acerto tenha entrado; no tamanho
// do Smeu. `ground`: preso rente ao chão, de pé continua de pé
function smuGrip(M, F, O, f, f0, f1, o = {}) {
  if (f < f0 || f > f1 || !(F.hitMask & 1) || !SMU_HELD_ST.has(O.st) || O.hp <= 0) return false;
  const p = smuJointAt(F, f, o.joint || 'hF');
  if (!p) return false;
  const lim = smuLim(), k = o.k || 0.5, s = sizeOf(F);
  const tx = clamp(F.x + F.face * (p[0] + (o.dx || 0)) * s, -lim, lim);
  if (o.ground && O.st === 'hitstun' && O.y >= -2) {
    O.x = lerp(O.x, tx, k); O.vx = 0; O.noPush = 1;
    O.stunT = Math.max(O.stunT, O.sf + 8);
    if (o.anim && O.anim !== o.anim) playAnim(O, o.anim);
    if (f === f1) O.noPush = 0;
    return true;
  }
  const ty = o.ground ? -14 : Math.min(-2, F.y + (p[1] + (o.dy !== undefined ? o.dy : 100)) * s);
  if (O.st === 'hitstun') { setState(O, 'juggle'); O.stunT = 12; }
  O.x = lerp(O.x, tx, k); O.y = lerp(O.y, ty, k);
  O.vx = 0; O.vy = 0; O.grav = 1; O.noPush = 1;
  O.stunT = Math.max(O.stunT, O.sf + 8);
  const anim = o.anim || 'airHit';
  if (O.anim !== anim) playAnim(O, anim);
  if (f === f1) O.noPush = 0;
  return true;
}
// segura o oponente de pé no lugar (atordoado) entre f0 e f1
function smuHoldStand(F, O, f, f0, f1, anim) {
  if (f < f0 || f > f1 || !(F.hitMask & 1) || O.st !== 'hitstun' || O.y < -2) return;
  O.vx = 0; O.stunT = Math.max(O.stunT, O.sf + 8);
  if (anim && O.anim !== anim) playAnim(O, anim);
}

// ---------- poses de base ----------
Object.assign(CHAR_DEFS.smeu.poses, smuPoses({
  // dedos longos: a mão recolhe junto à lanterna e os dedos estocam como agulhas
  smuJabW: { hip: [-6, -84], ln: 0, hd: 10, hF: [10, -16], hB: [-10, 30], fF: [14, 0], fB: [-14, 0], aux: 2, pl: 12, pa: -40 },
  smuJab: { hip: [10, -80], ln: 18, hd: 4, hF: [60, -18], hB: [-22, 22], fF: [34, 0], fB: [-20, 0], aux: 2, pl: 24, pa: -6 },
  smuJabEnd: { hip: [6, -82], ln: 12, hd: 8, hF: [44, 4], hB: [-16, 26], fF: [30, 0], fB: [-18, 0], aux: 0, pl: 16, pa: 34 },
  // mão de fumaça: a mão de trás vem de longe, de costas, e estala na cara
  smuBackW: { hip: [-6, -82], ln: 2, hd: 10, hF: [16, 10], hB: [-42, -20], fF: [16, 0], fB: [-18, 0], aux: 0, nk: 3 },
  smuBack: { hip: [14, -78], ln: 22, hd: 2, hF: [-18, 14], hB: [62, -14], fF: [40, 0], fB: [-24, 0], nk: 3 },
  smuBackEnd: { hip: [8, -80], ln: 16, hd: 6, hF: [-10, 18], hB: [44, 8], fF: [36, 0], fB: [-22, 0], nk: 0 },
  // mordida curta: a lanterna recua abrindo a boca e avança no pescoço de fumaça
  smuBiteW: { hip: [-8, -84], ln: -10, hd: -18, hF: [20, 8], hB: [-20, 14], fF: [16, 0], fB: [-18, 0], aux: 2, nk: 2, bl: 0.75 },
  smuBite: { hip: [16, -76], ln: 34, hd: 16, hF: [30, 26], hB: [-12, 30], fF: [40, 0], fB: [-22, 0], aux: 2, nk: 2, bl: 0.1, cl: 20, ca: 4, glow: 0.6 },
  smuBiteEnd: { hip: [10, -80], ln: 22, hd: 12, hF: [28, 24], hB: [-14, 30], fF: [36, 0], fB: [-20, 0], bl: 0.25, cl: 6, ca: 10 },
  // abraço do manto: os braços abrem como asas (o manto abre junto) e fecham na frente como uma boca
  smuHugW: { hip: [-8, -88], ln: -10, hd: -6, hF: [40, -48], hB: [-44, -44], fF: [16, 0], fB: [-18, 0], aux: 2, nk: 2, glow: 0.4 },
  smuHugOpen: { hip: [-10, -90], ln: -16, hd: -12, hF: [46, -38], hB: [-50, -32], fF: [16, 0], fB: [-20, 0], aux: 2, nk: 2, glow: 0.7, bl: 0.5 },
  smuHug: { hip: [18, -74], ln: 26, hd: 10, hF: [60, 6], hB: [52, 16], fF: [44, 0], fB: [-26, 0], aux: 3, nk: 3, glow: 1, bl: 0.9 },
  smuHugEnd: { hip: [10, -76], ln: 18, hd: 10, hF: [44, 24], hB: [30, 30], fF: [38, 0], fB: [-24, 0], aux: 0, nk: 0, bl: 0.1 },
  // mão estendida: recolhe o corpo inteiro e dispara a palma aberta, comprida e baixa
  smuReachW: { hip: [-18, -80], ln: -4, hd: 8, hF: [-12, -10], hB: [10, 4], fF: [24, 0], fB: [-36, 0], aux: 3, glow: 0.4 },
  smuReach: { hip: [30, -72], ln: 30, hd: -2, hF: [62, -12], hB: [-34, 18], fF: [72, 0], fB: [-40, 0], aux: 3, pl: 24, pa: -4, glow: 1 },
  smuReachEnd: { hip: [20, -76], ln: 20, hd: 4, hF: [46, 4], hB: [-24, 22], fF: [62, 0], fB: [-38, 0], aux: 0, pl: 16, pa: 24, glow: 0.2 },
  // manto que sobe: agacha, gira de costas e o manto de papel-moeda varre de baixo para cima
  smuMantleW: { hip: [-4, -60], ln: 26, hd: 10, hF: [26, 34], hB: [-6, 30], fF: [30, 0], fB: [-30, 0], aux: 0, nk: 0, glow: 0.4 },
  smuMantle: { hip: [8, -92], ln: -16, hd: -18, hF: [36, -46], hB: [-20, -40], fF: [30, -6], fB: [-24, 0], aux: 2, nk: 2, glow: 1 },
  smuMantleTop: { hip: [6, -94], ln: -12, hd: -22, hF: [20, -62], hB: [-16, -50], fF: [28, -10], fB: [-20, 0], aux: 0, nk: 0, glow: 0.4 },
  // canela de fumaça: a perna sai do véu enrolada em fumaça e bate na altura do joelho
  smuKickW: { hip: [-8, -84], ln: -6, hd: 10, hF: [26, -8], hB: [-26, 6], fF: [30, -38], fB: [-12, 0], aux: 0 },
  smuKick: { hip: [-6, -82], ln: -20, hd: 14, hF: [10, 6], hB: [-34, -4], fF: [92, -42], fB: [-14, 0] },
  // rasteira do véu: abaixa e a barra do véu varre junto com a perna
  smuSweepW: { hip: [-4, -58], ln: 22, hd: 8, hF: [32, 22], hB: [-22, 18], fF: [32, 0], fB: [-36, 0] },
  smuSweep: { hip: [8, -42], ln: 30, hd: -4, hF: [42, 32], hB: [-30, 16], fF: [104, -6], fB: [-26, 0], aux: 2 },
}));

MOVES.smeu = {
  L1: {
    name: 'Dedos Longos', s: 5, a: 3, r: 11,
    anim: [[0, 'ready'], [3, 'smuJabW', 'o'], [5, { p: 'smuJab', gh: 0.5 }, 'snap'], [8, 'smuJab'], [13, 'smuJabEnd', 'o'], [19, 'ready', 'sine']],
    vel: [[0, 0], [3, 200], [6, 0]],
    hits: [{ f: 5, n: 3, seg: SMU_HAND, pad: 17, dmg: 34, stun: 18, bstun: 11, kb: [190, 0], stop: 4, h: 'high', fx: 'smuPoke', sfx: 'smuPoke' }],
    ev: [[5, 'smuFingerTrail']],
    cancel: ['L2', 'K', 'HF', 'HU', 'S', 'X'], cw: [5, 15],
  },
  L2: {
    name: 'Mão de Fumaça', s: 6, a: 3, r: 13,
    anim: [[0, 'smuJab'], [3, { p: 'smuBackW', gh: 0.2 }, 'o'], [6, { p: 'smuBack', gh: 0.6 }, 'snap'], [9, 'smuBack'], [15, 'smuBackEnd', 'o'], [22, 'ready', 'sine']],
    vel: [[0, 0], [3, 190], [7, 0]],
    hits: [{ f: 6, n: 3, seg: SMU_BACKH, pad: 19, dmg: 38, stun: 22, bstun: 12, kb: [230, 0], stop: 5, h: 'mid', fx: 'smuSlap', sfx: 'smuSlap' }],
    ev: [[6, 'smuSmokeArc']],
    cancel: ['L3', 'H', 'HF', 'HU', 'K', 'S', 'X'], cw: [6, 17],
  },
  L3: {
    name: 'Mordida Curta', s: 8, a: 4, r: 16,
    anim: [[0, 'smuBack'], [4, { p: 'smuBiteW', gh: 0.2 }, 'o'], [8, { p: 'smuBite', gh: 0.8 }, 'snap'], [12, { p: 'smuBite', gh: 0.2 }], [18, 'smuBiteEnd', 'o'], [28, 'ready', 'sine']],
    vel: [[0, 0], [4, 240], [9, 60], [11, 0]],
    hits: [{ f: 8, n: 4, seg: SMU_MAW, pad: 30, dmg: 48, stun: 22, bstun: 13, kb: [420, -60], stop: 7, h: 'high', fx: 'smuBite', sfx: 'smuBite', big: 1, bite: true }],
    ev: [[4, 'smuMouthOpen'], [8, 'smuSnap']],
    cancel: ['S', 'X'], cw: [8, 22],
  },
  H: {
    name: 'Abraço do Manto', s: 14, a: 4, r: 24,
    anim: [
      [0, 'ready'], [5, { p: 'smuHugW' }, 'o'], [10, { p: 'smuHugOpen', gh: 0.2 }, 'o'], [12, { p: 'smuHugOpen', hip: [-12, -92] }],
      [14, { p: 'smuHug', gh: 1 }, 'snap'], [18, 'smuHug'], [29, 'smuHugEnd', 'o'], [42, 'ready', 'sine'],
    ],
    vel: [[0, 0], [10, 0], [14, 250], [17, 0]],
    hits: [{ f: 14, n: 4, seg: [SMU_HAND, SMU_BACKH], pad: 26, dmg: 92, stun: 26, bstun: 18, kb: [400, 0], stop: 9, h: 'mid', fx: 'smuClap', sfx: 'smuClap', g: 40, big: 1, chip: 2 }],
    ev: [[5, 'smuMantleOpen'], [14, 'smuMantleShut']],
    cancel: ['S', 'X'], cw: [14, 30],
  },
  HF: {
    name: 'Mão Estendida', s: 13, a: 5, r: 22,
    anim: [[0, 'ready'], [6, { p: 'smuReachW', gh: 0.2 }, 'o'], [10, { p: 'smuReachW', hip: [-22, -78] }], [13, { p: 'smuReach', gh: 1 }, 'snap'], [18, 'smuReach'], [25, { p: 'smuReachEnd', gh: 0.3 }, 'o'], [40, 'ready', 'sine']],
    vel: [[0, 0], [9, 0], [11, 700], [17, 300], [21, 0]],
    hits: [{ f: 13, n: 5, seg: SMU_HAND, pad: 20, dmg: 84, stun: 28, bstun: 17, kb: [820, -160], stop: 9, wb: true, h: 'mid', fx: 'smuPalmBig', sfx: 'smuPalm', big: 1, chip: 4 }],
    ev: [[6, 'smuGatherSmoke'], [11, 'smuLungeFx']],
    cancel: ['S', 'X'], cw: [13, 28],
  },
  HU: {
    name: 'Manto que Sobe', s: 9, a: 6, r: 22,
    anim: [[0, 'ready'], [4, { p: 'smuMantleW', turn: 0.4, gh: 0.2 }, 'o'], [9, { p: 'smuMantle', turn: 1, gh: 0.9 }, 'snap'], [12, { p: 'smuMantleTop', turn: 1.4, gh: 0.6 }], [16, { p: 'smuMantleTop', turn: 2, gh: 0.3 }], [26, { p: 'smuFall', turn: 2, gh: 0 }, 'o'], [37, { p: 'ready', turn: 2 }, 'sine']],
    vel: [[0, 0], [5, 170], [10, 40], [12, 0]],
    hits: [{ f: 9, n: 6, box: [-14, -224, 160, 224], dmg: 68, stun: 30, bstun: 15, kb: [70, -1150], stop: 8, h: 'mid', fx: 'smuMoneyHit', sfx: 'smuPaperSweep', big: 1, jp: 0, chip: 2 }],
    ev: [[4, 'smuMantleSweepUp']],
    jc: true, cancel: ['S', 'X'], cw: [9, 26],
  },
  K: {
    name: 'Canela de Fumaça', s: 7, a: 4, r: 14,
    anim: [[0, 'ready'], [4, 'smuKickW', 'o'], [7, { p: 'smuKick', gh: 0.5 }, 'snap'], [11, 'smuKick'], [25, 'ready', 'sine']],
    vel: [[0, 0], [5, 130], [8, 0]],
    hits: [{ f: 7, n: 4, seg: SMU_LEG, pad: 20, dmg: 54, stun: 18, bstun: 13, kb: [360, 0], stop: 6, h: 'mid', fx: 'smuSmoke', sfx: 'smuKick' }],
    ev: [[7, 'smuLegSmoke']],
    cancel: ['H', 'HF', 'HU', 'S', 'X'], cw: [7, 19],
  },
  KD: {
    name: 'Rasteira do Véu', s: 9, a: 5, r: 18,
    anim: [[0, 'ready'], [5, 'smuSweepW', 'o'], [9, { p: 'smuSweep', gh: 0.6 }, 'snap'], [14, 'smuSweep'], [23, 'smuSweepW', 'o'], [32, 'ready', 'sine']],
    hits: [{ f: 9, n: 5, seg: SMU_LEG, pad: 22, dmg: 54, stun: 20, bstun: 12, kb: [200, 0], kd: true, stop: 6, h: 'low', fx: 'smuSmoke', sfx: 'smuVeilSweep' }],
    ev: [[9, 'smuVeilSweep']],
    cancel: ['S', 'X'], cw: [9, 22],
  },
};
