// Golpes da Nauta (dados) — a base: a luva curta, o antebraço, o soco de traje, o ombro de traje, a capacetada, a bota reta e
// a rasteira de ímã, e os aéreos. Os outros ficam em nauta-plus.js (direções, aéreos ↓ e o combo neutro), nauta-special.js
// (especiais, supremo e IA) e nauta-combos.js (sequências).
//
// MECÂNICA DE ASSINATURA — AÇÃO E REAÇÃO. Tudo é estado da simulação (determinístico):
//  - BOTAS TRAVADAS (o padrão): ela é uma lutadora normal, de passo lento e pulo baixo. Os golpes não têm recuo.
//  - À DERIVA (↓ + especial): crava a âncora no chão onde está (F.nauAnchor) e flutua. A gravidade dela cai a 12%, o arrasto
//    é baixo, há um teto em y = −420 e ela quica macio no chão e nas paredes. A DIREÇÃO DO CONTROLE NÃO A MOVE.
//  - RECUO: à deriva, todo golpe a empurra para o lado contrário da linha do ombro à luva (ou do quadril à bota) no primeiro
//    quadro ativo: leve 180 u/s, chute 260, pesado 420. É assim que ela anda.
//  - COMBUSTÍVEL (F.nauFuel, 0 a 100): travada no chão recarrega 14 por segundo. Gastam: Jato em Oito Direções 12, o sopro do
//    pulo duplo 8, Jato de Manobra 10, Empurrão de Reação 15, Decolagem 10. Sem combustível o golpe não sai (a recusa aparece)
//    e ela só se move pelo recuo, descendo devagar.
//  - CABO (520): da mochila até a âncora. Esticado, não deixa passar: ela balança como pêndulo. Prende só ela.
//  - VOLTA AO CHÃO: Botas Primeiro (no ar, ↓ + especial), Recolher o Cabo (à deriva, ← + especial), ou um golpe pesado levado
//    (as botas travam e ela cai com o peso normal).
'use strict';

const NAU_FUEL_MAX = 100;
const NAU_FUEL_REGEN = 14;          // por segundo, travada no chão
const NAU_GRAV = 0.12;              // gravidade à deriva
const NAU_DRAG = 0.1;               // perda de velocidade por segundo à deriva
const NAU_CEIL = -420;              // teto da deriva (pés)
const NAU_CABLE = 520;              // comprimento do cabo
const NAU_PACK = 100;               // o cabo sai da mochila, a esta altura do pé
const NAU_BOUNCE = 230;             // quique no chão à deriva
const NAU_PUFF = 8, NAU_PUFF_V = 360;
const NAU_RECOIL = { L: 180, K: 260, H: 420 };
const NAU_HEAVY_HIT = 60;           // dano de uma vez que trava as botas
const NAU_GROUND_FREE = new Set(['idle', 'walk', 'run', 'land', 'brake', 'dash', 'backdash', 'prejump', 'block']);
const NAU_HELD_ST = new Set(['hitstun', 'juggle']);

const NAU_ARM = ['sh', 'eF', 'hF'];
const NAU_FIST = ['eF', 'hF'];
const NAU_BACK = ['sh', 'eB', 'hB'];
const NAU_BOTH = [NAU_ARM, NAU_BACK];
const NAU_SHOULDER = ['neck', 'sh', 'eF', 'hF'];
const NAU_HEAD = ['neck', 'head'];
const NAU_LEG = ['kF', 'fF'];
const NAU_LEG_HIP = ['hip', 'kF', 'fF'];
const NAU_HEEL = ['kB', 'fB'];
const NAU_HEEL_HIP = ['hip', 'kB', 'fB'];
const NAU_FEET = [NAU_LEG, NAU_HEEL];

const nauLim = () => ARENA.half - ARENA.wallPad;

