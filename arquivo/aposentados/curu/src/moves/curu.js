// Golpes do Curupira (dados) — a base: a unhada, o tapa de volta, a cabeçada de brasa, o estalo do cipó, o coice de calcanhar
// e a rasteira de raiz. Os outros ficam em curu-special.js (especiais, aéreos, supremo), curu-plus.js (direções) e
// curu-combos.js (sequências).
//
// MECÂNICA DE ASSINATURA — A MATA VIVA. Tudo é estado da simulação (determinístico):
//  - PLANTAS (PROJ.curPlant, até 3): nascem da Semente e crescem sozinhas (P.o.g, 0 a 100) numa máquina de estados:
//    BROTO (abaixo de 34), CIPOAL (34 a 99) e FLORIDA (100). Crescem com o tempo e com cada golpe que o Curupira acerta;
//    vaga-lume que passa por cima poliniza. O oponente pisoteia: cada golpe dele que passa pela planta tira 1 de 3 de vida.
//  - ASSOBIO: cada planta crescida ao alcance do oponente dá uma chicotada de cipó (PROJ.curLash) e gasta crescimento.
//    A florida ENRAÍZA quem ela pega. O assobio em si deixa quem o leva PERDIDO.
//  - PERDIDO (O.noTurnT, gancho genérico do motor): o lutador não se vira mais sozinho para o oponente. Os pés virados do
//    Curupira deixam rastro ao contrário. Golpe PELAS COSTAS de quem está perdido dá 15% a mais.
//  - CIPÓ (pêndulo de verdade): o cipó prende num ponto no alto e ele balança por dinâmica baseada em posição: a cada quadro a
//    gravidade entra, a posição prevista é projetada na circunferência da corda e a velocidade sai da diferença. A corda
//    encurta nos primeiros quadros (ele se iça). No fim do arco ele solta e voa com a velocidade que tinha.
//  - VAGA-LUMES (PROJ.curFly): cada um é um boid na simulação: busca o oponente, se afasta dos irmãos e vagueia.
'use strict';

const CUR_PLANT_MAX = 3;
const CUR_GROW = 0.24;            // crescimento por quadro de luta (broto a florida em ~7 s)
const CUR_GROW_HIT = 0.3;         // por ponto de dano que o Curupira dá
const CUR_GROW_POLLEN = 7;        // por vaga-lume que passa
const CUR_CIPO = 34, CUR_FLOR = 100;
const CUR_PLANT_HP = 3;
const CUR_PLANT_LIFE = 60 * 45;
const CUR_LASH_COST = 34;
const CUR_LASH_REACH = 300, CUR_LASH_REACH_FLOR = 430;
const CUR_BACK_K = 1.15;          // dano pelas costas de quem está perdido
const CUR_LOST_WHISTLE = 120, CUR_LOST_PASS = 75, CUR_LOST_COMBO = 60;
// o balanço
const CUR_SW = { AX: 140, AY: 400, AIR_AY: 300, LEN: 262, REEL: 16, G: 2800, V0: 600, VY0: -200, OUT: 0.5, MAXT: 40, MINY: -8 };
// os vaga-lumes
const CUR_FLY = { MAX: 470, FORCE: 1500, SEP: 74, SEP_F: 900, WANDER: 320, LIFE: 170, BURST: 12 };

const CUR_CLAW = ['sh', 'eF', 'hF'];
const CUR_BACKHAND = ['sh', 'eB', 'hB'];
const CUR_WHIP = ['sh', 'hF', 'sigil'];
const CUR_HEAD = ['sh', 'neck', 'head'];
const CUR_LEG = ['kF', 'fF'];
const CUR_LEG_HIP = ['hip', 'kF', 'fF'];
const CUR_HEEL = ['kB', 'fB'];
const CUR_HEEL_HIP = ['hip', 'kB', 'fB'];
const CUR_HELD_ST = new Set(['hitstun', 'juggle']);

