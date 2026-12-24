// Combate: hitboxes contra hurtboxes, aparo perfeito, bloqueio (estamina), quebra de guarda,
// armadura, dano escalonado em combos, knockback físico, juggle, quiques e KO.
'use strict';

const JUGGLE_MAX = 10;
const BIND_LEN = 300; // comprimento padrão da corrente do grilhão

// tamanho do lutador (gancho genérico): F.sizeK multiplica as caixas no mundo (acerto, dano, rebate) em volta da
// âncora no chão, a largura do corpo no empurrão e a saída dos projéteis. Ausente ou 1: nada muda. Quem usa: o Smeu
// (a fome muda o tamanho dele). A vista desenha o corpo inteiro no mesmo tamanho (src/v3/view.js, applySize)
function sizeOf(F) { return F.sizeK || 1; }

// caixa do referencial do corpo (x para frente) para o mundo
function worldBox(F, b) {
  const k = F.sizeK;
  if (k && k !== 1) b = [b[0] * k, b[1] * k, b[2] * k, b[3] * k];
  return F.face > 0 ? [F.x + b[0], F.y + b[1], b[2], b[3]] : [F.x - b[0] - b[2], F.y + b[1], b[2], b[3]];
}
function overlapBox(a, b) {
  const x0 = Math.max(a[0], b[0]), y0 = Math.max(a[1], b[1]);
  const x1 = Math.min(a[0] + a[2], b[0] + b[2]), y1 = Math.min(a[1] + a[3], b[1] + b[3]);
  return x1 > x0 && y1 > y0 ? [(x0 + x1) / 2, (y0 + y1) / 2] : null;
}

const INVULN_STATES = new Set(['down', 'tech', 'ko', 'koDown', 'intro', 'victory', 'timeLose', 'cine', 'airRecover']);

function isInvulnerable(F) {
  return F.inv > 0 || INVULN_STATES.has(F.st) || (F.st === 'getup' && F.sf < 18);
}

function hurtboxes(F) {
  if (isInvulnerable(F)) return [];
  const C = charOf(F), s = C.R.s * sizeOf(F);
  if (F.st === 'attack') {
    const mv = C.moves[F.mv];
    return mv.hurt[Math.min(F.mf, mv.total - 1)].map(b => worldBox(F, b));
  }
  if (F.st === 'juggle' || F.st === 'cineVictim' || F.st === 'grabbed') return [[F.x - 46 * s, F.y - 160 * s, 92 * s, 150 * s]];
  if (F.st === 'frozen') return [[F.x - 40 * s, F.y - 190 * s, 80 * s, 190 * s]];
  return [worldBox(F, C.hurtStand)];
}

// golpe com as variações de carga aplicadas
function effectiveHit(A, h) {
  if (A.chargeLv === 2 && h.ch) return h.ch;
  if (A.chargeLv === 1) return Object.assign({}, h, { dmg: Math.round(h.dmg * 1.2), g: Math.round(h.g * 1.5), stop: h.stop + 1 });
  return h;
}

function findHit(M, A, D) {
  if (A.st !== 'attack') return null;
  const mv = moveOf(A);
  if (!mv || !mv.hits.length) return null;
  const hb = hurtboxes(D);
  for (const h of mv.hits) {
    if (A.hitMask & (1 << h.idx)) continue;
    const k = A.mf - h.f;
    if (k < 0 || k >= h.n) continue;
    if (h.grab && (D.y < pisoY(D) - 2 || D.st === 'hitstun' || D.st === 'juggle' || D.st === 'blockstun')) continue;
    for (const b of h.boxes[k]) {
      const box = worldBox(A, b);
      // paredes de gelo do adversário absorvem o golpe (menos a parede ownerPass com o dono dentro dela)
      const wall = M.projectiles.find(P => !P.dead && P.owner === D.slot && PROJ[P.type].solid && overlapBox(box, projBox(P)) && !wallOpenToOwner(M, P));
      if (wall) { A.hitMask |= 1 << h.idx; A.connected = true; damageWall(M, wall, h.dmg, A); return null; }
      for (const hu of hb) {
        const p = overlapBox(box, hu);
        if (p) return { h: effectiveHit(A, h), p };
      }
      // o golpe pode continuar por outro caminho (os aros do Mestre dos Portais): caixas extras com a
      // direção do empurrão de quem está do outro lado
      const C = charOf(A);
      if (C.hitPortal) {
        for (const via of C.hitPortal(M, A, D, h, box) || []) {
          for (const hu of hb) {
            const p = overlapBox(via.box, hu);
            if (p) return { h: Object.assign({}, effectiveHit(A, h), { dir: via.dir, viaPortal: true }), p };
          }
        }
      }
    }
  }
  return null;
}

