// Lentera: o gerente da luz, os radares, a cabeça da CPU, a câmera e o cadastro.
//
// O GERENTE (PROJ.ltrMestre) é UM por partida, sem corpo, no começo da lista de projéteis. Anda depois dos dois slots e
// faz tudo em fases, sempre os dois lutadores antes da fase seguinte: (1) as chamas andam e reacendem; (2) o rival as
// apaga; (3) os golpes com marca lançam a sombra; (4) as sombras maduras acham o rival e só então os acertos valem; (5) a
// folha apaga projéteis; (6) os radares. Assim apagar no quadro do golpe sempre ganha da sombra, e o espelho é justo.
'use strict';

const LTR_OFF_X = 1e6, LTR_OFF_Y = -9000;
const LTR_BURN_DMG = 16, LTR_RADAR_D = 60;

const ltrSign = (v, d) => (v > 0 ? 1 : v < 0 ? -1 : d);
// círculo (cx, cy) de raio r toca a caixa b (coordenadas do motor)
function ltrCircleBox(cx, cy, r, b) {
  const dx = cx - clamp(cx, b[0], b[0] + b[2]), dy = cy - clamp(cy, b[1], b[1] + b[3]);
  return dx * dx + dy * dy <= r * r;
}

// ---------- fase 1: a chama ----------
function ltrFlameStep(M, F) {
  if (F.ltrXt > 0) { F.ltrLx += F.ltrDx; F.ltrXt--; }
  if (F.ltrYt > 0) { F.ltrLy += F.ltrDy; if (--F.ltrYt === 0) F.ltrLy = LTR_LEVELS[F.ltrLv]; }
  if (F.ltrOff > 0 && --F.ltrOff === 0) { F.ltrLit = 1; emit(M, 'ltrLit', F, { by: 'time' }); }
  if (F.ltrLeaf && --F.ltrLeaf.t <= 0) F.ltrLeaf = null;
  for (const sh of F.ltrSh) {
    sh.t++;
    // a sombra que varre corre rente ao chão até os pés dele
    if (!sh.sw || sh.t <= sh.at || sh.done) continue;
    const d = F.x - sh.x, stepX = Math.min(LTR_SWEEP_V, Math.abs(d));
    sh.wall = 0; sh.y = 0;
    sh.x += ltrSign(d, F.face) * stepX;
    if (Math.abs(F.x - sh.x) < 34) ltrSpend(sh);
  }
  if (F.ltrSh.length) F.ltrSh = F.ltrSh.filter(sh => !sh.done || sh.t - sh.done < LTR_SH_FADE);
}
// a sombra gastou: fica só o desenho sumindo
function ltrSpend(sh) { sh.done = sh.t; }

// ---------- fase 2: o rival apaga a chama ----------
function ltrDouse(M, F, O) {
  F.ltrLit = 0; F.ltrOff = LTR_RELIGHT; F.ltrBurn = 0; F.ltrLeaf = null;
  const n = F.ltrSh.length;
  F.ltrSh = [];
  emit(M, 'ltrDouse', F, { px: F.ltrLx, py: -F.ltrLy, by: O.slot, n });
}
function ltrFlameHit(M, F, O) {
  const x = F.ltrLx, y = -F.ltrLy;
  if (O.st === 'attack') {
    const mv = moveOf(O);
    for (const h of mv ? mv.hits : []) {
      const boxes = h.boxes[O.mf - h.f];
      if (O.mf >= h.f && O.mf < h.f + h.n && boxes) for (const b of boxes) if (ltrCircleBox(x, y, LTR_FLAME_R, worldBox(O, b))) return true;
    }
  }
  for (const P of M.projectiles) {
    if (P.dead || P.owner === F.slot || P.hold) continue;
    const def = projDef(P);
    if (def.solid || (def.active && !def.active(P))) continue;
    if (ltrCircleBox(x, y, LTR_FLAME_R, projBox(P))) return true;
  }
  return false;
}