const curLim = () => ARENA.half - ARENA.wallPad;
const curStage = g => (g >= CUR_FLOR ? 2 : g >= CUR_CIPO ? 1 : 0);
const curPlantH = g => (g >= CUR_FLOR ? 190 : g >= CUR_CIPO ? 70 + (g - CUR_CIPO) * 0.9 : 26 + g * 0.7);
const curPlants = (M, F) => M.projectiles.filter(P => !P.dead && P.owner === F.slot && P.type === 'curPlant');

// ---------- estado ----------
// round novo: createFighter não conhece estes campos
function curInit(M, F, O) {
  if (F.curRound === M.round) return;
  F.curRound = M.round;
  F.curSwing = null; F.curSwung = 0;
  if (O) O.noTurnT = 0;
}

// ---------- as plantas ----------
function curGrow(M, P, n) {
  const s0 = curStage(P.o.g);
  P.o.g = clamp(P.o.g + n, 0, CUR_FLOR);
  const s1 = curStage(P.o.g);
  if (s1 !== s0) emit(M, 'curPlantStage', M.fighters[P.owner], { id: P.id, px: P.x, stage: s1, from: s0 });
}
function curPlantAt(M, F, O, x, g) {
  const lim = curLim() - 40;
  return spawnProjectile(M, F, O, 'curPlant', { x: clamp(x, -lim, lim), g: g || 0 });
}
// o golpe do oponente passa pela planta: pisoteada (uma vez por golpe)
function curTrample(M, P, O) {
  if (O.st !== 'attack' || !O.mv || P.o.lastAt === O.mvAt) return;
  const mv = moveOf(O), box = projBox(P);
  for (const h of mv.hits) {
    const k = O.mf - h.f;
    if (k < 0 || k >= h.n) continue;
    if (!h.boxes[k].some(b => overlapBox(worldBox(O, b), box))) continue;
    P.o.lastAt = O.mvAt;
    P.o.hp--;
    emit(M, 'curPlantHurt', M.fighters[P.owner], { id: P.id, px: P.x, hp: P.o.hp, attacker: O.slot });
    if (P.o.hp <= 0) killProj(M, P, 'break');
    return;
  }
}
PROJ.curPlant = {
  life: CUR_PLANT_LIFE, hits: 1, noClash: true, noReflect: true, limit: CUR_PLANT_MAX, worldOut: true,
  hit: { dmg: 1, stun: 1, kb: [0, 0] },
  init(M, P, F, O, o) {
    P.x = o.x; P.y = 0; P.face = F.face;
    P.o.g = o.g || 0; P.o.hp = CUR_PLANT_HP; P.o.cd = 0; P.o.lastAt = -1; P.o.seed = (P.id * 7919 + M.round * 131) % 9973;
    emit(M, 'curPlantNew', F, { id: P.id, px: P.x, g: P.o.g, seed: P.o.seed });
  },
  active() { return false; },
  step(M, P) {
    if (P.o.cd > 0) P.o.cd--;
    if (M.phase === 'fight') curGrow(M, P, CUR_GROW);
    curTrample(M, P, M.fighters[1 - P.owner]);
  },
  box(P) { const h = curPlantH(P.o.g); return [P.x - 30, -h, 60, h]; },
};

