// Sigma — o mundo MoveGo das Micro-Singularidades dentro da simulação, o gerente único PROJ.sgmMestre, a Distorção
// Temporal em projéteis (dilatação no horizonte, lente relativística nas Lanças de Fótons e Inversão Causal), o
// Colapso Binário, a câmera e o cadastro final em CHAR_DEFS.sigma.
//
// REGRAS DE DETERMINISMO E SIMETRIA:
//  - Somente mg-math.js (mgSin, mgCos, mgAtan2, MG_SQRT) neste arquivo; ZERO Math.sin/cos/atan2/hypot/pow/random/**.
//  - O mundo MoveGo tem 2 corpos livres e 0 juntas, guardado em F.sgmW (Float64Array) e adotado via WeakMap.
//  - UM gerente PROJ.sgmMestre por partida (no início de M.projectiles, solid: true, x = 1e6, y = -9000, dono trocado,
//    t = 1000, active() => false) roda no projStep DEPOIS dos dois slots, em quatro fases na ordem dos slots (0 e 1):
//     (1) passos dos mundos MoveGo (atração binária, amortecimento orbital, quiques, transições, fusão binária);
//     (2) acertos das singularidades em voo rápido (respeitando O.pinv e reflect), ondas de Colapso Binário e puxão suave;
//     (3) Distorção Temporal em projéteis (projéteis rivais desacelerados a 12% no horizonte/Domo; Lanças de Fótons de
//         Sigma congelam 10 q ao atravessar uma singularidade e disparam aceleradas);
//     (4) sincronia dos projéteis-radar PROJ.sgmOrbe (somente enquanto a singularidade voa rápido e pode acertar!).
'use strict';

const SGM_NB = 2, SGM_NJ = 0;
const SGM_GRAV = 950, SGM_WALL_PAD = 24;
const SGM_ORB_RAD = 20, SGM_DANGER_V = 260, SGM_FLY_MAX = 26;
const SGM_OFF_X = 1e6, SGM_OFF_Y = -9000;
const SGM_PA = new Float64Array(2), SGM_PB = new Float64Array(2);
const SGM_NO_PULL_ST = { cine: 1, cineVictim: 1, grabbed: 1, ko: 1, koDown: 1 };

// ---------- mundo MoveGo das Micro-Singularidades ----------
function sgmWorldMake() {
  const W = new MoveGoWorld(SGM_NB, SGM_NJ, {
    substeps: 8, gravity: SGM_GRAV, floor: 0, wall: ARENA.half - SGM_WALL_PAD,
    mu: 0.15, rest: 0.72, restMin: 90, linDamp: 0.02,
  });
  for (let i = 0; i < SGM_NB; i++) {
    W.addBody({ m: 1.5, half: 2, rad: SGM_ORB_RAD, root: true });
    sgmPinOrb(W, i, true);
  }
  return W.st;
}

const SGM_WORLDS = new WeakMap();
function sgmWorld(F) {
  let W = SGM_WORLDS.get(F.sgmW);
  if (!W) { W = MoveGoWorld.adopt(F.sgmW, SGM_NB, SGM_NJ); SGM_WORLDS.set(F.sgmW, W); }
  return W;
}

function sgmPinOrb(W, i, pinned) {
  const st = W.st, k = W.bo(i);
  st[k + MG_B_IM] = pinned ? 0 : 1 / st[k + MG_B_M];
  st[k + MG_B_II] = pinned ? 0 : 1 / st[k + MG_B_I];
  st[k + MG_B_VX] = st[k + MG_B_VY] = st[k + MG_B_W] = 0;
  st[k + MG_B_GRAV] = pinned ? 0 : 1;
  if (pinned) { st[k + MG_B_X] = st[k + MG_B_PX] = 0; st[k + MG_B_Y] = st[k + MG_B_PY] = -9000; }
}

function sgmOrbAt(W, i, out) {
  out[0] = W.bget(i, MG_B_X); out[1] = W.bget(i, MG_B_Y);
  return out;
}

function sgmOrbSpeed(W, i) {
  const vx = W.bget(i, MG_B_VX), vy = W.bget(i, MG_B_VY);
  return MG_SQRT(vx * vx + vy * vy);
}