// ---------- estado ----------
// round novo: createFighter não conhece estes campos
function nauInit(M, F) {
  if (F.nauRound === M.round) return;
  F.nauRound = M.round;
  F.nauFuel = NAU_FUEL_MAX; F.nauDrift = false; F.nauAnchor = 0; F.nauTaut = false; F.nauDryT = 0;
  F.nauVx = 0; F.nauVy = 0; F.nauJ = 0; F.nauSt = F.st; F.nauHp = F.hp; F.nauRecoilAt = -1; F.nauJet = null;
  F.nauReel = null; F.nauHdDrift = false; F.nauArc = null; F.nauBumpT = 0; F.nauJsBits = 0; F.nauJsAt = -1;
}
const nauFuelOf = F => (F && F.nauFuel !== undefined ? F.nauFuel : NAU_FUEL_MAX);
// distância da mochila até a âncora
function nauCableLen(F) { return Math.hypot(F.x - F.nauAnchor, F.y - NAU_PACK); }

function nauSpend(M, F, n, why) {
  F.nauFuel = Math.max(0, F.nauFuel - n);
  emit(M, 'nauFuel', F, { n, fuel: F.nauFuel, why });
}
// solta as botas: crava a âncora onde está e sobe
function nauRelease(M, F, vy) {
  const lim = nauLim();
  F.nauDrift = true; F.nauAnchor = clamp(F.x, -lim, lim); F.nauTaut = false;
  if (vy !== undefined) F.vy = vy;
  emit(M, 'nauUnlock', F, { ax: F.nauAnchor });
}
// trava as botas: a âncora volta para o cinto
function nauLock(M, F, why) {
  if (!F.nauDrift) return;
  F.nauDrift = false; F.nauTaut = false; F.nauReel = null;
  emit(M, 'nauLock', F, { why, ax: F.nauAnchor });
}

// recuo de um golpe: o tipo vem do comando (leve, chute, pesado); a direção é a da linha do ombro à luva (ou do quadril à
// bota, ou do centro da caixa) no primeiro quadro ativo, calculada uma vez por golpe
const NAU_RECOIL_DIR = {};
function nauRecoilKind(id) {
  if (/^J?S|^J?X/.test(id)) return 0;
  if (id.includes('H')) return NAU_RECOIL.H;
  if (id.includes('K')) return NAU_RECOIL.K;
  if (id.includes('L')) return NAU_RECOIL.L;
  return 0;
}
function nauRecoilDir(F, id, mv) {
  if (NAU_RECOIL_DIR[id]) return NAU_RECOIL_DIR[id];
  const C = charOf(F), h = mv.hits && mv.hits[0];
  let v = [1, 0];
  if (h && h.box) v = [h.box[0] + h.box[2] / 2, h.box[1] + h.box[3] / 2 + NAU_PACK];
  else if (h && h.seg) {
    const S = sampleSkel(C, C.anims['mv.' + id], h.f || mv.s);
    const seg = Array.isArray(h.seg[0]) ? h.seg[0] : h.seg, j = seg[seg.length - 1];
    const base = j[0] === 'f' || j[0] === 'k' ? 'hip' : 'sh';
    if (S[j] && S[base]) v = [S[j][0] - S[base][0], S[j][1] - S[base][1]];
  }
  const d = Math.hypot(v[0], v[1]) || 1;
  return (NAU_RECOIL_DIR[id] = [v[0] / d, v[1] / d]);
}

