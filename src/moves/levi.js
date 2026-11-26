// Golpes de Tiamara, a Voz do Leviatã (dados) — a base: os toques de cajado, o chocalho, o cajado de duas mãos, a
// estocada de conchas, o cajado que levanta, o joelho magro, a rasteira de túnica e os aéreos. Ela quase não bate: os
// golpes de corpo são 15% mais fracos que a tabela. Os outros ficam em levi-special.js (especiais, supremo e IA),
// levi-plus.js (direções, aéreos de ↓ e o combo neutro) e levi-combos.js (sequências).
//
// MECÂNICA DE ASSINATURA — A SERPENTE. Tudo é estado da simulação (determinístico), com o prefixo `lvt`:
//  - ONDE ELA ESTÁ (F.lvtX, de −900 a 900), PARA ONDE VAI (F.lvtDir) e a VELOCIDADE (F.lvtV, 300 por segundo: atravessa o
//    palco em 6 s). Bate na ponta e volta. Nunca para (mínimo 120). No começo do round sai de trás da Tiamara, indo para
//    o rival. Nada debaixo do palco: os dois jogadores veem a sombra, a esteira, a barbatana e a régua da HUD.
//  - SÓ TEM HITBOX QUANDO SOBE (Mordida, Arco, Dorso, Cauda, Olhar de Cima, a cabeça da Queda no Dorso), e nesse tempo
//    também tem HURTBOX, desde o primeiro quadro que bate: cada subida é um projétil do palco (PROJ.lvt*) que acerta e,
//    ao mesmo tempo, confere se um golpe ativo do rival (ou um projétil dele) pega o corpo exposto. Os dois no mesmo
//    quadro é troca: a subida acerta neste quadro e a serpente afunda ferida no seguinte. A conferência roda no passo dos
//    projéteis, depois dos dois lutadores andarem: o resultado é o mesmo com ela no slot 0 ou no 1.
//  - SERPENTE FERIDA: acertada fora d'água, F.lvtHurtT = 300. Por 5 s ela some, os golpes de serpente são recusados
//    (canStart, evento lvtNo com o motivo; a HUD diz SOZINHA) e os combos fluidos saem só de cajado (mesmos acertos, 20%
//    menos dano pelo modHit). Depois ela volta por trás da Tiamara.
//  - Enquanto está fora d'água (F.lvtUpT) ou mergulhando (Chamar para Perto, F.lvtDiveT), ela não nada e não aceita outra
//    ordem. Num combo fluido ela vem por baixo até o rival e volta: a posição lvtX não muda (o nado para durante o combo).
//  - Ninguém a posiciona, fora o ← especial (Chamar para Perto, recarga de 420). O Arco salta até a Tiamara e, depois de
//    afundar ali, volta por baixo d'água até onde estava (na mesma velocidade, sem aceitar ordem): a posição não muda.
//    Ela não bloqueia projétil nem empurra corpo.
'use strict';

const LVT_X_MAX = 900;                   // a serpente nada de −900 a 900
const LVT_V0 = 300, LVT_V_MIN = 120;     // velocidade de base e a mínima (nunca para)
const LVT_V_FAST = 520, LVT_V_SLOW = 120, LVT_REIN_T = 180;  // a Rédea: acelera ou freia por 3 s
const LVT_HURT_T = 300;                  // serpente ferida: 5 s
const LVT_ALONE_K = 0.8;                 // combo fluido só de cajado: 20% menos dano
const LVT_BITE_WARN = 14, LVT_BITE_UP = 30, LVT_BITE_W = 90, LVT_BITE_H = 420;  // Mordida
const LVT_ARC_V = 1500;                  // Arco: velocidade do salto
const LVT_NEAR = 110, LVT_RIDE_H = 380;  // Dorso e Queda no Dorso: perto é 110 ou menos
const LVT_CALL_T = 50, LVT_CALL_BACK = 260;  // Chamar para Perto
const LVT_UNDER = 60;                    // "EMBAIXO DELE": rival a 60 ou menos da serpente
const LVT_START_BACK = 90;               // no começo do round, atrás dela
const LVT_RETURN_BACK = 120;             // voltando da ferida, atrás dela
// golpes que precisam da serpente (recusados com ela ferida, fora d'água ou mergulhando)
const LVT_SERP_MOVES = new Set(['SN', 'SF', 'SD', 'SB', 'JS', 'HD']);
const LVT_FLUID = new Set(['LC', 'LCF', 'LCD', 'LCU', 'LCB', 'KC', 'KCF', 'KCD', 'KCU', 'KCB']);
const LVT_PROJ = new Set(['lvtBite', 'lvtArc', 'lvtRide', 'lvtTail', 'lvtSpit', 'lvtHead']);

