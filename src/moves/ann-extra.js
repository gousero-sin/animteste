// Ann — os FRAGMENTOS como corpos do MoveGo dentro da simulação, o gerente, o radar do aríete, a câmera e o cadastro.
//
// O MUNDO: um MoveGoWorld por Ann, 3 cápsulas pesadas sem juntas; apagada fica presa (massa inversa zero) e longe; viva,
// cai, quica e rola. O estado é o Float64Array F.anvW (MoveGoWorld.adopt a cada quadro). Só mg-math.js.
//
// O GERENTE (PROJ.anvMestre): um por partida, sem corpo, no molde do `chrono` e do Yǒng (sólido, x = 1e6, dono trocado,
// P.t em 1000). Em projStep, depois dos dois slots e na ordem deles: (1) envelhece e dá o passo da física; (2) por Ann,
// aríetes, acertos (com pinv e giro defensivo), Agulha e cone, Mausoléu, Grilhão e nevasca; (3) os radares.
'use strict';

const ANV_NB = 3, ANV_NJ = 0;
const ANV_GRAV = 2600, ANV_WALL_PAD = 12, ANV_PARK_Y = -6000;
const ANV_OFF = 1e6, ANV_FAR = -9000;
const ANV_FRAG_TALL = 26;
const ANV_RAM_V = 300, ANV_RAM_DMG = 44, ANV_BURST_DMG = 30, ANV_BURST_R = 125;
const ANV_ROOT_RUN = new Set(['dash', 'backdash', 'run']);
const ANV_TMP = new Float64Array(4), ANV_PA = new Float64Array(2), ANV_PB = new Float64Array(2);

// ---------- o mundo ----------
function anvWorldMake() {
  const W = new MoveGoWorld(ANV_NB, ANV_NJ, { substeps: 8, gravity: ANV_GRAV, floor: 0, wall: ARENA.half - ANV_WALL_PAD, mu: 0.85, rest: 0.22, restMin: 240, linDamp: 0.05 });
  for (let b = 0; b < ANV_NB; b++) W.addBody({ m: 3, half: 13, rad: 10, root: true, heavy: true, mu: 1.0 });
  for (let b = 0; b < ANV_NB; b++) anvPark(W, b);
  return W.st;
}
const ANV_WORLDS = new WeakMap();
function anvWorld(F) {
  let W = ANV_WORLDS.get(F.anvW);
  if (!W) { W = MoveGoWorld.adopt(F.anvW, ANV_NB, ANV_NJ); ANV_WORLDS.set(F.anvW, W); }
  return W;
}
// apagado: preso (massa inversa zero) e estacionado no alto, longe de tudo
function anvPark(W, b) {
  const st = W.st, k = W.bo(b);
  st[k + MG_B_IM] = 0; st[k + MG_B_II] = 0;
  st[k + MG_B_VX] = st[k + MG_B_VY] = st[k + MG_B_W] = 0;
  st[k + MG_B_X] = st[k + MG_B_PX] = 0; st[k + MG_B_Y] = st[k + MG_B_PY] = ANV_PARK_Y;
  st[k + MG_B_C] = st[k + MG_B_PC] = 0; st[k + MG_B_S] = st[k + MG_B_PS] = -1;
  st[k + MG_B_GRAV] = 1;
}
// põe o corpo b no centro (x, y) com a direção (dx, dy) do mundo; o ângulo sai no referencial do lado f e é espelhado à
// mão (no slot espelhado o par cos/sin sai exatamente espelhado, bit a bit)
function anvSetBody(W, b, x, y, dx, dy, f) {
  const a = mgAtan2(dy, dx * f), st = W.st, k = W.bo(b);
  st[k + MG_B_X] = st[k + MG_B_PX] = x; st[k + MG_B_Y] = st[k + MG_B_PY] = y;
  st[k + MG_B_C] = st[k + MG_B_PC] = mgCos(a) * f; st[k + MG_B_S] = st[k + MG_B_PS] = mgSin(a);
  st[k + MG_B_VX] = st[k + MG_B_VY] = st[k + MG_B_W] = 0;
}
function anvFragAt(W, i, out) { out[0] = W.bget(i, MG_B_X); out[1] = W.bget(i, MG_B_Y); return out; }
function anvFragVel(W, i) {
  const vx = W.bget(i, MG_B_VX), vy = W.bget(i, MG_B_VY);
  ANV_TMP[0] = vx; ANV_TMP[1] = vy; ANV_TMP[2] = MG_SQRT(vx * vx + vy * vy);
  return ANV_TMP;
}

