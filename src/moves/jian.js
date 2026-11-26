// Golpes da Cultivadora das Espadas Voadoras (dados) — a base: o dedo-espada, a manga que corta, a lâmina desembainhada, o corte
// do céu partido, a estocada da andorinha, a lua crescente e os chutes de garça. Os outros ficam em jian-special.js (especiais,
// aéreos, supremo), jian-plus.js (direções, combo neutro e IA) e jian-combos.js (sequências).
//
// MECÂNICA DE ASSINATURA — FORMAÇÃO. Tudo é estado da simulação (determinístico):
//  - CINCO ESPADAS (F.feiSw), cada uma num estado: 'orbit' (em volta dela, disponível), 'fly' (voando: um projétil de verdade),
//    'stuck' (cravada no chão ou na parede, com relógio) ou 'back' (voltando: outro projétil, que acerta quem estiver no caminho).
//  - Os especiais ENVIAM espadas: uma (Espada Voadora), em LEQUE (três, ou as cinco quando todas estão em órbita), em LINHA (fila
//    rasteira que perfura). A espada que termina o voo crava onde parou: no chão, ou na parede se chegou até ela. A que acerta
//    ou é bloqueada cai e crava ali embaixo.
//  - VOLTA: cravada, ela espera FEI_STUCK quadros e volta sozinha; ↓ + pesado (Chamado da Formação) chama todas na hora. A volta
//    é um projétil que atravessa: quem estiver entre a espada e ela leva o corte e é puxado na direção dela.
//  - CÍRCULO (← + especial): as espadas em órbita fecham em volta dela. Projétil que encosta é rebatido (ou desfeito); golpe que
//    encosta é segurado. Cada um custa uma espada, que é arremessada longe e crava. Sem espadas, o círculo abre.
//  - FORÇA: golpes de corpo fazem de 66% (sem espadas) a 110% (com as cinco) do dano. O supremo soma dano por espada em órbita.
//  - SEM ESPADAS: os especiais que enviam (`swords` no golpe) não saem; a recusa aparece e a HUD manda chamar de volta.
'use strict';

const FEI_N = 5;
const FEI_STUCK = 300;                      // quadros cravada antes de voltar sozinha
const FEI_KNOCK_STUCK = 200;                // a espada arrancada pelo Círculo volta mais cedo
const FEI_RET_V0 = 520, FEI_RET_VMAX = 1700, FEI_RET_ACC = 3600;
const FEI_HOME_R = 46;                      // chegou: volta para a órbita
const FEI_RING_T = 150, FEI_RING_R = 128;   // duração e raio do Círculo
const FEI_POWER = [0.66, 0.82, 0.92, 1, 1, 1.06];   // dano dos golpes de corpo por espada em órbita
const FEI_X_PER = 12;                       // dano a mais no supremo por espada em órbita

const FEI_PALM = ['sh', 'eF', 'hF'];
const FEI_BACK = ['sh', 'eB', 'hB'];
const FEI_BLADE = ['sh', 'hF', 'sigil'];
const FEI_LEG = ['kF', 'fF'];
const FEI_LEG_HIP = ['hip', 'kF', 'fF'];
const FEI_HEEL = ['kB', 'fB'];
const FEI_HEEL_HIP = ['hip', 'kB', 'fB'];
const FEI_HELD_ST = new Set(['hitstun', 'juggle']);
const FEI_FREE_ST = new Set(['idle', 'walk', 'run', 'land', 'brake', 'block', 'air']);

const feiLim = () => ARENA.half - ARENA.wallPad;
const FEI_WALL_X = 994;                     // a face da parede, onde a espada crava

// ---------- estado ----------
// round novo: createFighter não conhece estes campos
function feiInit(M, F) {
  if (F.feiRound === M.round) return;
  F.feiRound = M.round;
  F.feiSw = [];
  for (let i = 0; i < FEI_N; i++) F.feiSw.push({ st: 'orbit', id: 0, x: F.x, y: F.y - 110, a: 0, t: 0, wall: 0 });
  F.feiRing = null; F.feiEmptyT = 0; F.feiLaunched = 0; F.feiCalled = 0;
}
// quantas estão em órbita (o que ela pode enviar)
function feiAvail(F) {
  if (!F.feiSw) return FEI_N;
  let n = 0;
  for (const s of F.feiSw) if (s.st === 'orbit') n++;
  return n;
}
// quantas estão fora (voando, cravadas ou voltando)
const feiOut = F => (F.feiSw ? FEI_N - feiAvail(F) : 0);
// a próxima espada em órbita (a de índice mais baixo), ou -1
function feiNext(F) {
  for (let i = 0; i < FEI_N; i++) if (F.feiSw[i].st === 'orbit') return i;
  return -1;
}