// linhas de acerto do cajado e do corpo
const LVT_STAFF = ['hF', 'tip'];
const LVT_STAFF_SH = ['sh', 'hF', 'tip'];
const LVT_BUTT = ['hF', 'butt'];
const LVT_HAND = ['sh', 'eF', 'hF'];
const LVT_LEG = ['kF', 'fF'];
const LVT_LEG_HIP = ['hip', 'kF', 'fF'];
const LVT_HEEL = ['kB', 'fB'];
const LVT_HEEL_HIP = ['hip', 'kB', 'fB'];

const lvtLim = () => ARENA.half - ARENA.wallPad;

// ---------- estado ----------
function lvtInit(M, F) {
  if (F.lvtRound === M.round) return;
  F.lvtRound = M.round;
  F.lvtX = clamp(F.x - F.face * LVT_START_BACK, -LVT_X_MAX, LVT_X_MAX);
  F.lvtDir = F.face || 1; F.lvtV = LVT_V0;
  F.lvtReinT = 0; F.lvtHurtT = 0; F.lvtDiveT = 0; F.lvtNoT = 0;
  F.lvtUpT = 0; F.lvtUpN = 0; F.lvtUpK = ''; F.lvtUpX = F.lvtX; F.lvtUpX1 = F.lvtX; F.lvtUpH = 0;
  F.lvtRideT = 0; F.lvtWounds = 0; F.lvtHomeT = 0; F.lvtHomeN = 0; F.lvtHomeX0 = F.lvtX; F.lvtHomeX1 = F.lvtX;
}
// por que a serpente não pode obedecer agora (null = pode)
function lvtWhy(F) {
  if (F.lvtHurtT > 0) return 'hurt';
  if (F.lvtDiveT > 0) return 'dive';
  if (F.lvtUpT > 0) return 'busy';
  if (F.lvtHomeT > 0) return 'home';
  return null;
}
const lvtInCombo = F => F.st === 'attack' && LVT_FLUID.has(F.mv);
// a serpente sobe: o projétil do palco marca a dona como ocupada (a apresentação lê o tipo e a idade)
function lvtExpose(F, kind, n, x, x1, h) {
  F.lvtUpT = n; F.lvtUpN = n; F.lvtUpK = kind; F.lvtUpX = x; F.lvtUpX1 = x1 === undefined ? x : x1; F.lvtUpH = h || 0;
}
// volta por trás dela, indo para o rival
function lvtBehind(F, back) {
  F.lvtX = clamp(F.x - F.face * back, -LVT_X_MAX, LVT_X_MAX);
  F.lvtDir = F.face || 1;
}

// ---------- passo por quadro ----------
function lvtOnTick(M, F, O) {
  lvtInit(M, F);
  if (F.lvtNoT > 0) F.lvtNoT--;
  if (F.lvtRideT > 0) F.lvtRideT--;
  if (F.lvtReinT > 0 && --F.lvtReinT === 0) { F.lvtV = LVT_V0; emit(M, 'lvtReinEnd', F, { px: F.lvtX }); }
  if (F.lvtHurtT > 0 && --F.lvtHurtT === 0) {
    lvtBehind(F, LVT_RETURN_BACK);
    emit(M, 'lvtReturn', F, { px: F.lvtX, dir: F.lvtDir });
  }
  if (F.lvtDiveT > 0 && --F.lvtDiveT === 0) {
    lvtBehind(F, LVT_CALL_BACK);
    emit(M, 'lvtBack', F, { px: F.lvtX, dir: F.lvtDir });
  }
  // voltando do Arco por baixo d'água até onde estava
  if (F.lvtHomeT > 0) {
    const u = 1 - --F.lvtHomeT / F.lvtHomeN;
    F.lvtX = lerp(F.lvtHomeX0, F.lvtHomeX1, u);
    if (F.lvtHomeT === 0) emit(M, 'lvtHome', F, { px: F.lvtX, dir: F.lvtDir });
  }
  if (F.lvtUpT > 0 && --F.lvtUpT === 0) {
    // o Arco afunda nela e volta por baixo para onde estava; o resto mergulha onde subiu
    let px = F.lvtX;
    if (F.lvtUpK === 'arc') {
      px = clamp(F.lvtUpX1, -LVT_X_MAX, LVT_X_MAX);
      F.lvtHomeX0 = px; F.lvtHomeX1 = F.lvtX; F.lvtX = px;
      F.lvtHomeN = F.lvtHomeT = Math.max(1, F.lvtUpN);
    }
    emit(M, 'lvtSink', F, { px, k: F.lvtUpK });
    F.lvtUpK = '';
  }
  F.lvtV = Math.max(LVT_V_MIN, F.lvtV);
  // nada: só na luta, sem ordem pendente e fora dos combos fluidos (lá ela vem por baixo e volta para o mesmo lugar)
  if (M.phase !== 'fight' || lvtWhy(F) || lvtInCombo(F)) return;
  F.lvtX += F.lvtDir * F.lvtV * DT;
  if (Math.abs(F.lvtX) > LVT_X_MAX) {
    const s = sgn(F.lvtX);
    F.lvtX = s * (2 * LVT_X_MAX - Math.abs(F.lvtX));
    F.lvtDir = -s;
    emit(M, 'lvtTurn', F, { px: F.lvtX, dir: F.lvtDir });
  }
  void O;
}