// ---------- fase 3: a sombra sai ----------
function ltrCast(M, F, g, id, more = {}) {
  const sh = { x: g.x, y: g.y, wall: g.wall, m: g.m, px: g.px, py: g.py, lx: F.ltrLx, ly: F.ltrLy, sw: g.sw || 0, rnd: 0,
    id, t: 0, at: ltrDelay(g.m), done: 0, pid: 0, dmg: 0, x0: g.x, ...more };
  const mv = charOf(F).moves[id];
  sh.dmg = Math.round((mv.hits.length ? mv.hits[0].dmg : 0) * LTR_SH_K);
  F.ltrSh.push(sh);
  emit(M, 'ltrCast', F, { id, px: sh.x, py: -sh.y, m: sh.m, wall: sh.wall, sw: sh.sw });
  return sh;
}
function ltrCastStep(M, F, O) {
  if (F.st !== 'attack' || F.ltrCastAt === F.mvAt) return;
  const mv = moveOf(F);
  if (!mv || !mv.ltrShadow || mv.ltrGuard || F.mf !== mv.s) return;
  F.ltrCastAt = F.mvAt;
  const g = ltrAim(F, F.mv, true);
  if (!g || F.ltrSh.filter(s => !s.done).length >= LTR_SH_CAP) return;
  if (ltrBlocked(O, F.ltrLx, F.ltrLy, g.px, g.py)) { emit(M, 'ltrTapada', F, { px: O.x, py: O.y - 100 }); return; }
  ltrCast(M, F, g, F.mv);
}

// ---------- fase 4: os acertos ----------
function ltrShadowHit(F, sh) {
  const away = ltrSign(sh.x0 - sh.lx, F.face), dir = sh.sw ? -away : away;
  const h = Object.assign({}, HIT_DEFAULTS, { stun: 27, bstun: 17, stop: 5, kb: [90, 0], akb: [150, -330], fx: 'ltrShade', sfx: LTR_SOUND.shade },
    sh.sw ? { h: 'low', kd: true, kb: [120, -360], akb: [120, -360], stun: 28 } : null, { idx: 0, dir, dmg: sh.dmg });
  h.g = Math.round(sh.dmg * 0.4);
  return h;
}
// a caixa de reflexo do rival na janela do giro defensivo dele, ou null
function ltrMirrorBox(O) {
  const mv = O.st === 'attack' ? moveOf(O) : null;
  if (!mv || !mv.reflect || O.mf < mv.reflect[0] || O.mf > mv.reflect[1]) return null;
  return worldBox(O, mv.reflectBox || [-20, -200, 150, 200]);
}
// o que a luz de F acerta neste quadro (só leitura dos dois; os acertos valem depois, em ltrLand)
function ltrFind(M, F, O) {
  const out = [];
  if (O.pinv) return out;
  const hb = hurtboxes(O), rb = ltrMirrorBox(O);
  for (const sh of F.ltrSh) {
    if (sh.done || sh.t < sh.at) continue;
    const box = ltrShadowBox(sh), q = rb && overlapBox(box, rb);
    if (q) { out.push({ sh, p: q, back: true }); continue; }
    for (const b of hb) { const p = overlapBox(box, b); if (p) { out.push({ sh, p, box }); break; } }
  }
  if (F.ltrBurn && F.ltrXt > 0 && F.ltrLit) {
    for (const b of hb) if (ltrCircleBox(F.ltrLx, -F.ltrLy, LTR_FLAME_R + 6, b)) { out.push({ burn: true, p: [F.ltrLx, -F.ltrLy] }); break; }
  }
  return out;
}
function ltrLand(M, F, O, found) {
  for (const it of found) {
    if (it.burn) {
      F.ltrBurn = 0;
      const dir = ltrSign(F.ltrDx, F.face);
      const h = Object.assign({}, HIT_DEFAULTS, { dmg: LTR_BURN_DMG, stun: 15, bstun: 9, stop: 3, kb: [120, 0], akb: [120, -300], g: 6, fx: 'ltrFlame', sfx: 'ltrFlame', idx: 0, dir });
      applyContact(M, F, O, h, it.p, { type: 'ltrChama', owner: F.slot, x: it.p[0], y: it.p[1], vx: dir * 300, vy: 0, face: dir, t: 1, hits: 1 });
      continue;
    }
    const sh = it.sh;
    ltrSpend(sh);
    if (it.back) { emit(M, 'reflect', O, { px: it.p[0], py: it.p[1] }); continue; }
    const h = ltrShadowHit(F, sh);
    const r = applyContact(M, F, O, h, it.p, { type: 'ltrSombra', owner: F.slot, x: it.p[0], y: it.p[1], vx: h.dir * 200, vy: 0, face: h.dir, t: 1, hits: 1, ltrBox: it.box });
    emit(M, 'ltrStrike', F, { r, id: sh.id, m: sh.m, px: it.p[0], py: it.p[1], dir: h.dir, far: Math.abs(O.x - F.x) > 300 });
  }
}
// a sombra parada que passou da janela sem achar ninguém; a que varre vive até os pés dele
function ltrExpire(F) {
  for (const sh of F.ltrSh) if (!sh.done && !sh.sw && sh.t >= sh.at + LTR_SH_ON - 1) ltrSpend(sh);
}