// envia uma espada da órbita como projétil `type`; devolve o projétil (ou null sem espada)
function feiLaunch(M, F, O, type, o = {}) {
  feiInit(M, F);
  const i = feiNext(F);
  if (i < 0) return null;
  const P = spawnProjectile(M, F, O, type, Object.assign({ idx: i, slot: F.slot }, o));
  const s = F.feiSw[i];
  s.st = 'fly'; s.id = P.id; s.x = P.x; s.y = P.y; s.a = Math.atan2(P.vy, P.vx);
  F.feiLaunched++;
  // enviar desfaz o Círculo: as espadas saem da roda
  if (F.feiRing) feiRingEnd(M, F, 'launch');
  emit(M, 'feiLaunch', F, { idx: i, id: P.id, px: P.x, py: P.y, ptype: type });
  return P;
}
// a espada parou: crava no chão (y 0) ou na parede (|x| na face), com o ângulo do voo
function feiStick(M, F, i, x, y, a, why, t = FEI_STUCK) {
  const s = F.feiSw[i];
  let wall = 0;
  if (Math.abs(x) >= FEI_WALL_X - 30 && y < -24) { wall = sgn(x); x = wall * FEI_WALL_X; y = clamp(y, -330, -30); a = wall > 0 ? 0 : Math.PI; }
  else {
    x = clamp(x, -FEI_WALL_X + 20, FEI_WALL_X - 20); y = 0;
    // no chão ela entra de ponta: pelo menos 50° de queda, para não ficar deitada
    const dx = Math.cos(a) >= 0 ? 1 : -1, fall = clamp(Math.abs(Math.atan2(Math.sin(a), Math.abs(Math.cos(a)))), 0.9, 1.45);
    a = Math.atan2(Math.sin(fall), dx * Math.cos(fall));
  }
  s.st = 'stuck'; s.id = 0; s.x = x; s.y = y; s.a = a; s.t = t; s.wall = wall;
  emit(M, 'feiStick', F, { idx: i, px: x, py: y, a, wall, why });
}
// chama uma espada de volta, de onde estiver
function feiRecall(M, F, O, i, why) {
  const s = F.feiSw[i];
  if (s.st === 'orbit' || s.st === 'back') return false;
  if (s.st === 'fly') {
    const P = M.projectiles.find(q => q.id === s.id && !q.dead);
    if (P) { s.x = P.x; s.y = P.y; P.feiQuiet = true; killProj(M, P, 'recall'); }
  }
  const P = spawnProjectile(M, F, O, 'feiReturn', { idx: i, slot: F.slot, x: s.x, y: s.y, a: s.a });
  s.st = 'back'; s.id = P.id; s.t = 0;
  emit(M, 'feiRecall', F, { idx: i, id: P.id, px: s.x, py: s.y, why });
  return true;
}
// todas de volta: devolve quantas foram chamadas
function feiRecallAll(M, F, O, why) {
  feiInit(M, F);
  let n = 0;
  for (let i = 0; i < FEI_N; i++) if (feiRecall(M, F, O, i, why)) n++;
  F.feiCalled += n;
  return n;
}

// ---------- passo das espadas ----------
function feiSwStep(M, F, O) {
  for (let i = 0; i < FEI_N; i++) {
    const s = F.feiSw[i];
    if (s.st === 'fly' || s.st === 'back') {
      const P = M.projectiles.find(q => q.id === s.id && !q.dead);
      if (P) { s.x = P.x; s.y = P.y; if (P.vx || P.vy) s.a = Math.atan2(P.vy, P.vx); continue; }
      if (s.st === 'back') { s.st = 'orbit'; s.id = 0; emit(M, 'feiHome', F, { idx: i, px: s.x, py: s.y }); continue; }
      // o voo acabou (chão, parede, acerto, bloqueio, choque): crava
      feiStick(M, F, i, s.x, s.y, s.a, 'land');
      continue;
    }
    if (s.st === 'stuck' && --s.t <= 0) feiRecall(M, F, O, i, 'auto');
  }
}