// cria (ou substitui a mais antiga) uma Micro-Singularidade física
// mode: 1 = SGM_FLY (voa e acerta), 2 = SGM_ORBIT (planta estabilizada)
function sgmSpawnOrb(M, F, x, y, vx, vy, mode, kind) {
  sgmInit(M, F);
  if (!F.sgmW) return -1;
  const W = sgmWorld(F);
  // escolhe slot vazio; se os dois cheios, substitui o mais antigo (menor sgmSeq)
  let slot = F.sgmS[0] === SGM_OFF ? 0 : F.sgmS[1] === SGM_OFF ? 1 : (F.sgmSeq[0] <= F.sgmSeq[1] ? 0 : 1);
  if (F.sgmS[slot] !== SGM_OFF) {
    const old = sgmOrbAt(W, slot, SGM_PA);
    emit(M, 'sgmOrbEnd', F, { i: slot, px: old[0], py: old[1], why: 'replace' });
    sgmKillRadar(M, F, slot);
  }
  const lim = ARENA.half - SGM_WALL_PAD - 4;
  const px = clamp(x, -lim, lim), py = clamp(y, -330, -34);
  sgmPinOrb(W, slot, false);
  const st = W.st, k = W.bo(slot);
  st[k + MG_B_X] = st[k + MG_B_PX] = px;
  st[k + MG_B_Y] = st[k + MG_B_PY] = py;
  st[k + MG_B_C] = st[k + MG_B_PC] = 1;
  st[k + MG_B_S] = st[k + MG_B_PS] = 0;
  st[k + MG_B_VX] = vx; st[k + MG_B_VY] = vy;
  st[k + MG_B_W] = sgmSide(vx, F.face) * 6;
  st[k + MG_B_GRAV] = mode === SGM_FLY ? 0.55 : 0;
  F.sgmS[slot] = mode; F.sgmT[slot] = 0; F.sgmHit[slot] = mode === SGM_FLY ? 0 : 1;
  F.sgmKind[slot] = kind || 1;
  F.sgmV0[slot] = MG_SQRT(vx * vx + vy * vy) || 1;
  F.sgmSeq[slot] = F.sgmNextSeq++;
  F.sgmSpawned++;
  emit(M, 'sgmOrbSpawn', F, { i: slot, px, py, vx, vy, mode });
  return slot;
}

function sgmKillOrb(M, F, W, i, why) {
  if (!F.sgmS || F.sgmS[i] === SGM_OFF) return;
  const q = sgmOrbAt(W, i, SGM_PA);
  sgmPinOrb(W, i, true);
  F.sgmS[i] = SGM_OFF; F.sgmT[i] = 0; F.sgmHit[i] = 0;
  sgmKillRadar(M, F, i);
  emit(M, 'sgmOrbEnd', F, { i, px: q[0], py: q[1], why });
}

function sgmClearAll(M, F) {
  if (!F.sgmW || !F.sgmS) return;
  const W = sgmWorld(F);
  for (let i = 0; i < SGM_NB; i++) if (F.sgmS[i] !== SGM_OFF) sgmKillOrb(M, F, W, i, 'clear');
  F.sgmDomeT = 0; F.sgmDilCount = 0; F.sgmInvReq = 0; F.sgmRelReq = 0;
}

// escolhe qual Micro-Singularidade converter em Buraco Branco (far = true pega a mais distante do rival)
function sgmPickTpOrb(F, O, far) {
  if (!F.sgmW || !F.sgmS) return -1;
  const W = sgmWorld(F), Q = sgmFoe(O);
  let best = -1, bd = far ? -1 : 1e9;
  for (let i = 0; i < SGM_NB; i++) {
    if (F.sgmS[i] === SGM_OFF) continue;
    const p = sgmOrbAt(W, i, SGM_PA), d = Math.abs(p[0] - Q.x);
    if (far ? d > bd : d < bd) { bd = d; best = i; }
  }
  return best;
}