function canParry(M, D) {
  if (D.y < pisoY(D) - 2) return false;
  if (!['idle', 'walk', 'block', 'land', 'brake', 'blockstun', 'parry', 'run'].includes(D.st)) return false;
  if (!pressed(M, D, IN.BLOCK, PARRY_WIN)) return false;
  return pressCount(D, IN.BLOCK, 40) <= 2; // martelar o botão não vale
}
function isBlocking(D) {
  if (D.y < pisoY(D) - 2) return false;
  if (D.st === 'block' || D.st === 'blockstun') return true;
  return ['idle', 'walk', 'land', 'brake', 'parry'].includes(D.st) && held(D, IN.BLOCK);
}

function doParry(M, D, A, h, p, P) {
  consume(M, D, IN.BLOCK);
  D.meter = Math.min(100, D.meter + 14);
  D.stamina = Math.min(100, D.stamina + 25);
  D.vx = 0;
  faceOpponent(D, A);
  go(D, 'parry');
  if (!P) {
    A.mv = null;
    A.stunT = 34;
    A.vx = -sgn(D.x - A.x) * 170;
    go(A, 'parried', 'stagger');
  }
  M.hitstop = Math.max(M.hitstop, 12);
  emit(M, 'parry', D, { px: p[0], py: p[1], attacker: A.slot, proj: !!P });
}

function doBlock(M, D, A, h, p, dir, P) {
  D.stunT = h.bstun;
  D.mv = null;
  go(D, 'blockstun', 'blockHit');
  faceOpponent(D, A);
  D.vx = dir * 300 * h.push;
  const lim = ARENA.half - ARENA.wallPad;
  if (!P && Math.abs(D.x) >= lim - 3) A.vx = -dir * 240 * h.push;
  if (h.chip) D.hp = Math.max(1, D.hp - h.chip);
  D.stamina -= h.g;
  D.stamT = 0;
  A.meter = Math.min(100, A.meter + h.dmg * 0.05);
  D.meter = Math.min(100, D.meter + h.dmg * 0.04);
  A.connected = true;
  let broke = false;
  if (D.stamina <= 0 || h.gbreak) {
    broke = true;
    D.stamina = 0;
    D.stunT = 72;
    go(D, 'gbreak', 'dizzy');
    D.vx = dir * 180;
    M.hitstop = Math.max(M.hitstop, 14);
  } else M.hitstop = Math.max(M.hitstop, Math.max(2, h.stop - 2));
  emit(M, broke ? 'guardBreak' : 'block', D, { px: p[0], py: p[1], dir, fx: h.fx, dmg: h.dmg, attacker: A.slot, proj: !!P });
}

function doArmor(M, D, A, h, p, dir) {
  const dmg = Math.round(h.dmg * 0.8);
  D.hp = Math.max(1, D.hp - dmg);
  D.meter = Math.min(100, D.meter + dmg * 0.08);
  A.connected = true;
  M.hitstop = Math.max(M.hitstop, h.stop);
  emit(M, 'armor', D, { px: p[0], py: p[1], dir, dmg, attacker: A.slot });
}