// ---------- fase 5: a folha ----------
// o ponto (x, altura y) está na faixa de sombra atrás da folha? A faixa alarga da folha até onde a sombra cai
function ltrInLeaf(lf, x, y, r) {
  const dx = lf.x - lf.px, dy = lf.y - lf.py, L2 = dx * dx + dy * dy;
  if (L2 < 1) return false;
  const k = clamp(((x - lf.px) * dx + (y - lf.py) * dy) / L2, 0, 1), qx = x - lf.px - dx * k, qy = y - lf.py - dy * k;
  const w = LTR_LEAF_W + (LTR_SH_W * lf.m - LTR_LEAF_W) * k + r;
  return qx * qx + qy * qy <= w * w;
}
function ltrLeafStep(M, F) {
  const lf = F.ltrLeaf;
  if (!lf) return;
  for (const P of M.projectiles) {
    if (P.dead || P.owner === F.slot || P.hold) continue;
    const def = projDef(P);
    if (def.solid || (def.noClash && P.type !== 'ltrSombra')) continue;
    const b = projBox(P);
    if (!ltrInLeaf(lf, b[0] + b[2] / 2, -(b[1] + b[3] / 2), Math.min(b[2], b[3]) / 2)) continue;
    killProj(M, P, 'ltrFolha');
    emit(M, 'ltrErase', F, { px: P.x, py: P.y, ptype: P.type });
  }
}

// ---------- fase 6: o radar (a IA rival e os kits que varrem projéteis enxergam a sombra) ----------
// fica um pouco antes da sombra, com a velocidade que o faz chegar no quadro do acerto: quem defende lê a hora certa
function ltrRadarSync(M, F, O) {
  let eaten = null;
  for (const sh of F.ltrSh) {
    let P = sh.pid ? M.projectiles.find(q => q.id === sh.pid) : null;
    if (sh.done) { if (P && !P.dead) killProj(M, P, 'ltrFim'); continue; }
    if (sh.pid && (!P || P.dead)) { (eaten || (eaten = [])).push(sh); continue; }
    if (!P) { P = spawnProjectile(M, F, O, 'ltrSombra', {}); sh.pid = P.id; }
    const left = Math.max(1, sh.at - sh.t), dir = ltrSign(sh.x0 - sh.lx, F.face) * (sh.sw ? -1 : 1);
    P.x = sh.x - dir * LTR_RADAR_D; P.y = -(sh.y + 60); P.t = 1; P.face = dir;
    P.vx = dir * (sh.sw && sh.t > sh.at ? LTR_SWEEP_V : LTR_RADAR_D / left) * 60;
    P.ltrBox = ltrShadowBox(sh);
  }
  if (eaten) F.ltrSh = F.ltrSh.filter(sh => !eaten.includes(sh));
  for (const P of M.projectiles) if (P.type === 'ltrSombra' && P.owner === F.slot && !P.dead && !F.ltrSh.some(sh => sh.pid === P.id)) killProj(M, P, 'ltrFim');
}
PROJ.ltrSombra = {
  life: 1e9, hits: 99, noClash: true, noReflect: true, pierce: true, hit: { dmg: 1, stun: 1, kb: [0, 0] },
  init(M, P) { P.ltrBox = [P.x, P.y, 1, 1]; },
  step(M, P) { P.t = 1; },
  active() { return false; },
  box: P => P.ltrBox,
};
// a queimadura da chama empurrada: só a ficha do contato (nunca entra na lista)
PROJ.ltrChama = { life: 1, hits: 1, noClash: true, noReflect: true, hit: { dmg: LTR_BURN_DMG, stun: 15, kb: [120, 0] }, init() {}, active() { return false; } };

