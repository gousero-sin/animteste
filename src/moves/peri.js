// Golpes de Peri, o Cometa (dados) — a base: a lasca, o cotovelo rasante, a cabeçada de gelo, o rasante de ombro, a cauda
// que sobe, o chute tangente, a rasteira de poeira e os aéreos. Os outros ficam em peri-plus.js (direções, aéreos de ↓ e o
// combo neutro), peri-special.js (especiais, supremo e IA) e peri-combos.js (sequências).
//
// MECÂNICA DE ASSINATURA — A ÓRBITA. Tudo é estado da simulação (determinístico), com o prefixo `cmt`:
//  - ENTRAR (↓ + especial, a até 320 do oponente): Peri deixa o chão e gira EM VOLTA DO OPONENTE numa elipse. O raio
//    horizontal é a distância de entrada (entre 150 e 260), o vertical 80% disso; o centro acompanha o oponente. A posição
//    sai do ângulo (F.cmtTh), escrita no `afterState`; a entrada é suave (10 quadros), nunca um salto.
//    Por cima, a elipse passa sobre a cabeça; por baixo, ele cruza rente ao chão pela frente do oponente.
//  - KEPLER: ω = ω0 × (1 + 0.6 × cos 2θ). Rápido nos lados, perto do chão (PERIÉLIO); quase parado no alto (AFÉLIO), que é
//    onde ele é pego. Na passagem de baixo, rente ao chão, ele mantém a velocidade do periélio.
//  - FÔLEGO (F.cmtLap, 0 a 100): gasto pelo ângulo andado; uma volta e um quarto gasta tudo. No chão, fora de órbita,
//    recarrega 25 por segundo. Acabou, ele cai onde estiver. Para entrar precisa de pelo menos 30.
//  - EM ÓRBITA ele é `air` e usa os golpes aéreos, que saem pela tangente. SAIR: o ESTILINGUE (soltar o especial, se
//    segurou; ou apertar o especial de novo, se só tocou) o lança pela tangente com a velocidade que tinha, e o primeiro
//    golpe em até 40 quadros ganha de +0% (afélio) a +35% (periélio). Golpe aéreo em órbita sai pelo mesmo caminho.
//  - Levar qualquer golpe quebra a órbita (ele cai em `juggle`). Parede: se a elipse não cabe, o raio encolhe; se nem
//    assim (menos de 110), a órbita não começa (evento cmtNoRoom) — ou acaba, se o oponente for encostado nela.
'use strict';

const CMT_REACH = 320;                   // distância máxima para entrar em órbita
const CMT_RX_MIN = 150, CMT_RX_MAX = 260; // raio horizontal: a distância de entrada, presa nestes limites
const CMT_RY_K = 0.8;                    // raio vertical = 80% do horizontal
const CMT_RX_WALL = 110;                 // raio mínimo encolhido pela parede
const CMT_H0 = 34;                       // altura mínima dos pés nos lados da elipse
const CMT_TOP = 196;                     // o alto da volta (pés) nunca fica abaixo disto: passa por cima da cabeça
const CMT_W0 = 3.7;                      // ω0 (rad/s)
const CMT_KEPLER = 0.6;                  // ω = ω0 (1 + 0.6 cos 2θ)
const CMT_LAP_MAX = 100;
const CMT_LAP_K = CMT_LAP_MAX / (1.25 * TAU);  // fôlego gasto por radiano: 1,25 volta gasta tudo
const CMT_LAP_REGEN = 25;                // fôlego por segundo, no chão e fora de órbita
const CMT_LAP_MIN = 30;                  // fôlego mínimo para entrar
const CMT_IN_F = 10;                     // quadros da entrada suave
const CMT_HOLD_F = 10;                   // até aqui ele decide se o especial foi segurado ou só tocado
const CMT_SLING_T = 40, CMT_SLING_MAX = 0.35;
const CMT_FREE_ST = new Set(['idle', 'walk', 'run', 'block', 'land', 'brake']);
const CMT_HELD_ST = new Set(['hitstun', 'juggle']);

const CMT_HAND = ['sh', 'eF', 'hF'];
const CMT_FIST = ['eF', 'hF'];
const CMT_ELB = ['sh', 'eB', 'hB'];
const CMT_BOTH = [CMT_HAND, CMT_ELB];
const CMT_HEAD = ['neck', 'head'];
const CMT_SHOULDER = ['neck', 'sh', 'eF', 'hF'];
const CMT_LEG = ['kF', 'fF'];
const CMT_LEG_HIP = ['hip', 'kF', 'fF'];
const CMT_HEEL = ['kB', 'fB'];
const CMT_HEEL_HIP = ['hip', 'kB', 'fB'];
const CMT_LEGS = [CMT_LEG_HIP, CMT_HEEL_HIP];

