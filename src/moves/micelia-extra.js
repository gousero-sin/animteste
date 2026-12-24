// Micélia — o GERENTE da colônia (PROJ.mclMestre), os projéteis (o Estouro, o fio subterrâneo e a chuva), a cinemática
// Primavera Debaixo da Terra e o cadastro em CHAR_DEFS na última linha.
//
// O GERENTE: UM por partida, entidade sem corpo (sólida, em x = 1e6, dono = o rival da primeira Micélia, no começo da
// lista de projéteis). Anda em projStep, depois dos dois slots e antes de qualquer projétil: só em quadros vivos (nada no
// impacto, no super flash nem na cena do supremo). Em cada campo, nesta ordem: o passo do Gray-Scott (quatro com o
// Alimentar), a poda do rival, a Marca, o puxão das hifas. O campo de uma nunca lê o da outra.
'use strict';

const MCL_OFF = 1e6, MCL_FAR = -9000;
const MCL_PULL_T = 5;

// ---------- a poda do rival ----------
// o centro da caixa de um acerto, no mundo (golpe por juntas: o pé, uns 70 u à frente)
const mclHitX = (O, h) => O.x + O.face * (h.box ? h.box[0] + h.box[2] / 2 : 70);
function mclPruneMoves(M, F, O) {
  if (O.st !== 'attack' || !O.mv || O.y < -60) return;
  const mv = moveOf(O);
  if (!mv || !mv.hits) return;
  if (F.mclPrAt !== O.mvAt) { F.mclPrAt = O.mvAt; F.mclPrM = 0; }
  const id = O.mv.split('~')[0], low = (id === 'KD' || id === 'HD') && O.y >= -2;
  for (let i = 0; i < mv.hits.length; i++) {
    const h = mv.hits[i], bit = 1 << i;
    if ((F.mclPrM & bit) || O.mf < h.f || O.mf >= h.f + (h.n || 1)) continue;
    const fire = MCL_FIRE.has(h.fx);
    if (!fire && !(low && h.h === 'low')) continue;
    F.mclPrM |= bit;
    mclPrune(M, F, mclHitX(O, h), fire ? MCL_FIRE_R : MCL_PRUNE_R, fire ? 'fire' : 'low');
  }
}
// projétil de fogo rente ao chão: queima uma vez, onde primeiro encosta na colônia
function mclPruneShots(M, F, O) {
  const bit = 1 << F.slot;
  for (const P of M.projectiles) {
    if (P.dead || P.owner !== O.slot || (P.mclBurnt & bit)) continue;
    const def = projDef(P);
    if (def.solid || !def.hit || !MCL_FIRE.has(projHit(P).fx) || (def.active && !def.active(P))) continue;
    const b = projBox(P);
    if (b[1] + b[3] < -34) continue;
    if (mclPrune(M, F, b[0] + b[2] / 2, MCL_FIRE_R, 'fire')) P.mclBurnt = (P.mclBurnt || 0) | bit;
  }
}
function mclPruneLand(M, F, O) {
  const was = F.mclAir;
  F.mclAir = O.y < -2 && !MCL_OUT_ST.has(O.st) ? 1 : 0;
  if (was && O.y >= -2 && !MCL_OUT_ST.has(O.st)) mclPrune(M, F, O.x, MCL_PRUNE_R, 'land');
}
// ---------- a Marca ----------
function mclMarkTick(M, F, O) {
  for (let i = 0; i < MCL_MARK_MAX; i++) if (F.mclMk[i] > 0) F.mclMk[i]--;
  const on = O.y >= -2 && O.hp > 0 && !MCL_OUT_ST.has(O.st) && mclOnLive(F.mclV, O.x, O.face);
  F.mclStand = on ? F.mclStand + 1 : 0;
  if (F.mclStand < MCL_MARK_AT) return;
  F.mclStand = 0;
  const k = F.mclMk.indexOf(0);
  if (k < 0) { F.mclMk[F.mclMk.indexOf(Math.min(...F.mclMk))] = MCL_MARK_LIFE; return; }
  F.mclMk[k] = MCL_MARK_LIFE;
  F.mclCnt.mark++;
  emit(M, 'mclMark', F, { target: O.slot, n: mclMarks(F), px: O.x, py: O.y });
}
// ---------- o puxão ----------
function mclPullTick(F, O) {
  if (!(F.mclPlT > 0)) return;
  F.mclPlT--;
  const lim = mclLim();
  O.x = clamp(O.x + F.mclPlD, -lim, lim);
}

