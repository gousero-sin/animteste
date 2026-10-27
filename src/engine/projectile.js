// Projéteis e entidades de golpes especiais: voam, acertam, se chocam, são refletidos,
// e as paredes sólidas bloqueiam corpos e projéteis até quebrar.
'use strict';

const PROJ = {};
const CINE = {}; // roteiros das cinemáticas dos supremos (preenchidos pelos golpes)

function projDef(P) { return PROJ[P.type]; }

function projHit(P) {
  const def = projDef(P);
  if (!def._hit) def._hit = Object.assign({}, HIT_DEFAULTS, { idx: 0, g: null }, def.hit);
  if (def._hit.g === null) def._hit.g = Math.round(def._hit.dmg * 0.4);
  if (!def._hit.akb) def._hit.akb = [def._hit.kb[0], Math.min(def._hit.kb[1], -380)];
  return P.hitOverride || def._hit;
}

function projBox(P) {
  const def = projDef(P);
  if (def.box) return def.box(P);
  const w = def.w || 60, h = def.h || 30;
  return [P.x - w / 2, P.y - h / 2, w, h];
}

function spawnProjectile(M, F, O, type, o) {
  const def = PROJ[type];
  if (!def) throw new Error('projétil desconhecido ' + type);
  if (def.limit && M.projectiles.filter(P => !P.dead && P.owner === F.slot && P.type === type).length >= def.limit) {
    const old = M.projectiles.find(P => !P.dead && P.owner === F.slot && P.type === type);
    if (old) { old.dead = true; emit(M, 'projEnd', F, { ptype: type, px: old.x, py: old.y, why: 'replace' }); }
  }
  const P = {
    id: ++M.pid, type, owner: F.slot, x: F.x, y: F.y, vx: 0, vy: 0, face: F.face,
    t: 0, life: def.life || 60, hits: def.hits || 1, hitCD: 0, dead: false, hp: def.wallHp || 0, o: o || {},
  };
  def.init(M, P, F, O, P.o);
  M.projectiles.push(P);
  emit(M, 'proj', F, { ptype: type, id: P.id, px: P.x, py: P.y, pvx: P.vx });
  return P;
}

function killProj(M, P, why) {
  if (P.dead) return;
  P.dead = true;
  const F = M.fighters[P.owner];
  emit(M, 'projEnd', F, { ptype: P.type, px: P.x, py: P.y, why, id: P.id });
}

function damageWall(M, P, dmg, A) {
  P.hp -= 1;
  emit(M, 'wallHit', M.fighters[P.owner], { px: P.x, py: -100, attacker: A ? A.slot : -1, ptype: P.type });
  if (P.hp <= 0) killProj(M, P, 'break');
}

function projStep(M) {
  const list = M.projectiles;
  for (const P of list) {
    if (P.dead) continue;
    const def = projDef(P);
    P.t++;
    if (P.hitCD > 0) P.hitCD--;
    if (def.step) def.step(M, P);
    else { P.x += P.vx * DT; P.y += P.vy * DT; }
    if (P.t >= P.life) { killProj(M, P, 'life'); continue; }
    if (!def.solid && Math.abs(P.x) > ARENA.half + 40) { killProj(M, P, 'wall'); continue; }
    if (def.solid) continue;
    const A = M.fighters[P.owner], D = M.fighters[1 - P.owner];
    const box = projBox(P);
    // parede sólida do adversário absorve
    const wall = list.find(W => !W.dead && W.owner !== P.owner && projDef(W).solid && overlapBox(box, projBox(W)));
    if (wall && !def.noClash) { killProj(M, P, 'blocked'); damageWall(M, wall, 0, null); continue; }
    if (def.active && !def.active(P)) continue;
    // reflexão (giro defensivo)
    if (!def.noReflect && D.st === 'attack') {
      const mv = moveOf(D);
      if (mv && mv.reflect && D.mf >= mv.reflect[0] && D.mf <= mv.reflect[1]) {
        const rb = worldBox(D, mv.reflectBox || [-20, -200, 150, 200]);
        const p = overlapBox(box, rb);
        if (p) {
          P.owner = D.slot; P.vx = -P.vx * 1.15; P.face = -P.face; P.t = Math.min(P.t, 8);
          emit(M, 'reflect', D, { px: p[0], py: p[1] });
          continue;
        }
      }
    }
    if (P.hitCD <= 0 && !D.pinv) {
      for (const hu of hurtboxes(D)) {
        const p = overlapBox(box, hu);
        if (!p) continue;
        const r = applyContact(M, A, D, projHit(P), p, P);
        P.hits--;
        P.hitCD = def.rehit || 14;
        if (def.onContact) def.onContact(M, P, r, A, D);
        if (P.hits <= 0 || r === 'parry' || (r === 'block' && !def.pierce)) killProj(M, P, r);
        break;
      }
    }
  }
  // choque entre projéteis de donos diferentes
  for (let i = 0; i < list.length; i++) {
    const a = list[i];
    if (a.dead || projDef(a).noClash || projDef(a).solid) continue;
    for (let j = i + 1; j < list.length; j++) {
      const b = list[j];
      if (b.dead || b.owner === a.owner || projDef(b).noClash || projDef(b).solid) continue;
      const p = overlapBox(projBox(a), projBox(b));
      if (!p) continue;
      killProj(M, a, 'clash'); killProj(M, b, 'clash');
      emit(M, 'clash', M.fighters[a.owner], { px: p[0], py: p[1] });
      break;
    }
  }
  M.projectiles = list.filter(P => !P.dead);
}

// paredes sólidas empurram os corpos para fora
function solidPush(M) {
  for (const P of M.projectiles) {
    const def = projDef(P);
    if (P.dead || !def.solid) continue;
    const b = projBox(P);
    for (const F of M.fighters) {
      if (F.y < b[1] + 10) continue;
      const half = 26 * charOf(F).R.s;
      const fx0 = F.x - half, fx1 = F.x + half;
      if (fx1 <= b[0] || fx0 >= b[0] + b[2]) continue;
      const cx = b[0] + b[2] / 2;
      if (F.x < cx) F.x = b[0] - half; else F.x = b[0] + b[2] + half;
      if ((F.x < cx && F.vx > 0) || (F.x >= cx && F.vx < 0)) F.vx = 0;
    }
  }
}