const cmtLim = () => ARENA.half - ARENA.wallPad;

// ---------- estado ----------
function cmtInit(M, F) {
  if (F.cmtRound === M.round) return;
  F.cmtRound = M.round;
  F.cmtLap = CMT_LAP_MAX; F.cmtOrb = false; F.cmtTh = 0; F.cmtDir = 1; F.cmtRx0 = CMT_RX_MIN; F.cmtRx = CMT_RX_MIN;
  F.cmtT = 0; F.cmtHold = 0; F.cmtX0 = 0; F.cmtY0 = 0; F.cmtVx = 0; F.cmtVy = 0; F.cmtW = 0; F.cmtQ = 0;
  F.cmtSlingT = 0; F.cmtSlingK = 0; F.cmtDryT = 0; F.cmtLaps = 0; F.cmtSkimT = 0;
}
// velocidade angular (Kepler): alta nos lados, baixa no alto; na passagem de baixo, a do periélio
function cmtOmega(th) {
  return Math.sin(th) >= 0 ? CMT_W0 * (1 + CMT_KEPLER * Math.cos(2 * th)) : CMT_W0 * (1 + CMT_KEPLER);
}
// altura dos lados: elipse pequena sobe o centro, para o alto continuar por cima da cabeça
const cmtBase = ry => Math.max(CMT_H0, CMT_TOP - ry);
// ponto da elipse (pés do Peri) para o centro cx: por cima passa sobre a cabeça, por baixo rente ao chão
function cmtPathPt(cx, rx, ry, th) {
  const s = Math.sin(th), h = cmtBase(ry);
  return [cx + rx * Math.cos(th), s >= 0 ? -(h + ry * s) : -h * (1 + 0.55 * s)];
}
// o centro da volta: onde o oponente estava no fim do quadro anterior (o mesmo com o Peri no slot 0 ou no 1)
function cmtCx(O) { const h = histAt(O, 0); return h ? h.x : O.x; }
// raio que cabe entre as paredes com o centro no oponente
const cmtFitRx = (O, rx) => Math.min(rx, cmtLim() - Math.abs(cmtCx(O)) - 6);
// fração da velocidade (0 no afélio, 1 no periélio): o bônus do Estilingue
const cmtSpeedK = w => clamp((w / CMT_W0 - (1 - CMT_KEPLER)) / (2 * CMT_KEPLER), 0, 1);
// parte da volta em que ele está (para a HUD e os efeitos)
function cmtPart(F) {
  if (!F.cmtOrb) return null;
  const k = cmtSpeedK(F.cmtW);
  return k > 0.72 ? 'peri' : k < 0.3 ? 'aph' : 'mid';
}

// por que a órbita não começa agora (null = pode)
function cmtWhyNot(M, F, O) {
  if (F.cmtOrb || !O || O.hp <= 0 || M.cine) return 'busy';
  const d = Math.abs(cmtCx(O) - F.x);
  if (d > CMT_REACH) return 'far';
  if (F.cmtLap < CMT_LAP_MIN) return 'dry';
  if (cmtFitRx(O, clamp(d, CMT_RX_MIN, CMT_RX_MAX)) < CMT_RX_WALL) return 'room';
  return null;
}

function cmtEnter(M, F, O) {
  cmtInit(M, F);
  const why = cmtWhyNot(M, F, O);
  if (why) {
    if (why === 'room') emit(M, 'cmtNoRoom', F, { cx: O.x });
    else if (why === 'dry') emit(M, 'cmtDry', F, { lap: F.cmtLap });
    else if (why === 'far') emit(M, 'cmtFar', F, { d: Math.abs(O.x - F.x) });
    return false;
  }
  const dx = F.x - cmtCx(O), side = dx > 0 ? 1 : dx < 0 ? -1 : -F.face, s = statsOf(F);
  F.cmtOrb = true;
  F.cmtRx0 = clamp(Math.abs(dx), CMT_RX_MIN, CMT_RX_MAX);
  F.cmtRx = cmtFitRx(O, F.cmtRx0);
  // começa no lado em que está e sobe primeiro (passa por cima da cabeça)
  F.cmtTh = side > 0 ? 0 : Math.PI; F.cmtDir = side;
  F.cmtT = 0; F.cmtHold = 0; F.cmtX0 = F.x; F.cmtY0 = F.y; F.cmtW = cmtOmega(F.cmtTh); F.cmtLaps = 0;
  // o quarto de partida já conta o primeiro passo (senão o primeiro quadro dispara um quarto falso)
  F.cmtQ = Math.floor((F.cmtTh + F.cmtDir * 1e-4) / (Math.PI / 2));
  F.mv = null;
  go(F, 'air', 'cmtOrbit');
  F.grav = 0; F.noPush = 1; F.jumps = s.maxJumps; F.airDash = s.airDashes;
  emit(M, 'cmtOrbitIn', F, { rx: F.cmtRx, ry: F.cmtRx * CMT_RY_K, cx: cmtCx(O), side, lap: F.cmtLap });
  return true;
}