// ---------- Fase 1 do gerente: física MoveGo e fusão em Colapso Binário ----------
function sgmStepWorld(M, F) {
  sgmInit(M, F);
  F.sgmMergeEv = null;
  if (!F.sgmW) return false;
  const W = sgmWorld(F);
  let alive = 0;
  for (let i = 0; i < SGM_NB; i++) if (F.sgmS[i] !== SGM_OFF) alive++;
  if (!alive) return false;

  const st = W.st;
  // atração mútua entre duas Micro-Singularidades vivas (leva ao Colapso Binário se estiverem próximas)
  if (alive === 2) {
    const a = sgmOrbAt(W, 0, SGM_PA), b = sgmOrbAt(W, 1, SGM_PB);
    const dx = b[0] - a[0], dy = b[1] - a[1], d2 = dx * dx + dy * dy;
    if (d2 > 1 && d2 < 380 * 380) {
      const d = MG_SQRT(d2), f = 140 / (d + 55), ux = dx / d, uy = dy / d;
      const k0 = W.bo(0), k1 = W.bo(1);
      st[k0 + MG_B_VX] += ux * f; st[k0 + MG_B_VY] += uy * f;
      st[k1 + MG_B_VX] -= ux * f; st[k1 + MG_B_VY] -= uy * f;
    }
  }

  for (let i = 0; i < SGM_NB; i++) {
    if (F.sgmS[i] === SGM_OFF) continue;
    F.sgmT[i]++;
    const k = W.bo(i);
    if (F.sgmS[i] === SGM_ORBIT) {
      st[k + MG_B_GRAV] = 0;
      st[k + MG_B_VX] *= 0.94;
      st[k + MG_B_VY] *= 0.92;
      // leve flutuação mantendo-se na altura útil de combate (-105)
      if (st[k + MG_B_Y] > -58) st[k + MG_B_VY] -= 18;
      if (st[k + MG_B_Y] < -250) st[k + MG_B_VY] += 18;
    } else if (st[k + MG_B_Y] < -335 && st[k + MG_B_VY] < 0) {
      st[k + MG_B_VY] *= -0.5;
    }
  }

  W.step(1 / 60);

  // transições de estado
  for (let i = 0; i < SGM_NB; i++) {
    if (F.sgmS[i] === SGM_OFF) continue;
    if (F.sgmS[i] === SGM_FLY) {
      const sp = sgmOrbSpeed(W, i);
      if (F.sgmT[i] >= SGM_FLY_MAX || sp < SGM_DANGER_V) {
        F.sgmS[i] = SGM_ORBIT; F.sgmT[i] = 0; F.sgmHit[i] = 1;
        const p = sgmOrbAt(W, i, SGM_PA);
        emit(M, 'sgmOrbStable', F, { i, px: p[0], py: p[1] });
      }
    } else if (F.sgmT[i] >= SGM_ORB_LIFE) {
      sgmKillOrb(M, F, W, i, 'life');
    }
  }

  // checagem de COLAPSO BINÁRIO (duas singularidades vivas encostando)
  if (F.sgmS[0] !== SGM_OFF && F.sgmS[1] !== SGM_OFF && (F.sgmT[0] >= 12 || F.sgmS[0] === SGM_ORBIT) && (F.sgmT[1] >= 12 || F.sgmS[1] === SGM_ORBIT)) {
    const a = sgmOrbAt(W, 0, SGM_PA), b = sgmOrbAt(W, 1, SGM_PB);
    const dx = b[0] - a[0], dy = b[1] - a[1];
    if (dx * dx + dy * dy <= SGM_MERGE_R * SGM_MERGE_R) {
      const mx = (a[0] + b[0]) * 0.5, my = (a[1] + b[1]) * 0.5;
      sgmKillOrb(M, F, W, 0, 'merge');
      sgmKillOrb(M, F, W, 1, 'merge');
      F.sgmMergeEv = [mx, my];
      F.sgmMergeFlash = 45;
      F.sgmMerges++;
      emit(M, 'sgmBinaryMerge', F, { px: mx, py: my });
    }
  }
  return true;
}

// ---------- Fase 2 do gerente: acertos das singularidades, Colapso Binário e puxão suave ----------
function sgmCircleBox(cx, cy, r, bx) {
  const qx = clamp(cx, bx[0], bx[0] + bx[2]), qy = clamp(cy, bx[1], bx[1] + bx[3]);
  const dx = cx - qx, dy = cy - qy;
  return dx * dx + dy * dy <= r * r ? [qx, qy] : null;
}
function sgmReflectBox(O) {
  if (O.st !== 'attack') return null;
  const mv = moveOf(O);
  if (!mv || !mv.reflect || O.mf < mv.reflect[0] || O.mf > mv.reflect[1]) return null;
  return worldBox(O, mv.reflectBox || [-20, -200, 150, 200]);
}