PROJ.ltrMestre = {
  life: 1e9, hits: 1, solid: true, noClash: true, noReflect: true, hit: { dmg: 1, stun: 1, kb: [0, 0] },
  init(M, P) { P.x = LTR_OFF_X; P.y = LTR_OFF_Y; P.t = 1000; },
  active() { return false; },
  box: () => [LTR_OFF_X, LTR_OFF_Y, 1, 1],
  step(M, P) {
    P.x = LTR_OFF_X; P.y = LTR_OFF_Y; P.t = 1000;
    const [A, B] = M.fighters, a = !!A.ltrSh, b = !!B.ltrSh, fight = M.phase === 'fight';
    if (a) ltrFlameStep(M, A);
    if (b) ltrFlameStep(M, B);
    if (fight) {
      const da = a && A.ltrLit && ltrFlameHit(M, A, B), db = b && B.ltrLit && ltrFlameHit(M, B, A);
      if (da) ltrDouse(M, A, B);
      if (db) ltrDouse(M, B, A);
      if (a) ltrCastStep(M, A, B);
      if (b) ltrCastStep(M, B, A);
      const fa = a ? ltrFind(M, A, B) : null, fb = b ? ltrFind(M, B, A) : null;
      if (fa) ltrLand(M, A, B, fa);
      if (fb) ltrLand(M, B, A, fb);
    }
    if (a) { ltrExpire(A); ltrLeafStep(M, A); }
    if (b) { ltrExpire(B); ltrLeafStep(M, B); }
    if (a) ltrRadarSync(M, A, B);
    if (b) ltrRadarSync(M, B, A);
  },
};
function ltrEnsureMestre(M, F, O) {
  for (const P of M.projectiles) if (!P.dead && P.type === 'ltrMestre') return;
  const P = spawnProjectile(M, F, O, 'ltrMestre', {});
  P.owner = 1 - F.slot; P.vx = 0; P.vy = 0;
  P.x = LTR_OFF_X; P.y = LTR_OFF_Y;
  M.projectiles.splice(M.projectiles.indexOf(P), 1); M.projectiles.unshift(P);
}
LTR_DEF.onTick = (M, F, O) => { ltrInit(M, F); ltrEnsureMestre(M, F, O); };