// ---------- o Círculo ----------
function feiRingStart(M, F) {
  feiInit(M, F);
  if (feiAvail(F) <= 0) return;
  F.feiRing = { t: FEI_RING_T, n0: feiAvail(F), hits: 0 };
  emit(M, 'feiRingOn', F, { n: feiAvail(F) });
}
function feiRingEnd(M, F, why) {
  if (!F.feiRing) return;
  F.feiRing = null;
  emit(M, 'feiRingEnd', F, { why });
}
// uma espada do círculo é arrancada: voa para longe e crava (volta mais cedo que a enviada)
function feiKnock(M, F, px, py, dir) {
  const i = feiNext(F);
  if (i < 0) return;
  const x = clamp(F.x + dir * (150 + (i % 3) * 46), -FEI_WALL_X + 30, FEI_WALL_X - 30);
  F.feiSw[i].st = 'fly';
  feiStick(M, F, i, x, 0, dir > 0 ? 1.1 : Math.PI - 1.1, 'knock', FEI_KNOCK_STUCK);
  emit(M, 'feiRingHit', F, { idx: i, px, py, x1: x, dir });
  F.feiRing.hits++;
  if (feiAvail(F) <= 0) feiRingEnd(M, F, 'empty');
}
function feiRingStep(M, F) {
  const Rg = F.feiRing;
  if (!Rg) return;
  if (FEI_HELD_ST.has(F.st) || F.st === 'ko' || F.st === 'down' || F.st === 'gbreak' || F.st === 'cineVictim') { feiRingEnd(M, F, 'hit'); return; }
  if (--Rg.t <= 0) { feiRingEnd(M, F, 'life'); return; }
  if (feiAvail(F) <= 0) { feiRingEnd(M, F, 'empty'); return; }
  const cx = F.x, cy = F.y - 104;
  for (const P of M.projectiles) {
    const def = PROJ[P.type];
    if (P.dead || P.owner === F.slot || P.hold || def.solid || (def.active && !def.active(P))) continue;
    const b = projBox(P), px = clamp(cx, b[0], b[0] + b[2]), py = clamp(cy, b[1], b[1] + b[3]);
    if (Math.hypot(px - cx, py - cy) > FEI_RING_R) continue;
    const dir = sgn(P.x - F.x) || F.face;
    // rebate (de volta para quem atirou) ou, se não dá para rebater, desfaz
    if (!def.noReflect) {
      P.owner = F.slot; P.vx = dir * Math.max(420, Math.abs(P.vx) * 1.1); P.face = dir; P.t = Math.min(P.t, 8); P.hitCD = 0;
      emit(M, 'reflect', F, { px, py });
    } else killProj(M, P, 'ring');
    feiKnock(M, F, px, py, dir);
    if (!F.feiRing) return;
  }
}
// golpe de corpo no círculo: a espada segura e é arrancada; quem bateu recua
function feiAbsorbHit(M, D, A, h, p, P) {
  if (!D.feiRing || P || h.unblock || h.cine || h.grab || feiAvail(D) <= 0) return false;
  const dir = sgn(A.x - D.x) || D.face;
  A.hitMask |= 1 << h.idx; A.connected = true; A.vx = dir * 300;
  M.hitstop = Math.max(M.hitstop, 6);
  feiKnock(M, D, p[0], p[1], dir);
  return true;
}

// ---------- recusa: especial sem espada ----------
function feiEmptyCheck(M, F) {
  if (F.feiEmptyT > 0) F.feiEmptyT--;
  if (F.feiEmptyT > 0 || M.phase !== 'fight' || !FEI_FREE_ST.has(F.st) || !pressed(M, F, IN.SPECIAL, 1)) return;
  if (feiAvail(F) > 0) return;
  const air = F.y < -2, d = held(F, IN.DOWN), u = held(F, IN.UP);
  // ↑ especial e o mergulho saem mesmo sem espada (mais fracos)
  if ((!air && u) || (air && d)) return;
  F.feiEmptyT = 26;
  emit(M, 'feiEmpty', F, { out: feiOut(F) });
}