// ---------- a serpente ferida ----------
// o corpo exposto (caixa no mundo) foi pego por um golpe ativo do rival ou por um projétil dele?
function lvtStruck(M, owner, box) {
  const O = M.fighters[1 - owner];
  if (O.st === 'attack') {
    const mv = moveOf(O);
    if (mv) {
      for (const h of mv.hits) {
        if (O.hitMask & (1 << h.idx)) continue;
        const k = O.mf - h.f;
        if (k < 0 || k >= h.n) continue;
        for (const b of h.boxes[k]) if (overlapBox(worldBox(O, b), box)) return true;
      }
    }
  }
  for (const P of M.projectiles) {
    if (P.dead || P.owner !== O.slot || P.hold) continue;
    const d = PROJ[P.type];
    if (d.solid || (d.active && !d.active(P))) continue;
    if (overlapBox(projBox(P), box)) return true;
  }
  return false;
}
// ferida: some por 5 s; tudo o que estava fora d'água afunda
// (a subida que levou o golpe, `keep`, ainda bate neste quadro: é troca; ela afunda no quadro seguinte)
function lvtWound(M, F, x, keep) {
  F.lvtHurtT = LVT_HURT_T; F.lvtWounds++;
  F.lvtUpT = 0; F.lvtUpK = ''; F.lvtDiveT = 0; F.lvtReinT = 0; F.lvtV = LVT_V0; F.lvtHomeT = 0;
  for (const P of M.projectiles) {
    if (P.dead || P.owner !== F.slot || !LVT_PROJ.has(P.type)) continue;
    if (P === keep) P.lvtKill = 1; else killProj(M, P, 'hurt');
  }
  emit(M, 'lvtHurt', F, { px: x, py: -120 });
}
// confere a caixa do corpo exposto (chamado no passo do projétil, depois dos dois lutadores andarem). Devolve false
// quando o projétil já afundou (ferida no quadro anterior): o passo dele para aí
function lvtGuardBody(M, P, box) {
  const F = M.fighters[P.owner];
  if (P.lvtKill) { killProj(M, P, 'hurt'); return false; }
  if (P.dead || F.lvtHurtT > 0 || M.phase !== 'fight' || !box) return !P.dead;
  if (lvtStruck(M, P.owner, box)) lvtWound(M, F, box[0] + box[2] / 2, P);
  return true;
}

// ---------- ganchos ----------
function lvtCanStart(M, F, id, mv) {
  lvtInit(M, F);
  // a direção recusada não vira Mordida (a ↓ e a ← têm recarga)
  if (id === 'SN' && (held(F, IN.DOWN) || held(F, backBit(F)))) return false;
  // ↓ pesado sem serpente não vira o pesado de cajado
  if (id === 'H' && held(F, IN.DOWN) && lvtWhy(F)) return false;
  if (!LVT_SERP_MOVES.has(id)) return true;
  const why = lvtWhy(F);
  if (!why) return true;
  // canStart é consultado a cada quadro para todo golpe: o aviso só sai quando o botão do golpe acabou de ser apertado
  if (F.lvtNoT === 0 && M.phase === 'fight' && pressed(M, F, id === 'HD' ? IN.HEAVY : IN.SPECIAL, 1)) { F.lvtNoT = 24; emit(M, 'lvtNo', F, { why, id }); }
  return false;
}
// combo fluido com a serpente ferida: só de cajado, 20% menos dano
function lvtModHit(M, A, D, h, p, P) {
  if (P || !(A.lvtHurtT > 0) || !LVT_FLUID.has(A.mv)) return h;
  return Object.assign({}, h, { dmg: Math.round(h.dmg * LVT_ALONE_K), lvtAlone: true });
}
Object.assign(CHAR_DEFS.levi, { onTick: lvtOnTick, canStart: lvtCanStart, modHit: lvtModHit });