// sai da órbita levando a velocidade da tangente (o caminho continua: ele não para no ar)
function cmtRelease(M, F) {
  const s = statsOf(F), v = Math.hypot(F.cmtVx, F.cmtVy), k = v > 1350 ? 1350 / v : 1;
  F.cmtOrb = false; F.grav = 1; F.noPush = 0;
  F.vx = F.cmtVx * k; F.vy = F.cmtVy * k;
  F.jumps = Math.max(1, s.maxJumps - 1); F.airDash = 0;
}
// Estilingue: o bônus do primeiro golpe vem da velocidade na saída. Solto rente ao chão e sem subir (o periélio), o chão
// desvia a queda numa RASANTE que cruza o oponente (passa por ele, sem empurrar, por CMT_SKIM_F quadros); solto no alto
// (o afélio), sai devagar e cai: é o mergulho.
const CMT_SKIM_F = 14, CMT_SKIM_V = [900, 1350];
function cmtSling(M, F, why, O) {
  const sk = cmtSpeedK(F.cmtW), low = F.y > -130 && F.cmtVy > -200;
  cmtRelease(M, F);
  if (low && sk > 0.6) {
    // na passagem de baixo já corre de lado; descendo um dos lados, a próxima passagem é para o oponente
    const v = Math.hypot(F.vx, F.vy), under = Math.sin(F.cmtTh) < 0 && Math.abs(F.vx) > 200;
    const d = (under ? sgn(F.vx) : O ? sgn(O.x - F.x) : 0) || F.face;
    F.vx = d * clamp(v, CMT_SKIM_V[0], CMT_SKIM_V[1]); F.vy = -280;
    F.cmtSkimT = CMT_SKIM_F; F.noPush = 1;
  }
  F.cmtSlingT = CMT_SLING_T; F.cmtSlingK = Math.round(CMT_SLING_MAX * sk * 100) / 100;
  if (why !== 'move') playAnim(F, 'cmtSling');
  emit(M, 'cmtSling', F, { k: F.cmtSlingK, sk, vx: F.vx, vy: F.vy, why: why || 'sling', skim: F.cmtSkimT > 0 });
}
// cai fora da órbita sem estilingue (fôlego, parede, golpe, cinemática)
function cmtDrop(M, F, why) {
  if (!F.cmtOrb) return;
  if (why === 'tired' || why === 'wall') {
    cmtRelease(M, F);
    F.vx *= 0.3; F.vy = Math.max(0, F.vy * 0.3);
    playAnim(F, 'fall');
  } else { F.cmtOrb = false; F.grav = 1; F.noPush = 0; }
  if (why === 'tired') emit(M, 'cmtTired', F, {});
  else if (why === 'hit') emit(M, 'cmtBreak', F, {});
  else if (why === 'wall') emit(M, 'cmtNoRoom', F, { cx: F.x, during: true });
}