// ---------- ganchos ----------
function feiOnTick(M, F, O) {
  feiInit(M, F);
  feiSwStep(M, F, O);
  feiRingStep(M, F);
  feiEmptyCheck(M, F);
}
function feiModHit(M, A, D, h, p, P) {
  feiInit(M, A);
  if (P || h.cine || A.mv === 'X') return h;
  const k = FEI_POWER[feiAvail(A)];
  if (k === 1) return h;
  return Object.assign({}, h, { dmg: Math.max(1, Math.round(h.dmg * k)) });
}
function feiCanStart(M, F, id, mv) {
  feiInit(M, F);
  return !mv.swords || feiAvail(F) >= mv.swords;
}
function feiOnStart(M, F, O, id, mv) {
  feiInit(M, F);
  // qualquer outro especial desfaz o Círculo (as espadas saem da roda)
  if (F.feiRing && mv.special && id !== 'SB') feiRingEnd(M, F, 'special');
}
Object.assign(CHAR_DEFS.jian, { onTick: feiOnTick, modHit: feiModHit, canStart: feiCanStart, onStart: feiOnStart, absorbHit: feiAbsorbHit });

// ---------- a pegada ----------
function feiJointAt(F, f, joint) {
  const C = charOf(F), S = sampleSkel(C, C.anims['mv.' + F.mv], f);
  return S[joint] || null;
}
// entre f0 e f1 o oponente fica preso num ponto da pose (a ponta da espada, a mão, os pés), desde que o primeiro acerto tenha
// entrado. `ground`: preso rente ao chão, de pé continua de pé (anim de quem está engaiolado)
function feiGrip(M, F, O, f, f0, f1, o = {}) {
  if (f < f0 || f > f1 || !(F.hitMask & 1) || !FEI_HELD_ST.has(O.st) || O.hp <= 0) return false;
  const p = feiJointAt(F, f, o.joint || 'hF');
  if (!p) return false;
  const lim = feiLim(), k = o.k || 0.5;
  const tx = clamp(F.x + F.face * (p[0] + (o.dx || 0)), -lim, lim);
  if (o.ground && O.st === 'hitstun' && O.y >= -2) {
    O.x = lerp(O.x, tx, k); O.vx = 0; O.noPush = 1;
    O.stunT = Math.max(O.stunT, O.sf + 8);
    const stand = o.anim || 'feiCaged';
    if (O.anim !== stand) playAnim(O, stand);
    if (f === f1) O.noPush = 0;
    return true;
  }
  const ty = o.ground ? -14 : Math.min(-2, F.y + p[1] + (o.dy !== undefined ? o.dy : 100));
  if (O.st === 'hitstun') { setState(O, 'juggle'); O.stunT = 12; }
  O.x = lerp(O.x, tx, k); O.y = lerp(O.y, ty, k);
  O.vx = 0; O.vy = 0; O.grav = 1; O.noPush = 1;
  O.stunT = Math.max(O.stunT, O.sf + 8);
  const anim = o.anim || 'feiLotusHeld';
  if (O.anim !== anim) playAnim(O, anim);
  if (f === f1) O.noPush = 0;
  return true;
}