function mclFieldTick(M, F, O) {
  const n = F.mclFeed > 0 ? MCL_FEED_STEPS : 1, food = F.mclFeed > 0 ? MCL_FEED_K : 1;
  for (let i = 0; i < n; i++) {
    mclFieldStep(F.mclU, F.mclV, F.mclU2, F.mclV2, food);
    const u = F.mclU, v = F.mclV;
    F.mclU = F.mclU2; F.mclV = F.mclV2; F.mclU2 = u; F.mclV2 = v;
  }
  if (F.mclFeed > 0) F.mclFeed--;
  if (F.mclWarnT > 0) F.mclWarnT--;
  mclPruneLand(M, F, O);
  mclPruneMoves(M, F, O);
  mclPruneShots(M, F, O);
  F.mclN = mclCount(F.mclV);
  mclMarkTick(M, F, O);
  mclPullTick(F, O);
}

PROJ.mclMestre = {
  life: 1e9, hits: 1, solid: true, noClash: true, noReflect: true,
  hit: { dmg: 1, stun: 1, kb: [0, 0] },
  init(M, P) { void M; P.x = MCL_OFF; P.y = MCL_FAR; P.t = 1000; },
  active() { return false; },
  box: () => [MCL_OFF, MCL_FAR, 1, 1],
  step(M, P) {
    P.x = MCL_OFF; P.y = MCL_FAR; P.t = 1000;
    for (const F of M.fighters) if (mclIs(F)) { mclInit(M, F); mclFieldTick(M, F, M.fighters[1 - F.slot]); }
  },
};
function mclEnsureMestre(M, F, O) {
  for (const P of M.projectiles) if (!P.dead && P.type === 'mclMestre') return;
  const P = spawnProjectile(M, F, O, 'mclMestre', {});
  P.owner = 1 - F.slot; P.x = MCL_OFF; P.y = MCL_FAR; P.vx = 0; P.vy = 0;
  M.projectiles.splice(M.projectiles.indexOf(P), 1); M.projectiles.unshift(P);
}

// ---------- o Estouro ----------
// o foco marcado: o trecho que contém a célula do aviso ou, se ele se dividiu ou foi podado no meio, o mais perto dela
// que ainda encoste no trecho original
function mclTarget(F, P) {
  let best = null, bd = 4;
  for (const r of mclRuns(F.mclV)) {
    if (P.cell >= r[0] && P.cell <= r[1]) return r;
    if (r[1] < P.a - 2 || r[0] > P.b + 2) continue;
    const d = P.cell < r[0] ? r[0] - P.cell : P.cell - r[1];
    if (d < bd || (d === bd && P.face > 0)) { best = r; bd = d; }
  }
  return best;
}
const MCL_BOOM_H = 168, MCL_BOOM_PAD = 18;
function mclBoom(M, P) {
  const F = M.fighters[P.owner], marks = mclMarks(F), run = P.empty ? null : mclTarget(F, P);
  if (!P.empty && !run) { F.mclCnt.fizz++; emit(M, 'mclFizz', F, { px: P.x, py: 0 }); P.dead = true; return; }
  const n = run ? mclRunN(run) : 0;
  if (run) {
    P.x = mclRunX(run); P.half = n * MCL_DX / 2 + MCL_BOOM_PAD;
    mclConsume(F, run);
    F.mclMk = [0, 0, 0];
    F.mclCnt.burst++; F.mclCnt.cells += n;
    emit(M, 'mclBurst', F, { px: P.x, py: 0, n, marks, half: P.half });
    if (n >= 7) { F.mclCnt.big++; emit(M, 'mclColheita', F, { px: P.x, py: 0, n }); }
  } else emit(M, 'mclPuffOut', F, { px: P.x, py: 0 });
  const big = n >= 10 ? 2 : n >= 5 ? 1 : 0;
  P.hitOverride = Object.assign({}, projHit(P), {
    dmg: mclBurstDmg(n, run ? marks : 0), big, stun: 22 + Math.min(n, MCL_BURST_MAX), chip: 2 + Math.floor(n / 2), g: 14 + 2 * Math.min(n, MCL_BURST_MAX),
    kb: n >= 7 ? [240, -640] : [280, 0], akb: [240, -560], sfx: n >= 7 ? 'mclBoomBig' : 'mclBoom', stop: 6 + big * 3,
  });
}
PROJ.mclEstouro = {
  life: MCL_WARN + 6, hits: 1, noClash: true, noReflect: true, worldOut: true,
  hit: { dmg: MCL_BURST_BASE, stun: 22, bstun: 16, kb: [280, 0], akb: [240, -560], stop: 6, h: 'mid', fx: 'mclBoom', sfx: 'mclBoom', chip: 2 },
  init(M, P, F, O) {
    const run = F.mclV ? mclNearRun(F.mclV, O.x, -F.face) : null;
    P.face = F.face; P.y = 0; P.vx = 0; P.vy = 0; P.half = 56;
    P.empty = !run; P.a = run ? run[0] : -1; P.b = run ? run[1] : -1;
    P.x = run ? mclRunX(run) : F.x + F.face * 96;
    P.cell = run ? (F.face > 0 ? Math.ceil((run[0] + run[1]) / 2) : Math.floor((run[0] + run[1]) / 2)) : -1;
    if (run) P.half = mclRunN(run) * MCL_DX / 2 + MCL_BOOM_PAD;
    F.mclWarnT = MCL_WARN + 1;
    emit(M, 'mclWarn', F, { px: P.x, py: 0, n: run ? mclRunN(run) : 0, a: P.a, b: P.b });
  },
  active(P) { return !P.dead && P.t > MCL_WARN; },
  box(P) { return [P.x - P.half, -MCL_BOOM_H, P.half * 2, MCL_BOOM_H]; },
  step(M, P) {
    // o aviso acompanha o foco enquanto ele cresce
    if (P.t <= MCL_WARN && !P.empty) {
      const run = mclTarget(M.fighters[P.owner], P);
      if (run) { P.x = mclRunX(run); P.half = mclRunN(run) * MCL_DX / 2 + MCL_BOOM_PAD; }
    }
    if (P.t === MCL_WARN + 1) mclBoom(M, P);
  },
};