// ---------- passo por quadro ----------
function nauOnTick(M, F, O) {
  nauInit(M, F);
  const s = statsOf(F);
  if (F.nauDryT > 0) F.nauDryT--;
  if (F.nauBumpT > 0) F.nauBumpT--;
  nauDryCheck(M, F);
  // travada no chão: o combustível volta
  if (!F.nauDrift && F.y > -1 && F.nauFuel < NAU_FUEL_MAX) F.nauFuel = Math.min(NAU_FUEL_MAX, F.nauFuel + NAU_FUEL_REGEN * DT);
  // travada: passo lento e pesado (o pulo baixo está nos atributos)
  if (F.nauDrift) {
    // golpe pesado levado: as botas travam e ela cai com o peso normal
    if (F.nauHp - F.hp >= NAU_HEAVY_HIT) nauLock(M, F, 'hit');
    // round decidido (KO ou tempo): as botas travam e ela desce; o motor só dá a pose de vitória a quem está no chão
    else if (M.phase !== 'fight' && F.st !== 'cine' && F.st !== 'cineVictim') nauLock(M, F, 'end');
  }
  if (F.nauDrift) {
    if (F.y > -1) {
      if (NAU_GROUND_FREE.has(F.st)) { go(F, 'air', 'fall'); F.y = -1; F.vy = -NAU_BOUNCE; }
      else if (F.st !== 'attack' && F.st !== 'air' && F.st !== 'cine') nauLock(M, F, 'ground');
    }
  }
  if (F.nauDrift) {
    // sem parede para agarrar nem pular, sem dash no ar; o sopro (pulo duplo) só com combustível
    F.wall = 0;
    F.airDash = s.airDashes;
    F.jumps = F.nauFuel >= NAU_PUFF ? Math.min(F.jumps, s.maxJumps - 1) : s.maxJumps;
    // à deriva, ← + especial é Recolher o Cabo, ↓ + pesado é o Martelo de Inércia e o supremo sai do ar (golpes de chão que ela dá no ar)
    if (F.st === 'air' && M.phase === 'fight') {
      const d = held(F, IN.DOWN);
      // vale a direção do toque; o toque feito durante o golpe anterior (que o jato recusou) fica na fila até ele acabar
      const p = pressedAt(M, F, IN.SPECIAL, F.nauSt === 'attack' ? 30 : 4);
      if (canSupreme(F) && pressed(M, F, IN.SUPER, 4)) startMove(M, F, 'X', IN.SUPER);
      else if (p && relDirAt(F, p.k) === 'B' && !(F.cd.SB > 0)) startMove(M, F, 'SB', IN.SPECIAL, p.k);
      else if (d && pressed(M, F, IN.HEAVY, 4)) startMove(M, F, 'HD', IN.HEAVY);
    }
  }
  F.nauVx = F.vx; F.nauVy = F.vy; F.nauJ = F.jumps; F.nauSt = F.st; F.nauHp = F.hp;
}

function nauAfterState(M, F, O) {
  if (!F.nauDrift || F.st === 'cine' || F.st === 'cineVictim' || F.st === 'grabbed') return;
  const s = statsOf(F), mv = F.st === 'attack' ? moveOf(F) : null;
  const free = F.st === 'air' || F.st === 'airRecover' || (F.st === 'attack' && mv);
  if (F.st === 'air' && F.nauSt === 'air') {
    // a direção do controle não a move: desfaz a aceleração do ar
    F.vx = F.nauVx;
    if (F.jumps > F.nauJ) {
      // o pulo duplo à deriva é um sopro curto do jato das costas
      F.vy = -NAU_PUFF_V;
      nauSpend(M, F, NAU_PUFF, 'puff');
      emit(M, 'nauPuff', F, { dx: 0, dy: -1 });
    }
  }
  if (mv && !mv.air && F.mv !== 'SB') F.vx = F.nauVx;          // golpe de chão dado no ar: nada de atrito
  // recuo: no primeiro quadro ativo, para o lado contrário do golpe
  if (mv && F.mf === mv.s && F.nauRecoilAt !== F.mvAt) {
    const k = nauRecoilKind(F.mv);
    if (k) {
      const d = nauRecoilDir(F, F.mv, mv);
      F.vx -= d[0] * F.face * k; F.vy -= d[1] * k;
      F.nauRecoilAt = F.mvAt;
      emit(M, 'nauRecoil', F, { v: k, dx: -d[0] * F.face, dy: -d[1] });
    }
  }
  if (F.nauReel) { nauReelStep(M, F, O); return; }
  if (!free) { nauCable(M, F, 0); return; }
  // arrasto baixo e gravidade a 12%
  const drag = 1 - NAU_DRAG * DT;
  F.vx *= drag; F.vy *= drag;
  const g = s.gravity * F.grav * DT;
  F.vy -= (1 - NAU_GRAV) * g;
  const vyI = Math.min(s.fallMax, F.vy + g), lim = nauLim();
  // chão e teto: quique macio
  if (F.y + vyI * DT >= -1 && vyI > 0) {
    F.vy = -Math.max(F.nauFuel > 0 ? NAU_BOUNCE : NAU_BOUNCE * 0.6, vyI * 0.5) - g;
    nauBump(M, F, 'floor');
  } else if (F.y + vyI * DT < NAU_CEIL && vyI < 0) {
    F.vy = Math.abs(vyI) * 0.3 - g;
    nauBump(M, F, 'ceil');
  }
  // paredes: quique macio
  if (Math.abs(F.x + F.vx * DT) > lim - 1 && F.vx * sgn(F.x) > 0) {
    F.vx = -F.vx * 0.6;
    nauBump(M, F, 'wall');
  }
  nauCable(M, F, g);
}
function nauBump(M, F, side) {
  if (F.nauBumpT > 0) return;
  F.nauBumpT = 8;
  emit(M, 'nauBump', F, { side });
}
// o cabo: esticado, tira a velocidade que sai do círculo (pêndulo) e não deixa passar
function nauCable(M, F, g) {
  const ax = F.nauAnchor, vy = F.vy + g;
  const px = F.x + F.vx * DT - ax, py = F.y - NAU_PACK + vy * DT;
  const d = Math.hypot(px, py);
  if (d <= NAU_CABLE - 2) { F.nauTaut = false; return; }
  const nx = px / d, ny = py / d, vr = F.vx * nx + vy * ny;
  if (vr > 0) { F.vx -= vr * nx * 1.05; F.vy -= vr * ny * 1.05; }
  const cd = Math.hypot(F.x - ax, F.y - NAU_PACK);
  if (cd > NAU_CABLE) { F.x = ax + (F.x - ax) / cd * NAU_CABLE; F.y = Math.min(-1, NAU_PACK + (F.y - NAU_PACK) / cd * NAU_CABLE); }
  if (!F.nauTaut) { F.nauTaut = true; emit(M, 'nauTaut', F, { ax, len: NAU_CABLE }); }
}
// recolher o cabo: volta em linha reta até a âncora; no fim, as botas travam
function nauReelStep(M, F) {
  const R = F.nauReel, g = statsOf(F).gravity * F.grav * DT;
  const dx = R.ax - F.x, dy = -F.y, d = Math.hypot(dx, dy);
  if (d < 26 || F.mf >= R.end) {
    F.vx = 0; F.vy = 900 - g; F.nauReel = null;
    nauLock(M, F, 'reel');
    return;
  }
  const v = Math.min(R.v, d / DT);
  F.vx = dx / d * v; F.vy = dy / d * v - g;
}