function sgmOrbHitDef(kind, dir) {
  const base = kind === 2
    ? { dmg: 44, stun: 24, bstun: 13, kb: [320, 0], akb: [260, -340], stop: 7, h: 'high', fx: 'sgmOrbHit', sfx: 'sgmOrbHit', chip: 4, big: 1 }
    : { dmg: 48, stun: 24, bstun: 14, kb: [340, 0], akb: [280, -360], stop: 7, h: 'mid', fx: 'sgmOrbHit', sfx: 'sgmOrbHit', chip: 5, big: 1 };
  const h = Object.assign({}, HIT_DEFAULTS, base, { idx: 0, dir, sgmOrb: 1 });
  h.g = Math.round(h.dmg * 0.4);
  return h;
}

function sgmStrikes(M, F, O) {
  const W = sgmWorld(F);
  // se outro kit engoliu o radar em voo, a singularidade perde força e estabiliza sem dano
  for (let i = 0; i < SGM_NB; i++) {
    if (F.sgmR[i] && !sgmRadarOf(M, F, i)) {
      F.sgmR[i] = 0;
      if (F.sgmS[i] === SGM_FLY) {
        const k = W.bo(i);
        W.st[k + MG_B_VX] *= 0.15; W.st[k + MG_B_VY] *= 0.15;
        F.sgmS[i] = SGM_ORBIT; F.sgmHit[i] = 1; F.sgmT[i] = 0;
      }
    }
  }

  // Domo de Dilatação Temporal: contagem e freio leve no passo do rival dentro do domo
  if (F.sgmDomeT > 0) {
    F.sgmDomeT--;
    if (M.phase === 'fight' && !SGM_NO_PULL_ST[O.st]) {
      const dx = O.x - F.sgmDomeX, dy = (O.y - 90) - F.sgmDomeY;
      if (dx * dx + dy * dy <= SGM_DOME_R * SGM_DOME_R) {
        O.moveK = Math.min(O.moveK || 1, 0.78);
        O.moveT = Math.max(O.moveT || 0, 3);
      }
    }
    if (F.sgmDomeT === 0) {
      // marca liberação das Lanças de Fótons próprias suspensas no domo (executada na Fase 3 do gerente)
      F.sgmRelReq = 1;
      emit(M, 'sgmDomeEnd', F, { px: F.sgmDomeX, py: F.sgmDomeY });
    }
  }

  if (M.phase !== 'fight') return;
  const hb = hurtboxes(O), rb = sgmReflectBox(O);

  // Colapso Binário (onda de fusão: raio 165, 52 de dano, lança)
  if (F.sgmMergeEv && hb.length && !O.pinv) {
    const [mx, my] = F.sgmMergeEv;
    let p = null;
    for (const bx of hb) { p = sgmCircleBox(mx, my, 165, bx); if (p) break; }
    if (p) {
      const dir = sgmSide(O.x - mx, F.face);
      const h = Object.assign({}, HIT_DEFAULTS, {
        idx: 0, dir, dmg: 52, g: 22, stun: 34, bstun: 16, kb: [260, -680], akb: [240, -660],
        stop: 10, h: 'mid', fx: 'sgmMergeHit', sfx: 'sgmMerge', big: 2, chip: 6,
      });
      applyContact(M, F, O, h, p, null);
    }
  }

  // Micro-Singularidades voando rápido: testam reflexo e hurtboxes do rival
  for (let i = 0; i < SGM_NB; i++) {
    if (F.sgmS[i] !== SGM_FLY || F.sgmHit[i]) continue;
    const q = sgmOrbAt(W, i, SGM_PA);
    if (rb && sgmCircleBox(q[0], q[1], SGM_ORB_RAD + 8, rb)) {
      const d = sgmSide(q[0] - O.x, O.face), k = W.bo(i);
      W.st[k + MG_B_VX] = d * 520; W.st[k + MG_B_VY] = -180;
      F.sgmHit[i] = 1;
      emit(M, 'reflect', O, { px: q[0], py: q[1] });
      emit(M, 'sgmOrbReflected', F, { i, px: q[0], py: q[1] });
      continue;
    }
    if (O.pinv || !hb.length) continue;
    let p = null;
    for (const bx of hb) { p = sgmCircleBox(q[0], q[1], SGM_ORB_RAD + 10, bx); if (p) break; }
    if (p) {
      const vx = W.bget(i, MG_B_VX), dir = sgmSide(vx, F.face);
      const P = sgmRadar(M, F, O, i, W);
      F.sgmHit[i] = 1;
      applyContact(M, F, O, sgmOrbHitDef(F.sgmKind[i], dir), p, P);
      if (P && !P.dead) P.hits = 99;
      // ao acertar, desacelera e estabiliza em órbita bem perto do combate!
      const k = W.bo(i);
      W.st[k + MG_B_VX] *= 0.2; W.st[k + MG_B_VY] *= 0.2;
      F.sgmS[i] = SGM_ORBIT; F.sgmT[i] = 0;
    }
  }

  // curvatura gravitacional suave nas Micro-Singularidades estabilizadas (puxa rival levemente ao centro)
  if (!SGM_NO_PULL_ST[O.st] && O.hp > 0 && !(O.inv && O.inv > 0)) {
    const lim = sgmLim();
    for (let i = 0; i < SGM_NB; i++) {
      if (F.sgmS[i] !== SGM_ORBIT) continue;
      const q = sgmOrbAt(W, i, SGM_PA);
      const dx = q[0] - O.x, dy = q[1] - (O.y - 90), d2 = dx * dx + dy * dy;
      if (d2 > 22 * 22 && d2 < SGM_ORB_PULL_R * SGM_ORB_PULL_R) {
        const d = MG_SQRT(d2), pull = (O.y < -4 ? 1.35 : 0.65) * (1 - d / SGM_ORB_PULL_R);
        O.x = clamp(O.x + (dx / d) * pull, -lim, lim);
      }
    }
  }
}