// ---------- o assobio: a mata responde ----------
function curWhistle(M, F, O) {
  let n = 0;
  for (const P of curPlants(M, F)) {
    const st = curStage(P.o.g);
    if (st < 1 || P.o.cd > 0) continue;
    const reach = st === 2 ? CUR_LASH_REACH_FLOR : CUR_LASH_REACH;
    if (Math.abs(O.x - P.x) > reach || O.y < -260) continue;
    spawnProjectile(M, F, O, 'curLash', { px: P.x, py: -curPlantH(P.o.g) * 0.8, flor: st === 2, plant: P.id });
    curGrow(M, P, st === 2 ? -(CUR_FLOR - 62) : -CUR_LASH_COST);
    P.o.cd = 50;
    n++;
  }
  emit(M, 'curWhistleCall', F, { n });
  return n;
}
// a chicotada: sai da planta, estala onde o oponente estava. A florida enraíza
const CUR_LASH_HIT = { dmg: 30, stun: 24, bstun: 12, kb: [-240, 0], akb: [-200, -340], stop: 6, h: 'mid', fx: 'curLashHit', sfx: 'curCrack', chip: 2, g: 12 };
const CUR_LASH_FLOR = { dmg: 44, stun: 46, bstun: 14, kb: [0, 0], akb: [-120, -420], stop: 8, h: 'mid', fx: 'curLashBig', sfx: 'curCrack', chip: 3, g: 18, big: 1, root: 46 };
PROJ.curLash = {
  life: 18, hits: 1, noClash: true, noReflect: true, worldOut: true,
  hit: CUR_LASH_HIT,
  init(M, P, F, O, o) {
    const lim = curLim();
    P.o.tx = clamp(O.x, -lim, lim); P.o.ty = Math.min(O.y - 92, -40);
    P.x = P.o.tx; P.y = P.o.ty;
    P.face = sgn(P.o.tx - o.px); P.vx = 0;
    if (o.flor) P.hitOverride = Object.assign({}, HIT_DEFAULTS, { idx: 0 }, CUR_LASH_FLOR, { akb: CUR_LASH_FLOR.akb });
    emit(M, 'curLashOut', F, { id: P.id, px: o.px, py: o.py, tx: P.o.tx, ty: P.o.ty, flor: !!o.flor, plant: o.plant });
  },
  active(P) { return P.t >= 7 && P.t <= 12; },
  step() {},
  box(P) { return [P.x - 46, P.y - 62, 92, 124]; },
};

// ---------- o cipó: pêndulo por dinâmica baseada em posição ----------
function curSwingStart(M, F, air) {
  const lim = curLim();
  const ax = clamp(F.x + F.face * CUR_SW.AX, -lim, lim);
  const ay = Math.min(F.y - (air ? CUR_SW.AIR_AY : CUR_SW.AY), -CUR_SW.AY + 40);
  F.curSwing = { ax, ay, L: Math.hypot(F.x - ax, F.y - ay), t: 0, dir: F.face, vx: F.face * CUR_SW.V0, vy: air ? Math.min(F.vy, 0) * 0.3 : CUR_SW.VY0 };
  F.grav = 0; F.curSwung = 1;
  emit(M, 'curSwingOn', F, { ax, ay, air: !!air });
}
function curSwingEnd(M, F, launch) {
  const s = F.curSwing;
  F.curSwing = null; F.grav = 1;
  if (!s) return;
  emit(M, 'curSwingOff', F, { ax: s.ax, ay: s.ay, vx: s.vx, vy: s.vy, launch: !!launch });
  if (!launch) return;
  // solta no fim do arco: voa com a velocidade que tinha, livre para golpear, pular de novo ou dar dash no ar
  F.vx = s.vx; F.vy = Math.min(s.vy, -300);
  F.mv = null; F.jumps = 1; F.airDash = 0;
  go(F, 'air', 'jump2');
}
function curSwingStep(M, F) {
  const s = F.curSwing;
  s.t++;
  s.L = approach(s.L, CUR_SW.LEN, CUR_SW.REEL);
  // gravidade, previsão e projeção na corda (ela só puxa). A corda esticada tira da velocidade guardada a parte ao longo
  // dela: sobra a tangencial, que é o pêndulo. O corpo anda o deslocamento projetado (que inclui a corda encurtando), mas
  // esse puxão não vira impulso
  s.vy += CUR_SW.G * DT;
  let px = F.x + s.vx * DT, py = F.y + s.vy * DT;
  const dx = px - s.ax, dy = py - s.ay, d = Math.hypot(dx, dy) || 1;
  if (d > s.L) {
    const rx = dx / d, ry = dy / d, vr = s.vx * rx + s.vy * ry;
    px = s.ax + rx * s.L; py = s.ay + ry * s.L;
    s.vx -= vr * rx; s.vy -= vr * ry;
  }
  py = Math.min(py, CUR_SW.MINY);
  F.vx = (px - F.x) / DT; F.vy = (py - F.y) / DT;
  const lim = curLim(), out = (F.x - s.ax) * s.dir;
  // solta: passou do ponto do arco, bateu na parede, o tempo acabou, ou o jogador soltou (especial ou pulo de novo)
  const letGo = s.t > 9 && pressed(M, F, IN.SPECIAL | IN.UP | IN.JUMP, 2);
  if (out > s.L * CUR_SW.OUT || Math.abs(px) >= lim - 2 || s.t >= CUR_SW.MAXT || letGo) {
    if (letGo) consume(M, F, IN.SPECIAL | IN.UP | IN.JUMP);
    curSwingEnd(M, F, true);
  }
}
// roteiro comum do Cipó (chão e ar): prende no quadro f0 e balança até soltar
function curSwingScript(M, F, O, f, f0, air) {
  if (f === f0) curSwingStart(M, F, air);
  else if (f > f0 && F.curSwing) curSwingStep(M, F);
  void O;
}

