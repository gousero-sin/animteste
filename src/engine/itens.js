// Itens do cenário na mão (fase F4 do update de cenários; simulação pura e determinística, prefixo `itm`).
// Qualquer lutador pega um prop caído perto do pé (↓ + Defesa) e o usa com Pesado (↑ + Pesado é a variante forte),
// conforme o `use` do catálogo (STAGE_PROPS); leve, chute, especial e supremo continuam sendo do lutador:
//   throw  arremessa (o mesmo voo e o mesmo contato dos props de src/engine/props.js, com dano fixo, uso único)
//   swing  3 a 5 golpes de alcance maior e dano fixo; quebra no último
//   shield passivo: a defesa segurando o item fica forte (sem dano de raspão, pouca estamina) até a reserva acabar
//   trap   fica armado no chão; explode ('boom') ou incendeia ('fire') quando um golpe, projétil ou prop o acerta
// Tudo vive em M.itm (só números e textos) e nos campos itm* dos props: o replay copia M com structuredClone.
// Sem M.itm.on (createMatch sem `items: true`, cenário sem props ou chave Regras de palco desligada) nada daqui roda
// e a luta é idêntica à de antes. Carrega depois de src/engine/sim.js (usa ST, applyContact, propLaunch, prpBreak).
'use strict';

const ITM_PICK_BUF = 4;       // quadros em que a borda de ↓ ou Defesa ainda vale para pegar/soltar
const ITM_PICK_REACH = 46;    // distância do pé ao prop (somada à meia largura dele)
const ITM_PICK_SAFE = 150;    // com o rival mais perto que isso não dá para se abaixar e pegar
const ITM_PICK_THREAT = 320;  // projétil do rival a menos disso: ↓ + Defesa continua sendo defesa
const ITM_PICK_LEN = 16;      // duração do pegar (o item vai para a mão no começo)
const ITM_CD = 12;            // pausa depois de pegar, soltar ou usar
const ITM_DROP_DMG = 80;      // golpe a partir deste dano derruba o item da mão (os normais fortes ficam perto de 50-70)
const ITM_THROW_BONUS = 14;   // dano fixo do arremesso = dano do prop + isto
const ITM_SHIELD_GUARD = 0.3; // fração do dano de estamina que passa pelo escudo
const ITM_TRAP_LIFE = 720;    // quadros armado antes de apagar (12 s)
const ITM_BOOM_R = 130;       // raio da explosão
const ITM_BOOM_DMG = 55;
const ITM_FIRE_DMG = 30;
const ITM_FIRE_LIFE = 150;    // quadros do fogo no chão
const ITM_FIRE_HALF = 95;     // meia largura do fogo
const ITM_FIRE_EVERY = 25;    // queima a cada tantos quadros
const ITM_FIRE_TICK = 5;      // dano de cada queima (nunca leva a vida abaixo de 1)
const ITM_SWING_TYPE = 'itm_swing';

const ITM_PICK_ST = new Set(['idle', 'walk', 'run', 'brake', 'land', 'block']);
const ITM_USE_ST = new Set(['idle', 'walk', 'run', 'brake', 'land', 'block', 'parry']);
// estados em que o item cai da mão: derrubado, lançado, agarrado, sem guarda ou nocauteado
const ITM_LOSE_ST = new Set(['juggle', 'ko', 'koDown', 'knockdown', 'down', 'getup', 'grabbed', 'cineVictim', 'gbreak', 'frozen']);

// golpes com o item: duração, quadros ativos e multiplicador do dano do prop (L = Pesado, rápido; H = ↑ + Pesado, forte)
const ITM_SWING = {
  L: { anim: 'itmSwingL', len: 22, a0: 7, a1: 10, k: 1.5, kb: [300, 0], stun: 18, bstun: 12, g: 16 },
  H: { anim: 'itmSwingH', len: 30, a0: 11, a1: 14, k: 1.9, kb: [420, 0], stun: 22, bstun: 14, g: 24 },
};
// arremesso reto (Pesado) e por cima (↑ + Pesado)
const ITM_THROW = { L: { len: 24, rel: 10, vx: 980, vy: -230 }, H: { len: 26, rel: 11, vx: 760, vy: -560 } };
const ITM_PLACE = { len: 22, rel: 10 };