// ---------- poses de base ----------
Object.assign(CHAR_DEFS.jian.poses, feiPoses({
  // dedo-espada: recolhe a mão no peito e estoca com dois dedos; o qi sai da ponta
  feiJabW: { hip: [-8, -84], ln: -2, hd: 4, hF: [8, -12], hB: [-16, 34], fF: [30, 0], fB: [-34, 0], aux: 1, nk: 3 },
  feiJab: { hip: [14, -78], ln: 16, hd: -2, hF: [64, -18], hB: [-16, 30], fF: [52, 0], fB: [-38, 0], aux: 1, nk: 3, glow: 0.6 },
  // manga que corta: gira o quadril e a manga de trás varre de fora para dentro
  feiSleeveW: { hip: [-8, -80], ln: 4, hd: 6, hF: [12, 12], hB: [-40, -24], fF: [36, 0], fB: [-38, 0], aux: 1, nk: 0 },
  feiSleeve: { hip: [16, -74], ln: 24, hd: 0, hF: [-20, 8], hB: [62, -14], fF: [58, 0], fB: [-40, 0], aux: 1, nk: 0 },
  // lâmina desembainhada: uma espada da órbita entra na mão por trás do ombro e corta na horizontal
  feiDrawW: { hip: [-10, -82], ln: -12, hd: 8, hF: [-28, -30], hB: [22, 6], fF: [34, 0], fB: [-40, 0], aux: 2, pl: 88, pa: 200, nk: 1, glow: 0.4 },
  feiDraw: { hip: [18, -72], ln: 22, hd: -6, hF: [58, -22], hB: [-26, 8], fF: [62, 0], fB: [-42, 0], aux: 2, pl: 92, pa: -6, nk: 1, glow: 1 },
  feiDrawEnd: { hip: [12, -74], ln: 14, hd: 0, hF: [48, 6], hB: [-22, 12], fF: [56, 0], fB: [-40, 0], aux: 2, pl: 90, pa: 60, nk: 1, glow: 0.3 },
  // corte do céu partido: a espada sobe acima da cabeça, as duas mãos, e desce com o corpo inteiro
  feiSkyGather: { hip: [-4, -72], ln: 12, hd: 8, hF: [26, 20], hB: [10, 24], fF: [36, 0], fB: [-36, 0], aux: 2, pl: 90, pa: 150, nk: 1, glow: 0.3 },
  feiSkyUp: { hip: [-10, -92], ln: -12, hd: -12, hF: [4, -66], hB: [-8, -60], fF: [34, 0], fB: [-40, 0], aux: 2, pl: 94, pa: -104, nk: 1, glow: 0.8 },
  feiSkyHit: { hip: [22, -58], ln: 40, hd: 8, hF: [64, 18], hB: [42, 22], fF: [62, 0], fB: [-52, 0], aux: 2, pl: 96, pa: 28, nk: 1, glow: 1 },
  feiSkyEnd: { hip: [12, -62], ln: 28, hd: 10, hF: [46, 30], hB: [28, 34], fF: [58, 0], fB: [-48, 0], aux: 2, pl: 90, pa: 60, nk: 1, glow: 0.2 },
  // estocada da andorinha: recolhe tudo atrás do ombro e estica o corpo inteiro numa linha
  feiLungeW: { hip: [-18, -76], ln: -10, hd: 6, hF: [-24, -8], hB: [20, -16], fF: [34, 0], fB: [-50, 0], aux: 2, pl: 90, pa: 2, nk: 1, glow: 0.7 },
  feiLunge: { hip: [30, -66], ln: 28, hd: -6, hF: [64, -16], hB: [-38, 8], fF: [76, 0], fB: [-50, 0], aux: 2, pl: 100, pa: -4, nk: 1, glow: 1 },
  feiLungeEnd: { hip: [18, -72], ln: 16, hd: 0, hF: [48, -2], hB: [-26, 14], fF: [62, 0], fB: [-48, 0], aux: 2, pl: 90, pa: 10, nk: 1, glow: 0.3 },
  // lua crescente: desce quase ao chão com a lâmina para trás e sobe num arco
  feiMoonW: { hip: [-4, -54], ln: 30, hd: 8, hF: [24, 40], hB: [2, 38], fF: [42, 0], fB: [-44, 0], aux: 2, pl: 90, pa: 150, nk: 1, glow: 0.5 },
  feiMoonHit: { hip: [10, -84], ln: 0, hd: -16, hF: [50, -38], hB: [-6, 4], fF: [42, 0], fB: [-30, 0], aux: 2, pl: 92, pa: -66, nk: 1, glow: 1 },
  feiMoonTop: { hip: [6, -94], ln: -10, hd: -22, hF: [24, -62], hB: [-18, 12], fF: [30, -8], fB: [-20, 0], aux: 2, pl: 92, pa: -100, nk: 1, glow: 0.6 },
  // chute da garça: a perna sobe dobrada e abre; as mangas abrem como asas
  feiKickW: { hip: [-8, -86], ln: -8, hd: 6, hF: [30, -10], hB: [-32, -2], fF: [34, -44], fB: [-14, 0], aux: 1, nk: 0 },
  feiKick: { hip: [-8, -84], ln: -26, hd: 10, hF: [10, -6], hB: [-40, -14], fF: [94, -56], fB: [-14, 0], aux: 1, nk: 0 },
  // rasteira de seda: abaixa, as mangas giram rente e a perna varre
  feiSweepW: { hip: [-4, -56], ln: 24, hd: 4, hF: [34, 24], hB: [-22, 16], fF: [36, 0], fB: [-40, 0], aux: 1, nk: 0 },
  feiSweep: { hip: [8, -40], ln: 34, hd: -8, hF: [40, 34], hB: [-34, 10], fF: [102, -6], fB: [-26, 0], aux: 1, nk: 0 },
}));