// golpe com combustível: sem o bastante, não sai
function nauCanStart(M, F, id, mv) {
  nauInit(M, F);
  if (mv.fuel && F.nauFuel < mv.fuel) return false;
  // à deriva, ↓ na diagonal com especial é jato (não Botas Primeiro)
  if (id === 'JSD' && F.nauDrift && (held(F, IN.LEFT) || held(F, IN.RIGHT))) return false;
  if (id === 'JS') {
    // a direção do jato é a do toque (guardada para o onStart: o toque já foi gasto quando ele roda)
    const p = pressedAt(M, F, IN.SPECIAL, 30);
    F.nauJsBits = p ? inAt(F, p.k) : inAt(F, 0); F.nauJsAt = M.frame;
    // à deriva, ← + especial é Recolher o Cabo: o jato não come esse toque
    if (F.nauDrift && p && relDirAt(F, p.k) === 'B' && !(F.cd.SB > 0)) return false;
  }
  return true;
}
function nauOnStart(M, F, O, id, mv) {
  nauInit(M, F);
  if (mv.fuel) nauSpend(M, F, mv.fuel, id);
  F.nauHdDrift = id === 'HD' && F.nauDrift;
  if (id === 'JSD') nauLock(M, F, 'boots');
  if (id === 'JS') {
    // a direção segurada no toque: o gás sai para lá e ela vai para o lado contrário
    const bits = F.nauJsAt === M.frame ? F.nauJsBits : inAt(F, 0);
    const fw = bits & fwdBit(F) ? 1 : bits & backBit(F) ? -1 : 0, up = bits & IN.UP ? -1 : bits & IN.DOWN ? 1 : 0;
    const dx = fw || up ? fw : 1, dd = Math.hypot(dx, up) || 1;
    F.nauJet = [dx / dd, up / dd];
  }
}
// a recusa: especial que pede combustível sem combustível no tanque
function nauNeed(F) {
  const air = F.y < -2, f = held(F, fwdBit(F)), b = held(F, backBit(F)), d = held(F, IN.DOWN), u = held(F, IN.UP);
  if (air) {
    if (d && !(F.nauDrift && (f || b))) return 0;
    if (F.nauDrift && b && !u && !d) return 0;
    return MOVES.nauta.JS.fuel;
  }
  if (d || b) return 0;
  return f ? MOVES.nauta.SF.fuel : u ? MOVES.nauta.SU.fuel : MOVES.nauta.SN.fuel;
}
function nauDryCheck(M, F) {
  if (F.nauDryT > 0 || M.phase !== 'fight') return;
  const free = NAU_GROUND_FREE.has(F.st) || F.st === 'air';
  if (!free) return;
  let need = 0;
  if (pressed(M, F, IN.SPECIAL, 1)) need = nauNeed(F);
  else if (F.nauDrift && F.st === 'air' && pressed(M, F, IN.UP | IN.JUMP, 1)) need = NAU_PUFF;
  if (need && F.nauFuel < need) {
    F.nauDryT = 26;
    emit(M, 'nauDry', F, { need, have: Math.floor(F.nauFuel) });
  }
}
Object.assign(CHAR_DEFS.nauta, { onTick: nauOnTick, afterState: nauAfterState, canStart: nauCanStart, onStart: nauOnStart });

