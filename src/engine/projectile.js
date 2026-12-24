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
  // lutador com tamanho próprio (F.sizeK): o projétil sai da mão/boca no tamanho dele. `worldOut` no projétil = o init
  // já põe a posição no mundo (sob o oponente, num ponto do chão) e nada é escalado
  const k = F.sizeK;
  if (k && k !== 1 && !def.worldOut) { P.x = F.x + (P.x - F.x) * k; P.y = F.y + (P.y - F.y) * k; }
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

// projétil preso pela telecinese: acompanha o lutador (dx à frente dele, dy na altura) e cai se o prazo acabar
function holdProj(M, P, F, o) {
  P.hold = { by: F.slot, t: o.t, dx: o.dx, dy: o.dy };
  P.vx = 0; P.vy = 0;
  emit(M, 'projHold', F, { ptype: P.type, id: P.id, px: P.x, py: P.y });
}

function heldStep(M, P) {
  const H = M.fighters[P.hold.by];
  P.hold.t--;
  P.face = H.face;
  P.x = H.x + P.hold.dx * H.face;
  P.y = H.y + P.hold.dy;
  P.vx = 0; P.vy = 0;
  if (P.hold.t <= 0) { P.hold = null; killProj(M, P, 'drop'); }
}

// solta o projétil preso: volta contra o oponente, com o dano vezes o.mult e velocidade o.speed
function releaseHold(M, P, F, O, o) {
  P.hold = null;
  P.owner = F.slot;
  P.face = O.x >= F.x ? 1 : -1;
  P.vx = P.face * (o.speed || 900);
  P.vy = o.vy || 0;
  P.hitCD = 0;
  P.hits = Math.max(P.hits, o.hits || 1);
  const base = projHit(P);
  P.hitOverride = Object.assign({}, base, { dmg: Math.round(base.dmg * (o.mult || 1)) });
  emit(M, 'projRelease', F, { ptype: P.type, id: P.id, px: P.x, py: P.y });
}

// parede com ownerPass e o corpo do dono dentro dela: ela não o protege (golpes e projéteis mirados nele passam; só
// protege o que está atrás dela)
function wallOpenToOwner(M, P) {
  if (!projDef(P).ownerPass) return false;
  const F = M.fighters[P.owner], b = projBox(P), half = 26 * charOf(F).R.s * sizeOf(F);
  return F.x + half > b[0] && F.x - half < b[0] + b[2] && F.y >= b[1] + 10;
}

function damageWall(M, P, dmg, A) {
  P.hp -= 1;
  emit(M, 'wallHit', M.fighters[P.owner], { px: P.x, py: -100, attacker: A ? A.slot : -1, ptype: P.type });
  if (P.hp <= 0) killProj(M, P, 'break');
}

// a caixa de reflexo de quem está na janela do giro defensivo (null fora dela)
function reflectBoxOf(O) {
  const mv = O.st === 'attack' ? moveOf(O) : null;
  if (!mv || !mv.reflect || O.mf < mv.reflect[0] || O.mf > mv.reflect[1]) return null;
  return worldBox(O, mv.reflectBox || [-20, -200, 150, 200]);
}
// a cápsula (pontas a e b, raio r) toca alguma caixa? O ponto de contato, dentro da caixa, ou null
function capsuleBoxHit(a, b, r, boxes) {
  const dx = b[0] - a[0], dy = b[1] - a[1], L = Math.sqrt(dx * dx + dy * dy), n = Math.max(1, Math.ceil(L / 6));
  for (let i = 0; i <= n; i++) {
    const x = a[0] + dx * i / n, y = a[1] + dy * i / n;
    for (const bx of boxes) {
      if (x > bx[0] - r && x < bx[0] + bx[2] + r && y > bx[1] - r && y < bx[1] + bx[3] + r) return [clamp(x, bx[0], bx[0] + bx[2]), clamp(y, bx[1], bx[1] + bx[3])];
    }
  }
  return null;
}
// a parede do rival (com vida própria) que uma peça de corpo físico toca; `touch` recebe caixas e diz se encostou
function wallTouched(M, O, touch) {
  return M.projectiles.find(P => !P.dead && P.owner === O.slot && projDef(P).solid && projDef(P).wallHp && !wallOpenToOwner(M, P) && touch([projBox(P)])) || null;
}