// ---------- ajudas dos roteiros ----------
// leva a Tiamara até (tx, ty) neste quadro, compensando a gravidade
function lvtGoTo(F, tx, ty) {
  const lim = lvtLim();
  tx = clamp(tx, -lim, lim); ty = Math.min(0, ty);
  F.vx = (tx - F.x) / DT;
  F.vy = (ty - F.y) / DT - statsOf(F).gravity * F.grav * DT;
}
const LVT_HELD_ST = new Set(['hitstun', 'juggle']);
// pode segurar: o primeiro acerto entrou e o rival ainda está atordoado
const lvtCanHold = (F, O) => (F.hitMask & 1) && LVT_HELD_ST.has(O.st) && O.hp > 0;
// segura o rival num ponto do mundo (o anel da serpente, a boca, a coluna)
function lvtHoldAt(O, x, y, k, anim) {
  if (O.st === 'hitstun') { setState(O, 'juggle'); O.stunT = 12; }
  O.x = lerp(O.x, clamp(x, -lvtLim(), lvtLim()), k); O.y = Math.min(-2, lerp(O.y, y, k));
  O.vx = 0; O.vy = 0; O.grav = 1; O.noPush = 1;
  O.stunT = Math.max(O.stunT, O.sf + 8);
  if (anim && O.anim !== anim) playAnim(O, anim);
}
// segura o rival de pé onde está (atordoado e sem deslizar)
function lvtPin(M, F, O, f, f0, f1, anim) {
  if (f < f0 || f > f1 || !lvtCanHold(F, O)) return false;
  if (O.y < -2) { lvtHoldAt(O, O.x, O.y, 0.4, anim || 'airHit'); return true; }
  O.vx = 0; O.noPush = 1;
  O.stunT = Math.max(O.stunT, O.sf + 8);
  if (anim && O.anim !== anim) playAnim(O, anim);
  if (f === f1) O.noPush = 0;
  return true;
}
// passa para o outro lado do rival entre f0 e f1, num arco de altura `arc`, terminando a `gap` dele (virada para ele)
function lvtCross(M, F, O, f, f0, f1, gap, arc) {
  if (f < f0 || f > f1) return;
  if (f === f0) {
    const side = sgn(O.x - F.x) || F.face, lim = lvtLim();
    F.lvtPx0 = F.x;
    // na parede não há espaço atrás dele: fica do lado de cá
    F.lvtPx1 = Math.abs(O.x + side * gap) > lim - 4 ? F.x : O.x + side * gap;
  }
  const u = Ease.io((f - f0 + 1) / (f1 - f0 + 1));
  lvtGoTo(F, lerp(F.lvtPx0, F.lvtPx1, u), -Math.sin(Math.PI * u) * (arc || 0));
  F.noPush = 1;
  if (f === f1) { F.vx = 0; F.noPush = 0; F.face = sgn(O.x - F.x) || F.face; }
}
const lvtFaceO = (F, O) => { F.face = sgn(O.x - F.x) || F.face; };