// ---------- Fase 3 do gerente: Distorção Temporal em Projéteis ----------
function sgmIsRealProj(Q) {
  if (!Q || Q.dead || Q.hold) return false;
  if (Q.type === 'sgmMestre' || Q.type === 'sgmOrbe') return false;
  const def = projDef(Q);
  if (!def || def.solid) return false;
  if (def.noReflect && def.noClash) return false;
  if (Q.life > 600) return false;
  if (def.active && !def.active(Q)) return false;
  return true;
}

function sgmInTimeField(F, W, x, y) {
  if (F.sgmDomeT > 0) {
    const dx = x - F.sgmDomeX, dy = y - F.sgmDomeY;
    if (dx * dx + dy * dy <= SGM_DOME_R * SGM_DOME_R) return 2;
  }
  if (F.sgmS && W) {
    for (let i = 0; i < SGM_NB; i++) {
      if (F.sgmS[i] !== SGM_ORBIT) continue;
      const q = sgmOrbAt(W, i, SGM_PA), dx = x - q[0], dy = y - q[1];
      if (dx * dx + dy * dy <= SGM_ORB_TIME_R * SGM_ORB_TIME_R) return 1;
    }
  }
  return 0;
}

// Fase 3A do gerente: avalia Lente Relativística e Dilatação Temporal nos DOIS slots simultaneamente (100% simétrico!)
// Cada projétil guarda a máscara de bits Q.sgmDilMask (bit 0 = slot 0, bit 1 = slot 1) e só sofre UMA atenuação de
// posição e UM desconto de Q.t por quadro mesmo em Domos Temporais sobrepostos.
function sgmTimeStepAll(M) {
  const A = M.fighters[0], B = M.fighters[1];
  const hasA = !!A.sgmS, hasB = !!B.sgmS;
  const WA = hasA && A.sgmW ? sgmWorld(A) : null;
  const WB = hasB && B.sgmW ? sgmWorld(B) : null;
  const fs = [A, B], ws = [WA, WB], has = [hasA, hasB];
  let cnt0 = 0, cnt1 = 0;

  for (const Q of M.projectiles) {
    if (!sgmIsRealProj(Q)) continue;

    // 1) Lança de Fótons atravessando Micro-Singularidade do próprio dono (Lente Relativística, disjunto por dono)
    const own = Q.owner;
    if (Q.type === 'sgmFoton' && (own === 0 || own === 1) && has[own]) {
      const F = fs[own], O = fs[1 - own], W = ws[own];
      if (Q.sgmWarp === 1) {
        Q.vx = 0; Q.vy = 0; Q.t = Math.max(1, Q.t - 1);
        Q.sgmWarpT--;
        if (own === 0) cnt0++; else cnt1++;
        if (Q.sgmWarpT <= 0) sgmBoostFoton(M, F, O, Q, 14);
        continue;
      }
      if (!Q.sgmWarp && W && F.sgmS) {
        for (let i = 0; i < SGM_NB; i++) {
          if (F.sgmS[i] !== SGM_ORBIT) continue;
          const q = sgmOrbAt(W, i, SGM_PA), dx = Q.x - q[0], dy = Q.y - q[1];
          if (dx * dx + dy * dy <= 68 * 68) {
            Q.sgmWarp = 1; Q.sgmWarpT = 10; Q.sgmBy = own; Q.sgmDilMask = 0; Q.sgmDil = 0;
            Q.vx = 0; Q.vy = 0;
            F.sgmWarps++;
            if (own === 0) cnt0++; else cnt1++;
            emit(M, 'sgmLensHold', F, { px: Q.x, py: Q.y, id: Q.id });
            break;
          }
        }
        if (Q.sgmWarp === 1) continue;
      }
    }

    // 2) Leitura pura da posição atual de Q nos campos temporais dos DOIS slots antes de alterar Q.x/Q.y/Q.t
    const oldMask = Q.sgmDilMask || 0;
    let ownMask = 0, z0 = 0, z1 = 0;
    const underCap = (Q.sgmDilT || 0) < 90;
    for (let s = 0; s < 2; s++) {
      if (!has[s]) continue;
      const F = fs[s];
      if (Q.owner === s) {
        if (Q.type === 'sgmFoton' && !Q.sgmWarp && F.sgmDomeT > 0 && underCap) {
          const dx = Q.x - F.sgmDomeX, dy = Q.y - F.sgmDomeY;
          if (dx * dx + dy * dy <= SGM_DOME_R * SGM_DOME_R) ownMask |= (1 << s);
        }
      } else if (underCap) {
        const z = sgmInTimeField(F, ws[s], Q.x, Q.y);
        if (s === 0) z0 = z; else z1 = z;
      }
    }

    const newMask = ownMask | (z0 ? 1 : 0) | (z1 ? 2 : 0);
    if (z0 && !(oldMask & 1)) emit(M, 'sgmProjDilate', A, { px: Q.x, py: Q.y, id: Q.id });
    if (z1 && !(oldMask & 2)) emit(M, 'sgmProjDilate', B, { px: Q.x, py: Q.y, id: Q.id });

    if (newMask) {
      const k = (z0 || z1) ? 0.12 : 0.1;
      if (Q.sgmPrevX !== undefined) {
        Q.x = Q.sgmPrevX + (Q.x - Q.sgmPrevX) * k;
        Q.y = Q.sgmPrevY + (Q.y - Q.sgmPrevY) * k;
      }
      Q.sgmDilT = (Q.sgmDilT || 0) + 1;
      Q.t = Math.max(1, Q.t - 1);
      Q.sgmDilMask = newMask;
      Q.sgmDil = z0 > z1 ? z0 : (z1 || 1);
      Q.sgmBy = newMask === 1 ? 0 : newMask === 2 ? 1 : -1;
      if (newMask & 1) cnt0++;
      if (newMask & 2) cnt1++;
    } else {
      Q.sgmDilMask = 0; Q.sgmDil = 0;
    }
  }
  if (hasA) A.sgmDilCount = cnt0;
  if (hasB) B.sgmDilCount = cnt1;
}