// ---------- o fio subterrâneo ----------
const MCL_FIO_RUN = 15, MCL_FIO_A = 4, MCL_FIO_D = 340;
PROJ.mclFio = {
  life: MCL_FIO_RUN + MCL_FIO_A + 2, hits: 1, limit: 1, noClash: true, noReflect: true, worldOut: true, solid: false, mclRoot: true,
  hit: { dmg: 56, stun: 26, bstun: 16, kb: [120, 0], akb: [120, -380], stop: 7, h: 'low', fx: 'mclRootHit', sfx: 'mclSprout', chip: 4, big: 1 },
  init(M, P, F) {
    void M;
    P.face = F.face; P.y = 0; P.vx = 0; P.vy = 0; P.x0 = F.x + F.face * 54;
    P.x1 = clamp(F.x + F.face * MCL_FIO_D, -mclLim(), mclLim()); P.x = P.x0;
  },
  active(P) { return P.t > MCL_FIO_RUN && P.t <= MCL_FIO_RUN + MCL_FIO_A; },
  box(P) { return [P.x - 44, -74, 88, 74]; },
  step(M, P) {
    P.x = lerp(P.x0, P.x1, Math.min(1, P.t / MCL_FIO_RUN));
    if (P.t === MCL_FIO_RUN + 1) mclPlant(M, M.fighters[P.owner], P.x, MCL_SF_N, 'thread');
  },
};

// ---------- a chuva de esporos ----------
PROJ.mclChuva = {
  life: 84, hits: 1, limit: 1,
  hit: { dmg: 44, stun: 20, bstun: 14, kb: [160, 0], akb: [120, 240], stop: 5, h: 'mid', fx: 'mclSpore', sfx: 'mclPuff', chip: 4 },
  init(M, P, F) { void M; P.x = F.x + F.face * 84; P.y = F.y - 96; P.face = F.face; P.vx = F.face * 70; P.vy = 150; },
  box(P) { return [P.x - 58, P.y - 34, 116, 68]; },
  step(M, P) {
    void M;
    P.vx *= 0.97; P.vy = 150 + Math.min(P.t, 40) * 1.6;
    P.x += P.vx * DT; P.y += P.vy * DT;
    if (P.y > -22) { P.y = -22; P.vy = 0; P.vx = 0; P.life = Math.min(P.life, P.t + 8); }
  },
};

// ---------- supremo ----------
// dano: 30 da entrada + 34 + 38 + 42 + 46 dos quatro pulsos + 84 do cogumelo = 274
const MCL_X_LEN = 238, MCL_X_FINAL = 190;
const MCL_X_PULSES = [[104, 34], [122, 38], [140, 42], [158, 46]];
const MCL_X_FINAL_DMG = 84;
const MCL_X_TOTAL = MCL_X_OPEN + MCL_X_PULSES.reduce((s, e) => s + e[1], 0) + MCL_X_FINAL_DMG;