// ---------- poses de base ----------
Object.assign(CHAR_DEFS.levi.poses, lvtPoses({
  // toque de cajado: a ponta sai reta, a mão de trás ainda reza
  lvtJabW: { hip: [-6, -68], ln: 0, hd: 6, hF: [12, 8], hB: [8, 4], fF: [18, 0], fB: [-20, 0], sa: -24, sg: 74 },
  lvtJab: { hip: [10, -66], ln: 14, hd: -2, hF: [44, -6], hB: [10, 8], fF: [36, 0], fB: [-20, 0], sa: -6, sg: 58 },
  lvtJabEnd: { hip: [8, -66], ln: 10, hd: 0, hF: [36, 0], hB: [8, 6], fF: [34, 0], fB: [-20, 0], sa: -12, sg: 62 },
  // chocalho: o cajado sobe e a ponta de conchas desce em arco por cima
  lvtRattleW: { hip: [-6, -68], ln: -6, hd: 4, hF: [10, -24], hB: [-10, 4], fF: [18, 0], fB: [-22, 0], sa: -140, sg: 52 },
  lvtRattle: { hip: [12, -64], ln: 18, hd: -4, hF: [40, -2], hB: [-14, 12], fF: [38, 0], fB: [-20, 0], sa: 16, sg: 52 },
  lvtRattleEnd: { hip: [10, -64], ln: 14, hd: 0, hF: [34, 10], hB: [-12, 12], fF: [36, 0], fB: [-20, 0], sa: 40, sg: 56 },
  // cajado de duas mãos: as duas mãos lá em cima, o cajado atrás da cabeça; desce inteiro
  lvtSmashW: { hip: [-10, -70], ln: -14, hd: 10, hF: [10, -48], hB: [-8, -40], fF: [18, 0], fB: [-26, 0], sa: -160, sg: 70, sb: 30, sbw: 1 },
  lvtSmash: { hip: [16, -58], ln: 28, hd: -6, hF: [44, 0], hB: [26, -10], fF: [44, 0], fB: [-24, 0], sa: 12, sg: 74, sb: 34, sbw: 1, glow: 0.4 },
  lvtSmashEnd: { hip: [14, -56], ln: 26, hd: -2, hF: [40, 14], hB: [22, 4], fF: [42, 0], fB: [-24, 0], sa: 34, sg: 74, sb: 34, sbw: 1 },
  // estocada de conchas: recolhe o cajado no quadril e investe com as duas mãos
  lvtThrustW: { hip: [-14, -60], ln: 10, hd: 4, hF: [4, 14], hB: [-14, 18], fF: [20, 0], fB: [-34, 0], sa: -4, sg: 96, sb: 50, sbw: 1 },
  lvtThrust: { hip: [30, -56], ln: 30, hd: -10, hF: [48, -2], hB: [30, 4], fF: [64, 0], fB: [-26, -6], sa: -4, sg: 64, sb: 24, sbw: 1, glow: 0.5 },
  lvtThrustEnd: { hip: [24, -58], ln: 22, hd: -6, hF: [40, 6], hB: [22, 10], fF: [58, 0], fB: [-28, 0], sa: 6, sg: 70, sb: 28, sbw: 1 },
  // cajado que levanta: agacha com a ponta no chão e varre para cima
  lvtLiftW: { hip: [-4, -46], ln: 22, hd: 6, hF: [30, 30], hB: [6, 26], fF: [24, 0], fB: [-26, 0], sa: 40, sg: 50 },
  lvtLift: { hip: [8, -80], ln: -6, hd: -16, hF: [36, -36], hB: [-20, -10], fF: [30, 0], fB: [-20, -8], sa: -66, sg: 40, glow: 0.6 },
  lvtLiftTop: { hip: [4, -84], ln: -12, hd: -20, hF: [22, -52], hB: [-24, -16], fF: [26, 0], fB: [-18, -10], sa: -100, sg: 50 },
  // joelho magro: o joelho sobe por dentro da túnica e a canela estala para a frente
  lvtKneeW: { hip: [-6, -72], ln: -4, hd: 6, hF: [22, 18], hB: [6, 6], fF: [20, -26], fB: [-18, 0], sa: -88, sg: 96 },
  lvtKnee: { hip: [6, -76], ln: -14, hd: 2, hF: [18, 22], hB: [-16, 2], fF: [80, -46], fB: [-20, 0], sa: -96, sg: 96, glow: 0.2 },
  lvtKneeEnd: { hip: [6, -74], ln: -6, hd: 4, hF: [20, 22], hB: [-10, 6], fF: [52, -20], fB: [-20, 0], sa: -92, sg: 96 },
  // rasteira de túnica: o pé varre por baixo da barra, apoiada no cajado
  lvtSweepW: { hip: [-6, -52], ln: 20, hd: 6, hF: [30, 22], hB: [-6, 20], fF: [24, 0], fB: [-28, 0], sa: -84, sg: 70 },
  lvtSweep: { hip: [4, -38], ln: 34, hd: -2, hF: [30, 30], hB: [-26, 12], fF: [96, -4], fB: [-28, 0], sa: -82, sg: 56 },
  // no ar
  lvtAirStaffW: { hip: [0, -88], ln: -6, hd: 4, hF: [12, -26], hB: [-14, -10], fF: [16, -38], fB: [-10, -24], sa: -150, sg: 60 },
  lvtAirStaff: { hip: [0, -86], ln: 22, hd: -6, hF: [42, 10], hB: [-24, 8], fF: [20, -36], fB: [-12, -18], sa: 34, sg: 56, glow: 0.3 },
  lvtAirKickW: { hip: [0, -88], ln: 10, hd: 4, hF: [26, -8], hB: [-24, 4], fF: [12, -52], fB: [-10, -30], sa: -110, sg: 84 },
  lvtAirKick: { hip: [0, -86], ln: -20, hd: 4, hF: [22, -10], hB: [-30, 4], fF: [80, -26], fB: [-12, -34], sa: -120, sg: 84 },
  lvtAirHammerW: { hip: [0, -90], ln: -22, hd: 14, hF: [8, -50], hB: [-6, -44], fF: [18, -36], fB: [-12, -22], sa: -170, sg: 64, sb: 30, sbw: 1 },
  lvtAirHammer: { hip: [0, -86], ln: 34, hd: -8, hF: [40, 18], hB: [24, 10], fF: [-10, -46], fB: [-28, -32], sa: 52, sg: 64, sb: 30, sbw: 1, glow: 0.7 },
}));