// animações (compiladas na primeira vez que o lutador pega um item: sem itens, o elenco não muda)
const ITM_ANIMS = {
  itmPick: { k: [[0, 'ready'], [6, { p: 'slamGround', hF: [30, 60], hB: [10, 62] }, 'o'], [9, { p: 'slamGround', hF: [28, 58] }], [16, 'ready', 'sine']], blend: 2 },
  itmSwingL: {
    k: [[0, 'ready'], [5, { p: 'ready', hip: [-6, -84], ln: -10, hd: -4, hF: [10, -64], hB: [-34, 18] }, 'o'],
      [8, { p: 'ready', hip: [12, -66], ln: 26, hd: 2, hF: [64, 12], hB: [-36, 24], fF: [52, 0], fB: [-44, 0] }, 'snap'],
      [14, { p: 'ready', hip: [10, -68], ln: 22, hd: 2, hF: [60, 20], hB: [-34, 26], fF: [52, 0], fB: [-44, 0] }],
      [22, 'ready', 'sine']],
    blend: 1, trail: 1,
  },
  itmSwingH: {
    k: [[0, 'ready'], [8, { p: 'ready', hip: [-12, -76], ln: -14, hd: 4, hF: [-40, -10], hB: [-20, 20] }, 'o'],
      [12, { p: 'ready', hip: [14, -70], ln: 24, hd: -2, hF: [70, -18], hB: [-40, 10], fF: [56, 0], fB: [-46, 0] }, 'snap'],
      [20, { p: 'ready', hip: [10, -70], ln: 20, hd: 0, hF: [40, 30], hB: [-30, 26], fF: [56, 0], fB: [-46, 0] }],
      [30, 'ready', 'sine']],
    blend: 1, trail: 1,
  },
  itmThrow: {
    k: [[0, 'ready'], [7, { p: 'ready', hip: [-10, -82], ln: -16, hd: -4, hF: [-44, -40], hB: [30, 0] }, 'o'],
      [10, { p: 'ready', hip: [12, -74], ln: 22, hd: 2, hF: [62, -30], hB: [-36, 20], fF: [50, 0], fB: [-42, 0] }, 'snap'],
      [16, { p: 'ready', hip: [10, -74], ln: 18, hF: [58, -10], hB: [-34, 22], fF: [50, 0], fB: [-42, 0] }],
      [24, 'ready', 'sine']],
    blend: 1, trail: 0.6,
  },
  itmPlace: { k: [[0, 'ready'], [8, { p: 'slamGround', hF: [44, 58], hB: [14, 62] }, 'o'], [13, { p: 'slamGround', hF: [46, 60] }], [22, 'ready', 'sine']], blend: 2 },
};

// fontes de contato que não são projéteis de verdade: os ganchos dos lutadores consultam PROJ[P.type]
const ITM_SRC_DEF = { noReflect: true, noClash: true, solid: false, hits: 1, itm: true };
for (const t of [ITM_SWING_TYPE, 'itm_boom', 'itm_fire']) PROJ[t] = Object.assign({}, ITM_SRC_DEF);

function itmEnsureAnims(C) {
  if (C.anims.itmPick) return;
  for (const a in ITM_ANIMS) C.anims[a] = compileAnim(ITM_ANIMS[a], C.lib, C.seed, (C.id || 'itm') + '.' + a);
}

function itmById(M, id) {
  for (const pr of M.props) if (pr.id === id && !pr.dead) return pr;
  return null;
}
function itmHeld(M, slot) {
  if (!M.itm || !M.itm.on || !M.props) return null;
  for (const pr of M.props) if (!pr.dead && pr.itmBy === slot) return pr;
  return null;
}
function itmSwingReach(pr) { return Math.round(170 + pr.h * 0.8); }

// prop no chão, parado e perto do pé (o mais perto; empate pelo id)
// projétil do rival chegando perto: quem aperta ↓ + Defesa quer defender, não pegar
function itmThreat(M, F) {
  for (const P of M.projectiles) if (!P.dead && P.owner !== F.slot && Math.abs(P.x - F.x) < ITM_PICK_THREAT) return true;
  for (const pr of M.props) if (!pr.dead && pr.thrownBy >= 0 && pr.thrownBy !== F.slot && Math.abs(pr.x - F.x) < ITM_PICK_THREAT) return true;
  return false;
}