// grava a posição de referência de cada projétil UMA vez depois dos dois slots (garante simetria em Sigma × Sigma)
function sgmStampProjPos(M) {
  for (const Q of M.projectiles) {
    if (!Q || Q.dead) continue;
    Q.sgmPrevX = Q.x; Q.sgmPrevY = Q.y;
  }
}

// dispara uma Lança de Fótons em sobrecarga relativística mirando o rival (roda no gerente com O já atualizado!)
function sgmBoostFoton(M, F, O, Q, bonusDmg) {
  const tx = O.x, ty = O.y - 95;
  const dx = tx - Q.x, dy = ty - Q.y, d = MG_SQRT(dx * dx + dy * dy) || 1;
  const sp = 1160;
  Q.vx = (dx / d) * sp; Q.vy = clamp((dy / d) * sp, -520, 520);
  Q.face = sgmSide(Q.vx, F.face);
  Q.sgmWarp = 2; Q.sgmDil = 0; Q.sgmDilMask = 0; Q.sgmBy = F.slot;
  Q.t = Math.min(Q.t, 4); Q.life = Math.max(Q.life, 65);
  const base = projHit(Q);
  Q.hitOverride = Object.assign({}, base, { dmg: base.dmg + bonusDmg, big: 1, stop: 8, fx: 'sgmWarpHit', sfx: 'sgmWarp' });
  emit(M, 'sgmLensBoost', F, { px: Q.x, py: Q.y, vx: Q.vx, vy: Q.vy, id: Q.id });
}