// ---------- os vaga-lumes: boids ----------
PROJ.curFly = {
  life: CUR_FLY.LIFE, hits: 1, limit: 8,
  hit: { dmg: 13, stun: 13, bstun: 7, kb: [40, 0], akb: [40, -220], stop: 2, h: 'mid', fx: 'curFlyHit', sfx: 'curFly', chip: 1, g: 5 },
  init(M, P, F, O, o) {
    const a = (-150 + o.i * 40) * DEG;   // leque para cima e para trás: saem do cabelo
    P.x = F.x + F.face * 10; P.y = F.y - 150;
    P.vx = F.face * Math.cos(a) * -260 + F.face * 120; P.vy = Math.sin(a) * 300;
    P.face = F.face; P.o.i = o.i; P.o.fed = 0;
  },
  step(M, P) {
    const F = M.fighters[P.owner], O = M.fighters[1 - P.owner], C = CUR_FLY;
    let ax = 0, ay = 0;
    // buscar: o peito do oponente (depois da explosão de saída)
    if (P.t > C.BURST) {
      const tx = O.x, ty = O.y - 96 + Math.sin(P.t * 0.13 + P.o.i * 2.1) * 34;
      const dx = tx - P.x, dy = ty - P.y, d = Math.hypot(dx, dy) || 1;
      ax += (dx / d * C.MAX - P.vx) * 3.2; ay += (dy / d * C.MAX - P.vy) * 3.2;
    }
    // separar: longe dos irmãos
    for (const Q of M.projectiles) {
      if (Q === P || Q.dead || Q.type !== 'curFly' || Q.owner !== P.owner) continue;
      const dx = P.x - Q.x, dy = P.y - Q.y, d = Math.hypot(dx, dy);
      if (d > C.SEP || d < 0.01) continue;
      const k = (1 - d / C.SEP) * C.SEP_F / d;
      ax += dx * k; ay += dy * k;
    }
    // vaguear: cada um tem a sua fase
    ax += Math.sin(P.t * 0.21 + P.o.i * 1.7) * C.WANDER; ay += Math.cos(P.t * 0.17 + P.o.i * 2.9) * C.WANDER;
    const am = Math.hypot(ax, ay);
    if (am > C.FORCE) { ax *= C.FORCE / am; ay *= C.FORCE / am; }
    P.vx += ax * DT; P.vy += ay * DT;
    const v = Math.hypot(P.vx, P.vy);
    if (v > C.MAX) { P.vx *= C.MAX / v; P.vy *= C.MAX / v; }
    P.x += P.vx * DT; P.y = clamp(P.y + P.vy * DT, -460, -18);
    P.face = P.vx >= 0 ? 1 : -1;
    // polinizar: uma vez por planta
    for (const Q of curPlants(M, F)) {
      if (P.o.fed === Q.id || Math.abs(Q.x - P.x) > 60 || P.y < -260) continue;
      P.o.fed = Q.id;
      curGrow(M, Q, CUR_GROW_POLLEN);
      emit(M, 'curPollen', F, { id: Q.id, px: Q.x, py: P.y });
    }
  },
  box(P) { return [P.x - 16, P.y - 16, 32, 32]; },
};