function itmPickable(M, F, O) {
  if (Math.abs(O.x - F.x) < ITM_PICK_SAFE || itmThreat(M, F)) return null;
  let best = null, bd = Infinity;
  for (const pr of M.props) {
    if (pr.dead || !pr.itmUse || pr.itmBy >= 0 || pr.itmArm >= 0 || pr.heldBy >= 0 || pr.thrownBy >= 0) continue;
    if (pr.y < -2 || Math.abs(pr.vx) > 40 || pr.age < 16) continue;
    const d = Math.abs(pr.x - F.x);
    if (d > ITM_PICK_REACH + pr.w / 2) continue;
    if (d < bd || (d === bd && pr.id < best.id)) { best = pr; bd = d; }
  }
  return best;
}

function itmPick(M, F, O, pr) {
  itmEnsureAnims(charOf(F));
  pr.itmBy = F.slot;
  pr.vx = 0; pr.vy = 0; pr.vrot = 0; pr.rot = 0;
  pr.thrownBy = -1; pr.magBoost = 0; pr.bounces = 0;
  F.vx = 0; F.mv = null;
  faceOpponent(F, O);
  go(F, 'itmPick');
  M.itm.cd[F.slot] = ITM_CD;
  emit(M, 'itmPick', F, { id: pr.id, kind: pr.kind, use: pr.itmUse, mat: pr.mat, px: pr.x, py: pr.y - pr.h * 0.5 });
}

// solta o item da mão: cai perto do pé e volta a ser um prop comum (pode ser pego de novo, por qualquer um)
function itmDrop(M, pr, F, why) {
  const lim = ARENA.half - ARENA.wallPad - 24;
  pr.itmBy = -1;
  pr.thrownBy = -1;
  pr.x = clamp(F.x + F.face * 30, -lim, lim);
  pr.y = Math.min(F.y - 70, -10);
  pr.vx = F.vx * 0.3 + (why === 'drop' ? F.face * 40 : -F.face * 120);
  pr.vy = why === 'drop' ? -80 : -280;
  pr.vrot = (why === 'drop' ? 2 : 7) * (sgn(pr.vx) || 1);
  M.itm.act[F.slot] = null;
  emit(M, 'itmDrop', F, { id: pr.id, kind: pr.kind, why, px: pr.x, py: pr.y });
}

// o item gasto quebra na mão (mesmo evento e mesmos estilhaços dos props)
function itmBreakHeld(M, pr, F, why) {
  pr.itmBy = -1;
  pr.x = F.x + F.face * 40;
  pr.y = F.y - 96;
  pr.thrownBy = F.slot;
  if (M.itm.act[F.slot] && M.itm.act[F.slot].id === pr.id) M.itm.act[F.slot].broke = true;
  prpBreak(M, pr, why, F.face);
}

// heavy = a variante forte (↑ + Pesado): golpe horizontal ou arremesso por cima
function itmStartUse(M, F, O, pr, heavy) {
  itmEnsureAnims(charOf(F));
  faceOpponent(F, O);
  const use = pr.itmUse, key = heavy ? 'H' : 'L';
  const act = { id: pr.id, use, heavy, hit: false, broke: false, anim: 'itmThrow', len: ITM_THROW[key].len, rel: ITM_THROW[key].rel, a0: -1, a1: -1, dmg: 0, reach: 0 };
  if (use === 'swing') {
    const S = ITM_SWING[key];
    Object.assign(act, { anim: S.anim, len: S.len, rel: -1, a0: S.a0, a1: S.a1, dmg: Math.round(pr.dmg * S.k), reach: itmSwingReach(pr) });
  } else if (use === 'trap') Object.assign(act, { anim: 'itmPlace', len: ITM_PLACE.len, rel: ITM_PLACE.rel });
  M.itm.act[F.slot] = act;
  M.itm.cd[F.slot] = ITM_CD;
  F.mv = null;
  F.vx *= 0.3;
  go(F, 'itmUse', act.anim);
  emit(M, 'itmUse', F, { id: pr.id, kind: pr.kind, use, heavy });
}