// ---------- a cabeça da CPU ----------
// a sombra de `id`, com a chama em (lx, ly), pega o rival onde ele vai estar?
function ltrWouldHit(F, O, id, lx, ly) {
  const mv = charOf(F).moves[id], q = ltrPoint(F, id);
  let dx = 0;
  for (let f = 1; mv.vel && f <= mv.s; f++) dx += velAt(mv.vel, f) / 60;
  const px = F.x + F.face * (q[0] + dx), py = q[1] - F.y, g = ltrProject(lx, ly, px, py);
  if (!g || ltrBlocked(O, lx, ly, px, py)) return false;
  const ox = O.x + O.vx * Math.min(0.2, (mv.s + ltrDelay(g.m)) / 60) * 0.6;
  if (mv.ltrSweep) return (ox - F.x) * F.face > 60 && (g.x - ox) * F.face > -20 && O.y > -60;
  const b = ltrShadowBox(g);
  return ox > b[0] - 18 && ox < b[0] + b[2] + 18 && b[1] < O.y - 10 && b[1] + b[3] > O.y - 130;
}
const LTR_AI_SHOTS = ['SN', 'HD', 'H', 'HF'];
function ltrAiHook(AI, M, F, O, dist) {
  if (!F.ltrSh || F.st === 'air') return undefined;
  // quanto ela procura a sombra por decisão: os níveis sem juízo (até 5) vivem dela; os altos misturam com o corpo a corpo
  const cfg = AI.cfg, r = aiRand(AI), shot = cfg.iq ? 0.2 + cfg.iq * 0.2 : cfg.level < 4 ? 0.22 : 0.85, move = cfg.iq ? 0.12 : cfg.level < 4 ? 0.1 : 0.4;
  if (!F.ltrLit) return dist > 230 && F.ltrOff > 50 && r < (cfg.iq ? 0.32 : 0.45) ? aiPress(AI, F, 'SB') : undefined;
  if (dist < 170) return undefined;
  if (O.y < -90) return undefined;
  if (r < shot) {
    const ok = LTR_AI_SHOTS.filter(id => (id !== 'HD' || dist > 240) && ltrWouldHit(F, O, id, F.ltrLx, F.ltrLy));
    if (ok.length) return aiPress(AI, F, aiPick(AI, ok));
  }
  if (r > 1 - move && dist > 250) {
    // nenhuma sombra alcança dali: procura o especial que põe a chama no lugar certo
    const at = [['SD', 0, -1], ['SU', 0, 1], ['SF', LTR_PUSH, 0]];
    for (const [id, push, dl] of at) {
      const lv = F.ltrLv + dl;
      if (lv < 0 || lv >= LTR_LEVELS.length) continue;
      if (ltrWouldHit(F, O, 'SN', F.ltrLx + F.face * push, LTR_LEVELS[lv]) || ltrWouldHit(F, O, 'HF', F.ltrLx + F.face * push, LTR_LEVELS[lv])) return aiPress(AI, F, id);
    }
    // a chama ficou para trás da luta (ou do lado errado): traz de volta
    if ((F.x - F.ltrLx) * F.face < 20 || Math.abs(F.x - F.ltrLx) > 420) return aiPress(AI, F, 'SB');
  }
  return undefined;
}
AI_PLUS.lentera = {
  plan: 'zoner', range: 150, keep: 200,
  // sombra só pelo gancho (nunca às cegas): aqui ficam os golpes do corpo, que valem sozinhos
  poke: ['L1', 'LF', 'LU', 'K', 'KD', 'LD'], mid: ['HF', 'KF', 'LF'], far: [], approach: ['SF', 'HF', 'KF'],
  antiAir: ['SU', 'HU'],
  combos: [['KF', 'KF2', 'KCF'], ['KU', 'KU2', 'KCU'], ['LU', 'LU2', 'LCU'], ['LB', 'LB2', 'LCB'], ['LF', 'LF2', 'LCF'], ['K', 'K2', 'KC'], ['KD', 'KD2', 'KCD']],
  punish: [['KF', 'KF2', 'KCF'], ['KU', 'KU2', 'KCU'], ['LF', 'LF2', 'LCF'], ['K', 'K2', 'KC']],
  aiHook: ltrAiHook,
};

// ---------- câmera ----------
// a lamparina e a sombra que vai cair entram no quadro (a câmera conta até 420 u do lutador); só leitura
const LTR_CAM = [[0, 0], [0, 0]], LTR_CAM_OUT = [];
LTR_DEF.cameraPoints = F => {
  if (!F.ltrSh) return null;
  LTR_CAM_OUT.length = 0;
  LTR_CAM[0][0] = F.ltrLx; LTR_CAM[0][1] = -Math.min(200, F.ltrLy);
  LTR_CAM_OUT.push(LTR_CAM[0]);
  const sh = F.ltrSh.find(s => !s.done);
  if (sh) { LTR_CAM[1][0] = sh.x; LTR_CAM[1][1] = -40; LTR_CAM_OUT.push(LTR_CAM[1]); }
  return LTR_CAM_OUT;
};

// ---------- cadastro ----------
CHAR_DEFS.lentera = LTR_DEF;