// ---------- ganchos ----------
function curOnTick(M, F, O) {
  curInit(M, F, O);
  // o balanço acaba se o golpe acabou (apanhou, pousou)
  if (F.curSwing && (F.st !== 'attack' || (F.mv !== 'SU' && F.mv !== 'JS'))) curSwingEnd(M, F, false);
  if (F.y >= 0 && F.st !== 'attack') F.curSwung = 0;
}
const curBehind = (A, D) => (A.x - D.x) * D.face < 0;
function curModHit(M, A, D, h, p, P) {
  if (!(D.noTurnT > 0) || !curBehind(A, D)) return h;
  void P;
  return Object.assign({}, h, { dmg: Math.round(h.dmg * CUR_BACK_K), back: true });
}
function curOnContact(M, A, D, r, h, p, P) {
  if (r !== 'hit') return;
  for (const Q of curPlants(M, A)) curGrow(M, Q, h.dmg * CUR_GROW_HIT);
  if (h.back) emit(M, 'curBackHit', A, { target: D.slot, px: p[0], py: p[1] });
  if (D.hp <= 0) return;
  if (h.lost) {
    D.noTurnT = Math.max(D.noTurnT || 0, h.lost);
    emit(M, 'curLost', A, { target: D.slot, t: h.lost, px: D.x, py: D.y });
  }
  if (h.root && D.st === 'hitstun') {
    D.vx = 0;
    playAnim(D, 'curRooted');
    emit(M, 'curRooted', A, { target: D.slot, t: h.root, px: D.x, plant: P ? P.o.plant : 0 });
  }
}
function curCanStart(M, F, id, mv) {
  void M; void mv;
  return id !== 'JS' || !F.curSwung;
}
Object.assign(CHAR_DEFS.curu, { onTick: curOnTick, modHit: curModHit, onContact: curOnContact, canStart: curCanStart });

// ---------- a pegada dos combos ----------
function curJointAt(F, f, joint) {
  const C = charOf(F), S = sampleSkel(C, C.anims['mv.' + F.mv], f);
  return S[joint] || null;
}
// entre f0 e f1 o oponente fica preso num ponto da pose (a ponta do cipó, a mão), desde que o primeiro acerto tenha entrado.
// `ground`: preso de pé, enraizado; senão, erguido pelo cipó
function curGrip(M, F, O, f, f0, f1, o = {}) {
  if (f < f0 || f > f1 || !(F.hitMask & 1) || !CUR_HELD_ST.has(O.st) || O.hp <= 0) return false;
  const p = curJointAt(F, f, o.joint || 'sigil') || curJointAt(F, f, 'hF');
  if (!p) return false;
  const lim = curLim(), k = o.k || 0.5;
  const tx = clamp(F.x + F.face * (p[0] + (o.dx || 0)), -lim, lim);
  if (o.ground && O.st === 'hitstun' && O.y >= -2) {
    O.x = lerp(O.x, tx, k); O.vx = 0; O.noPush = 1;
    O.stunT = Math.max(O.stunT, O.sf + 8);
    const stand = o.anim || 'curRooted';
    if (O.anim !== stand) playAnim(O, stand);
    if (f === f1) O.noPush = 0;
    return true;
  }
  const ty = o.ground ? -14 : Math.min(-2, F.y + p[1] + (o.dy !== undefined ? o.dy : 100));
  if (O.st === 'hitstun') { setState(O, 'juggle'); O.stunT = 12; }
  O.x = lerp(O.x, tx, k); O.y = lerp(O.y, ty, k);
  O.vx = 0; O.vy = 0; O.grav = 1; O.noPush = 1;
  O.stunT = Math.max(O.stunT, O.sf + 8);
  const anim = o.anim || 'curHung';
  if (O.anim !== anim) playAnim(O, anim);
  if (f === f1) O.noPush = 0;
  return true;
}