// antes do estado do lutador (fighterStep): pegar, soltar e usar
function itmPre(M, F, O) {
  const I = M.itm, s = F.slot;
  if (I.cd[s] > 0) I.cd[s]--;
  if (I.act[s] && F.st !== 'itmUse') I.act[s] = null;
  if (M.phase !== 'fight' || F.y < -2) return;
  const pr = itmHeld(M, s);
  const both = held(F, IN.DOWN) && held(F, IN.BLOCK) && pressed(M, F, IN.DOWN | IN.BLOCK, ITM_PICK_BUF);
  if (both && I.cd[s] <= 0 && ITM_PICK_ST.has(F.st)) {
    if (pr) {
      consume(M, F, IN.DOWN | IN.BLOCK);
      itmDrop(M, pr, F, 'drop');
      I.cd[s] = ITM_CD;
      return;
    }
    const q = itmPickable(M, F, O);
    if (q) { consume(M, F, IN.DOWN | IN.BLOCK); itmPick(M, F, O, q); return; }
  }
  if (!pr || pr.itmUse === 'shield' || I.cd[s] > 0 || !ITM_USE_ST.has(F.st)) return;
  if (!pressed(M, F, IN.HEAVY, 3)) return;
  consume(M, F, IN.HEAVY | IN.UP);
  itmStartUse(M, F, O, pr, held(F, IN.UP));
}

ST.itmPick = (M, F, O) => {
  F.vx = approach(F.vx, 0, GROUND_FRICTION * DT);
  if (F.sf >= ITM_PICK_LEN) toNeutral(F, O);
};

ST.itmUse = (M, F, O) => {
  const act = M.itm && M.itm.act[F.slot];
  F.vx = approach(F.vx, 0, GROUND_FRICTION * DT);
  if (!act) { toNeutral(F, O); return; }
  const pr = itmById(M, act.id), f = F.sf;
  if (pr && pr.itmBy === F.slot) {
    if (act.use === 'throw' && f === act.rel) itmThrowNow(M, F, pr, act);
    else if (act.use === 'trap' && f === act.rel) itmArmNow(M, F, pr);
    else if (act.use === 'swing' && f === act.a0) {
      pr.itmUses--;
      emit(M, 'itmSwing', F, { id: pr.id, kind: pr.kind, heavy: act.heavy, left: pr.itmUses, metal: pr.metal });
    } else if (act.use === 'swing' && f === act.a1 + 1 && pr.itmUses <= 0) itmBreakHeld(M, pr, F, 'worn');
  }
  if (f >= act.len) { M.itm.act[F.slot] = null; toNeutral(F, O); }
};

// arremesso: o mesmo lançamento dos props (thrownBy, prpCheckHitFighter), com dano fixo e quebra ao tocar o chão
function itmThrowNow(M, F, pr, act) {
  const T = ITM_THROW[act.heavy ? 'H' : 'L'], m = Math.sqrt(pr.mass);
  const lim = ARENA.half - ARENA.wallPad - 24;
  pr.itmBy = -1;
  pr.x = clamp(F.x + F.face * 46, -lim, lim);
  pr.y = F.y - 112;
  pr.itmDmg = pr.dmg + ITM_THROW_BONUS;
  propLaunch(M, pr, F, F.face * T.vx / m, T.vy, { magBoost: 0, spin: 12, itm: true });
}

function itmArmNow(M, F, pr) {
  const lim = ARENA.half - ARENA.wallPad - 40;
  pr.itmBy = -1;
  pr.itmArm = F.slot;
  pr.itmArmT = ITM_TRAP_LIFE;
  pr.x = clamp(F.x + F.face * 74, -lim, lim);
  pr.y = 0; pr.vx = 0; pr.vy = 0; pr.vrot = 0; pr.rot = 0;
  pr.thrownBy = -1;
  emit(M, 'itmArm', F, { id: pr.id, kind: pr.kind, trap: pr.itmTrap, px: pr.x });
}

// caixa do golpe com item (em coordenadas do mundo), ou null fora dos quadros ativos
function itmSwingBox(M, F) {
  if (F.st !== 'itmUse') return null;
  const act = M.itm.act[F.slot];
  if (!act || act.use !== 'swing' || act.broke || F.sf < act.a0 || F.sf > act.a1) return null;
  const x0 = F.face > 0 ? F.x + 20 : F.x - act.reach, x1 = F.face > 0 ? F.x + act.reach : F.x - 20;
  return [x0, F.y - 160, x1 - x0, 130];
}