function doHit(M, A, D, h, p, dir, P) {
  const counter = D.st === 'attack' && D.mv && D.mf < moveOf(D).s;
  const frozen = D.st === 'frozen';
  const airborne = D.y < pisoY(D) - 2 || D.st === 'juggle' || D.st === 'air' || D.st === 'airRecover';
  D.comboHits++;
  const n = D.comboHits;
  const scale = n <= 2 || h.noScale ? 1 : Math.max(0.3, 1 - 0.1 * (n - 2));
  const dmg = Math.max(1, Math.round(h.dmg * scale * (counter ? 1.2 : 1) * (frozen ? 1.3 : 1)));
  D.hp = Math.max(M.training ? 1 : 0, D.hp - dmg);
  D.comboDmg += dmg;
  if (h.ls) A.hp = Math.min(A.hpMax, A.hp + Math.round(dmg * h.ls));
  A.meter = Math.min(100, A.meter + dmg * 0.1 + (h.meter || 0));
  D.meter = Math.min(100, D.meter + dmg * 0.07);
  A.connected = true;
  A.confirmed = true;
  let stun = h.stun + (counter ? 6 : 0);
  if (n > 3) stun = Math.round(stun * Math.max(0.5, 1 - 0.045 * (n - 3)));
  D.mv = null;
  D.inv = 0;
  D.frozenT = 0;
  D.chargeDone = false;
  // o próprio lutador pode recusar o golpe fatal (o Medalhão Lunar da Chapeuzinho Verde)
  if (D.hp <= 0 && charOf(D).onLethal) charOf(D).onLethal(M, D, A, h);
  const ko = D.hp <= 0;
  if (ko) {
    D.koed = true;
    go(D, 'ko');
    D.vx = dir * Math.max(560, Math.abs(h.kb[0]) * 1.3);
    D.vy = Math.min(h.kb[1] * 1.1, -760);
    D.y = Math.min(D.y, pisoY(D) - 2);
  } else if (h.freeze && !frozen) {
    D.frozenT = h.freeze;
    go(D, 'frozen');
    D.vx = dir * h.kb[0] * 0.4;
    if (airborne) D.vy = Math.min(D.vy, -150);
  } else if (airborne || h.kb[1] < 0 || h.kd) {
    const kb = airborne ? h.akb : h.kb;
    const wt = statsOf(D).weight || 1;
    D.vx = dir * kb[0] / wt;
    D.vy = (kb[1] < 0 ? kb[1] : (h.kd ? -420 : kb[1])) / Math.sqrt(wt);
    if (airborne) D.juggle += h.jp || 1;
    if (D.juggle > JUGGLE_MAX) stun = Math.min(stun, 6);
    D.stunT = stun;
    D.y = Math.min(D.y, pisoY(D) - 2);
    go(D, 'juggle', airborne ? 'airHit' : 'launch');
  } else {
    D.vx = dir * h.kb[0] / (statsOf(D).weight || 1);
    D.stunT = stun;
    go(D, 'hitstun', h.h === 'low' ? 'hitLow' : h.h === 'high' ? 'hitHigh' : 'hitMid');
  }
  if (h.wb) D.wb = true;
  if (h.gb) D.gb = true;
  if (h.pull) D.vx = -dir * h.pull;
  // puxão pela corrente: velocidade exata para parar a pullTo do atacante
  if (h.pullTo !== undefined) {
    const d = Math.abs(D.x - A.x) - h.pullTo;
    if (D.st === 'hitstun') D.vx = d > 0 ? -dir * Math.sqrt(2 * GROUND_FRICTION * 0.75 * d) : 0;
    else if (D.st === 'juggle') { D.vx = d > 0 ? -dir * Math.min(1500, d * 2.4) : 0; D.vy = Math.min(D.vy, -340); }
  }
  if (h.floaty) D.grav = h.floaty;
  // selo: por um tempo o oponente não consegue usar especiais nem supremo
  if (h.seal && !ko) { D.sealT = Math.max(D.sealT, h.seal); emit(M, 'seal', D, { t: h.seal, by: A.slot }); }
  // grilhão: o oponente fica preso na corrente (não se afasta além do comprimento dela) por um tempo
  if (h.bind && !ko) {
    D.boundT = Math.max(D.boundT, h.bind); D.boundBy = A.slot; D.boundLen = h.bindLen || BIND_LEN;
    emit(M, 'bind', D, { t: h.bind, by: A.slot, len: D.boundLen });
  }
  M.hitstop = Math.max(M.hitstop, h.stop + (counter ? 3 : 0) + (ko ? 8 : 0));
  emit(M, 'hit', A, {
    target: D.slot, px: p[0], py: p[1], dir, dmg, fx: h.fx, sfx: h.sfx, stop: h.stop, combo: n,
    counter, launch: D.st === 'juggle' && !airborne, big: h.big || (h.stop >= 7 ? 1 : 0), ko,
    freeze: !!h.freeze && !frozen, shatter: frozen, mv: P ? P.type : A.mv, h: h.h, proj: !!P, ls: h.ls ? Math.round(dmg * h.ls) : 0,
  });
}