function sgmReleaseOwnDilated(M, F, O) {
  const bit = 1 << F.slot;
  for (const Q of M.projectiles) {
    if (!Q.dead && Q.type === 'sgmFoton' && Q.owner === F.slot && ((Q.sgmDilMask || 0) & bit)) sgmBoostFoton(M, F, O, Q, 12);
  }
}

// Fase 3B do gerente: processa liberações de domo e pedidos de Inversão Causal (HB / SB) dos DOIS slots
// simultaneamente usando o dono original (owner0), impedindo dupla inversão no mesmo quadro e leitura assimétrica de O.
function sgmProcessInversions(M) {
  const A = M.fighters[0], B = M.fighters[1];
  const fs = [A, B], has = [!!A.sgmS, !!B.sgmS];
  for (let s = 0; s < 2; s++) {
    if (has[s] && fs[s].sgmRelReq) {
      fs[s].sgmRelReq = 0;
      sgmReleaseOwnDilated(M, fs[s], fs[1 - s]);
    }
  }
  const req = [has[0] ? (A.sgmInvReq || 0) : 0, has[1] ? (B.sgmInvReq || 0) : 0];
  if (has[0]) A.sgmInvReq = 0;
  if (has[1]) B.sgmInvReq = 0;
  if (!req[0] && !req[1]) return;

  for (const Q of M.projectiles) {
    if (!sgmIsRealProj(Q)) continue;
    const owner0 = Q.owner;
    if (owner0 !== 0 && owner0 !== 1) continue;
    const def = 1 - owner0, Fdef = fs[def], Fown = fs[owner0], mask = Q.sgmDilMask || 0;
    // prioridade simétrica: o defensor (1 - owner0) inverte o projétil rival UMA vez; não pode ser re-invertido no mesmo quadro
    const rDef = req[def];
    if (rDef && !projDef(Q).noReflect) {
      const dilDef = (mask & (1 << def)) !== 0;
      const nearDef = rDef > 0 && ((Q.x - Fdef.x) * (Q.x - Fdef.x) + (Q.y - (Fdef.y - 95)) * (Q.y - (Fdef.y - 95)) <= rDef * rDef);
      if (dilDef || nearDef) {
        const dir = sgmSide(Fown.x - Q.x, Fdef.face);
        const sp = clamp(MG_SQRT(Q.vx * Q.vx + Q.vy * Q.vy) * 1.65, 880, 1260);
        Q.owner = def; Q.face = dir;
        Q.vx = dir * sp;
        Q.vy = clamp((Fown.y - 95 - Q.y) * 2.0, -340, 340);
        Q.t = Math.min(Q.t, 4); Q.hits = Math.max(1, Q.hits); Q.hitCD = 0;
        Q.sgmDil = 0; Q.sgmDilMask = 0; Q.sgmWarp = 2; Q.sgmBy = def;
        const base = projHit(Q);
        Q.hitOverride = Object.assign({}, base, { dmg: Math.round(base.dmg * 1.25), big: 1 });
        Fdef.sgmInverts++;
        emit(M, 'sgmTimeInvert', Fdef, { px: Q.x, py: Q.y, dir, id: Q.id });
        continue;
      }
    }
    // se o defensor não inverteu, o próprio dono dispara sua Lança de Fótons suspensa/dilatada
    const rOwn = req[owner0];
    if (rOwn && Q.type === 'sgmFoton' && ((mask & (1 << owner0)) !== 0 || Q.sgmWarp === 1)) {
      sgmBoostFoton(M, Fown, Fdef, Q, 14);
    }
  }
}

// atalho compatível: registra pedido de inversão para ser resolvido pelo gerente no mesmo quadro
function sgmInvertDilated(M, F, O, maxR) {
  F.sgmInvReq = maxR > 0 ? maxR : -1;
}