function itmSwingHit(M, A, D, act, p) {
  const S = ITM_SWING[act.heavy ? 'H' : 'L'], pr = itmById(M, act.id);
  const metal = !!(pr && pr.metal);
  const hit = Object.assign({}, HIT_DEFAULTS, {
    idx: 0, dmg: act.dmg, stun: S.stun, bstun: S.bstun, kb: S.kb, akb: [260, -300], stop: act.heavy ? 7 : 5, h: 'mid',
    chip: 2, g: S.g, fx: 'hit', sfx: metal ? 'prpMetalHit' : 'prpHit', dir: A.face, noScale: true, big: act.heavy ? 1 : 0,
  });
  const src = { id: act.id, type: ITM_SWING_TYPE, owner: A.slot, x: p[0], y: p[1], vx: A.face * 600, vy: 0, face: A.face, hits: 1, dead: false };
  applyContact(M, A, D, hit, p, src);
}

// a cada quadro (antes dos props): contato dos golpes com item, fogo no chão
function itmTick(M) {
  for (const A of M.fighters) {
    const box = itmSwingBox(M, A);
    if (!box) continue;
    const act = M.itm.act[A.slot], D = M.fighters[1 - A.slot];
    if (act.hit || D.hp <= 0 || D.inv > 0) continue;
    for (const hu of hurtboxes(D)) {
      const p = overlapBox(box, hu);
      if (!p) continue;
      act.hit = true;
      itmSwingHit(M, A, D, act, p);
      break;
    }
  }
  const fire = M.itm.fire;
  for (const z of fire) {
    z.t--;
    if (++z.k % ITM_FIRE_EVERY !== 0) continue;
    for (const D of M.fighters) {
      if (D.slot === z.owner || D.hp <= 1 || D.y < -30 || Math.abs(D.x - z.x) > ITM_FIRE_HALF) continue;
      D.hp = Math.max(1, D.hp - ITM_FIRE_TICK);
      emit(M, 'itmBurn', D, { dmg: ITM_FIRE_TICK, px: D.x, by: z.owner });
    }
  }
  if (fire.some(z => z.t <= 0)) M.itm.fire = fire.filter(z => z.t > 0);
}

// props com dono (na mão) ou armados: chamado por propsStep no lugar da física comum
function itmStep(M, pr) {
  if (pr.itmArm >= 0) { itmTrapStep(M, pr); return; }
  const H = M.fighters[pr.itmBy];
  if (!H || H.hp <= 0 || ITM_LOSE_ST.has(H.st)) { itmDrop(M, pr, H || M.fighters[0], 'hit'); return; }
  // golpe gasto que não chegou ao quadro de quebra (o golpe foi interrompido): quebra assim que sai do golpe
  if (pr.itmUse === 'swing' && pr.itmUses <= 0 && H.st !== 'itmUse') { itmBreakHeld(M, pr, H, 'worn'); return; }
  pr.x = H.x + H.face * 30;
  pr.y = H.y - 96;
  pr.vx = 0; pr.vy = 0;
}

// a armadilha é sensível: qualquer golpe que passe por cima dela (até a altura do quadril) a dispara
const ITM_TRAP_REACH_Y = 130;
function itmTrapBox(pr) { return [pr.x - pr.w / 2 - 10, -Math.max(pr.h, ITM_TRAP_REACH_Y), pr.w + 20, Math.max(pr.h, ITM_TRAP_REACH_Y)]; }

function itmTrapStruck(M, pr) {
  const pbox = itmTrapBox(pr);
  for (const A of M.fighters) {
    const sb = itmSwingBox(M, A);
    if (sb && overlapBox(sb, pbox)) return A.slot;
    if (A.st !== 'attack') continue;
    const mv = moveOf(A);
    if (!mv || !mv.hits.length) continue;
    for (const h of mv.hits) {
      const k = A.mf - h.f;
      if (k < 0 || k >= h.n) continue;
      for (const b of h.boxes[k]) if (overlapBox(worldBox(A, b), pbox)) return A.slot;
    }
  }
  for (const P of M.projectiles) {
    if (P.dead || PROJ[P.type].solid) continue;
    if (overlapBox(projBox(P), pbox)) return P.owner;
  }
  for (const q of M.props) {
    if (q === pr || q.dead || q.thrownBy < 0 || Math.hypot(q.vx, q.vy) < PRP_HIT_SPEED) continue;
    if (overlapBox(prpBox(q), pbox)) return q.thrownBy;
  }
  return -1;
}