// resolve o contato de um golpe (ou projétil P) do atacante A no defensor D
// contra-golpe automático (substituição): some numa nuvem de fumaça e reaparece atrás
function doCounter(M, D, A, dm) {
  A.hitMask = 0x7fffffff;
  // contra-golpe no lugar (counterStay): vira para o atacante e sai o golpe, sem sumir
  if (dm.counterStay) {
    D.face = sgn(A.x - D.x) || D.face;
    startMove(M, D, dm.counterMove, 0);
    D.inv = dm.counterInv || 10;
    emit(M, 'counterStay', D, { target: A.slot, mv: dm.id });
    return;
  }
  const lim = ARENA.half - ARENA.wallPad;
  const x0 = D.x;
  D.x = clamp(A.x - A.face * 76, -lim, lim);
  D.face = sgn(A.x - D.x) || -A.face;
  startMove(M, D, dm.counterMove, 0);
  D.inv = 14;
  emit(M, 'counterTeleport', D, { x0, x1: D.x, target: A.slot });
}

// mergulhos que quicam no alvo: o atacante volta para o ar e pode continuar o combo
function bounceOff(A) {
  const mv = moveOf(A);
  if (!mv || !mv.hitBounce || A.y >= pisoY(A) - 2) return;
  A.vx = -A.face * mv.hitBounce[0];
  A.vy = -mv.hitBounce[1];
  A.mv = null;
  A.jumps = Math.min(A.jumps, 1);
  A.airDash = 0;
  go(A, 'air', 'jump2b');
}

// ganchos do atacante: modHit pode trocar o golpe (dano, atordoamento) antes do contato e onContact vê o
// resultado ('hit', 'block', 'parry', 'armor', 'counter'); valem para golpes e projéteis
function applyContact(M, A, D, h, p, P) {
  const C = charOf(A);
  const hit = mxScaled(A, C.modHit ? (C.modHit(M, A, D, h, p, P) || h) : h, P);
  // ganchos do defensor: absorbHit consome o golpe antes do contato (barreira) e onDefend vê o resultado
  const DC = charOf(D);
  if (DC.absorbHit && DC.absorbHit(M, D, A, hit, p, P)) return 'absorbed';
  // itens do cenário (src/engine/itens.js): o escudo na mão reforça a defesa; depois, gasta o escudo e derruba o item
  const items = M.itm && M.itm.on;
  const hitR = items ? itmGuard(M, A, D, hit, p, P) : hit;
  const r = resolveContact(M, A, D, hitR, p, P);
  if (items) itmAfterContact(M, A, D, r, hitR, p, P);
  if (C.onContact) C.onContact(M, A, D, r, hitR, p, P);
  if (DC.onDefend) DC.onDefend(M, D, A, r, hitR, p, P);
  return r;
}

function resolveContact(M, A, D, h, p, P) {
  if (!P) A.hitMask |= 1 << h.idx;
  const dir = h.dir || (P ? sgn(P.vx || P.face) : (sgn(D.x - A.x) || A.face));
  if (!P && D.st === 'attack' && !h.unblock) {
    const dm = moveOf(D);
    if (dm && dm.counter && D.mf >= dm.counter[0] && D.mf <= dm.counter[1]) { doCounter(M, D, A, dm); return 'counter'; }
  }
  if (!h.unblock && canParry(M, D)) { doParry(M, D, A, h, p, P); return 'parry'; }
  if (!h.unblock && isBlocking(D)) { doBlock(M, D, A, h, p, dir, P); if (!P) bounceOff(A); return 'block'; }
  if (D.armorT && !h.unblock && !h.cine) { doArmor(M, D, A, h, p, dir); return 'armor'; }
  doHit(M, A, D, h, p, dir, P);
  // Golpes que têm uma mecânica própria podem reagir somente ao acerto confirmado.
  if (h.onHit) h.onHit(M, A, D, p, P);
  if (!P) bounceOff(A);
  if (h.cine && D.hp > 0) startCine(M, A, D, h.cine);
  return 'hit';
}

function combatStep(M) {
  const [A, B] = M.fighters;
  const ra = findHit(M, A, B), rb = findHit(M, B, A);
  // troca: os dois acertam no mesmo quadro
  if (ra) applyContact(M, A, B, ra.h, ra.p, null);
  if (rb) applyContact(M, B, A, rb.h, rb.p, null);
}