// ---------- poses de base ----------
Object.assign(CHAR_DEFS.curu.poses, curPoses({
  // unhada: a garra da frente risca de baixo para cima na cara
  curClawW: { hip: [-8, -62], ln: 12, hd: -8, hF: [8, 22], hB: [-22, 10], fF: [32, 0], fB: [-36, 0], aux: 5 },
  curClaw: { hip: [16, -66], ln: 26, hd: -16, hF: [62, -24], hB: [-30, 6], fF: [52, 0], fB: [-40, 0], aux: 5 },
  // tapa de volta: gira o quadril, as costas da mão de trás
  curBackW: { hip: [-6, -64], ln: 10, hd: -6, hF: [14, 16], hB: [-40, -18], fF: [38, 0], fB: [-38, 0], nk: 1 },
  curBack: { hip: [18, -64], ln: 30, hd: -12, hF: [-24, 10], hB: [62, -16], fF: [58, 0], fB: [-40, 0], nk: 1 },
  // cabeçada de brasa: recolhe o pescoço e mete a testa; o cabelo vira labareda
  curButtW: { hip: [-12, -60], ln: -8, hd: 14, hF: [22, 14], hB: [-26, 18], fF: [34, 0], fB: [-40, 0], aux: 1, nk: 1, glow: 0.5 },
  curButt: { hip: [24, -56], ln: 54, hd: -34, hF: [-10, 34], hB: [-36, 22], fF: [60, 0], fB: [-44, 0], aux: 1, nk: 1, glow: 1 },
  curButtEnd: { hip: [14, -60], ln: 34, hd: -16, hF: [10, 30], hB: [-26, 22], fF: [52, 0], fB: [-42, 0], aux: 1, nk: 1, glow: 0.4 },
  // estalo do cipó: o braço vai lá atrás desenrolando o cipó e a ponta estala longe
  curWhipW: { hip: [-14, -66], ln: -10, hd: 0, hF: [-34, -30], hB: [26, 8], fF: [34, 0], fB: [-42, 0], aux: 2, pl: 70, pa: 205 },
  curWhipUp: { hip: [-8, -72], ln: -4, hd: -8, hF: [-6, -60], hB: [24, 10], fF: [36, 0], fB: [-40, 0], aux: 2, pl: 96, pa: 250 },
  curWhip: { hip: [20, -60], ln: 30, hd: -20, hF: [58, -18], hB: [-28, 12], fF: [62, 0], fB: [-44, 0], aux: 2, pl: 128, pa: 2, glow: 0.4 },
  curWhipEnd: { hip: [12, -62], ln: 22, hd: -12, hF: [48, 10], hB: [-22, 16], fF: [56, 0], fB: [-42, 0], aux: 2, pl: 70, pa: 74 },
  // cabeçada do tição: corre dois passos de costas e se joga de testa
  curRamW: { hip: [-18, -56], ln: 20, hd: 10, hF: [-20, 24], hB: [-40, 12], fF: [30, 0], fB: [-50, 0], aux: 1, nk: 1, glow: 0.7 },
  curRam: { hip: [30, -50], ln: 66, hd: -40, hF: [-30, 30], hB: [-50, 18], fF: [70, 0], fB: [-50, 0], aux: 1, nk: 1, glow: 1 },
  curRamEnd: { hip: [18, -56], ln: 40, hd: -18, hF: [16, 30], hB: [-30, 22], fF: [58, 0], fB: [-46, 0], aux: 5, nk: 1, glow: 0.3 },
  // cipó ao céu: agacha com o cipó enrolado e sobe estalando para cima
  curSkyW: { hip: [-4, -44], ln: 28, hd: -4, hF: [26, 34], hB: [-16, 30], fF: [38, 0], fB: [-38, 0], aux: 2, pl: 40, pa: 110 },
  curSkyHit: { hip: [10, -74], ln: 0, hd: -24, hF: [44, -44], hB: [-14, 10], fF: [42, 0], fB: [-32, 0], aux: 2, pl: 108, pa: -74, glow: 0.5 },
  curSkyTop: { hip: [6, -84], ln: -12, hd: -30, hF: [18, -62], hB: [-20, 14], fF: [30, -6], fB: [-22, 0], aux: 2, pl: 112, pa: -98 },
  // coice de calcanhar: o pé virado acerta de calcanhar, reto, na altura do peito
  curKickW: { hip: [-8, -74], ln: -6, hd: -4, hF: [26, -4], hB: [-30, 6], fF: [30, -42], fB: [-14, 0], aux: 1 },
  curKick: { hip: [-10, -76], ln: -28, hd: 6, hF: [6, 10], hB: [-36, -4], fF: [94, -52], fB: [-14, 0], aux: 1 },
  // rasteira de raiz: quase deitado, a perna varre e a mão segura no chão
  curSweepW: { hip: [-4, -42], ln: 30, hd: -8, hF: [32, 36], hB: [-20, 30], fF: [34, 0], fB: [-40, 0], aux: 5 },
  curSweep: { hip: [6, -32], ln: 40, hd: -14, hF: [34, 30], hB: [-32, 20], fF: [100, -6], fB: [-26, 0], aux: 5 },
}));