function itmTrapStep(M, pr) {
  if (--pr.itmArmT <= 0) { pr.itmArm = -1; prpBreak(M, pr, 'fizzle', 1); return; }
  const by = itmTrapStruck(M, pr);
  if (by >= 0) itmDetonate(M, pr, by);
}

// explosão ou fogo: atinge quem está perto, menos o dono da armadilha
function itmDetonate(M, pr, by) {
  const owner = pr.itmArm, A = M.fighters[owner], fire = pr.itmTrap === 'fire';
  const px = pr.x, py = -pr.h * 0.5;
  pr.itmArm = -1;
  pr.thrownBy = owner;
  M.events.push({ type: 'itmBoom', slot: owner, x: px, y: 0, id: pr.id, kind: pr.kind, trap: fire ? 'fire' : 'boom', px, py, by });
  prpBreak(M, pr, fire ? 'fire' : 'boom', 1);
  if (fire) M.itm.fire.push({ x: px, t: ITM_FIRE_LIFE, k: 0, owner });
  for (const D of M.fighters) {
    if (D.slot === owner || D.hp <= 0 || D.y < -220) continue;
    if (Math.abs(D.x - px) > (fire ? ITM_FIRE_HALF + 20 : ITM_BOOM_R)) continue;
    const dir = sgn(D.x - px) || -D.face;
    const hit = Object.assign({}, HIT_DEFAULTS, {
      idx: 0, dmg: fire ? ITM_FIRE_DMG : ITM_BOOM_DMG, stun: fire ? 20 : 26, bstun: 12,
      kb: fire ? [260, 0] : [380, -560], akb: [380, -460], stop: fire ? 6 : 9, h: 'mid',
      chip: 0, g: 0, fx: 'hit', sfx: fire ? 'sizzle' : 'boom', dir, unblock: true, noScale: true, big: 1,
    });
    const src = { id: pr.id, type: fire ? 'itm_fire' : 'itm_boom', owner, x: px, y: py, vx: dir * 300, vy: -200, face: dir, hits: 1, dead: false };
    applyContact(M, A, D, hit, [D.x, D.y - 90], src);
  }
}

// ganchos do contato (combat.js applyContact), só com M.itm.on
// antes: a defesa com escudo na mão fica forte (sem raspão, quase sem estamina, sem quebra de guarda)
function itmGuard(M, A, D, hit, p, P) {
  if (hit.unblock) return hit;
  const pr = itmHeld(M, D.slot);
  if (!pr || pr.itmUse !== 'shield' || D.st === 'attack' || canParry(M, D) || !isBlocking(D)) return hit;
  return Object.assign({}, hit, { chip: 0, g: Math.round((hit.g || 0) * ITM_SHIELD_GUARD), push: (hit.push || 1) * 0.7, gbreak: false, itmShield: pr.id });
}

// depois: gasta o escudo, atordoa quem teve o golpe com item aparado e tira o item de quem apanhou forte
function itmAfterContact(M, A, D, r, hit, p, P) {
  if (r === 'block' && hit.itmShield) {
    const pr = itmById(M, hit.itmShield);
    if (pr && pr.itmBy === D.slot) {
      pr.itmPool -= hit.dmg;
      pr.itmUses--;
      emit(M, 'itmGuard', D, { id: pr.id, kind: pr.kind, px: p[0], py: p[1], left: Math.max(0, pr.itmUses), pool: Math.max(0, pr.itmPool), metal: pr.metal });
      if (pr.itmPool <= 0 || pr.itmUses <= 0) itmBreakHeld(M, pr, D, 'shield');
    }
  }
  if (r === 'parry' && P && P.type === ITM_SWING_TYPE && A.st === 'itmUse') {
    M.itm.act[A.slot] = null;
    A.stunT = 34;
    A.vx = -sgn(D.x - A.x) * 170;
    go(A, 'parried', 'stagger');
  }
  if (r === 'hit') {
    const pr = itmHeld(M, D.slot);
    if (pr && (hit.dmg >= ITM_DROP_DMG || D.hp <= 0 || ITM_LOSE_ST.has(D.st))) itmDrop(M, pr, D, 'hit');
  }
}