// segura o oponente num ponto do mundo (os combos de cabo calculam a trajetória)
function nauHoldAt(O, x, y, k, anim) {
  if (O.st === 'hitstun' && y < -4) { setState(O, 'juggle'); O.stunT = 12; }
  O.x = lerp(O.x, clamp(x, -nauLim(), nauLim()), k); O.y = Math.min(O.st === 'juggle' ? -2 : 0, lerp(O.y, y, k));
  O.vx = 0; O.vy = 0; O.grav = 1; O.noPush = 1;
  O.stunT = Math.max(O.stunT, O.sf + 8);
  if (anim && O.anim !== anim) playAnim(O, anim);
}
// segura o oponente na frente dela entre f0 e f1, se o primeiro acerto entrou
function nauHold(M, F, O, f, f0, f1, dx, dy, k, anim) {
  if (f < f0 || f > f1 || !(F.hitMask & 1) || !NAU_HELD_ST.has(O.st) || O.hp <= 0) return false;
  nauHoldAt(O, F.x + F.face * dx, dy, k, anim);
  if (f === f1) O.noPush = 0;
  return true;
}

// ---------- poses de base ----------
Object.assign(CHAR_DEFS.nauta.poses, nauPoses({
  // luva curta: a luva recolhe no peito e sai reta; o ombro vai atrás
  nauJabW: { hip: [-10, -66], ln: -4, hd: 6, hF: [12, 4], hB: [-24, -2], fF: [38, 0], fB: [-42, 0], aux: 1 },
  nauJab: { hip: [12, -60], ln: 18, hd: -2, hF: [62, -12], hB: [-20, 14], fF: [58, 0], fB: [-44, 0], aux: 1 },
  nauJabEnd: { hip: [8, -61], ln: 14, hd: 2, hF: [48, -2], hB: [-20, 16], fF: [56, 0], fB: [-44, 0], aux: 1 },
  // antebraço: gira o quadril e o antebraço de trás entra de lado
  nauForeW: { hip: [-8, -66], ln: -8, hd: 6, hF: [22, 8], hB: [-8, -28], fF: [40, 0], fB: [-42, 0], aux: 1, nk: 1 },
  nauFore: { hip: [16, -58], ln: 24, hd: 0, hF: [-6, 18], hB: [56, -14], fF: [60, 0], fB: [-44, 0], aux: 1, nk: 1 },
  nauForeEnd: { hip: [12, -57], ln: 24, hd: 4, hF: [0, 22], hB: [46, -2], fF: [60, 0], fB: [-46, 0], aux: 1, nk: 1 },
  // soco de traje: o traje inteiro gira; a luva vai lá atrás e vem com o corpo
  nauPunchW: { hip: [-16, -64], ln: -14, hd: 10, hF: [-22, -4], hB: [26, -18], fF: [34, 0], fB: [-48, 0], aux: 1, nk: 0 },
  nauPunch: { hip: [22, -54], ln: 34, hd: -2, hF: [62, -12], hB: [-34, 18], fF: [70, 0], fB: [-48, 0], aux: 1, nk: 1 },
  nauPunchEnd: { hip: [18, -52], ln: 32, hd: 6, hF: [52, 6], hB: [-30, 22], fF: [68, 0], fB: [-48, 0], aux: 1, nk: 1 },
  // ombro de traje: recua o peso e entra de ombro, a mochila empurra
  nauShoulderW: { hip: [-18, -58], ln: -8, hd: 8, hF: [14, 14], hB: [-30, -2], fF: [34, 0], fB: [-54, 0], aux: 1, nk: 1 },
  nauShoulder: { hip: [30, -58], ln: 34, hd: -6, hF: [22, 16], hB: [-32, 14], fF: [76, 0], fB: [-46, 0], aux: 1, nk: 1 },
  nauShoulderEnd: { hip: [22, -62], ln: 22, hd: 0, hF: [38, 8], hB: [-26, 14], fF: [68, 0], fB: [-46, 0], aux: 0, nk: 1 },
  // capacetada: agacha fundo, a bota da frente dá um passo longo e ela sobe com o capacete e o antebraço na frente
  nauHeadW: { hip: [-4, -46], ln: 30, hd: 22, hF: [30, 28], hB: [-16, 28], fF: [42, 0], fB: [-42, 0], aux: 1, nk: 1 },
  nauHead: { hip: [20, -80], ln: 2, hd: -20, hF: [44, -36], hB: [-28, -4], fF: [72, -2], fB: [-24, 0], aux: 1, nk: 1 },
  nauHeadTop: { hip: [22, -88], ln: -14, hd: -30, hF: [38, -50], hB: [-30, -14], fF: [66, -6], fB: [-22, 0], aux: 1, nk: 1 },
  // bota reta: o joelho sobe pesado e a sola entra reta
  nauKickW: { hip: [-6, -80], ln: -6, hd: 6, hF: [30, -8], hB: [-30, 4], fF: [32, -46], fB: [-14, 0], aux: 1 },
  nauKick: { hip: [-8, -76], ln: -22, hd: 10, hF: [16, 4], hB: [-34, -8], fF: [92, -50], fB: [-16, 0], aux: 1, nk: 1 },
  // rasteira de ímã: senta no chão e a bota varre rente
  nauSweepW: { hip: [-6, -50], ln: 24, hd: 6, hF: [34, 26], hB: [-18, 22], fF: [38, 0], fB: [-40, 0] },
  nauSweep: { hip: [8, -36], ln: 36, hd: -6, hF: [40, 40], hB: [-26, 20], fF: [102, -4], fB: [-26, 0] },
  // no ar: braçada (a luva nada para a frente), pedalada (as botas alternam), machado de braços
  nauStrokeW: { hip: [0, -92], ln: -8, hd: 4, hF: [10, -40], hB: [-24, 8], fF: [20, -34], fB: [-12, -22], aux: 0 },
  nauStroke: { hip: [0, -90], ln: 16, hd: 2, hF: [62, 2], hB: [-30, 12], fF: [24, -36], fB: [-14, -16], aux: 0 },
  nauPedalA: { hip: [0, -90], ln: -14, hd: 6, hF: [26, -10], hB: [-34, 6], fF: [76, -34], fB: [-6, -40], aux: 1, nk: 1 },
  nauPedalB: { hip: [0, -90], ln: -10, hd: 6, hF: [22, -6], hB: [-30, 8], fF: [14, -50], fB: [70, -26], aux: 1, nk: 1 },
  nauAxeW: { hip: [0, -94], ln: -20, hd: -10, hF: [20, -60], hB: [-4, -58], fF: [18, -40], fB: [-12, -24], aux: 1, nk: 1 },
  nauAxe: { hip: [0, -88], ln: 30, hd: 14, hF: [48, 44], hB: [36, 48], fF: [12, -28], fB: [-14, -18], aux: 1, nk: 1 },
}));