MOVES.levi = {
  L1: {
    name: 'Toque de Cajado', s: 5, a: 3, r: 12,
    anim: [[0, 'ready'], [3, 'lvtJabW', 'o'], [5, { p: 'lvtJab', gh: 0.4 }, 'snap'], [8, 'lvtJab'], [13, 'lvtJabEnd', 'o'], [20, 'ready', 'sine']],
    vel: [[0, 0], [3, 240], [6, 0]],
    hits: [{ f: 5, n: 3, seg: LVT_STAFF, pad: 16, dmg: 28, stun: 18, bstun: 11, kb: [190, 0], stop: 4, h: 'high', fx: 'lvtTap', sfx: 'lvtTap' }],
    ev: [[5, 'lvtTapFx']],
    cancel: ['L2', 'K', 'HF', 'HU', 'S', 'X'], cw: [5, 15],
  },
  L2: {
    name: 'Chocalho', s: 6, a: 4, r: 13,
    anim: [[0, 'lvtJab'], [3, { p: 'lvtRattleW', gh: 0.2 }, 'o'], [6, { p: 'lvtRattle', gh: 0.6 }, 'snap'], [10, 'lvtRattle'], [15, 'lvtRattleEnd', 'o'], [23, 'ready', 'sine']],
    vel: [[0, 0], [3, 260], [7, 0]],
    hits: [{ f: 6, n: 4, seg: LVT_STAFF, pad: 20, dmg: 26, stun: 21, bstun: 12, kb: [220, 0], stop: 5, h: 'mid', fx: 'lvtShell', sfx: 'lvtRattle' }],
    ev: [[3, 'lvtShake'], [6, 'lvtArcFx']],
    cancel: ['H', 'HF', 'HU', 'K', 'S', 'X'], cw: [6, 17],
  },
  // as duas mãos lá em cima e o cajado inteiro desce: o único golpe dela com peso
  H: {
    name: 'Cajado de Duas Mãos', s: 12, a: 4, r: 21,
    anim: [[0, 'ready'], [6, { p: 'lvtSmashW', gh: 0.1 }, 'o'], [10, { p: 'lvtSmashW', hip: [-12, -72], hF: [8, -52] }, 'sine'], [12, { p: 'lvtSmash', gh: 1 }, 'snap'], [16, 'lvtSmash'], [25, 'lvtSmashEnd', 'o'], [37, 'ready', 'sine']],
    vel: [[0, 0], [9, -40], [11, 380], [15, 80], [18, 0]],
    hits: [{ f: 12, n: 4, seg: [LVT_STAFF, LVT_HAND], pad: 22, dmg: 60, stun: 26, bstun: 17, kb: [400, 0], stop: 9, h: 'high', fx: 'lvtStaffFx', sfx: 'lvtStaff', big: 1 }],
    ev: [[6, 'lvtShake'], [12, 'lvtSmashFx']],
    cancel: ['S', 'X'], cw: [12, 29],
  },
  HF: {
    name: 'Estocada de Conchas', s: 13, a: 6, r: 20,
    anim: [[0, 'ready'], [8, { p: 'lvtThrustW', gh: 0.2 }, 'o'], [11, { p: 'lvtThrustW', hip: [-18, -58] }], [13, { p: 'lvtThrust', gh: 1 }, 'snap'], [19, 'lvtThrust'], [27, 'lvtThrustEnd', 'o'], [39, 'ready', 'sine']],
    vel: [[0, 0], [10, 0], [12, 780], [18, 380], [22, 0]],
    hits: [{ f: 13, n: 6, seg: LVT_STAFF_SH, pad: 20, dmg: 60, stun: 28, bstun: 16, kb: [840, -150], stop: 9, wb: true, h: 'mid', fx: 'lvtShell', sfx: 'lvtStaff', big: 1, chip: 4 }],
    ev: [[11, 'lvtStepFx'], [13, 'lvtThrustFx']],
    cancel: ['S', 'X'], cw: [13, 29],
  },
  // a ponta raspa o chão e sobe: lança
  HU: {
    name: 'Cajado que Levanta', s: 10, a: 5, r: 21,
    anim: [[0, 'ready'], [5, { p: 'lvtLiftW', gh: 0.2 }, 'o'], [10, { p: 'lvtLift', gh: 0.9 }, 'snap'], [13, 'lvtLiftTop'], [16, { p: 'lvtLiftTop', gh: 0.3 }], [26, { p: 'lvtFall', gh: 0 }, 'o'], [36, 'ready', 'sine']],
    vel: [[0, 0], [5, 200], [10, 0]],
    hits: [{ f: 10, n: 5, seg: [LVT_STAFF, LVT_HAND], pad: 24, dmg: 50, stun: 34, bstun: 14, kb: [50, -1080], stop: 7, h: 'mid', fx: 'lvtStaffFx', sfx: 'lvtStaff', big: 1, jp: 0 }],
    ev: [[5, 'lvtScrape'], [10, 'lvtLiftFx']],
    jc: true, cancel: ['S', 'X'], cw: [10, 26],
  },
  K: {
    name: 'Joelho Magro', s: 7, a: 4, r: 14,
    anim: [[0, 'ready'], [4, 'lvtKneeW', 'o'], [7, { p: 'lvtKnee', gh: 0.5 }, 'snap'], [11, 'lvtKnee'], [16, { p: 'lvtKneeEnd', gh: 0 }, 'o'], [25, 'ready', 'sine']],
    vel: [[0, 0], [3, 300], [8, 0]],
    hits: [{ f: 7, n: 4, seg: LVT_LEG_HIP, pad: 20, dmg: 44, stun: 18, bstun: 13, kb: [360, 0], stop: 6, h: 'mid', fx: 'lvtTap', sfx: 'lvtTap' }],
    ev: [[7, 'lvtRobeFx']],
    cancel: ['H', 'HF', 'HU', 'S', 'X'], cw: [7, 19],
  },
  KD: {
    name: 'Rasteira de Túnica', s: 8, a: 5, r: 17,
    anim: [[0, 'ready'], [4, 'lvtSweepW', 'o'], [8, { p: 'lvtSweep', gh: 0.6 }, 'snap'], [13, 'lvtSweep'], [21, 'lvtSweepW', 'o'], [30, 'ready', 'sine']],
    vel: [[0, 0], [4, 200], [9, 0]],
    hits: [{ f: 8, n: 5, seg: LVT_LEG, pad: 20, dmg: 42, stun: 20, bstun: 12, kb: [190, 0], kd: true, stop: 6, h: 'low', fx: 'lvtSplash', sfx: 'lvtWake' }],
    ev: [[8, 'lvtSweepFx']],
    cancel: ['S', 'X'], cw: [8, 21],
  },
  JL: {
    name: 'Cajado Caído', s: 5, a: 4, r: 11, air: true, landLag: 4,
    anim: [[0, 'lvtFall'], [3, 'lvtAirStaffW', 'o'], [5, { p: 'lvtAirStaff', gh: 0.6 }, 'snap'], [9, { p: 'lvtAirStaff', gh: 0.3 }], [20, { p: 'lvtFall', gh: 0 }, 'sine']],
    hits: [{ f: 5, n: 4, seg: LVT_STAFF, pad: 18, dmg: 30, stun: 18, kb: [200, -160], akb: [180, -320], stop: 4, h: 'high', fx: 'lvtTap', sfx: 'lvtTap' }],
    ev: [[5, 'lvtTapFx']],
    cancel: ['JK', 'JH', 'JS'], cw: [5, 16],
  },
  JK: {
    name: 'Pé Leve', s: 6, a: 6, r: 11, air: true, landLag: 5,
    anim: [[0, 'lvtFall'], [3, 'lvtAirKickW', 'o'], [6, { p: 'lvtAirKick', gh: 0.6 }, 'snap'], [12, { p: 'lvtAirKick', gh: 0.3 }], [23, { p: 'lvtFall', gh: 0 }, 'sine']],
    hits: [{ f: 6, n: 6, seg: LVT_LEG_HIP, pad: 20, dmg: 38, stun: 20, kb: [300, -120], akb: [280, -320], stop: 5, h: 'high', fx: 'lvtTap', sfx: 'lvtTap' }],
    ev: [[6, 'lvtRobeFx']],
    cancel: ['JH', 'JS'], cw: [6, 18],
  },
  // o chocalho cai como martelo: as conchas batem e espalham água
  JH: {
    name: 'Chocalho Martelo', s: 8, a: 7, r: 13, air: true, landLag: 9,
    anim: [[0, 'lvtFall'], [4, { p: 'lvtAirHammerW', gh: 0.2 }, 'o'], [8, { p: 'lvtAirHammer', gh: 0.9 }, 'snap'], [15, { p: 'lvtAirHammer', gh: 0.4 }], [28, { p: 'lvtFall', gh: 0 }, 'sine']],
    impulse: [[8, 420, 120]],
    hits: [{ f: 8, n: 7, seg: [LVT_STAFF, LVT_HAND], pad: 22, dmg: 52, stun: 22, kb: [240, -200], akb: [160, 880], gb: true, stop: 8, h: 'high', fx: 'lvtShell', sfx: 'lvtRattle', big: 1 }],
    ev: [[4, 'lvtShake'], [8, 'lvtSmashFx']],
  },
};