Object.assign(MCL_DEF.poses, mclPoses({
  mclXDeep: { hip: [4, -34], ln: 58, hd: 6, hF: [36, 48], hB: [30, 42], fF: [40, 0], fB: [-36, 0], aux: 0, pl: 1 },
  // cada pulso: ergue uma palma de cada vez, sem tirar os pés do chão
  mclXPulseA: { hip: [2, -62], ln: 16, hd: -6, hF: [50, -30], hB: [-14, 26], fF: [36, 0], fB: [-34, 0], aux: 0.8 },
  mclXPulseB: { hip: [2, -66], ln: 10, hd: -8, hF: [20, 24], hB: [46, -36], fF: [36, 0], fB: [-34, 0], aux: 0.8 },
  mclXRiseW: { hip: [-2, -46], ln: 30, hd: 12, hF: [26, 36], hB: [10, 38], fF: [32, 0], fB: [-34, 0], aux: 0, pl: 1 },
  mclXRise: { hip: [0, -90], ln: -12, hd: -22, hF: [42, -48], hB: [-40, -46], fF: [22, 0], fB: [-24, 0], aux: 1, pl: -1 },
}));
MCL_DEF.anims['cine.mclPrimavera'] = {
  k: [
    [0, { p: 'mclXPlunge', gh: 0.6 }], [18, { p: 'mclXDeep', gh: 0 }, 'sine'], [60, { p: 'mclXDeep', hd: 18 }, 'sine'], [96, 'mclXDeep', 'sine'],
    ...MCL_X_PULSES.flatMap(([f], i) => [[f - 5, { p: 'mclXDeep', hip: [4, -46] }, 'o'], [f, { p: i % 2 ? 'mclXPulseB' : 'mclXPulseA', gh: 0.5 }, 'snap'], [f + 7, { p: i % 2 ? 'mclXPulseB' : 'mclXPulseA', gh: 0.1 }]]),
    [MCL_X_FINAL - 14, 'mclXRiseW', 'o'], [MCL_X_FINAL - 2, { p: 'mclXRiseW', hip: [-2, -42] }, 'sine'], [MCL_X_FINAL + 2, { p: 'mclXRise', gh: 0.8 }, 'snap'], [MCL_X_FINAL + 24, { p: 'mclXRise', gh: 0 }, 'sine'], [MCL_X_LEN, 'mclBow', 'sine'],
  ],
  blend: 2,
};
CINE.mclPrimavera = {
  len: MCL_X_LEN, aAnim: 'cine.mclPrimavera',
  vAnim: [[0, 'cineHit'], [20, 'cineHitLoop'], [MCL_X_PULSES[0][0], 'airHit'], [MCL_X_PULSES[1][0], 'cineHit'], [MCL_X_PULSES[2][0], 'airHit'], [MCL_X_PULSES[3][0], 'cineHit'], [MCL_X_FINAL - 8, 'cineHitLoop']],
  setup(M, A, D) {
    mclInit(M, A);
    // o cogumelo do palco tem 260 u de cada lado: o centro da cena fica dentro da arena nos dois cantos, com Micélia a
    // 190 u atrás dele
    const f = A.face, lim = ARENA.half - ARENA.wallPad - 30, lo = -lim + (f > 0 ? 200 : 60), hi = lim - (f > 0 ? 60 : 200), cx = clamp(D.x, lo, hi), ax = cx - f * 190;
    emit(M, 'mclXSetup', A, { target: D.slot, cx, side: f });
    return {
      a: [[0, A.x, A.y], [6, A.x, A.y], [26, ax, 0, 'sine'], [MCL_X_LEN, ax, 0]],
      v: [[0, D.x, D.y], [16, cx, 0, 'sine'], [MCL_X_PULSES[0][0] - 1, cx, 0],
        ...MCL_X_PULSES.map(([g], i) => [g + 8, cx + f * (i % 2 ? 10 : -10), -60 - i * 34, 'o']),
        [MCL_X_FINAL - 8, cx, -196, 'sine'], [MCL_X_FINAL - 1, cx, -204, 'sine']],
    };
  },
  events: [
    [4, 'mclXDescend'], [34, 'mclXBranch'], [70, 'mclXDraw'], [96, 'mclXSurface'],
    ...MCL_X_PULSES.map(([f], k) => [f - 2, 'mclXPulse', { k }]),
    ...MCL_X_PULSES.map(([f, dmg]) => [f, 'dmg', { dmg, fx: 'mclCap', sfx: 'mclSprout', big: 0 }]),
    [MCL_X_FINAL - 24, 'mclXGiant'], [MCL_X_FINAL - 2, 'mclXOpenCap'],
  ],
  final: { f: MCL_X_FINAL, hit: { dmg: MCL_X_FINAL_DMG, stun: 44, kb: [700, -560], akb: [700, -600], wb: true, stop: 20, h: 'high', fx: 'mclXFinal', sfx: 'mclXFinal', big: 2 } },
  cam: [[0, 'attacker', 0.9], [16, 'mid', 1.05], [34, 'mid', 1.15], [70, 'victim', 1.2], [98, 'mid', 1.0], [MCL_X_PULSES[1][0], 'mid', 0.9], [MCL_X_FINAL - 22, 'mid', 0.66], [MCL_X_FINAL + 14, 'mid', 0.62], [MCL_X_LEN - 10, 'attacker', 0.95], [MCL_X_LEN, 'attacker', 1]],
};

CHAR_DEFS.micelia = MCL_DEF;