// ---------- Fase 4 do gerente: radares (somente enquanto a singularidade voa rápido e dá dano) ----------
function sgmRadarOf(M, F, i) {
  const id = F.sgmR[i];
  if (!id) return null;
  for (const P of M.projectiles) if (P.id === id && !P.dead && P.type === 'sgmOrbe' && P.owner === F.slot) return P;
  return null;
}
function sgmKillRadar(M, F, i) {
  const P = sgmRadarOf(M, F, i);
  if (P) killProj(M, P, 'sgmStable');
  if (F.sgmR) F.sgmR[i] = 0;
}
function sgmRadar(M, F, O, i, W) {
  let P = sgmRadarOf(M, F, i);
  if (!P) { P = spawnProjectile(M, F, O, 'sgmOrbe', { i }); F.sgmR[i] = P.id; }
  const q = sgmOrbAt(W, i, SGM_PB), vx = W.bget(i, MG_B_VX), vy = W.bget(i, MG_B_VY);
  P.x = q[0]; P.y = q[1]; P.vx = vx; P.vy = vy; P.face = sgmSide(vx, F.face); P.t = 1;
  return P;
}
function sgmRadarSync(M, F, O, W) {
  for (let i = 0; i < SGM_NB; i++) {
    const danger = F.sgmS[i] === SGM_FLY && !F.sgmHit[i];
    if (danger) { sgmRadar(M, F, O, i, W); continue; }
    sgmKillRadar(M, F, i);
  }
}

PROJ.sgmOrbe = {
  life: 1e9, hits: 99, noClash: true, noReflect: true, pierce: true,
  hit: { dmg: 1, stun: 1, kb: [0, 0] },
  init(M, P, F, O, o) { P.x = F.x; P.y = F.y - 110; P.sgmI = o.i; P.face = F.face; },
  step(M, P) { P.t = 1; },
  active() { return false; },
  box(P) { return [P.x - 24, P.y - 24, 48, 48]; },
};

// gerente único por partida: invisível para a IA rival (solid, x = 1e6, dono trocado, t = 1000, active() => false)
PROJ.sgmMestre = {
  life: 1e9, hits: 1, solid: true, noClash: true, noReflect: true,
  hit: { dmg: 1, stun: 1, kb: [0, 0] },
  init(M, P) { P.x = SGM_OFF_X; P.y = SGM_OFF_Y; P.t = 1000; },
  active() { return false; },
  box: () => [SGM_OFF_X, SGM_OFF_Y, 1, 1],
  step(M, P) {
    P.x = SGM_OFF_X; P.y = SGM_OFF_Y; P.t = 1000;
    const A = M.fighters[0], B = M.fighters[1];
    const hasA = !!A.sgmS, hasB = !!B.sgmS;
    const a = hasA && sgmStepWorld(M, A), b = hasB && sgmStepWorld(M, B);
    if (hasA) sgmStrikes(M, A, B);
    if (hasB) sgmStrikes(M, B, A);
    sgmTimeStepAll(M);
    sgmProcessInversions(M);
    sgmStampProjPos(M);
    if (a && A.sgmW) sgmRadarSync(M, A, B, sgmWorld(A));
    if (b && B.sgmW) sgmRadarSync(M, B, A, sgmWorld(B));
  },
};

function sgmEnsureMestre(M, F, O) {
  for (const P of M.projectiles) if (!P.dead && P.type === 'sgmMestre') return;
  const P = spawnProjectile(M, F, O, 'sgmMestre', {});
  P.owner = 1 - F.slot; P.x = SGM_OFF_X; P.y = SGM_OFF_Y; P.vx = 0; P.vy = 0;
  M.projectiles.splice(M.projectiles.indexOf(P), 1); M.projectiles.unshift(P);
}

// ---------- câmera: inclui Micro-Singularidades ativas ----------
const SGM_CAM = [[0, 0], [0, 0]], SGM_CAM_OUT = [];
SGM_DEF.cameraPoints = F => {
  if (!F.sgmS || !F.sgmW) return null;
  SGM_CAM_OUT.length = 0;
  let W = null;
  for (let i = 0; i < SGM_NB; i++) {
    if (F.sgmS[i] === SGM_OFF) continue;
    W = W || sgmWorld(F);
    const q = sgmOrbAt(W, i, SGM_PB), o = SGM_CAM[i];
    o[0] = q[0]; o[1] = q[1];
    SGM_CAM_OUT.push(o);
  }
  return SGM_CAM_OUT.length ? SGM_CAM_OUT : null;
};

// ---------- cadastro final ----------
// todos os 49 golpes e o mundo MoveGo estão prontos: Sigma entra no elenco compilado
CHAR_DEFS.sigma = SGM_DEF;