// ---------- passo por quadro ----------
function cmtOnTick(M, F, O) {
  cmtInit(M, F);
  if (F.cmtDryT > 0) F.cmtDryT--;
  if (F.cmtSlingT > 0) F.cmtSlingT--;
  // a rasante do Estilingue atravessa o oponente; acabou (ou pousou), volta a empurrar
  if (F.cmtSkimT > 0) {
    F.cmtSkimT--;
    if (F.st === 'air') F.noPush = 1;
    if (F.cmtSkimT === 0 || F.st !== 'air') { F.cmtSkimT = 0; if (F.st !== 'attack') F.noPush = 0; }
  }
  // fôlego: no chão e fora de órbita, recarrega
  if (!F.cmtOrb && F.y > -2) F.cmtLap = Math.min(CMT_LAP_MAX, F.cmtLap + CMT_LAP_REGEN * DT);
  cmtDryCheck(M, F, O);
  // em órbita: o especial decide a saída (segurou: soltar; só tocou: apertar de novo)
  if (F.cmtOrb && F.st === 'air') {
    const hold = held(F, IN.SPECIAL);
    if (F.cmtHold === 0 && F.cmtT >= CMT_HOLD_F) F.cmtHold = hold ? 1 : 2;
    if ((F.cmtHold === 1 && !hold) || (F.cmtHold === 2 && pressed(M, F, IN.SPECIAL, 3))) {
      consume(M, F, IN.SPECIAL | IN.DOWN);
      cmtSling(M, F, 'sling', O);
    }
  }
}
// a posição em órbita: escrita pelo ângulo, depois do estado do quadro
function cmtAfterState(M, F, O) {
  if (!F.cmtOrb) return;
  if (F.st !== 'air') { cmtDrop(M, F, 'lost'); return; }
  const s = statsOf(F), w = cmtOmega(F.cmtTh), d = w * DT;
  F.cmtW = w;
  F.cmtTh += F.cmtDir * d;
  F.cmtLap = Math.max(0, F.cmtLap - d * CMT_LAP_K);
  const rx = cmtFitRx(O, F.cmtRx0);
  if (rx < CMT_RX_WALL) { cmtDrop(M, F, 'wall'); return; }
  F.cmtRx = rx;
  const cx = cmtCx(O), p = cmtPathPt(cx, rx, rx * CMT_RY_K, F.cmtTh);
  let tx = p[0], ty = p[1];
  if (F.cmtT < CMT_IN_F) {
    const u = Ease.sine((F.cmtT + 1) / CMT_IN_F);
    tx = lerp(F.cmtX0, tx, u); ty = lerp(F.cmtY0, ty, u);
  }
  ty = Math.min(ty, -2);
  F.vx = (tx - F.x) / DT; F.vy = (ty - F.y) / DT;
  F.cmtVx = F.vx; F.cmtVy = F.vy;
  F.grav = 0; F.noPush = 1;
  F.face = sgn(cx - tx) || F.face;
  F.jumps = s.maxJumps; F.airDash = s.airDashes;
  // no alto (afélio) ele encolhe, quase parado; no resto da volta, deitado na curva
  const anim = Math.sin(F.cmtTh) > 0.82 ? 'cmtOrbitTop' : 'cmtOrbit';
  if (F.anim !== anim) playAnim(F, anim);
  // cada quarto de volta: periélio (lados), afélio (alto) e a passagem de baixo
  const q = Math.floor(F.cmtTh / (Math.PI / 2));
  if (q !== F.cmtQ) {
    const at = (F.cmtDir > 0 ? q : F.cmtQ) * Math.PI / 2;
    const c = Math.round(Math.cos(at)), sn = Math.round(Math.sin(at));
    F.cmtQ = q; F.cmtLaps += 0.25;
    emit(M, 'cmtQuarter', F, { part: sn > 0 ? 'aph' : sn < 0 ? 'low' : 'peri', side: c, laps: F.cmtLaps, lap: F.cmtLap });
  }
  F.cmtT++;
  if (F.cmtLap <= 0) cmtDrop(M, F, 'tired');
}
// o Estilingue: o primeiro golpe dele depois da saída bate mais forte conforme a velocidade
function cmtModHit(M, A, D, h, p, P) {
  if (P || !(A.cmtSlingT > 0) || !(A.cmtSlingK > 0)) return h;
  return Object.assign({}, h, { dmg: Math.round(h.dmg * (1 + A.cmtSlingK)), cmtBonus: A.cmtSlingK });
}
function cmtOnContact(M, A, D, r, h, p, P) {
  if (P || !(A.cmtSlingT > 0)) return;
  if (r === 'hit') emit(M, 'cmtSlingHit', A, { k: A.cmtSlingK, dmg: h.dmg, px: p ? p[0] : D.x, py: p ? p[1] : D.y - 100 });
  A.cmtSlingT = 0;
}
// apanhou em órbita: a órbita quebra (o motor já o pôs em juggle)
function cmtOnDefend(M, D, A, r) {
  if (D.cmtOrb && r !== 'block' && r !== 'parry' && r !== 'absorbed') cmtDrop(M, D, 'hit');
}
function cmtCanStart(M, F, id, mv) {
  cmtInit(M, F);
  // em órbita o especial é o Estilingue: o especial do ar não sai
  if (F.cmtOrb && (id === 'JS' || id === 'JSD' || id === 'JX')) return false;
  if (id === 'SD') return !cmtWhyNot(M, F, M.fighters[1 - F.slot]);
  // ↓ + especial recusado não vira Fragmento
  if (id === 'SN' && held(F, IN.DOWN)) return false;
  return true;
}
function cmtOnStart(M, F, O, id, mv) {
  cmtInit(M, F);
  // golpe aéreo em órbita: sai pela tangente, com o bônus do Estilingue
  if (F.cmtOrb && mv.air) cmtSling(M, F, 'move', O);
  else if (F.cmtOrb) cmtDrop(M, F, 'lost');
}
// a recusa: ↓ + especial longe, sem fôlego ou sem espaço
function cmtDryCheck(M, F, O) {
  if (F.cmtDryT > 0 || F.cmtOrb || M.phase !== 'fight' || !CMT_FREE_ST.has(F.st) || !held(F, IN.DOWN) || !pressed(M, F, IN.SPECIAL, 1)) return;
  const why = cmtWhyNot(M, F, O);
  if (!why || why === 'busy') return;
  F.cmtDryT = 26;
  // a recusa come o toque: soltar o ↓ logo depois não vira Fragmento
  consume(M, F, IN.SPECIAL);
  if (why === 'room') emit(M, 'cmtNoRoom', F, { cx: O.x });
  else if (why === 'dry') emit(M, 'cmtDry', F, { lap: F.cmtLap });
  else emit(M, 'cmtFar', F, { d: Math.abs(O.x - F.x) });
}
Object.assign(CHAR_DEFS.peri, {
  onTick: cmtOnTick, afterState: cmtAfterState, modHit: cmtModHit, onContact: cmtOnContact, onDefend: cmtOnDefend,
  canStart: cmtCanStart, onStart: cmtOnStart,
});