// rótulo do botão de contexto do toque: o que ↓ + Defesa faria agora (só leitura)
function itmTouchLabel(M, slot) {
  if (!M || !M.itm || !M.itm.on || M.phase !== 'fight') return null;
  const F = M.fighters[slot], O = M.fighters[1 - slot];
  if (!F || F.y < -2 || !ITM_PICK_ST.has(F.st)) return null;
  if (itmHeld(M, slot)) return 'SOLTAR';
  return itmPickable(M, F, O) ? 'PEGAR' : null;
}

// ---------- IA (níveis 6 a 9): pegar, usar, fugir e punir ----------
// Só roda com itens ligados (M.itm.on); sem oportunidade não sorteia nada. undefined = segue o plano normal.
const ITM_AI_LEVEL = 6;
const ITM_AI_SEEK = 320;  // distância máxima até um prop para ir buscar

function itmAiSeek(AI, M, F, O) {
  const G = AI.itm || (AI.itm = { goal: -1, t: 0 });
  if (G.goal >= 0) {
    const pr = itmById(M, G.goal);
    const ok = pr && pr.itmBy < 0 && pr.itmArm < 0 && pr.heldBy < 0 && pr.thrownBy < 0 && --G.t > 0 && Math.abs(O.x - F.x) > ITM_PICK_SAFE + 40;
    if (!ok) { G.goal = -1; return undefined; }
    const dx = pr.x - F.x;
    if (Math.abs(dx) <= ITM_PICK_REACH + pr.w / 2 - 6 && pr.y >= -2) {
      G.goal = -1;
      AI.plan = [{ bits: IN.DOWN | IN.BLOCK, n: 2 }, { bits: 0, n: 4 }];
      return IN.DOWN | IN.BLOCK;
    }
    return dx > 0 ? IN.RIGHT : IN.LEFT;
  }
  if (Math.abs(O.x - F.x) < 300) return undefined;
  let best = null;
  for (const pr of M.props) {
    if (pr.dead || !pr.itmUse || pr.itmBy >= 0 || pr.itmArm >= 0 || pr.heldBy >= 0 || pr.thrownBy >= 0 || pr.y < -2) continue;
    const d = Math.abs(pr.x - F.x);
    // o prop não pode estar do lado do rival (ir buscar seria entregar a distância)
    if (d > ITM_AI_SEEK || Math.abs(pr.x - O.x) < d + 60) continue;
    if (!best || d < Math.abs(best.x - F.x)) best = pr;
  }
  if (!best || aiRand(AI) > 0.05 + 0.1 * AI.cfg.iq) return undefined;
  G.goal = best.id; G.t = 120;
  return best.x > F.x ? IN.RIGHT : IN.LEFT;
}

function itmAiUse(AI, M, F, O, dist, pr) {
  const fwd = fwdBit(F), back = backBit(F), R = () => aiRand(AI);
  if (pr.itmUse === 'swing') {
    const reach = itmSwingReach(pr);
    if (dist < reach - 12 && O.hp > 0 && !(O.inv > 0) && R() < 0.25 + 0.3 * AI.cfg.iq) {
      const bits = oppRecovering(O) || R() < 0.35 ? IN.HEAVY | IN.UP : IN.HEAVY;
      AI.plan = [{ bits, n: 2 }, { bits: 0, n: 6 }];
      return bits;
    }
    if (dist < reach + 140 && dist > reach - 12 && R() < 0.5) return fwd;
    return undefined;
  }
  if (pr.itmUse === 'throw') {
    if (dist > 200 && dist < 640 && O.y > -160 && R() < 0.08 + 0.1 * AI.cfg.iq) {
      const bits = dist > 430 ? IN.HEAVY | IN.UP : IN.HEAVY;
      AI.plan = [{ bits, n: 2 }, { bits: 0, n: 8 }];
      return bits;
    }
    return undefined;
  }
  if (pr.itmUse === 'trap') {
    if (dist > 260 && dist < 700 && R() < 0.06 + 0.08 * AI.cfg.iq) {
      AI.plan = [{ bits: IN.HEAVY, n: 2 }, { bits: 0, n: 6 }, { bits: back, n: 14 }];
      return IN.HEAVY;
    }
    return undefined;
  }
  return undefined;
}