// ---------- nascer, morrer, chutar ----------
// um Fragmento novo em (x, y) com a velocidade (vx, vy) e o giro w do mundo; o quarto substitui o mais velho
function anvFragSpawn(M, F, x, y, vx, vy, w, why) {
  anvInit(M, F);
  if (!F.anvW) return -1;
  let i = F.anvFs.indexOf(0);
  if (i < 0) {
    i = 0;
    for (let j = 1; j < ANV_FRAGS; j++) if (F.anvFn[j] < F.anvFn[i]) i = j;
    anvFragKill(M, F, i, 'replace');
  }
  const W = anvWorld(F), lim = anvLim() - 20, f = F.face < 0 ? -1 : 1;
  // de pé (meia-altura 13 + raio 10): nasce sem tocar o chão, senão o contato vira um pulo de 1400 u/s
  const px = clamp(x, -lim, lim), py = Math.min(y, -ANV_FRAG_TALL);
  anvSetBody(W, i, px, py, f * 0.12, -1, f);
  const st = W.st, k = W.bo(i);
  st[k + MG_B_IM] = 1 / st[k + MG_B_M]; st[k + MG_B_II] = 1 / st[k + MG_B_I];
  st[k + MG_B_VX] = vx; st[k + MG_B_VY] = vy; st[k + MG_B_W] = w; st[k + MG_B_GRAV] = 1;
  F.anvFs[i] = 1; F.anvFt[i] = 0; F.anvFk[i] = 0; F.anvFhit[i] = 0; F.anvKick[i] = -1; F.anvFn[i] = ++F.anvSeq;
  F.anvFrags++;
  emit(M, 'anvFrag', F, { i, px, py, why });
  return i;
}
function anvFragKill(M, F, i, why) {
  if (!F.anvFs[i]) return;
  const W = anvWorld(F), q = anvFragAt(W, i, ANV_PA), px = q[0], py = q[1];
  anvPark(W, i);
  F.anvFs[i] = 0; F.anvFk[i] = 0;
  const P = anvRadarOf(M, F, i);
  if (P) killProj(M, P, 'anvGone');
  if (F.anvR) F.anvR[i] = 0;
  emit(M, 'anvFragGone', F, { i, px, py, why });
}
function anvFragLaunch(W, i, vx, vy, w) {
  W.bset(i, MG_B_VX, vx); W.bset(i, MG_B_VY, vy); W.bset(i, MG_B_W, w); W.bset(i, MG_B_GRAV, 1);
}

// ---------- fase 1: o passo do mundo ----------
function anvStepWorld(M, F) {
  anvInit(M, F);
  if (!F.anvW || !anvFragCount(F)) return false;
  const W = anvWorld(F);
  for (let i = 0; i < ANV_FRAGS; i++) {
    if (!F.anvFs[i]) continue;
    if (++F.anvFt[i] >= ANV_FRAG_LIFE) anvFragKill(M, F, i, 'crumble');
  }
  if (!anvFragCount(F)) return true;
  W.step(1 / 60);
  // o aríete perde a força: volta a ser lápide parada
  for (let i = 0; i < ANV_FRAGS; i++) if (F.anvFs[i] && F.anvFk[i] === 1 && anvFragVel(W, i)[2] < ANV_RAM_V * 0.6) F.anvFk[i] = 0;
  return true;
}