// ---------- ajudas dos roteiros ----------
// leva o Peri até (tx, ty) neste quadro, compensando a gravidade (o caminho do golpe é uma curva desenhada à mão)
function cmtGoTo(F, tx, ty) {
  const lim = cmtLim();
  tx = clamp(tx, -lim, lim); ty = Math.min(0, ty);
  F.vx = (tx - F.x) / DT;
  F.vy = (ty - F.y) / DT - statsOf(F).gravity * F.grav * DT;
}
// segura o oponente num ponto do mundo (os combos de órbita calculam a trajetória)
function cmtHoldAt(O, x, y, k, anim) {
  if (O.st === 'hitstun') { setState(O, 'juggle'); O.stunT = 12; }
  O.x = lerp(O.x, clamp(x, -cmtLim(), cmtLim()), k); O.y = Math.min(-2, lerp(O.y, y, k));
  O.vx = 0; O.vy = 0; O.grav = 1; O.noPush = 1;
  O.stunT = Math.max(O.stunT, O.sf + 8);
  if (anim && O.anim !== anim) playAnim(O, anim);
}
// pode segurar: o primeiro acerto entrou e o oponente ainda está atordoado
const cmtCanHold = (F, O) => (F.hitMask & 1) && CMT_HELD_ST.has(O.st) && O.hp > 0;
// arco em volta do oponente entre os quadros f0 e f1: do ângulo a0 ao a1 (0 = na frente dele do lado do Peri, π/2 = em
// cima, π = atrás), raio rx e altura ry; `side` é o lado em que o Peri começou (fixado no f0)
function cmtArc(M, F, O, f, f0, f1, a0, a1, rx, ry, ease) {
  if (f < f0 || f > f1) return false;
  if (f === f0) F.cmtArcSide = sgn(F.x - O.x) || -F.face;
  const u = (Ease[ease || 'sine'])((f - f0 + 1) / (f1 - f0 + 1)), a = lerp(a0, a1, u), side = F.cmtArcSide || -F.face;
  const tx = O.x + side * Math.cos(a) * rx, ty = -Math.max(0, Math.sin(a)) * ry;
  cmtGoTo(F, tx, ty);
  F.noPush = 1;
  const fx = sgn(O.x - tx);
  if (fx && Math.abs(O.x - tx) > 10) F.face = fx;
  return true;
}