// um projétil num quadro: anda, para na parede sólida, é refletido e acerta
function projStepOne(M, list, P) {
  const def = projDef(P);
  P.t++;
  if (P.hitCD > 0) P.hitCD--;
  if (def.step) def.step(M, P);
  else { P.x += P.vx * DT; P.y += P.vy * DT; }
  if (P.t >= P.life) { killProj(M, P, 'life'); return; }
  if (!def.solid && Math.abs(P.x) > ARENA.half + 40) { killProj(M, P, 'wall'); return; }
  if (def.solid) return;
  const A = M.fighters[P.owner], D = M.fighters[1 - P.owner];
  const box = projBox(P);
  // parede sólida do adversário absorve
  const wall = list.find(W => !W.dead && W.owner !== P.owner && projDef(W).solid && overlapBox(box, projBox(W)) && !wallOpenToOwner(M, W));
  if (wall && !def.noClash) { killProj(M, P, 'blocked'); damageWall(M, wall, 0, null); return; }
  if (def.active && !def.active(P)) return;
  // reflexão (giro defensivo)
  if (!def.noReflect && D.st === 'attack') {
    const mv = moveOf(D);
    if (mv && mv.reflect && D.mf >= mv.reflect[0] && D.mf <= mv.reflect[1]) {
      const rb = worldBox(D, mv.reflectBox || [-20, -200, 150, 200]);
      const p = overlapBox(box, rb);
      if (p) {
        P.owner = D.slot; P.vx = -P.vx * 1.15; P.face = -P.face; P.t = Math.min(P.t, 8);
        emit(M, 'reflect', D, { px: p[0], py: p[1] });
        return;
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

function projStep(M) {
  const list = M.projectiles;
  for (const P of list) {
    if (P.dead) continue;
    if (P.hold) { heldStep(M, P); continue; }
    // projétil de um golpe emprestado (src/matrix/mx-host.js): anda e acerta como se fosse do dono de verdade
    if (P.mxc && M.fighters[P.owner].char !== P.mxc) mxHosted(M, M.fighters[P.owner], P.mxc, P.mxk || 1, () => projStepOne(M, list, P));
    else projStepOne(M, list, P);
  }
  // choque entre projéteis de donos diferentes
  for (let i = 0; i < list.length; i++) {
    const a = list[i];
    if (a.dead || a.hold || projDef(a).noClash || projDef(a).solid) continue;
    for (let j = i + 1; j < list.length; j++) {
      const b = list[j];
      if (b.dead || b.hold || b.owner === a.owner || projDef(b).noClash || projDef(b).solid) continue;
      const p = overlapBox(projBox(a), projBox(b));
      if (!p) continue;
      killProj(M, a, 'clash'); killProj(M, b, 'clash');
      emit(M, 'clash', M.fighters[a.owner], { px: p[0], py: p[1] });
      break;
    }
  }
  M.projectiles = list.filter(P => !P.dead);
}

// paredes sólidas empurram os corpos para fora. Opções da parede (todas opcionais; sem elas nada muda):
//  ownerPass: o dono atravessa a própria parede, e com o corpo dentro dela ela não o protege (wallOpenToOwner);
//  bounce: quem vem arremessado com `wb` quica nela como na parede da arena (mesmas regras do wbUsed, mesmo wallSplat e o
//          evento wallBounce, que leva `wx`, a face da parede, e `ptype`); a parede com wallHp racha a cada quique;
//  pushSide(M, P, F, caixa) → ±1: para que lado o corpo sai (padrão: o lado do centro em que ele está).
function solidPush(M) {
  for (const P of M.projectiles) {
    const def = projDef(P);
    if (P.dead || !def.solid) continue;
    const b = projBox(P);
    for (const F of M.fighters) {
      if (def.ownerPass && F.slot === P.owner) continue;
      if (F.y < b[1] + 10) continue;
      const half = 26 * charOf(F).R.s * sizeOf(F);
      const fx0 = F.x - half, fx1 = F.x + half;
      if (fx1 <= b[0] || fx0 >= b[0] + b[2]) continue;
      const cx = b[0] + b[2] / 2;
      const side = def.pushSide ? def.pushSide(M, P, F, b) : (F.x < cx ? -1 : 1);
      F.x = side < 0 ? b[0] - half : b[0] + b[2] + half;
      // a parede fica do lado `wall` dele: arremessado contra ela, quica
      const wall = -side;
      if (def.bounce && F.wb && !F.wbUsed && (F.st === 'juggle' || F.st === 'hitstun') && F.vx * wall > 280) {
        F.wbUsed = true; F.wb = false;
        F.vx = -wall * Math.max(260, Math.abs(F.vx) * 0.42);
        F.vy = Math.min(F.vy, -620);
        if (F.st !== 'juggle') { setState(F, 'juggle'); F.stunT = Math.max(F.stunT, 30); }
        playAnim(F, 'wallSplat');
        emit(M, 'wallBounce', F, { side: wall, wx: side < 0 ? b[0] : b[0] + b[2], ptype: P.type, pid: P.id });
        if (P.hp > 0) damageWall(M, P, 0, null);
        continue;
      }
      if ((side < 0 && F.vx > 0) || (side > 0 && F.vx < 0)) F.vx = 0;
    }
  }
}