MOVES.curu = {
  L1: {
    name: 'Unhada', s: 5, a: 3, r: 10,
    anim: [[0, 'ready'], [3, 'curClawW', 'o'], [5, { p: 'curClaw', gh: 0.4 }, 'snap'], [8, 'curClaw'], [12, { p: 'curClaw', hip: [8, -66], hF: [46, 2] }, 'o'], [18, 'ready', 'sine']],
    vel: [[0, 0], [3, 260], [6, 0]],
    hits: [{ f: 5, n: 3, seg: CUR_CLAW, pad: 19, dmg: 32, stun: 18, bstun: 11, kb: [180, 0], stop: 4, h: 'high', fx: 'curClaw', sfx: 'curClaw' }],
    ev: [[5, 'curClawArc']],
    cancel: ['L2', 'K', 'HF', 'HU', 'S', 'X'], cw: [5, 15],
  },
  L2: {
    name: 'Tapa de Volta', s: 6, a: 3, r: 12,
    anim: [[0, 'curClaw'], [3, { p: 'curBackW', gh: 0.2 }, 'o'], [6, { p: 'curBack', gh: 0.5 }, 'snap'], [9, 'curBack'], [14, { p: 'curBack', hB: [46, 0] }, 'o'], [21, 'ready', 'sine']],
    vel: [[0, 0], [3, 220], [7, 0]],
    hits: [{ f: 6, n: 3, seg: CUR_BACKHAND, pad: 19, dmg: 36, stun: 22, bstun: 12, kb: [220, 0], stop: 5, h: 'mid', fx: 'curClaw', sfx: 'curSlap' }],
    ev: [[6, 'curBackArc']],
    cancel: ['L3', 'H', 'HF', 'HU', 'K', 'S', 'X'], cw: [6, 17],
  },
  L3: {
    name: 'Cabeçada de Brasa', s: 8, a: 4, r: 16,
    anim: [[0, 'curBack'], [4, { p: 'curButtW', gh: 0.2 }, 'o'], [8, { p: 'curButt', gh: 0.8 }, 'snap'], [12, { p: 'curButt', gh: 0.2 }], [19, 'curButtEnd', 'o'], [28, 'ready', 'sine']],
    vel: [[0, 0], [4, 0], [6, 420], [10, 120], [12, 0]],
    hits: [{ f: 8, n: 4, seg: CUR_HEAD, pad: 22, dmg: 52, stun: 24, bstun: 13, kb: [440, -60], stop: 7, h: 'high', fx: 'curEmber', sfx: 'curButt', big: 1 }],
    ev: [[4, 'curHairFlare'], [8, 'curButtFx']],
    cancel: ['S', 'X'], cw: [8, 22],
  },
  H: {
    name: 'Estalo do Cipó', s: 14, a: 4, r: 24,
    anim: [
      [0, 'ready'], [5, { p: 'curWhipW' }, 'o'], [10, { p: 'curWhipUp', gh: 0.2 }, 'o'], [12, { p: 'curWhipUp', hip: [-10, -74] }],
      [14, { p: 'curWhip', gh: 1 }, 'snap'], [18, 'curWhip'], [28, 'curWhipEnd', 'o'], [42, 'ready', 'sine'],
    ],
    vel: [[0, 0], [11, 0], [14, 200], [17, 0]],
    hits: [{ f: 14, n: 4, seg: CUR_WHIP, pad: 22, dmg: 88, stun: 26, bstun: 17, kb: [400, 0], stop: 9, h: 'high', fx: 'curWhipHit', sfx: 'curCrack', g: 36, big: 1, chip: 2 }],
    ev: [[5, 'curUncoil'], [14, 'curWhipCrack']],
    cancel: ['S', 'X'], cw: [14, 30],
  },
  HF: {
    name: 'Cabeçada do Tição', s: 13, a: 6, r: 23,
    anim: [[0, 'ready'], [6, { p: 'curRamW', gh: 0.2 }, 'o'], [10, { p: 'curRamW', hip: [-22, -54] }], [13, { p: 'curRam', gh: 1 }, 'snap'], [19, 'curRam'], [27, { p: 'curRamEnd', gh: 0.3 }, 'o'], [42, 'ready', 'sine']],
    vel: [[0, 0], [9, 0], [11, 760], [18, 380], [22, 0]],
    hits: [{ f: 13, n: 6, seg: CUR_HEAD, pad: 24, dmg: 86, stun: 28, bstun: 17, kb: [820, -160], stop: 9, wb: true, h: 'mid', fx: 'curEmberBig', sfx: 'curButt', big: 1, chip: 4 }],
    ev: [[6, 'curHairFlare'], [13, 'curRamFx']],
    cancel: ['S', 'X'], cw: [13, 30],
  },
  HU: {
    name: 'Cipó ao Céu', s: 10, a: 6, r: 22,
    anim: [[0, 'ready'], [5, { p: 'curSkyW', gh: 0.2 }, 'o'], [10, { p: 'curSkyHit', gh: 0.9 }, 'snap'], [13, { p: 'curSkyTop', gh: 0.7 }], [16, { p: 'curSkyTop', gh: 0.3 }], [27, { p: 'curFall', gh: 0 }, 'o'], [38, 'ready', 'sine']],
    vel: [[0, 0], [6, 200], [11, 40], [13, 0]],
    hits: [{ f: 10, n: 6, seg: CUR_WHIP, pad: 24, dmg: 68, stun: 30, bstun: 15, kb: [70, -1180], stop: 8, h: 'mid', fx: 'curWhipHit', sfx: 'curCrack', big: 1, jp: 0, chip: 2 }],
    ev: [[5, 'curUncoil'], [10, 'curSkyArc']],
    jc: true, cancel: ['S', 'X'], cw: [10, 27],
  },
  K: {
    name: 'Coice de Calcanhar', s: 7, a: 4, r: 13,
    anim: [[0, 'ready'], [4, 'curKickW', 'o'], [7, { p: 'curKick', gh: 0.5 }, 'snap'], [11, 'curKick'], [24, 'ready', 'sine']],
    vel: [[0, 0], [5, 160], [8, 0]],
    hits: [{ f: 7, n: 4, seg: CUR_LEG, pad: 21, dmg: 52, stun: 18, bstun: 13, kb: [360, 0], stop: 6, h: 'mid', fx: 'curKick', sfx: 'curKick' }],
    ev: [[7, 'curHeelArc']],
    cancel: ['H', 'HF', 'HU', 'S', 'X'], cw: [7, 19],
  },
  KD: {
    name: 'Rasteira de Raiz', s: 9, a: 5, r: 17,
    anim: [[0, 'ready'], [5, 'curSweepW', 'o'], [9, { p: 'curSweep', gh: 0.6 }, 'snap'], [14, 'curSweep'], [22, 'curSweepW', 'o'], [31, 'ready', 'sine']],
    vel: [[0, 0], [6, 120], [10, 0]],
    hits: [{ f: 9, n: 5, seg: CUR_LEG, pad: 21, dmg: 52, stun: 20, bstun: 12, kb: [200, 0], kd: true, stop: 6, h: 'low', fx: 'curKick', sfx: 'curKick' }],
    ev: [[9, 'curSweepFx']],
    cancel: ['S', 'X'], cw: [9, 22],
  },
};