// ---------- poses de base ----------
Object.assign(CHAR_DEFS.peri.poses, cmtPoses({
  // lasca: a mão recolhe no peito e sai em arco por fora, uma lasca de gelo entre os dedos
  cmtJabW: { hip: [-6, -72], ln: 8, hd: -6, hF: [8, 8], hB: [22, -10], fF: [32, 0], fB: [-38, -2] },
  cmtJab: { hip: [16, -68], ln: 26, hd: -12, hF: [60, -12], hB: [-26, 14], fF: [52, 0], fB: [-34, -4], glow: 0.4 },
  cmtJabEnd: { hip: [12, -70], ln: 22, hd: -10, hF: [46, -2], hB: [-22, 16], fF: [50, 0], fB: [-34, -2] },
  // cotovelo rasante: gira baixo e o cotovelo de trás passa rente ao queixo
  cmtElbowW: { hip: [-8, -70], ln: 6, hd: -4, hF: [24, 10], hB: [-14, -24], fF: [34, 0], fB: [-38, 0] },
  cmtElbow: { hip: [18, -64], ln: 32, hd: -14, hF: [-4, 20], hB: [50, -14], fF: [56, 0], fB: [-36, -4] },
  cmtElbowEnd: { hip: [20, -62], ln: 34, hd: -12, hF: [0, 24], hB: [42, 0], fF: [58, 0], fB: [-36, -2] },
  // cabeçada de gelo: o núcleo vai para trás, longe e devagar; volta de uma vez
  cmtHeadW: { hip: [-14, -76], ln: -18, hd: 18, hF: [18, -30], hB: [12, -26], fF: [30, 0], fB: [-40, 0], glow: 0.5 },
  cmtHead: { hip: [24, -64], ln: 52, hd: -26, hF: [44, 10], hB: [36, 16], fF: [60, 0], fB: [-38, -6], glow: 1 },
  cmtHeadEnd: { hip: [18, -62], ln: 40, hd: -8, hF: [40, 24], hB: [26, 26], fF: [58, 0], fB: [-40, 0], glow: 0.3 },
  // rasante de ombro: abaixa como quem larga e atravessa de ombro
  cmtShoulderW: { hip: [-18, -60], ln: 22, hd: -10, hF: [12, 20], hB: [-36, 6], fF: [26, 0], fB: [-56, 0], glow: 0.3 },
  cmtShoulder: { hip: [34, -60], ln: 40, hd: -18, hF: [24, 18], hB: [-40, 12], fF: [80, 0], fB: [-30, -12], glow: 0.8 },
  cmtShoulderEnd: { hip: [24, -64], ln: 30, hd: -14, hF: [40, 4], hB: [-30, 14], fF: [70, 0], fB: [-36, 0] },
  // cauda que sobe: agacha rente ao chão e sobe em arco, joelho e mão juntos (a cauda de poeira vem atrás)
  cmtLiftW: { hip: [-4, -50], ln: 34, hd: -10, hF: [30, 40], hB: [-30, 24], fF: [40, 0], fB: [-40, 0] },
  cmtLift: { hip: [10, -92], ln: -8, hd: -20, hF: [44, -44], hB: [-30, -20], fF: [26, -36], fB: [-20, 0], glow: 1 },
  cmtLiftTop: { hip: [6, -96], ln: -14, hd: -24, hF: [28, -56], hB: [-34, -28], fF: [16, -44], fB: [-20, -6] },
  // chute tangente: a perna passa em arco por fora e encontra o alvo de lado
  cmtKickW: { hip: [-6, -84], ln: -4, hd: -6, hF: [30, -10], hB: [-30, 4], fF: [30, -46], fB: [-20, 0] },
  cmtKick: { hip: [-6, -82], ln: -22, hd: -2, hF: [16, 4], hB: [-38, -4], fF: [88, -60], fB: [-22, 0], glow: 0.3 },
  cmtKickEnd: { hip: [4, -80], ln: -8, hd: -6, hF: [24, -2], hB: [-34, 6], fF: [60, -26], fB: [-22, 0] },
  // rasteira de poeira: deita de lado com a mão no chão e a perna varre
  cmtSweepW: { hip: [-6, -54], ln: 26, hd: -8, hF: [36, 28], hB: [-18, 24], fF: [36, 0], fB: [-40, 0] },
  cmtSweep: { hip: [6, -36], ln: 42, hd: -12, hF: [30, 50], hB: [-30, 16], fF: [100, -4], fB: [-30, 0] },
  // no ar
  cmtAirJabW: { hip: [0, -90], ln: 8, hd: -6, hF: [8, 6], hB: [-24, 6], fF: [22, -40], fB: [-10, -22] },
  cmtAirJab: { hip: [0, -88], ln: 24, hd: -12, hF: [60, 6], hB: [-30, 12], fF: [26, -38], fB: [-14, -14], glow: 0.4 },
  cmtAirKickW: { hip: [0, -90], ln: 10, hd: -4, hF: [28, -14], hB: [-30, 4], fF: [14, -54], fB: [-10, -30] },
  cmtAirKick: { hip: [0, -88], ln: -24, hd: 2, hF: [20, -6], hB: [-38, 6], fF: [84, -24], fB: [-12, -36] },
  cmtAirHeadW: { hip: [0, -92], ln: -24, hd: 20, hF: [26, -44], hB: [6, -40], fF: [20, -36], fB: [-14, -22], glow: 0.6 },
  cmtAirHead: { hip: [0, -88], ln: 64, hd: -20, hF: [30, 30], hB: [16, 36], fF: [-30, -50], fB: [-44, -36], glow: 1 },
}));