// ---------- a serpente que sobe: projéteis do palco ----------
// Cada subida é um projétil no ponto da serpente (`worldOut`: a posição já é a do mundo). Ele bate na janela dele e,
// enquanto ela está fora d'água, confere a caixa do corpo contra os golpes do rival (lvtGuardBody).
const LVT_PDEF = { worldOut: true, noClash: true, noReflect: true, pierce: true };
// Mordida: a esteira ferve 14 quadros; ela sobe reta (90 de largura, 420 de altura) e fica 30 quadros exposta
PROJ.lvtBite = Object.assign({}, LVT_PDEF, {
  life: LVT_BITE_WARN + LVT_BITE_UP, hits: 9, rehit: 99,
  hit: { dmg: 62, stun: 36, bstun: 14, kb: [40, -1120], akb: [40, -1020], stop: 9, h: 'mid', fx: 'lvtBite', sfx: 'lvtBite', big: 1, chip: 6 },
  box: P => [P.x - LVT_BITE_W / 2, -LVT_BITE_H, LVT_BITE_W, LVT_BITE_H],
  init(M, P, F) { P.x = F.lvtX; P.y = 0; P.vx = 0; P.face = F.face; lvtExpose(F, 'bite', LVT_BITE_WARN + LVT_BITE_UP, P.x); emit(M, 'lvtWarn', F, { px: P.x, n: LVT_BITE_WARN }); },
  step(M, P) { lvtGuardBody(M, P, P.t > LVT_BITE_WARN ? [P.x - 50, -380, 100, 380] : null); },
  active: P => !P.dead && P.t > LVT_BITE_WARN && P.t <= LVT_BITE_WARN + 8,
});
// Arco: salta do ponto dela até a Tiamara, a 1500 por segundo, num arco baixo; 50 em tudo no caminho. Afunda nela e volta
// por baixo d'água até onde estava (lvtHomeT, no lvtOnTick)
PROJ.lvtArc = Object.assign({}, LVT_PDEF, {
  life: 60, hits: 1,
  hit: { dmg: 50, stun: 30, bstun: 14, kb: [300, -520], akb: [280, -560], stop: 8, h: 'mid', fx: 'lvtSplash', sfx: 'lvtArc', big: 1, chip: 5 },
  box: P => [P.x - 60, P.y - 80, 120, 150],
  init(M, P, F) {
    P.x0 = F.lvtX; P.x1 = clamp(F.x, -LVT_X_MAX, LVT_X_MAX); P.x = P.x0; P.y = -40;
    const d = Math.abs(P.x1 - P.x0);
    P.n = Math.max(8, Math.round(d / LVT_ARC_V * 60)); P.h = 90 + d * 0.12; P.life = P.n + 1;
    P.face = sgn(P.x1 - P.x0) || F.face; P.vx = P.face * LVT_ARC_V;
    lvtExpose(F, 'arc', P.n, P.x0, P.x1, P.h);
  },
  step(M, P) {
    if (P.lvtKill) { lvtGuardBody(M, P); return; }
    const u = Math.min(1, P.t / P.n), px = P.x, py = P.y;
    P.x = lerp(P.x0, P.x1, u); P.y = -(40 + Math.sin(Math.PI * u) * P.h);
    P.vx = (P.x - px) / DT || P.face; P.vy = (P.y - py) / DT;
    lvtGuardBody(M, P, [P.x - 60, P.y - 60, 120, 120]);
  },
  active: P => !P.dead && P.t < P.n,
});
// Dorso: o corpo dela sobe embaixo da Tiamara (só a hurtbox: quem bate é o cajado dela)
PROJ.lvtRide = Object.assign({}, LVT_PDEF, {
  life: 30, hits: 0,
  init(M, P, F) { P.x = F.x; P.y = 0; lvtExpose(F, 'ride', 30, F.x); },
  step(M, P) {
    if (P.lvtKill) { lvtGuardBody(M, P); return; }
    const F = M.fighters[P.owner], top = Math.min(-60, F.y + 10);
    if (P.t < 18) P.x = F.x;
    lvtGuardBody(M, P, [P.x - 50, top, 100, -top]);
  },
  active: () => false,
});
// Cauda: varre o chão 200 para cada lado do ponto da serpente, baixo, com quique
PROJ.lvtTail = Object.assign({}, LVT_PDEF, {
  life: 26, hits: 9, rehit: 99,
  hit: { dmg: 58, stun: 30, bstun: 14, kb: [160, -560], akb: [160, -560], gb: true, stop: 8, h: 'low', fx: 'lvtTail', sfx: 'lvtTail', big: 1, chip: 4 },
  box: P => [P.x - 200, -86, 400, 86],
  init(M, P, F) { P.x = F.lvtX; P.y = 0; P.vx = 0; P.face = F.face; lvtExpose(F, 'tail', 26, P.x); },
  step(M, P) { lvtGuardBody(M, P, P.t > 4 ? [P.x - 200, -90, 400, 90] : null); },
  active: P => !P.dead && P.t > 4 && P.t <= 11,
});
// Olhar de Cima: a cabeça aparece e cospe um jato vertical fino (altura 600)
PROJ.lvtSpit = Object.assign({}, LVT_PDEF, {
  life: 26, hits: 9, rehit: 99,
  hit: { dmg: 36, stun: 24, bstun: 12, kb: [60, -760], akb: [60, -720], stop: 6, h: 'mid', fx: 'lvtSpitFx', sfx: 'lvtSpit', chip: 3 },
  box: P => [P.x - 24, -600, 48, 600],
  init(M, P, F) { P.x = F.lvtX; P.y = 0; P.vx = 0; P.face = F.face; lvtExpose(F, 'spit', 26, P.x); },
  step(M, P) { lvtGuardBody(M, P, P.t > 6 ? [P.x - 40, -120, 80, 120] : null); },
  active: P => !P.dead && P.t > 6 && P.t <= 13,
});
// a cabeça da Queda no Dorso: sobe embaixo de onde ela quicou
PROJ.lvtHead = Object.assign({}, LVT_PDEF, {
  life: 22, hits: 9, rehit: 99,
  hit: { dmg: 44, stun: 30, bstun: 13, kb: [80, -900], akb: [80, -880], stop: 7, h: 'mid', fx: 'lvtBite', sfx: 'lvtBite', big: 1, chip: 4 },
  box: P => [P.x - 55, -240, 110, 240],
  init(M, P, F) { P.x = F.lvtX; P.y = 0; P.vx = 0; P.face = F.face; lvtExpose(F, 'head', 22, P.x); },
  step(M, P) { lvtGuardBody(M, P, [P.x - 50, -220, 100, 220]); },
  active: P => !P.dead && P.t <= 7,
});