// armadilha própria com o rival em cima: chuta para detonar (o dono não se machuca)
function itmAiDetonate(AI, M, F, O) {
  for (const pr of M.props) {
    if (pr.dead || pr.itmArm !== F.slot) continue;
    const toTrap = pr.x - F.x, toO = O.x - F.x;
    if (sgn(toTrap) !== sgn(toO) || Math.abs(toTrap) > 120 || Math.abs(O.x - pr.x) > ITM_BOOM_R - 30) continue;
    if (aiRand(AI) > 0.4 + 0.4 * AI.cfg.iq) return undefined;
    AI.plan = [{ bits: IN.KICK, n: 2 }, { bits: 0, n: 6 }];
    return IN.KICK;
  }
  return undefined;
}

// o rival com item: fora do alcance do golpe com item, guarda no golpe, punição na volta; fogo e armadilha evitados
function itmAiRespect(AI, M, F, O, dist) {
  const back = backBit(F), R = () => aiRand(AI);
  const act = M.itm.act[O.slot];
  // o golpe com item só é visto depois do atraso de reação do nível (como os golpes normais)
  if (O.st === 'itmUse' && act && O.sf >= Math.max(0, AI.cfg.react | 0)) {
    if (act.use === 'swing' && O.sf < act.a0 && dist < act.reach + 40) {
      if (R() < AI.cfg.block + AI.cfg.parry) { AI.blockUntil = M.frame + (act.len - O.sf) + 2; return IN.BLOCK; }
      AI.plan = [{ bits: back, n: 2 }, { bits: 0, n: 2 }, { bits: back, n: 2 }];
      return 0;
    }
    if (act.use === 'swing' && O.sf > act.a1 + 2 && act.len - O.sf > 8) {
      const data = AI_DATA[F.char] || AI_DATA.ice;
      if (dist < data.range + 60 && R() < AI.cfg.punish + 0.2) return aiStartCombo(AI, M, F, O, aiRoute(AI, F, data.punish));
      if (dist < act.reach + 120) return fwdBit(F);
    }
  }
  // prop arremessado vindo
  for (const pr of M.props) {
    if (pr.dead || pr.thrownBy !== O.slot || Math.hypot(pr.vx, pr.vy) < PRP_HIT_SPEED) continue;
    if (Math.abs(pr.x - F.x) < 320 && sgn(F.x - pr.x) === sgn(pr.vx) && R() < 0.5 + 0.4 * AI.cfg.iq) {
      if (R() < AI.cfg.parry * 0.7) { AI.parryAt = M.frame + 1; return 0; }
      AI.blockUntil = M.frame + 16; return IN.BLOCK;
    }
  }
  const held = itmHeld(M, O.slot);
  if (held && held.itmUse === 'swing') {
    const reach = itmSwingReach(held);
    if (dist < reach + 10 && dist > 120 && aiFree(O) && R() < 0.12 * AI.cfg.iq) {
      AI.plan = [{ bits: back, n: 2 }, { bits: 0, n: 2 }, { bits: back, n: 2 }];
      return 0;
    }
  }
  // armadilha do rival ou fogo perto: sai de cima
  for (const pr of M.props) {
    if (pr.dead || pr.itmArm !== O.slot || Math.abs(pr.x - F.x) > ITM_BOOM_R) continue;
    if (R() < 0.3) return pr.x > F.x ? IN.LEFT : IN.RIGHT;
    return undefined;
  }
  for (const z of M.itm.fire) {
    if (z.owner === F.slot || Math.abs(z.x - F.x) > ITM_FIRE_HALF + 10) continue;
    return z.x > F.x ? IN.LEFT : IN.RIGHT;
  }
  return undefined;
}

function itmAi(AI, M, F, O, dist) {
  // AI.noItems: CPU que ignora os itens (medição de equilíbrio em tools/itens-robos.mjs)
  if (!M.itm || !M.itm.on || AI.cfg.level < ITM_AI_LEVEL || AI.noItems) return undefined;
  const r = itmAiRespect(AI, M, F, O, dist);
  if (r !== undefined) return r;
  const det = itmAiDetonate(AI, M, F, O);
  if (det !== undefined) return det;
  const pr = itmHeld(M, F.slot);
  if (pr) return itmAiUse(AI, M, F, O, dist, pr);
  return itmAiSeek(AI, M, F, O);
}