MOVES.peri = {
  L1: {
    name: 'Lasca', s: 5, a: 3, r: 11,
    anim: [[0, 'ready'], [3, 'cmtJabW', 'o'], [5, { p: 'cmtJab', gh: 0.4 }, 'snap'], [8, 'cmtJab'], [12, 'cmtJabEnd', 'o'], [19, 'ready', 'sine']],
    vel: [[0, 0], [3, 230], [6, 0]],
    hits: [{ f: 5, n: 3, seg: CMT_HAND, pad: 19, dmg: 32, stun: 18, bstun: 11, kb: [200, 0], stop: 4, h: 'high', fx: 'cmtChip', sfx: 'cmtTap' }],
    ev: [[5, 'cmtChipFx']],
    cancel: ['L2', 'K', 'HF', 'HU', 'S', 'X'], cw: [5, 15],
  },
  L2: {
    name: 'Cotovelo Rasante', s: 6, a: 3, r: 13,
    anim: [[0, 'cmtJab'], [3, { p: 'cmtElbowW', gh: 0.2 }, 'o'], [6, { p: 'cmtElbow', gh: 0.6 }, 'snap'], [9, 'cmtElbow'], [14, 'cmtElbowEnd', 'o'], [22, 'ready', 'sine']],
    vel: [[0, 0], [3, 250], [7, 0]],
    hits: [{ f: 6, n: 3, seg: CMT_ELB, pad: 20, dmg: 34, stun: 21, bstun: 12, kb: [230, 0], stop: 5, h: 'mid', fx: 'cmtChip', sfx: 'cmtTap' }],
    ev: [[6, 'cmtArcFx']],
    cancel: ['H', 'HF', 'HU', 'K', 'S', 'X'], cw: [6, 17],
  },
  // o núcleo vai longe para trás e volta de uma vez (o tempo de Kepler: devagar longe, rápido perto)
  H: {
    name: 'Cabeçada de Gelo', s: 13, a: 4, r: 21,
    anim: [[0, 'ready'], [7, { p: 'cmtHeadW', gh: 0.1 }, 'o'], [11, { p: 'cmtHeadW', hip: [-16, -78], hd: 22 }, 'sine'], [13, { p: 'cmtHead', gh: 1 }, 'snap'], [17, 'cmtHead'], [26, 'cmtHeadEnd', 'o'], [38, 'ready', 'sine']],
    vel: [[0, 0], [10, -60], [12, 420], [16, 120], [19, 0]],
    hits: [{ f: 13, n: 4, seg: [CMT_HEAD, CMT_HAND], pad: 24, dmg: 70, stun: 26, bstun: 17, kb: [420, 0], stop: 9, h: 'high', fx: 'cmtIce', sfx: 'cmtIce', big: 1 }],
    ev: [[7, 'cmtGlowFx'], [13, 'cmtHeadFx']],
    cancel: ['S', 'X'], cw: [13, 30],
  },
  HF: {
    name: 'Rasante de Ombro', s: 13, a: 6, r: 20,
    anim: [[0, 'ready'], [8, { p: 'cmtShoulderW', gh: 0.2 }, 'o'], [11, { p: 'cmtShoulderW', hip: [-22, -58] }], [13, { p: 'cmtShoulder', gh: 1 }, 'snap'], [19, 'cmtShoulder'], [27, 'cmtShoulderEnd', 'o'], [39, 'ready', 'sine']],
    vel: [[0, 0], [10, 0], [12, 820], [18, 420], [22, 0]],
    hits: [{ f: 13, n: 6, seg: CMT_SHOULDER, pad: 24, dmg: 72, stun: 28, bstun: 16, kb: [880, -150], stop: 9, wb: true, h: 'mid', fx: 'cmtDust', sfx: 'cmtPass', big: 1, chip: 4 }],
    ev: [[11, 'cmtRunStart'], [13, 'cmtPassFx']],
    cancel: ['S', 'X'], cw: [13, 29],
  },
  // a cauda de poeira sobe atrás do joelho: lança
  HU: {
    name: 'Cauda que Sobe', s: 10, a: 5, r: 21,
    anim: [[0, 'ready'], [5, { p: 'cmtLiftW', gh: 0.2 }, 'o'], [10, { p: 'cmtLift', gh: 0.9 }, 'snap'], [13, 'cmtLiftTop'], [16, { p: 'cmtLiftTop', gh: 0.3 }], [26, { p: 'cmtFall', gh: 0 }, 'o'], [36, 'ready', 'sine']],
    vel: [[0, 0], [5, 180], [10, 0]],
    hits: [{ f: 10, n: 5, seg: [CMT_HAND, CMT_LEG_HIP], pad: 24, dmg: 58, stun: 34, bstun: 14, kb: [50, -1080], stop: 7, h: 'mid', fx: 'cmtDust', sfx: 'cmtDust', big: 1, jp: 0 }],
    ev: [[5, 'cmtFloorTouch'], [10, 'cmtTailUpFx']],
    jc: true, cancel: ['S', 'X'], cw: [10, 26],
  },
  K: {
    name: 'Chute Tangente', s: 7, a: 4, r: 14,
    anim: [[0, 'ready'], [4, 'cmtKickW', 'o'], [7, { p: 'cmtKick', gh: 0.5 }, 'snap'], [11, 'cmtKick'], [16, { p: 'cmtKickEnd', gh: 0 }, 'o'], [25, 'ready', 'sine']],
    vel: [[0, 0], [5, 140], [8, 0]],
    hits: [{ f: 7, n: 4, seg: CMT_LEG, pad: 20, dmg: 50, stun: 18, bstun: 13, kb: [380, 0], stop: 6, h: 'mid', fx: 'cmtKick', sfx: 'cmtWhoosh' }],
    ev: [[7, 'cmtFootArc']],
    cancel: ['H', 'HF', 'HU', 'S', 'X'], cw: [7, 19],
  },
  KD: {
    name: 'Rasteira de Poeira', s: 8, a: 5, r: 17,
    anim: [[0, 'ready'], [4, 'cmtSweepW', 'o'], [8, { p: 'cmtSweep', gh: 0.6 }, 'snap'], [13, 'cmtSweep'], [21, 'cmtSweepW', 'o'], [30, 'ready', 'sine']],
    vel: [[0, 0], [4, 160], [9, 0]],
    hits: [{ f: 8, n: 5, seg: CMT_LEG, pad: 20, dmg: 50, stun: 20, bstun: 12, kb: [190, 0], kd: true, stop: 6, h: 'low', fx: 'cmtDust', sfx: 'cmtDust' }],
    ev: [[8, 'cmtSweepFx']],
    cancel: ['S', 'X'], cw: [8, 21],
  },
  JL: {
    name: 'Lasca no Ar', s: 5, a: 4, r: 11, air: true, landLag: 4,
    anim: [[0, 'cmtFall'], [3, 'cmtAirJabW', 'o'], [5, { p: 'cmtAirJab', gh: 0.6 }, 'snap'], [9, { p: 'cmtAirJab', gh: 0.3 }], [20, { p: 'cmtFall', gh: 0 }, 'sine']],
    hits: [{ f: 5, n: 4, seg: CMT_HAND, pad: 22, dmg: 36, stun: 18, kb: [220, -180], akb: [200, -340], stop: 4, h: 'high', fx: 'cmtChip', sfx: 'cmtTap' }],
    ev: [[5, 'cmtChipFx']],
    cancel: ['JK', 'JH', 'JS'], cw: [5, 16],
  },
  JK: {
    name: 'Pé Tangente', s: 6, a: 6, r: 11, air: true, landLag: 5,
    anim: [[0, 'cmtFall'], [3, 'cmtAirKickW', 'o'], [6, { p: 'cmtAirKick', gh: 0.7 }, 'snap'], [12, { p: 'cmtAirKick', gh: 0.3 }], [23, { p: 'cmtFall', gh: 0 }, 'sine']],
    hits: [{ f: 6, n: 6, seg: CMT_LEG_HIP, pad: 22, dmg: 44, stun: 20, kb: [320, -120], akb: [300, -320], stop: 5, h: 'high', fx: 'cmtKick', sfx: 'cmtWhoosh' }],
    ev: [[6, 'cmtFootArc']],
    cancel: ['JH', 'JS'], cw: [6, 18],
  },
  // de cima, a cabeça de gelo desce primeiro
  JH: {
    name: 'Cabeçada de Cima', s: 8, a: 8, r: 13, air: true, landLag: 9,
    anim: [[0, 'cmtFall'], [4, { p: 'cmtAirHeadW', gh: 0.2 }, 'o'], [8, { p: 'cmtAirHead', gh: 0.9 }, 'snap'], [16, { p: 'cmtAirHead', gh: 0.4 }], [29, { p: 'cmtFall', gh: 0 }, 'sine']],
    impulse: [[8, 900, 160]],
    hits: [{ f: 8, n: 8, seg: [CMT_HEAD, CMT_BOTH[0]], pad: 26, dmg: 62, stun: 22, kb: [260, -220], akb: [180, 900], gb: true, stop: 8, h: 'high', fx: 'cmtIce', sfx: 'cmtIce', big: 1 }],
    ev: [[4, 'cmtGlowFx'], [8, 'cmtHeadFx']],
  },
};