// ---------- acertos ----------
const anvTouch = (W, i, boxes) => capsuleBoxHit(W.endPoint(i, -1, ANV_PA), W.endPoint(i, 1, ANV_PB), W.bget(i, MG_B_RAD), boxes);
// as caixas ativas de um golpe da Ann marcado `anvRam` (o que chuta os Fragmentos)
function anvRamBoxes(A) {
  if (A.st !== 'attack') return null;
  const mv = moveOf(A);
  if (!mv || !mv.anvRam || !mv.hits.length) return null;
  const out = [];
  for (const h of mv.hits) {
    const k = A.mf - h.f;
    if (k < 0 || k >= h.n || !h.boxes[k]) continue;
    for (const b of h.boxes[k]) out.push(worldBox(A, b));
  }
  return out.length ? out : null;
}
function anvKicks(M, F, W) {
  const boxes = anvRamBoxes(F);
  if (!boxes) return;
  const mv = moveOf(F), up = mv.anvRam === 'up';
  for (let i = 0; i < ANV_FRAGS; i++) {
    if (!F.anvFs[i] || F.anvKick[i] === F.mvAt || !anvTouch(W, i, boxes)) continue;
    F.anvKick[i] = F.mvAt;
    const q = anvFragAt(W, i, ANV_PA), d = anvSide(q[0] - F.x, F.face);
    anvFragLaunch(W, i, d * (up ? 240 : 940), up ? -1050 : -340, d * 14);
    F.anvFk[i] = 1; F.anvFhit[i] = 0; F.anvRams++;
    emit(M, 'anvRam', F, { i, px: q[0], py: q[1], dir: d });
  }
}
function anvRamHit(dmg, dir) {
  const h = Object.assign({}, HIT_DEFAULTS, { dmg, stun: 22, bstun: 14, kb: [460, -120], akb: [400, -420], stop: 7, h: 'mid', fx: 'anvShatter', sfx: 'anvRam', chip: 4, big: 1, idx: 0, dir, anvFrag: 1 });
  h.g = Math.round(dmg * 0.4);
  return h;
}
function anvRams(M, F, O, W) {
  const hb = hurtboxes(O);
  if (!hb.length) return;
  const rb = reflectBoxOf(O);
  for (let i = 0; i < ANV_FRAGS; i++) {
    if (!F.anvFs[i] || F.anvFk[i] !== 1 || F.anvFhit[i]) continue;
    const v = anvFragVel(W, i), sp = v[2], vx = v[0];
    if (sp < ANV_RAM_V) continue;
    // a parede do rival para o aríete
    const wall = wallTouched(M, O, bs => anvTouch(W, i, bs));
    if (wall) { F.anvFhit[i] = 1; F.anvFk[i] = 2; W.bset(i, MG_B_VX, -vx * 0.3); damageWall(M, wall, 0, F); continue; }
    // o giro defensivo rebate o aríete (para fora do rival, girando ao contrário); a invulnerabilidade o deixa passar
    if (rb) {
      const q = anvTouch(W, i, [rb]);
      if (q) {
        const d = anvSide(q[0] - O.x, O.face);
        anvFragLaunch(W, i, d * clamp(Math.abs(vx) * 1.1, 360, 1000), -300, -W.bget(i, MG_B_W));
        F.anvFk[i] = 2;
        emit(M, 'reflect', O, { px: q[0], py: q[1] });
        continue;
      }
    }
    if (O.pinv) continue;
    const p = anvTouch(W, i, hb);
    if (!p) continue;
    const dir = anvSide(vx, F.face), dmg = Math.max(1, Math.round(ANV_RAM_DMG * clamp(sp / 900, 0.64, 1.1)));
    const P = anvRadar(M, F, O, i, W);
    F.anvFhit[i] = 1; F.anvFk[i] = 2;
    const r = applyContact(M, F, O, anvRamHit(dmg, dir), p, P);
    // quica no rival com a troca de impulso
    W.bset(i, MG_B_VX, -vx * 0.3); W.bset(i, MG_B_VY, Math.min(v[1], 0) * 0.4 - 240); W.bset(i, MG_B_W, -W.bget(i, MG_B_W) * 0.5);
    emit(M, 'anvRamHit', F, { i, r, px: p[0], py: p[1], dir, target: O.slot });
  }
}
// o estouro: espinhos radiais em volta do Fragmento; acerta o rival que estiver no raio
function anvFragBurst(M, F, O, i, why) {
  const W = anvWorld(F), q = anvFragAt(W, i, ANV_PB), x = q[0], y = q[1];
  const P = M.phase === 'fight' && !O.pinv ? anvRadar(M, F, O, i, W) : null;
  anvFragKill(M, F, i, why);
  F.anvBursts++;
  emit(M, 'anvBurst', F, { i, px: x, py: y, why });
  if (!P) return;
  const box = [x - ANV_BURST_R, y - ANV_BURST_R - 30, ANV_BURST_R * 2, ANV_BURST_R * 2 + 30];
  for (const hu of hurtboxes(O)) {
    const p = overlapBox(box, hu);
    if (!p) continue;
    // a mina da Meia-Volta: o rival arremessado contra ela segue voando para o mesmo lado, mais alto
    const mine = why === 'mine', away = anvSide(O.x - x, F.face), dir = mine ? anvSide(O.vx, away) : away;
    const h = Object.assign({}, HIT_DEFAULTS, { dmg: ANV_BURST_DMG, stun: 24, bstun: 12, kb: mine ? [380, -640] : [320, -260], akb: mine ? [380, -680] : [300, -520], stop: 6, h: 'mid', fx: 'anvShatter', sfx: 'anvShatter', chip: 4, idx: 0, dir, anvFrag: 1 });
    h.g = Math.round(h.dmg * 0.4);
    applyContact(M, F, O, h, p, P);
    break;
  }
  killProj(M, P, 'anvBurst');
}
// a Agulha e o cone detonam o Fragmento que tocam; a Agulha estoura num cone atrás do impacto
function anvNeedles(M, F, O, W) {
  for (const P of M.projectiles) {
    if (P.dead || P.owner !== F.slot || (P.type !== 'anvAgulha' && P.type !== 'anvCone')) continue;
    const box = projBox(P);
    for (let i = 0; i < ANV_FRAGS; i++) {
      if (!F.anvFs[i] || !anvTouch(W, i, [box])) continue;
      const q = anvFragAt(W, i, ANV_PA), qx = q[0], qy = q[1];
      anvFragBurst(M, F, O, i, P.type === 'anvAgulha' ? 'needle' : 'cone');
      if (P.type === 'anvAgulha' && !P.dead) { anvConeAt(M, F, O, qx, qy, sgn(P.vx) || F.face, 1); killProj(M, P, 'anvFrag'); break; }
    }
  }
}
// o alvo da Agulha que mergulha: o Fragmento vivo mais perto à frente da mão (30 a 620 u), no chão ou perto dele
function anvNeedleAim(F, x0) {
  if (!F.anvFs || !F.anvW || !anvFragCount(F)) return null;
  const W = anvWorld(F);
  let best = null, bd = 1e9;
  for (let i = 0; i < ANV_FRAGS; i++) {
    if (!F.anvFs[i]) continue;
    const q = anvFragAt(W, i, ANV_PA), d = (q[0] - x0) * F.face;
    if (d > 30 && d < 620 && q[1] > -90 && d < bd) { bd = d; best = [q[0], q[1]]; }
  }
  return best;
}
// o Fragmento armado pela Meia-Volta Glacial (anvFk 3) estoura quando o corpo do rival o toca; fora do golpe desarma
function anvMines(M, F, O, W) {
  const live = F.st === 'attack' && F.mv === 'KCB';
  for (let i = 0; i < ANV_FRAGS; i++) {
    if (!F.anvFs[i] || F.anvFk[i] !== 3) continue;
    if (!live) { F.anvFk[i] = 0; continue; }
    if (anvTouch(W, i, hurtboxes(O))) anvFragBurst(M, F, O, i, 'mine');
  }
}
// o pé preso: sem corrida nem passo rápido (o deslocamento do quadro volta para perto do quadro anterior)
function anvRootStep(M, O) {
  if (!(O.anvRootT > 0)) return;
  O.anvRootT--;
  if (O.y < -4 || !ANV_ROOT_RUN.has(O.st)) return;
  const Q = anvFoe(O);
  O.x = Q.x + (O.x - Q.x) * 0.15;
  O.vx *= 0.15;
}
// a nevasca do Mausoléu desacelera quem está perto (sem desfazer o Grilhão, que é mais forte)
function anvBlizzard(F, O) {
  if (F.st !== 'attack' || F.mv !== 'HD' || F.mf < ANV_TOMB_INV[0] || F.mf > ANV_TOMB_INV[1]) return;
  if (Math.abs(O.x - F.x) > ANV_TOMB_R) return;
  if (O.moveT > 3 && O.moveK <= ANV_TOMB_SLOW) return;
  O.moveK = ANV_TOMB_SLOW; O.moveT = Math.max(O.moveT, 3);
}
function anvStrikes(M, F, O) {
  const W = F.anvW ? anvWorld(F) : null;
  if (M.phase === 'fight') {
    if (W && anvFragCount(F)) { anvKicks(M, F, W); anvRams(M, F, O, W); anvNeedles(M, F, O, W); anvMines(M, F, O, W); }
    // o Mausoléu estourou: todos os Fragmentos detonam em cadeia
    if (F.anvDetonate) {
      F.anvDetonate = 0;
      if (W) for (let i = 0; i < ANV_FRAGS; i++) if (F.anvFs[i]) anvFragBurst(M, F, O, i, 'tomb');
    }
    anvBlizzard(F, O);
  }
  anvRootStep(M, O);
}