MOVES.jian = {
  L1: {
    name: 'Dedo-Espada', s: 5, a: 3, r: 11,
    anim: [[0, 'ready'], [3, 'feiJabW', 'o'], [5, { p: 'feiJab', gh: 0.4 }, 'snap'], [8, 'feiJab'], [13, { p: 'feiJab', hip: [6, -80], hF: [46, 0] }, 'o'], [19, 'ready', 'sine']],
    vel: [[0, 0], [3, 180], [6, 0]],
    hits: [{ f: 5, n: 3, seg: FEI_PALM, pad: 18, dmg: 32, stun: 18, bstun: 11, kb: [190, 0], stop: 4, h: 'high', fx: 'feiQiHit', sfx: 'feiTap' }],
    ev: [[5, 'feiFingerFx']],
    cancel: ['L2', 'K', 'HF', 'HU', 'S', 'X'], cw: [5, 15],
  },
  L2: {
    name: 'Manga que Corta', s: 6, a: 3, r: 13,
    anim: [[0, 'feiJab'], [3, { p: 'feiSleeveW', gh: 0.2 }, 'o'], [6, { p: 'feiSleeve', gh: 0.5 }, 'snap'], [9, 'feiSleeve'], [15, { p: 'feiSleeve', hB: [46, 0] }, 'o'], [22, 'ready', 'sine']],
    vel: [[0, 0], [3, 170], [7, 0]],
    hits: [{ f: 6, n: 3, seg: FEI_BACK, pad: 20, dmg: 36, stun: 22, bstun: 12, kb: [230, 0], stop: 5, h: 'mid', fx: 'feiSleeveHit', sfx: 'feiSleeve' }],
    ev: [[6, 'feiSleeveFx']],
    cancel: ['L3', 'H', 'HF', 'HU', 'K', 'S', 'X'], cw: [6, 17],
  },
  L3: {
    name: 'Lâmina Desembainhada', s: 8, a: 4, r: 15,
    anim: [[0, 'feiSleeve'], [4, { p: 'feiDrawW', gh: 0.2 }, 'o'], [8, { p: 'feiDraw', gh: 0.8 }, 'snap'], [12, { p: 'feiDraw', gh: 0.2 }], [18, { p: 'feiDrawEnd' }, 'o'], [27, 'ready', 'sine']],
    vel: [[0, 0], [4, 220], [9, 60], [11, 0]],
    hits: [{ f: 8, n: 4, seg: FEI_BLADE, pad: 18, dmg: 50, stun: 22, bstun: 13, kb: [420, -60], stop: 6, h: 'high', fx: 'feiCut', sfx: 'feiSlash', big: 1 }],
    ev: [[4, 'feiSummon'], [8, 'feiArcH']],
    cancel: ['S', 'X'], cw: [8, 22],
  },
  H: {
    name: 'Corte do Céu Partido', s: 15, a: 4, r: 25,
    anim: [
      [0, 'ready'], [5, { p: 'feiSkyGather' }, 'o'], [10, { p: 'feiSkyUp', gh: 0.2 }, 'o'], [13, { p: 'feiSkyUp', hip: [-12, -94] }],
      [15, { p: 'feiSkyHit', gh: 1 }, 'snap'], [19, 'feiSkyHit'], [30, 'feiSkyEnd', 'o'], [44, 'ready', 'sine'],
    ],
    vel: [[0, 0], [11, 0], [15, 240], [18, 0]],
    hits: [{ f: 15, n: 4, seg: FEI_BLADE, pad: 26, dmg: 92, stun: 26, bstun: 18, kb: [380, 0], stop: 9, h: 'high', fx: 'feiCutBig', sfx: 'feiSlashBig', g: 40, big: 1, chip: 3 }],
    ev: [[5, 'feiSummon'], [15, 'feiArcDown']],
    cancel: ['S', 'X'], cw: [15, 32],
  },
  HF: {
    name: 'Estocada da Andorinha', s: 14, a: 5, r: 23,
    anim: [[0, 'ready'], [7, { p: 'feiLungeW', gh: 0.2 }, 'o'], [11, { p: 'feiLungeW', hip: [-22, -74] }], [14, { p: 'feiLunge', gh: 1 }, 'snap'], [19, 'feiLunge'], [26, { p: 'feiLungeEnd', gh: 0.3 }, 'o'], [42, 'ready', 'sine']],
    vel: [[0, 0], [10, 0], [12, 620], [18, 320], [22, 0]],
    hits: [{ f: 14, n: 5, seg: FEI_BLADE, pad: 20, dmg: 86, stun: 28, bstun: 17, kb: [840, -160], stop: 9, wb: true, h: 'mid', fx: 'feiPierce', sfx: 'feiThrust', big: 1, chip: 4 }],
    ev: [[7, 'feiSummon'], [14, 'feiLungeFx']],
    cancel: ['S', 'X'], cw: [14, 30],
  },
  HU: {
    name: 'Lua Crescente', s: 10, a: 6, r: 22,
    anim: [[0, 'ready'], [5, { p: 'feiMoonW', gh: 0.2 }, 'o'], [10, { p: 'feiMoonHit', gh: 0.9 }, 'snap'], [13, { p: 'feiMoonTop', gh: 0.7 }], [16, { p: 'feiMoonTop', gh: 0.3 }], [27, { p: 'feiFall', gh: 0 }, 'o'], [38, 'ready', 'sine']],
    vel: [[0, 0], [6, 180], [11, 40], [13, 0]],
    hits: [{ f: 10, n: 6, seg: FEI_BLADE, pad: 24, dmg: 70, stun: 30, bstun: 15, kb: [70, -1180], stop: 8, h: 'mid', fx: 'feiCut', sfx: 'feiSlash', big: 1, jp: 0, chip: 2 }],
    ev: [[5, 'feiSummon'], [10, 'feiArcUp']],
    jc: true, cancel: ['S', 'X'], cw: [10, 27],
  },
  K: {
    name: 'Chute da Garça', s: 7, a: 4, r: 14,
    anim: [[0, 'ready'], [4, 'feiKickW', 'o'], [7, { p: 'feiKick', gh: 0.5 }, 'snap'], [11, 'feiKick'], [25, 'ready', 'sine']],
    vel: [[0, 0], [5, 110], [8, 0]],
    hits: [{ f: 7, n: 4, seg: FEI_LEG, pad: 20, dmg: 54, stun: 18, bstun: 13, kb: [360, 0], stop: 6, h: 'mid', fx: 'feiKickHit', sfx: 'feiKick' }],
    ev: [[7, 'feiFootArc']],
    cancel: ['H', 'HF', 'HU', 'S', 'X'], cw: [7, 19],
  },
  KD: {
    name: 'Rasteira de Seda', s: 9, a: 5, r: 18,
    anim: [[0, 'ready'], [5, 'feiSweepW', 'o'], [9, { p: 'feiSweep', gh: 0.6 }, 'snap'], [14, 'feiSweep'], [23, 'feiSweepW', 'o'], [32, 'ready', 'sine']],
    hits: [{ f: 9, n: 5, seg: FEI_LEG, pad: 20, dmg: 54, stun: 20, bstun: 12, kb: [200, 0], kd: true, stop: 6, h: 'low', fx: 'feiKickHit', sfx: 'feiKick' }],
    ev: [[9, 'feiSweepFx']],
    cancel: ['S', 'X'], cw: [9, 22],
  },
};