MOVES.nauta = {
  L1: {
    name: 'Luva Curta', s: 5, a: 3, r: 12,
    anim: [[0, 'ready'], [3, 'nauJabW', 'o'], [5, { p: 'nauJab', gh: 0.4 }, 'snap'], [8, 'nauJab'], [13, 'nauJabEnd', 'o'], [20, 'ready', 'sine']],
    vel: [[0, 0], [3, 200], [6, 0]],
    hits: [{ f: 5, n: 3, seg: NAU_ARM, pad: 19, dmg: 34, stun: 18, bstun: 11, kb: [210, 0], stop: 4, h: 'high', fx: 'nauGlove', sfx: 'nauGlove' }],
    ev: [[5, 'nauGloveFx']],
    cancel: ['L2', 'K', 'HF', 'HU', 'S', 'X'], cw: [5, 15],
  },
  L2: {
    name: 'Antebraço', s: 6, a: 3, r: 14,
    anim: [[0, 'nauJab'], [3, { p: 'nauForeW', gh: 0.2 }, 'o'], [6, { p: 'nauFore', gh: 0.5 }, 'snap'], [9, 'nauFore'], [15, 'nauForeEnd', 'o'], [23, 'ready', 'sine']],
    vel: [[0, 0], [3, 210], [7, 0]],
    hits: [{ f: 6, n: 3, seg: NAU_BACK, pad: 20, dmg: 38, stun: 22, bstun: 12, kb: [240, 0], stop: 5, h: 'mid', fx: 'nauGlove', sfx: 'nauGlove' }],
    ev: [[6, 'nauGloveFx']],
    cancel: ['H', 'HF', 'HU', 'K', 'S', 'X'], cw: [6, 17],
  },
  H: {
    name: 'Soco de Traje', s: 15, a: 4, r: 24,
    anim: [
      [0, 'ready'], [6, { p: 'nauPunchW', gh: 0.2 }, 'o'], [12, { p: 'nauPunchW', hip: [-18, -62], ln: -16 }], [15, { p: 'nauPunch', gh: 1 }, 'snap'],
      [19, 'nauPunch'], [30, 'nauPunchEnd', 'o'], [43, 'ready', 'sine'],
    ],
    vel: [[0, 0], [12, 0], [15, 260], [18, 0]],
    hits: [{ f: 15, n: 4, seg: NAU_ARM, pad: 24, dmg: 84, stun: 26, bstun: 18, kb: [420, -40], stop: 9, h: 'high', fx: 'nauHeavy', sfx: 'nauHeavy', g: 30, big: 1 }],
    ev: [[6, 'nauSuitCreak'], [15, 'nauPunchFx']],
    cancel: ['S', 'X'], cw: [15, 32],
  },
  HF: {
    name: 'Ombro de Traje', s: 14, a: 5, r: 23,
    anim: [[0, 'ready'], [7, { p: 'nauShoulderW', gh: 0.2 }, 'o'], [11, { p: 'nauShoulderW', hip: [-22, -56] }], [14, { p: 'nauShoulder', gh: 1 }, 'snap'], [19, 'nauShoulder'], [27, 'nauShoulderEnd', 'o'], [42, 'ready', 'sine']],
    vel: [[0, 0], [10, 0], [12, 620], [18, 300], [22, 0]],
    armor: [9, 15],
    hits: [{ f: 14, n: 5, seg: NAU_SHOULDER, pad: 26, dmg: 84, stun: 28, bstun: 17, kb: [880, -150], stop: 9, wb: true, h: 'mid', fx: 'nauHeavy', sfx: 'nauHeavy', big: 1, chip: 4 }],
    ev: [[11, 'nauBootUnstick'], [14, 'nauShoulderFx']],
    cancel: ['S', 'X'], cw: [14, 30],
  },
  // capacetada: lança o oponente para o alto
  HU: {
    name: 'Capacetada', s: 10, a: 5, r: 22,
    anim: [[0, 'ready'], [5, { p: 'nauHeadW', gh: 0.2 }, 'o'], [10, { p: 'nauHead', gh: 0.9 }, 'snap'], [13, 'nauHeadTop'], [16, { p: 'nauHeadTop', gh: 0.3 }], [27, { p: 'nauFall', gh: 0 }, 'o'], [37, 'ready', 'sine']],
    vel: [[0, 0], [4, 260], [10, 40], [12, 0]],
    hits: [{ f: 10, n: 5, seg: [NAU_HEAD, NAU_ARM], pad: 26, dmg: 62, stun: 34, bstun: 14, kb: [60, -1060], stop: 7, h: 'mid', fx: 'nauHelmet', sfx: 'nauHelmet', big: 1 }],
    ev: [[10, 'nauHelmetFx']],
    jc: true, cancel: ['S', 'X'], cw: [10, 27],
  },
  K: {
    name: 'Bota Reta', s: 7, a: 4, r: 15,
    anim: [[0, 'ready'], [4, 'nauKickW', 'o'], [7, { p: 'nauKick', gh: 0.5 }, 'snap'], [11, 'nauKick'], [17, { p: 'nauKickW', gh: 0 }, 'o'], [26, 'ready', 'sine']],
    vel: [[0, 0], [5, 110], [8, 0]],
    hits: [{ f: 7, n: 4, seg: NAU_LEG, pad: 20, dmg: 52, stun: 18, bstun: 13, kb: [380, 0], stop: 6, h: 'mid', fx: 'nauBoot', sfx: 'nauBoot' }],
    ev: [[7, 'nauBootArc']],
    cancel: ['H', 'HF', 'HU', 'S', 'X'], cw: [7, 19],
  },
  KD: {
    name: 'Rasteira de Ímã', s: 9, a: 5, r: 18,
    anim: [[0, 'ready'], [5, 'nauSweepW', 'o'], [9, { p: 'nauSweep', gh: 0.6 }, 'snap'], [14, 'nauSweep'], [23, 'nauSweepW', 'o'], [32, 'ready', 'sine']],
    hits: [{ f: 9, n: 5, seg: NAU_LEG, pad: 20, dmg: 52, stun: 20, bstun: 12, kb: [190, 0], kd: true, stop: 6, h: 'low', fx: 'nauBoot', sfx: 'nauBoot' }],
    ev: [[9, 'nauSweepFx']],
    cancel: ['S', 'X'], cw: [9, 22],
  },
  JL: {
    name: 'Braçada', s: 6, a: 4, r: 12, air: true, landLag: 5,
    anim: [[0, 'nauRise'], [3, 'nauStrokeW', 'o'], [6, { p: 'nauStroke', gh: 0.6 }, 'snap'], [10, { p: 'nauStroke', gh: 0.3 }], [22, { p: 'nauFall', gh: 0 }, 'sine']],
    hits: [{ f: 6, n: 4, seg: NAU_ARM, pad: 22, dmg: 38, stun: 18, kb: [220, -180], akb: [190, -360], stop: 4, h: 'high', fx: 'nauGlove', sfx: 'nauGlove' }],
    cancel: ['JK', 'JH', 'JS'], cw: [6, 17],
  },
  JK: {
    name: 'Pedalada', s: 6, a: 8, r: 12, air: true, landLag: 6,
    anim: [[0, 'nauRise'], [3, { p: 'nauTuck', ln: 10 }, 'o'], [6, { p: 'nauPedalA', gh: 0.6 }, 'snap'], [10, { p: 'nauPedalB', gh: 0.5 }, 'snap'], [14, { p: 'nauPedalA', gh: 0.3 }, 'snap'], [26, { p: 'nauFall', gh: 0 }, 'sine']],
    hits: [{ f: 6, n: 8, seg: NAU_FEET, pad: 22, dmg: 48, stun: 20, kb: [320, -120], akb: [280, -340], stop: 5, h: 'high', fx: 'nauBoot', sfx: 'nauBoot' }],
    cancel: ['JH', 'JS'], cw: [6, 20],
  },
  JH: {
    name: 'Machado de Braços', s: 9, a: 6, r: 15, air: true, landLag: 10,
    anim: [[0, 'nauRise'], [5, { p: 'nauAxeW', gh: 0.2 }, 'o'], [9, { p: 'nauAxe', gh: 0.9 }, 'snap'], [15, { p: 'nauAxe', gh: 0.4 }], [30, { p: 'nauFall', gh: 0 }, 'sine']],
    hits: [{ f: 9, n: 6, seg: NAU_BOTH, pad: 26, dmg: 70, stun: 22, kb: [240, -240], akb: [150, 1000], gb: true, stop: 8, h: 'high', fx: 'nauHeavy', sfx: 'nauHeavy', big: 1 }],
    ev: [[5, 'nauSuitCreak']],
  },
};