// ---------- os radares: o projétil que deixa a IA rival (e os kits que varrem projéteis) enxergar o aríete ----------
function anvRadarOf(M, F, i) {
  const id = F.anvR ? F.anvR[i] : 0;
  if (!id) return null;
  for (const P of M.projectiles) if (P.id === id && !P.dead && P.type === 'anvLasca' && P.owner === F.slot) return P;
  return null;
}
function anvRadar(M, F, O, i, W) {
  if (!F.anvR) F.anvR = [0, 0, 0];
  let P = anvRadarOf(M, F, i);
  if (!P) { P = spawnProjectile(M, F, O, 'anvLasca', { i }); F.anvR[i] = P.id; }
  const q = anvFragAt(W, i, ANV_PB), v = anvFragVel(W, i);
  P.x = q[0]; P.y = q[1]; P.vx = v[0]; P.vy = v[1]; P.face = anvSide(v[0], F.face); P.t = 1;
  return P;
}
function anvRadarSync(M, F, O) {
  if (!F.anvW) return;
  const W = anvWorld(F);
  for (let i = 0; i < ANV_FRAGS; i++) {
    const danger = F.anvFs[i] && F.anvFk[i] === 1 && !F.anvFhit[i] && anvFragVel(W, i)[2] >= ANV_RAM_V;
    if (danger) { anvRadar(M, F, O, i, W); continue; }
    const P = anvRadarOf(M, F, i);
    if (P) killProj(M, P, 'anvRest');
    if (F.anvR) F.anvR[i] = 0;
  }
}
PROJ.anvLasca = {
  life: 1e9, hits: 99, noClash: true, noReflect: true, pierce: true,
  hit: { dmg: 1, stun: 1, kb: [0, 0] },
  init(M, P, F, O, o) { P.x = F.x; P.y = F.y - 60; P.anvI = o.i; P.face = F.face; },
  // nunca acerta sozinho (quem acerta é a cápsula, no gerente); "novo" para a IA rival enxergar
  step(M, P) { P.t = 1; },
  active() { return false; },
  box(P) { return [P.x - 22, P.y - 26, 44, 52]; },
};
PROJ.anvMestre = {
  life: 1e9, hits: 1, solid: true, noClash: true, noReflect: true,
  hit: { dmg: 1, stun: 1, kb: [0, 0] },
  init(M, P) { P.x = ANV_OFF; P.y = ANV_FAR; P.t = 1000; },
  active() { return false; },
  box: () => [ANV_OFF, ANV_FAR, 1, 1],
  step(M, P) {
    P.x = ANV_OFF; P.y = ANV_FAR; P.t = 1000;
    const A = M.fighters[0], B = M.fighters[1];
    if (A.anvFs) anvStepWorld(M, A);
    if (B.anvFs) anvStepWorld(M, B);
    if (A.anvFs) anvStrikes(M, A, B);
    if (B.anvFs) anvStrikes(M, B, A);
    if (A.anvFs) anvRadarSync(M, A, B);
    if (B.anvFs) anvRadarSync(M, B, A);
  },
};
// um gerente por partida, no começo da lista: anda a física antes de qualquer projétil
function anvEnsureMestre(M, F, O) {
  for (const P of M.projectiles) if (!P.dead && P.type === 'anvMestre') return;
  const P = spawnProjectile(M, F, O, 'anvMestre', {});
  P.owner = 1 - F.slot; P.x = ANV_OFF; P.y = ANV_FAR; P.vx = 0; P.vy = 0;
  M.projectiles.splice(M.projectiles.indexOf(P), 1); M.projectiles.unshift(P);
}

// ---------- câmera ----------
// os Fragmentos que a câmera tenta enquadrar (só leitura do estado)
const ANV_CAM = [[0, 0], [0, 0], [0, 0]], ANV_CAM_OUT = [];
ANV_DEF.cameraPoints = F => {
  if (!F.anvFs || !F.anvW) return null;
  ANV_CAM_OUT.length = 0;
  let W = null;
  for (let i = 0; i < ANV_FRAGS; i++) {
    if (!F.anvFs[i]) continue;
    W = W || anvWorld(F);
    const q = anvFragAt(W, i, ANV_PB), o = ANV_CAM[i];
    o[0] = q[0]; o[1] = q[1];
    ANV_CAM_OUT.push(o);
  }
  return ANV_CAM_OUT.length ? ANV_CAM_OUT : null;
};

// ---------- cadastro ----------
CHAR_DEFS.ann = ANV_DEF;
