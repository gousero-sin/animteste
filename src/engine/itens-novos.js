// Usos novos de item, eventos de item e clima que muda regras (simulação pura e determinística, prefixo `itn`).
// Fase 4 do mapa de dinâmicas (docs/cenarios-update/mapa-dinamicas.md §2.5 e §2.8). Ver docs/COMBOS.md §4k e §4l.
//
// Usos novos (somam aos quatro de src/engine/itens.js; o item continua no Pesado, ↑ + Pesado é a variante forte):
//   hook   gancho com corrente: a corrente sai e, se pegar o rival, puxa ele para perto (como o ímã do Magnus); 3 puxões
//   glide  guarda-chuva de papel: no ar, segurando ↑ na descida, plana; no ar, Pesado é um golpe descendo; no chão,
//          Pesado é uma estocada (o golpe com item de sempre, 3 vezes)
//   eat    bao/vaporeira: uso único, demora ~1 s e cura 15 no fim (nunca passa da vida cheia); apanhar no meio perde a cura
//   smoke  bomba de fumaça: estoura no pé e quem jogou some da vista por 2 s (a IA também perde o alvo); golpear ou
//          apanhar mostra de novo
//   net    rede arremessada: quem ela pega (no chão ou baixo, fora de combo) fica preso ~1,3 s; apertar botões solta antes
//   ball   bola (coco, pedra-pomes): quica no chão e nas paredes sem quebrar e acerta quem passar; para depois de 6 quiques
// Os itens novos só entram no sorteio dos props com itens ligados E a chave Regras de palco (opts.fixtures): sem ela a
// luta é idêntica à de antes (o catálogo de STAGE_PROPS não muda; estes ficam em ITN_PROPS, src/palco/itens-novos.js).
//
// Eventos de item (só com Regras de palco e itens): caixa que cai do mastro (Convés), item jogado pela janela (Beco) e
// os vendedores do Mercado jogando um bao para quem está perdendo por muito. Clima (só com Regras de palco): chuva
// forte no Bambuzal deixa o chão todo levemente liso; neve que acumula no Templo onde ninguém pisa (fora da placa de
// gelo da fase 1) e deixa o andar lento na neve funda; lampião que, quebrado, apaga a luz no Beco e no Abismo (só
// visual: a IA não enxerga menos). Tudo pelo relógio da luta, sem sorteio fora da semente.
//
// Regras de sempre: dano de cenário com piso de 1 de vida (fixHurt), nada do cenário mexe em quem está em combo,
// agarrado ou em cinemática (FIX_SKIP), igual nos dois lados. Estado em M.itn (itens) e M.itnS (eventos e clima): só
// números e textos. Ganchos por embrulho (sem editar os arquivos dos outros): prpSpawnOne, propsInit, itmPre, itmTick,
// itmStep, fixturesInit, fixturesStep e fixturesHint. Carrega depois de src/engine/itens.js e src/engine/cordas.js.
'use strict';

const ITN_USES = ['hook', 'glide', 'eat', 'smoke', 'net', 'ball'];
const ITN_USE_SET = new Set(ITN_USES);
// o validador do Bastidor passa a aceitar os usos novos (a lista é a mesma que palProp consulta)
if (typeof PAL_USES !== 'undefined') for (const u of ITN_USES) if (!PAL_USES.includes(u)) PAL_USES.push(u);

// gancho: quadros (cast, ativo, fim), alcance no chão (Pesado) e alto (↑ + Pesado), altura máxima do alvo, dano,
// atordoamento, quadros de puxão, onde o puxado para (à frente de quem puxou), velocidade do puxão, usos e o puxão na guarda
const ITN_HOOK = { len: 32, a0: 10, a1: 15, reachL: 400, reachH: 470, topL: -150, topH: -400, dmg: 8, stun: 30, pull: 16, stop: 92, speed: 48, uses: 3, tug: 50 };
// guarda-chuva: queda máxima planando, reserva de planar (quadros), mergulho (velocidade, dano), recuperação no pouso
const ITN_GLIDE = { vy: 150, pool: 240, diveVy: 980, diveVx: 240, dmg: 16, stun: 22, land: 16, divePool: 60, uses: 3 };
// bao: duração, quadro da cura, cura
const ITN_EAT = { len: 66, at: 54, heal: 15 };
// fumaça: quadros, estouro, vida da nuvem, raio, quadros escondido
const ITN_SMOKE = { len: 22, rel: 9, life: 130, r: 170, hide: 120 };
// rede: quadros, soltura, voo reto e por cima, quadros preso, mínimo preso, quadros tirados por botão
const ITN_NET = { len: 24, rel: 10, vx: 760, vy: -240, hvx: 560, hvy: -560, hold: 80, min: 24, mash: 7, grav: 1700 };
// bola: soltura, voo reto e por cima, quiques, dano, perdas no chão e na parede, usos, velocidade mínima para acertar
const ITN_BALL = { len: 24, rel: 10, vx: 920, vy: -260, hvx: 640, hvy: -640, bounces: 6, dmg: 12, floorK: 0.8, wallK: 0.92, uses: 2, hitV: 300, grav: 1650, own: 3 };
// botões que contam para sair da rede (borda de cada um)
const ITN_MASH = IN.LIGHT | IN.KICK | IN.HEAVY | IN.SPECIAL | IN.BLOCK | IN.LEFT | IN.RIGHT | IN.UP | IN.DOWN;

// catálogo dos itens novos por cenário (src/palco/itens-novos.js) e o catálogo estendido em cache
const ITN_PROPS = {};
const ITN_CAT = {};
// eventos e clima por cenário (src/palco/itens-novos.js)
const ITN_PALCO = {};

// tipos de fonte de contato (os ganchos dos lutadores leem PROJ[P.type])
for (const t of ['itn_hook', 'itn_dive', 'itn_ball']) PROJ[t] = { noReflect: true, noClash: true, solid: false, hits: 1, itm: true };

function itnProps(id, list) {
  const props = (list || []).map((p, i) => {
    const sp = typeof palProp === 'function' ? palProp(id, p, i) : Object.freeze({ ...p });
    if (!ITN_USE_SET.has(sp.use)) throw new Error(`itens novos: cenário "${id}": ${sp.kind} com use "${sp.use}" (só ${ITN_USES.join('|')})`);
    return sp;
  });
  ITN_PROPS[id] = Object.freeze([...(ITN_PROPS[id] || []), ...props]);
  delete ITN_CAT[id];
  return ITN_PROPS[id];
}

// eventos e clima: { evento: { type: 'caixa'|'janela'|'plateia', ... }, clima: { type: 'chuva'|'neve'|'escuro', ... } }
function itnPalco(id, spec) {
  const ok = { caixa: 1, janela: 1, plateia: 1 }, okC = { chuva: 1, neve: 1, escuro: 1 };
  if (spec.evento && !ok[spec.evento.type]) throw new Error(`itens novos: cenário "${id}": evento "${spec.evento.type}" desconhecido`);
  if (spec.clima && !okC[spec.clima.type]) throw new Error(`itens novos: cenário "${id}": clima "${spec.clima.type}" desconhecido`);
  ITN_PALCO[id] = Object.freeze({ ...(ITN_PALCO[id] || {}), ...spec });
  return ITN_PALCO[id];
}

function itnPropsOf(id) { return ITN_PROPS[id] || []; }
function itnPalcoOf(id) { return ITN_PALCO[id] || null; }

// os itens novos estão no sorteio desta luta? (itens ligados + Regras de palco + o cenário tem itens novos)
function itnLive(M) {
  return !!(M && M.itm && M.itm.on && M.opts && M.opts.fixtures && M.stageId && ITN_PROPS[M.stageId] && ITN_PROPS[M.stageId].length);
}

function itnCatalog(M) {
  if (!itnLive(M)) return null;
  const id = M.stageId;
  if (!ITN_CAT[id] || ITN_CAT[id].base !== STAGE_PROPS[id]) ITN_CAT[id] = { base: STAGE_PROPS[id], list: [...STAGE_PROPS[id], ...ITN_PROPS[id]] };
  return ITN_CAT[id].list;
}

// campos próprios de cada uso novo no prop (todos números e textos)
function itnPrep(pr) {
  if (!ITN_USE_SET.has(pr.itmUse)) return;
  pr.itmUses = pr.itmUse === 'hook' ? ITN_HOOK.uses : pr.itmUse === 'glide' ? ITN_GLIDE.uses : pr.itmUse === 'ball' ? ITN_BALL.uses : 1;
  pr.itnGlide = pr.itmUse === 'glide' ? ITN_GLIDE.pool : 0;
  pr.itnFly = '';
  pr.itnB = 0;
  pr.itnHitCd = 0;
  pr.itnWall = 0;
  pr.itnT = 0;
}

// ---------- embrulho do sorteio: com os itens novos vivos, o catálogo do cenário é o estendido ----------
const itnBaseSpawn = prpSpawnOne;
prpSpawnOne = function (M, x, specIdx) {
  const ext = itnCatalog(M);
  if (!ext) return itnBaseSpawn(M, x, specIdx);
  const id = M.stageId, base = STAGE_PROPS[id];
  STAGE_PROPS[id] = ext;
  let pr;
  try { pr = itnBaseSpawn(M, x, specIdx); } finally { STAGE_PROPS[id] = base; }
  if (pr) itnPrep(pr);
  return pr;
};

// um item do catálogo estendido pelo kind (eventos e testes); null sem vaga ou sem o kind
function itnSpawnKind(M, x, kind, cap) {
  const ext = itnCatalog(M);
  if (!ext) return null;
  const idx = ext.findIndex(c => c.kind === kind);
  if (idx < 0) return null;
  if (cap && M.props.filter(q => !q.dead && q.thrownBy < 0).length >= PRP_MAX + 1) return null;
  return prpSpawnOne(M, x, idx);
}

function itnFresh() {
  return {
    hide: [0, 0], ghost: [0, 0], smoke: [],
    pullBy: [-1, -1], pullT: [0, 0],
    netT: [0, 0], netBy: [-1, -1], netK: [0, 0],
    glide: [0, 0], dive: [0, 0],
  };
}

const itnBasePropsInit = propsInit;
propsInit = function (M) {
  itnBasePropsInit(M);
  M.itn = M.itm && M.itm.on ? itnFresh() : null;
  // com os itens novos vivos, o segundo prop do começo do round é um item novo do cenário (um por round, em rodízio)
  if (!itnLive(M) || M.props.length < 2) return;
  const ext = ITN_PROPS[M.stageId], old = M.props[1];
  M.props.splice(1, 1);
  for (let i = M.events.length - 1; i >= 0; i--) if (M.events[i].type === 'prpSpawn' && M.events[i].id === old.id) M.events.splice(i, 1);
  itnSpawnKind(M, old.x, ext[(M.round - 1) % ext.length].kind, false);
};

// ---------- animações (compiladas na primeira vez que o lutador usa um item novo ou é pego pela rede) ----------
const ITN_ANIMS = {
  itnEat: {
    k: [[0, 'ready'], [8, { p: 'ready', hip: [-4, -84], ln: 6, hd: 10, hF: [14, -14], hB: [8, -6] }, 'o'],
      [20, { p: 'ready', hip: [-4, -84], ln: 8, hd: 14, hF: [12, -20], hB: [6, -10] }, 'sine'],
      [34, { p: 'ready', hip: [-4, -84], ln: 6, hd: 8, hF: [16, -10], hB: [10, -4] }, 'sine'],
      [48, { p: 'ready', hip: [-4, -84], ln: 8, hd: 14, hF: [12, -20], hB: [6, -10] }, 'sine'],
      [56, { p: 'ready', hip: [0, -88], ln: -4, hd: -8, hF: [20, 20], hB: [-20, 30] }, 'o'], [66, 'ready', 'sine']],
    blend: 3,
  },
  itnGlide: {
    k: [[0, { p: 'ready', rot: 0, hip: [0, -88], ln: 2, hd: -6, hF: [6, -64], hB: [-2, -62], fF: [14, -10], fB: [-10, -4] }],
      [20, { p: 'ready', rot: 0, hip: [0, -88], ln: 4, hd: -4, hF: [6, -64], hB: [-2, -62], fF: [18, -16], fB: [-12, -2] }, 'sine'],
      [40, { p: 'ready', rot: 0, hip: [0, -88], ln: 2, hd: -6, hF: [6, -64], hB: [-2, -62], fF: [14, -10], fB: [-10, -4] }, 'sine']],
    loop: true, len: 40, blend: 5,
  },
  itnDive: {
    k: [[0, { p: 'ready', hip: [0, -88], ln: 18, hd: 6, hF: [10, -40], hB: [-4, -30], fF: [20, -30], fB: [-6, -20] }],
      [6, { p: 'ready', hip: [0, -86], ln: 34, hd: 10, hF: [40, 30], hB: [30, 36], fF: [30, -40], fB: [0, -30] }, 'snap']],
    blend: 1, trail: 1,
  },
  itnDiveLand: { k: [[0, { p: 'slamGround', hF: [44, 50], hB: [24, 58] }], [10, { p: 'slamGround', hF: [40, 54] }], [16, 'ready', 'sine']], blend: 1 },
  itnNet: {
    k: [[0, { p: 'stagger', hF: [20, -20], hB: [-14, -18] }],
      [8, { p: 'ready', hip: [-6, -80], ln: -10, hd: 12, hF: [26, -34], hB: [-20, -26], fF: [12, 0], fB: [-14, 0] }, 'sine'],
      [16, { p: 'ready', hip: [6, -80], ln: 14, hd: -10, hF: [-8, -30], hB: [24, -30], fF: [16, 0], fB: [-10, 0] }, 'sine'],
      [24, { p: 'ready', hip: [-6, -80], ln: -10, hd: 12, hF: [26, -34], hB: [-20, -26], fF: [12, 0], fB: [-14, 0] }, 'sine']],
    loop: true, len: 24, blend: 2,
  },
};

function itnEnsureAnims(C) {
  if (C.anims.itnEat) return;
  for (const a in ITN_ANIMS) C.anims[a] = compileAnim(ITN_ANIMS[a], C.lib, C.seed, (C.id || 'itn') + '.' + a);
}

// ---------- usar o item novo (antes do estado do lutador; o embrulho do itmPre chama antes do original) ----------
function itnStartUse(M, F, O, pr, heavy) {
  itnEnsureAnims(charOf(F));
  itmEnsureAnims(charOf(F));
  faceOpponent(F, O);
  const use = pr.itmUse, key = heavy ? 'H' : 'L';
  const act = { id: pr.id, use, heavy, hit: false, broke: false, anim: 'itmThrow', len: ITN_NET.len, rel: -1, a0: -1, a1: -1, dmg: 0, reach: 0 };
  if (use === 'glide') {
    // no chão o guarda-chuva fechado é uma estocada: o golpe com item de sempre (src/engine/itens.js)
    const S = ITM_SWING[key];
    Object.assign(act, { use: 'swing', anim: S.anim, len: S.len, a0: S.a0, a1: S.a1, dmg: Math.round(pr.dmg * S.k), reach: itmSwingReach(pr) });
  } else if (use === 'hook') Object.assign(act, { len: ITN_HOOK.len, a0: ITN_HOOK.a0, a1: ITN_HOOK.a1, dmg: ITN_HOOK.dmg, reach: heavy ? ITN_HOOK.reachH : ITN_HOOK.reachL });
  else if (use === 'eat') Object.assign(act, { anim: 'itnEat', len: ITN_EAT.len, rel: ITN_EAT.at });
  else if (use === 'smoke') Object.assign(act, { anim: 'itmPlace', len: ITN_SMOKE.len, rel: ITN_SMOKE.rel });
  else if (use === 'net') Object.assign(act, { len: ITN_NET.len, rel: ITN_NET.rel });
  else if (use === 'ball') Object.assign(act, { len: ITN_BALL.len, rel: ITN_BALL.rel });
  M.itm.act[F.slot] = act;
  M.itm.cd[F.slot] = ITM_CD;
  F.mv = null;
  F.vx *= 0.3;
  go(F, 'itmUse', act.anim);
  emit(M, 'itmUse', F, { id: pr.id, kind: pr.kind, use, heavy });
}

function itnStartDive(M, F, O, pr) {
  itnEnsureAnims(charOf(F));
  faceOpponent(F, O);
  pr.itnGlide = Math.max(0, pr.itnGlide - ITN_GLIDE.divePool);
  M.itn.dive[F.slot] = 0;
  M.itm.cd[F.slot] = ITM_CD;
  F.mv = null;
  F.vx = F.face * ITN_GLIDE.diveVx;
  F.vy = Math.max(F.vy, ITN_GLIDE.diveVy * 0.6);
  go(F, 'itnDive');
  emit(M, 'itnDive', F, { id: pr.id, kind: pr.kind });
}

function itnPre(M, F, O) {
  const I = M.itm, N = M.itn, s = F.slot;
  const was = N.glide[s];
  // apanhou comendo: a cura não vem e o bao cai da mão
  const act = I.act[s];
  if (act && act.use === 'eat' && !act.broke && F.st !== 'itmUse') {
    act.broke = true;
    const pe = itmById(M, act.id);
    if (pe && pe.itmBy === s) { itmDrop(M, pe, F, 'hit'); emit(M, 'itnEatLost', F, { id: pe.id, kind: pe.kind }); }
  }
  N.glide[s] = 0;
  if (M.phase !== 'fight') return;
  const pr = itmHeld(M, s);
  if (!pr || !ITN_USE_SET.has(pr.itmUse)) { if (was && F.anim === 'itnGlide' && F.st === 'air') playAnim(F, 'fall'); return; }
  if (pr.itmUse === 'glide' && F.st === 'air') {
    if (I.cd[s] <= 0 && pressed(M, F, IN.HEAVY, 3)) { consume(M, F, IN.HEAVY | IN.UP); itnStartDive(M, F, O, pr); return; }
    if (held(F, IN.UP) && F.vy > 0 && pr.itnGlide > 0) {
      itnEnsureAnims(charOf(F));
      F.vy = Math.min(F.vy, ITN_GLIDE.vy);
      N.glide[s] = 1;
      if (!was) emit(M, 'itnGlide', F, { id: pr.id, kind: pr.kind });
      if (F.anim !== 'itnGlide') playAnim(F, 'itnGlide');
      if (--pr.itnGlide <= 0) itmBreakHeld(M, pr, F, 'worn');
    } else if (was && F.anim === 'itnGlide') playAnim(F, 'fall');
    return;
  }
  if (F.y < -2 || I.cd[s] > 0 || !ITM_USE_ST.has(F.st)) return;
  if (!pressed(M, F, IN.HEAVY, 3)) return;
  consume(M, F, IN.HEAVY | IN.UP);
  itnStartUse(M, F, O, pr, held(F, IN.UP));
}

const itnBasePre = itmPre;
itmPre = function (M, F, O) {
  if (M.itn) itnPre(M, F, O);
  itnBasePre(M, F, O);
};

// ---------- estados próprios: mergulho com o guarda-chuva e preso na rede ----------
ST.itnDive = (M, F, O) => {
  F.vy = Math.max(F.vy, ITN_GLIDE.diveVy);
  F.vx = F.face * ITN_GLIDE.diveVx;
  if (F.y >= 0 && F.sf > 1) {
    F.vx = 0; F.vy = 0;
    go(F, 'itnDiveLand');
    emit(M, 'itnDiveLand', F, {});
  }
};

ST.itnDiveLand = (M, F, O) => {
  F.vx = approach(F.vx, 0, GROUND_FRICTION * DT);
  if (F.sf >= ITN_GLIDE.land) toNeutral(F, O);
};

ST.itnNet = (M, F, O) => {
  const N = M.itn;
  F.vx = approach(F.vx, 0, GROUND_FRICTION * DT);
  if (!N) { toNeutral(F, O); return; }
  const s = F.slot;
  if (inAt(F, 0) & ~inAt(F, 1) & ITN_MASH) { N.netT[s] -= ITN_NET.mash; N.netK[s]++; }
  N.netT[s]--;
  if (F.sf >= ITN_NET.min && N.netT[s] <= 0 && F.y >= 0) {
    N.netT[s] = 0; N.netBy[s] = -1;
    emit(M, 'itnNetFree', F, { k: N.netK[s] });
    toNeutral(F, O);
  }
};

// ---------- a cada quadro (embrulho do itmTick, antes dos props) ----------
function itnFree(D) { return D.hp > 0 && !FIX_SKIP.has(D.st) && !isInvulnerable(D) && D.st !== 'itnNet'; }

function itnHit(o) {
  return Object.assign({}, HIT_DEFAULTS, { idx: 0, kb: [200, 0], akb: [240, -300], stop: 6, h: 'mid', chip: 2, g: 12, fx: 'hit', sfx: 'prpHit', noScale: true, big: 0 }, o);
}

function itnSrc(A, pr, type, p) {
  return { id: pr ? pr.id : 0, type, owner: A.slot, x: p[0], y: p[1], vx: A.face * 600, vy: 0, face: A.face, hits: 1, dead: false };
}

function itnHookStep(M, A, act) {
  const pr = itmById(M, act.id), D = M.fighters[1 - A.slot], f = A.sf;
  if (f === act.a0 && pr && pr.itmBy === A.slot) {
    pr.itmUses--;
    emit(M, 'itnHookCast', A, { id: pr.id, kind: pr.kind, heavy: act.heavy, reach: act.reach, left: pr.itmUses });
  }
  if (act.hit || f < act.a0 || f > act.a1 || !pr) return;
  const dx = (D.x - A.x) * A.face;
  if (dx < 20 || dx > act.reach || D.y < (act.heavy ? ITN_HOOK.topH : ITN_HOOK.topL) || D.hp <= 0 || D.inv > 0 || isInvulnerable(D)) return;
  act.hit = true;
  const p = [D.x - A.face * 10, D.y - 110];
  const hit = itnHit({ dmg: ITN_HOOK.dmg, stun: ITN_HOOK.stun, bstun: 12, kb: [0, 0], akb: [0, -160], stop: 6, sfx: 'prpMetalHit', dir: A.face, chip: 2, g: 10 });
  const r = applyContact(M, A, D, hit, p, itnSrc(A, pr, 'itn_hook', p));
  const N = M.itn;
  if (r === 'hit' && D.hp > 0) {
    N.pullBy[D.slot] = A.slot; N.pullT[D.slot] = ITN_HOOK.pull;
    emit(M, 'itnHook', D, { by: A.slot, px: p[0], py: p[1] });
  } else if (r === 'block') {
    const lim = ARENA.half - ARENA.wallPad;
    D.x = clamp(D.x - A.face * ITN_HOOK.tug, -lim, lim);
    emit(M, 'itnHook', D, { by: A.slot, px: p[0], py: p[1], block: true });
  }
}

// puxão: o preso pela corrente vem até a frente de quem puxou (só enquanto o golpe dura; o resto é com o combo)
function itnPullStep(M) {
  const N = M.itn;
  for (const D of M.fighters) {
    const s = D.slot;
    if (N.pullT[s] <= 0) continue;
    N.pullT[s]--;
    const A = M.fighters[N.pullBy[s]];
    if (!A || (D.st !== 'hitstun' && D.st !== 'juggle') || A.st === 'cine' || D.st === 'cineVictim') { N.pullT[s] = 0; continue; }
    const tx = A.x + A.face * ITN_HOOK.stop;
    D.x = approach(D.x, tx, ITN_HOOK.speed);
    D.vx = 0;
    if (D.x === tx) N.pullT[s] = 0;
  }
}

function itnUseStep(M, F) {
  const act = M.itm.act[F.slot];
  if (F.st !== 'itmUse' || !act || !ITN_USE_SET.has(act.use)) return;
  if (act.use === 'hook') { itnHookStep(M, F, act); return; }
  if (F.sf !== act.rel) return;
  const pr = itmById(M, act.id);
  if (!pr || pr.itmBy !== F.slot) return;
  if (act.use === 'eat') itnEatNow(M, F, pr, act);
  else if (act.use === 'smoke') itnSmokeNow(M, F, pr, act);
  else if (act.use === 'net' || act.use === 'ball') itnThrowNow(M, F, pr, act);
}

function itnEatNow(M, F, pr, act) {
  const n = Math.max(0, Math.min(ITN_EAT.heal, F.hpMax - F.hp));
  F.hp += n;
  pr.itmBy = -1;
  pr.dead = true;
  act.broke = true;
  emit(M, 'itnEat', F, { id: pr.id, kind: pr.kind, heal: n, px: F.x + F.face * 20, py: F.y - 150 });
}

function itnSmokeNow(M, F, pr, act) {
  const N = M.itn, s = F.slot;
  pr.itmBy = -1;
  pr.dead = true;
  act.broke = true;
  N.smoke.push({ x: F.x, t: ITN_SMOKE.life, owner: s, k: 0 });
  N.hide[s] = ITN_SMOKE.hide;
  N.ghost[s] = F.x;
  emit(M, 'itnSmoke', F, { id: pr.id, kind: pr.kind, px: F.x, r: ITN_SMOKE.r, hide: ITN_SMOKE.hide });
}

// rede e bola saem da mão como o arremesso dos itens; o voo é deles (itnFlyStep, pelo embrulho do itmStep)
function itnThrowNow(M, F, pr, act) {
  const net = act.use === 'net', C = net ? ITN_NET : ITN_BALL, m = Math.sqrt(pr.mass);
  const lim = ARENA.half - ARENA.wallPad - 24;
  pr.itmBy = -1;
  pr.itmArm = F.slot;
  pr.itnFly = act.use;
  pr.thrownBy = F.slot;
  pr.x = clamp(F.x + F.face * 46, -lim, lim);
  pr.y = F.y - 104;
  pr.vx = F.face * (act.heavy ? C.hvx : C.vx) / m;
  pr.vy = act.heavy ? C.hvy : C.vy;
  pr.vrot = F.face * (net ? 4 : 14);
  pr.itnB = 0; pr.itnHitCd = 0; pr.itnWall = 0; pr.itnT = 0;
  pr.magBoost = 0;
  act.broke = true;
  M.events.push({ type: 'prpThrow', slot: F.slot, id: pr.id, kind: pr.kind, metal: pr.metal, px: pr.x, py: pr.y - pr.h * 0.5, vx: pr.vx, vy: pr.vy, itm: 1 });
}

// mergulho com o guarda-chuva: a ponta desce na frente; acerta uma vez
function itnDiveStep(M, A) {
  const N = M.itn, s = A.slot;
  if (A.st !== 'itnDive' || N.dive[s]) return;
  const D = M.fighters[1 - s];
  if (D.hp <= 0 || D.inv > 0) return;
  const x0 = A.face > 0 ? A.x - 30 : A.x - 90;
  const box = [x0, A.y - 130, 120, 150];
  for (const hu of hurtboxes(D)) {
    const p = overlapBox(box, hu);
    if (!p) continue;
    N.dive[s] = 1;
    const pr = itmHeld(M, s);
    const hit = itnHit({ dmg: ITN_GLIDE.dmg, stun: ITN_GLIDE.stun, bstun: 14, kb: [240, -160], akb: [260, -340], stop: 7, dir: A.face, g: 16, big: 1 });
    applyContact(M, A, D, hit, p, itnSrc(A, pr, 'itn_dive', p));
    return;
  }
}

function itnHideStep(M) {
  const N = M.itn;
  for (const F of M.fighters) {
    const s = F.slot;
    if (N.hide[s] <= 0) continue;
    const show = F.st === 'attack' || F.hp <= 0 || ITM_LOSE_ST.has(F.st) || F.st === 'hitstun' || F.st === 'itnNet';
    if (--N.hide[s] <= 0 || show) {
      N.hide[s] = 0;
      emit(M, 'itnReveal', F, { why: show ? (F.st === 'attack' ? 'attack' : 'hit') : 'time' });
    }
  }
  for (const c of N.smoke) { c.t--; c.k++; }
  if (N.smoke.some(c => c.t <= 0)) N.smoke = N.smoke.filter(c => c.t > 0);
}

// rede presa: apanhar solta (a rede rasga); sair do estado por outro motivo também
function itnNetWatch(M) {
  const N = M.itn;
  for (const F of M.fighters) {
    const s = F.slot;
    if (N.netBy[s] < 0 || F.st === 'itnNet') continue;
    N.netBy[s] = -1; N.netT[s] = 0;
    emit(M, 'itnNetTear', F, {});
  }
}

function itnTick(M) {
  const N = M.itn;
  if (!N) return;
  for (const F of M.fighters) { itnUseStep(M, F); itnDiveStep(M, F); }
  itnPullStep(M);
  itnHideStep(M);
  itnNetWatch(M);
  // item gasto que saiu do golpe (gancho sem puxões) quebra na mão; o roubado pelo ímã deixa de voar
  for (const pr of M.props) {
    if (pr.dead) continue;
    if (pr.itnFly && pr.itmArm < 0) pr.itnFly = '';
    if (pr.itmBy >= 0 && pr.itmUse === 'hook' && pr.itmUses <= 0 && M.fighters[pr.itmBy].st !== 'itmUse') itmBreakHeld(M, pr, M.fighters[pr.itmBy], 'worn');
  }
}

const itnBaseTick = itmTick;
itmTick = function (M) {
  itnBaseTick(M);
  itnTick(M);
};

// ---------- voo da rede e da bola (no lugar da física comum dos props) ----------
function itnNetCatch(M, pr, D) {
  const N = M.itn, s = D.slot, by = pr.thrownBy;
  const held = itmHeld(M, s);
  if (held) itmDrop(M, held, D, 'hit');
  itnEnsureAnims(charOf(D));
  D.mv = null; D.vx = 0;
  if (D.y > -4) D.y = 0;
  go(D, 'itnNet');
  N.netT[s] = ITN_NET.hold; N.netBy[s] = by; N.netK[s] = 0;
  pr.itmArm = -1; pr.itnFly = '';
  pr.dead = true;
  emit(M, 'itnNetCatch', D, { by, id: pr.id, kind: pr.kind, px: D.x, py: D.y - 100 });
}

function itnNetFly(M, pr) {
  const lim = ARENA.half - ARENA.wallPad - 24;
  pr.itnT++;
  pr.vy = Math.min(1400, pr.vy + ITN_NET.grav * DT);
  pr.x += pr.vx * DT; pr.y += pr.vy * DT;
  pr.rot += pr.vrot * DT;
  const D = M.fighters[1 - pr.thrownBy];
  if (D && itnFree(D)) {
    const pb = [pr.x - pr.w * 0.7, pr.y - pr.h * 1.2, pr.w * 1.4, pr.h * 1.4];
    for (const hu of hurtboxes(D)) if (overlapBox(pb, hu)) { itnNetCatch(M, pr, D); return; }
  }
  if (Math.abs(pr.x) >= lim) { pr.x = sgn(pr.x) * lim; pr.itmArm = -1; pr.itnFly = ''; prpBreak(M, pr, 'wall', sgn(pr.x)); return; }
  if (pr.y >= 0) { pr.y = 0; pr.itmArm = -1; pr.itnFly = ''; prpBreak(M, pr, 'ground', sgn(pr.vx) || 1); }
}

function itnBallHit(M, pr, D) {
  const owner = pr.thrownBy, A = M.fighters[owner], dir = sgn(pr.vx) || 1;
  const p = [pr.x, pr.y - pr.h / 2];
  if (D.slot !== owner) {
    const hit = itnHit({ dmg: ITN_BALL.dmg, stun: 18, bstun: 10, kb: [260, -120], akb: [260, -300], stop: 5, dir, g: 10 });
    applyContact(M, A, D, hit, p, { id: pr.id, type: 'itn_ball', owner, x: p[0], y: p[1], vx: pr.vx, vy: pr.vy, face: dir, hits: 1, dead: false });
  } else {
    // a própria bola voltando da parede: acerta como cenário (sem crédito de combo, piso de 1)
    const r = fixReach(D);
    if (r === 2) { const dmg = fixHurt(D, ITN_BALL.own + 5); fixLaunch(D, dir * 160, -320, 16); emit(M, 'itnBallSelf', D, { dmg }); }
    else if (r === 1) fixHurt(D, 1);
  }
  pr.vx = -pr.vx * 0.45; pr.vy = Math.min(pr.vy, -300);
  pr.itnHitCd = 18; pr.itnB++;
  emit(M, 'itnBallHit', D, { id: pr.id, kind: pr.kind, px: p[0], py: p[1], own: D.slot === owner ? 1 : 0 });
}

function itnBallRest(M, pr) {
  pr.itnFly = ''; pr.itmArm = -1; pr.thrownBy = -1;
  pr.vx = 0; pr.vy = 0; pr.vrot = 0;
  pr.itmUses--;
  if (pr.itmUses <= 0) { prpBreak(M, pr, 'worn', 1); return; }
  M.events.push({ type: 'itnBallRest', slot: 0, id: pr.id, kind: pr.kind, x: pr.x, y: 0 });
}

function itnBallFly(M, pr) {
  const lim = ARENA.half - ARENA.wallPad - 24;
  pr.itnT++;
  if (pr.itnHitCd > 0) pr.itnHitCd--;
  pr.vy = Math.min(1400, pr.vy + ITN_BALL.grav * DT);
  pr.x += pr.vx * DT; pr.y += pr.vy * DT;
  pr.rot += pr.vrot * DT;
  if (Math.abs(pr.x) > lim) {
    const side = sgn(pr.x);
    pr.x = side * lim;
    pr.vx = -pr.vx * ITN_BALL.wallK; pr.vrot = -pr.vrot;
    pr.itnB++; pr.itnWall = 1;
    M.events.push({ type: 'itnBallBounce', slot: Math.max(0, pr.thrownBy), id: pr.id, kind: pr.kind, x: pr.x, y: pr.y - pr.h / 2, wall: side, v: Math.abs(pr.vx) });
  }
  if (pr.y >= 0) {
    pr.y = 0;
    if (pr.vy > 160) {
      pr.vy = -pr.vy * ITN_BALL.floorK; pr.vx *= 0.94;
      pr.itnB++;
      M.events.push({ type: 'itnBallBounce', slot: Math.max(0, pr.thrownBy), id: pr.id, kind: pr.kind, x: pr.x, y: 0, wall: 0, v: Math.abs(pr.vy) });
    } else {
      pr.vy = 0;
      pr.vx = approach(pr.vx, 0, 900 * DT);
      pr.vrot = pr.vx / Math.max(10, pr.w / 2);
    }
  }
  const speed = Math.hypot(pr.vx, pr.vy);
  if ((pr.itnB >= ITN_BALL.bounces && pr.y >= 0 && Math.abs(pr.vy) < 1) || (pr.y >= 0 && pr.vy === 0 && Math.abs(pr.vx) < 60)) { itnBallRest(M, pr); return; }
  if (speed < ITN_BALL.hitV || pr.itnHitCd > 0) return;
  const pb = prpBox(pr);
  for (const D of M.fighters) {
    // quem jogou só leva depois que a bola voltou de uma parede
    if (D.slot === pr.thrownBy && !pr.itnWall) continue;
    if (D.hp <= 0 || D.inv > 0) continue;
    for (const hu of hurtboxes(D)) if (overlapBox(pb, hu)) { itnBallHit(M, pr, D); return; }
  }
}

function itnFlyStep(M, pr) {
  if (pr.itnFly === 'net') itnNetFly(M, pr);
  else itnBallFly(M, pr);
}

const itnBaseStep = itmStep;
itmStep = function (M, pr) {
  if (pr.itnFly && pr.itmArm >= 0) { itnFlyStep(M, pr); return; }
  itnBaseStep(M, pr);
};

// ---------- eventos e clima (Regras de palco) ----------
// caixa do mastro: espera, aviso (sombra), queda; acerta quem está embaixo e solta o item dela
const ITN_CAIXA = { first: 900, every: 1500, warn: 70, y0: -900, grav: 1950, w: 72, h: 66, dmg: 10, push: 260, launch: -440, stun: 22, chip: 3 };
// janela do Beco: abre (aviso), joga o item para o meio; próxima vez na outra janela
const ITN_JANELA = { first: 1100, every: 1300, warn: 40, retry: 120 };
// vendedores do Mercado: diferença de vida (fração) para ajudar, primeira chance, espera entre ajudas
const ITN_PLATEIA = { gap: 0.35, first: 600, cd: 1500, retry: 90, y0: -300, vy: -520, behind: 130 };
// chuva forte: quando começa (quadros de luta no round), rampa até o chão ficar liso, aderência no fim
const ITN_CHUVA = { at: 1500, ramp: 300, grip: 0.22 };
// neve: largura da faixa, começo, acúmulo por quadro, pisada, profundidade funda, andar mais lento na neve funda
const ITN_NEVE = { cw: 50, x0: -1000, n: 40, start: 0.2, acc: 1 / 1500, tread: 0.006, deep: 0.55, slow: 0.58, step: 18 };
// lampião: caixa de acerto (a partir do topo), quadros apagado até acenderem outro
const ITN_ESCURO = { w: 44, h: 70, dark: 900 };

function itnEvMake(z, M) {
  if (z.type === 'caixa') return { type: 'caixa', st: 0, t: 0, next: itnNum(z, 'first', ITN_CAIXA.first), x: 0, y: 0, vy: 0, n: 0, xs: (z.xs || [-560, -200, 200, 560]).join(','), items: (z.items || []).join(',') };
  if (z.type === 'janela') return { type: 'janela', st: 0, next: itnNum(z, 'first', ITN_JANELA.first), n: 0, wins: (z.wins || []).map(w => w.x + ':' + w.y).join(','), items: (z.items || []).join(',') };
  return { type: 'plateia', next: itnNum(z, 'first', ITN_PLATEIA.first), n: 0, items: (z.items || []).join(','), side: 0, pid: -1 };
}

function itnClimaMake(z, M) {
  if (z.type === 'chuva') return { type: 'chuva', at: itnNum(z, 'at', ITN_CHUVA.at), k: 0, heavy: 0, sv: [0, 0], on: [0, 0], px: [0, 0], ready: 0 };
  if (z.type === 'neve') {
    // a placa de gelo da fase 1 (src/palco/fixos-novos.js) é varrida pelo vento: ali não junta neve
    const ice = typeof fxnExtraZones === 'function' ? fxnExtraZones(M.opts.stage).filter(q => q.type === 'gelo') : [];
    const cells = [];
    for (let i = 0; i < ITN_NEVE.n; i++) {
      const cx = ITN_NEVE.x0 + (i + 0.5) * ITN_NEVE.cw;
      cells.push(ice.some(q => cx >= q.x0 - ITN_NEVE.cw / 2 && cx <= q.x1 + ITN_NEVE.cw / 2) ? -1 : ITN_NEVE.start);
    }
    return { type: 'neve', cells, px: [0, 0], ready: 0, deep: [0, 0], stepT: [0, 0] };
  }
  return { type: 'escuro', st: 0, t: 0, n: 0, x: itnNum(z, 'x', 0), y: itnNum(z, 'y', -300), w: itnNum(z, 'w', ITN_ESCURO.w), h: itnNum(z, 'h', ITN_ESCURO.h), dark: itnNum(z, 'dark', ITN_ESCURO.dark) };
}

function itnNum(z, k, d) { return typeof z[k] === 'number' ? z[k] : d; }

function itnStageInit(M) {
  M.itnS = null;
  const o = M.opts || {};
  if (!o.fixtures || !o.stage || o.props === false) return;
  const P = ITN_PALCO[o.stage];
  if (!P) return;
  // o evento solta item: só com os itens ligados (e props no cenário)
  const ev = P.evento && M.itm && M.itm.on && M.stageId ? itnEvMake(P.evento, M) : null;
  const cl = P.clima ? itnClimaMake(P.clima, M) : null;
  if (!ev && !cl) return;
  M.itnS = { t: 0, ev, cl };
}

if (typeof fixturesInit === 'function') {
  const itnBaseFixInit = fixturesInit;
  fixturesInit = function (M) { itnBaseFixInit(M); itnStageInit(M); };
}

// vaga para um item de evento (como a fonte: passa em um do limite, porque o cenário é que oferece)
function itnRoom(M) { return !!M.props && M.props.filter(q => !q.dead && q.thrownBy < 0).length < PRP_MAX + 1; }

function itnCaixaX(M, e) {
  const xs = e.xs.split(',').map(Number);
  let best = xs[0], bd = -1;
  // a mais longe dos dois lutadores; empate alterna o lado a cada caixa (igual para os dois)
  const order = e.n % 2 ? xs.slice().reverse() : xs;
  for (const x of order) {
    const d = Math.min(...M.fighters.map(F => Math.abs(F.x - x)));
    if (d > bd + 1e-6) { bd = d; best = x; }
  }
  return best;
}

function itnCaixaStep(M, S, e) {
  if (e.st === 0) {
    if (S.t < e.next) return;
    e.x = itnCaixaX(M, e); e.st = 1; e.t = 0;
    M.events.push({ type: 'itnCrateWarn', slot: 0, x: e.x, y: 0, warn: ITN_CAIXA.warn, n: e.n });
    return;
  }
  if (e.st === 1) {
    if (++e.t < ITN_CAIXA.warn) return;
    e.st = 2; e.y = ITN_CAIXA.y0; e.vy = 0;
    M.events.push({ type: 'itnCrateDrop', slot: 0, x: e.x, y: e.y });
    return;
  }
  e.vy += ITN_CAIXA.grav * DT;
  e.y = Math.min(0, e.y + e.vy * DT);
  if (e.y < 0) return;
  e.st = 0; e.next = S.t + ITN_CAIXA.every; e.n++;
  let hits = 0;
  for (const F of M.fighters) {
    if (Math.abs(F.x - e.x) > ITN_CAIXA.w / 2 + 26 || F.y < -ITN_CAIXA.h - 90) continue;
    const r = fixReach(F);
    const dir = sgn(F.x - e.x) || (F.slot === 0 ? -1 : 1);
    if (r === 2) {
      const dmg = fixHurt(F, ITN_CAIXA.dmg);
      fixLaunch(F, dir * ITN_CAIXA.push, ITN_CAIXA.launch, ITN_CAIXA.stun);
      M.events.push({ type: 'itnCrateHit', slot: F.slot, x: F.x, y: F.y, dmg });
      hits++;
    } else if (r === 1) {
      const dmg = fixHurt(F, ITN_CAIXA.chip);
      F.x = clamp(F.x + dir * 60, -fixLim(), fixLim());
      M.events.push({ type: 'itnCrateHit', slot: F.slot, x: F.x, y: F.y, dmg, block: true });
    }
  }
  const items = e.items ? e.items.split(',') : [];
  let kind = '';
  if (items.length && itnRoom(M)) {
    const pr = itnSpawnKind(M, e.x, items[(e.n - 1) % items.length], false);
    if (pr) { pr.y = -20; pr.vy = -260; pr.vx = 0; kind = pr.kind; }
  }
  M.events.push({ type: 'itnCrateLand', slot: 0, x: e.x, y: 0, hits, kind });
}

function itnJanelaStep(M, S, e) {
  const wins = e.wins.split(',').map(s => s.split(':').map(Number));
  const w = wins[e.n % wins.length];
  if (e.st === 0) {
    if (S.t < e.next - ITN_JANELA.warn) return;
    e.st = 1;
    M.events.push({ type: 'itnWindowOpen', slot: 0, x: w[0], y: w[1], n: e.n });
    return;
  }
  if (S.t < e.next) return;
  const items = e.items.split(',');
  if (!itnRoom(M)) { e.next = S.t + ITN_JANELA.retry; return; }
  const pr = itnSpawnKind(M, w[0], items[e.n % items.length], false);
  e.st = 0; e.n++; e.next = S.t + ITN_JANELA.every;
  if (!pr) return;
  pr.y = w[1]; pr.vx = -(sgn(w[0]) || 1) * 170; pr.vy = -90; pr.vrot = 4 * (sgn(pr.vx) || 1);
  M.events.push({ type: 'itnWindowToss', slot: 0, x: w[0], y: w[1], kind: pr.kind, id: pr.id });
}

function itnPlateiaStep(M, S, e) {
  // o bao jogado assenta onde caiu (não sai rolando para o lado do rival)
  if (e.pid >= 0) {
    const q = itmById(M, e.pid);
    if (!q || q.dead || q.itmBy >= 0 || q.thrownBy >= 0) e.pid = -1;
    else if (q.y >= 0) { q.vx = 0; q.vrot = 0; e.pid = -1; }
  }
  if (S.t < e.next) return;
  const [A, B] = M.fighters, ra = A.hp / A.hpMax, rb = B.hp / B.hpMax;
  const L = ra <= rb - ITN_PLATEIA.gap ? A : rb <= ra - ITN_PLATEIA.gap ? B : null;
  if (!L || L.hp <= 0) return;
  if (!itnRoom(M)) { e.next = S.t + ITN_PLATEIA.retry; return; }
  const W = M.fighters[1 - L.slot];
  // o vendedor de trás de quem perde joga o bao para cair logo atrás dele (longe do rival)
  const side = sgn(L.x - W.x) || (L.slot === 0 ? -1 : 1);
  const lim = ARENA.half - ARENA.wallPad - 60;
  const x0 = side * (ARENA.half - 80), tx = clamp(L.x + side * ITN_PLATEIA.behind, -lim, lim);
  const items = e.items.split(',');
  const pr = itnSpawnKind(M, x0, items[e.n % items.length], false);
  e.n++; e.next = S.t + ITN_PLATEIA.cd;
  if (!pr) return;
  const y0 = ITN_PLATEIA.y0, vy = ITN_PLATEIA.vy, g = PRP_GRAV;
  const T = (-vy + Math.sqrt(vy * vy - 2 * g * y0)) / g;
  pr.x = x0; pr.y = y0; pr.vy = vy; pr.vx = (tx - x0) / T; pr.vrot = 5 * -side;
  e.side = side; e.pid = pr.id;
  M.events.push({ type: 'itnVendorToss', slot: L.slot, x: x0, y: y0, tx, kind: pr.kind, id: pr.id, side });
}

// chuva forte: depois de um tempo de luta o chão todo fica levemente liso (o mesmo deslize do gelo, mais fraco)
function itnChuvaStep(M, S, c) {
  if (S.t === c.at) { c.heavy = 1; M.events.push({ type: 'itnRainHeavy', slot: 0, x: 0, y: 0 }); }
  c.k = clamp((S.t - c.at) / ITN_CHUVA.ramp, 0, 1);
  const lim = fixLim();
  for (const F of M.fighters) {
    const s = F.slot, x0 = c.px[s];
    const on = c.k > 0 && F.y >= -1 && F.hp > 0 && !FIX_SKIP.has(F.st) && ITN_SLIDE_ST.has(F.st);
    if (!on || !c.ready) { c.on[s] = 0; c.sv[s] = 0; c.px[s] = F.x; continue; }
    const v = (F.x - x0) / DT;
    if (!c.on[s] || Math.abs(F.x - x0) > 40) { c.on[s] = 1; c.sv[s] = Math.abs(F.x - x0) > 40 ? 0 : v; c.px[s] = F.x; continue; }
    const grip = 1 - c.k * (1 - ITN_CHUVA.grip);
    c.sv[s] += (v - c.sv[s]) * grip;
    F.x = clamp(x0 + c.sv[s] * DT, -lim, lim);
    if (Math.abs(F.x) >= lim) c.sv[s] = 0;
    c.px[s] = F.x;
  }
  c.ready = 1;
}

const ITN_SLIDE_ST = new Set(['idle', 'walk', 'run', 'brake', 'land', 'block', 'dash', 'backdash']);

function itnNeveCell(x) { return Math.floor((x - ITN_NEVE.x0) / ITN_NEVE.cw); }
function itnNeveDepth(c, x) {
  const i = itnNeveCell(x);
  return i >= 0 && i < c.cells.length ? Math.max(0, c.cells[i]) : 0;
}

// neve: junta onde ninguém pisa; quem pisa afunda e amassa; andar na neve funda encurta o passo
function itnNeveStep(M, S, c) {
  const C = c.cells;
  for (let i = 0; i < C.length; i++) if (C[i] >= 0 && C[i] < 1) C[i] = Math.min(1, C[i] + ITN_NEVE.acc);
  for (const F of M.fighters) {
    const s = F.slot, x0 = c.px[s];
    const ground = F.y >= -1 && F.hp > 0;
    if (!c.ready || !ground) { c.px[s] = F.x; c.deep[s] = 0; continue; }
    const dx = F.x - x0;
    const d = itnNeveDepth(c, F.x);
    if (Math.abs(dx) <= 40 && Math.abs(dx) > 0.5 && d > ITN_NEVE.deep && !FIX_SKIP.has(F.st) && ITN_SLIDE_ST.has(F.st)) {
      const k = 1 - (1 - ITN_NEVE.slow) * clamp((d - ITN_NEVE.deep) / (1 - ITN_NEVE.deep), 0, 1);
      F.x = x0 + dx * k;
      if (++c.stepT[s] >= ITN_NEVE.step) { c.stepT[s] = 0; M.events.push({ type: 'itnSnowStep', slot: s, x: F.x, y: 0, d }); }
    }
    if (d > ITN_NEVE.deep && !c.deep[s]) { c.deep[s] = 1; M.events.push({ type: 'itnSnowDeep', slot: s, x: F.x, y: 0, d }); }
    else if (d <= ITN_NEVE.deep) c.deep[s] = 0;
    // os pés amassam a neve da faixa onde estão (e um pouco das vizinhas)
    const i = itnNeveCell(F.x);
    for (let j = i - 1; j <= i + 1; j++) {
      if (j < 0 || j >= C.length || C[j] < 0) continue;
      C[j] = Math.max(0, C[j] - ITN_NEVE.tread * (j === i ? 1 : 0.5));
    }
    c.px[s] = F.x;
  }
  c.ready = 1;
}

// lampião: golpe, item arremessado ou projétil quebra; apagado por um tempo, depois acendem outro
function itnLampBox(c) { return [c.x - c.w / 2, c.y, c.w, c.h]; }
function itnStruck(M, box) {
  for (const A of M.fighters) {
    if (A.st !== 'attack') continue;
    const mv = moveOf(A);
    if (!mv || !mv.hits) continue;
    for (const h of mv.hits) {
      const k = A.mf - h.f;
      if (k < 0 || k >= h.n) continue;
      for (const b of h.boxes[k]) if (overlapBox(worldBox(A, b), box)) return A.slot;
    }
  }
  for (const pr of M.props || []) {
    if (pr.dead || pr.thrownBy < 0 || pr.heldBy >= 0) continue;
    if (overlapBox(prpBox(pr), box)) return pr.thrownBy;
  }
  for (const P of M.projectiles || []) {
    if (P.dead || P.x < box[0] || P.x > box[0] + box[2] || P.y < box[1] || P.y > box[1] + box[3]) continue;
    return P.owner;
  }
  return -2;
}

function itnEscuroStep(M, S, c) {
  if (c.st === 1) {
    if (++c.t >= c.dark) { c.st = 0; c.t = 0; M.events.push({ type: 'itnLampLit', slot: 0, x: c.x, y: c.y }); }
    return;
  }
  const by = itnStruck(M, itnLampBox(c));
  if (by === -2) return;
  c.st = 1; c.t = 0; c.n++;
  M.events.push({ type: 'itnLampBreak', slot: Math.max(0, by), x: c.x, y: c.y + c.h / 2, by });
}

function itnStageStep(M) {
  const S = M.itnS;
  if (!S || M.phase !== 'fight') return;
  S.t++;
  const e = S.ev, c = S.cl;
  if (e) {
    if (e.type === 'caixa') itnCaixaStep(M, S, e);
    else if (e.type === 'janela') itnJanelaStep(M, S, e);
    else itnPlateiaStep(M, S, e);
  }
  if (c) {
    if (c.type === 'chuva') itnChuvaStep(M, S, c);
    else if (c.type === 'neve') itnNeveStep(M, S, c);
    else itnEscuroStep(M, S, c);
  }
}

if (typeof fixturesStep === 'function') {
  const itnBaseFixStep = fixturesStep;
  fixturesStep = function (M) { itnBaseFixStep(M); itnStageStep(M); };
}

// ---------- para a IA (níveis 6 a 9) ----------
// a caixa caindo entra como perigo com hora marcada (o mesmo caminho dos elementos fixos)
function itnHint(M, F) {
  const S = M.itnS, e = S && S.ev;
  if (!e || e.type !== 'caixa' || e.st === 0) return null;
  const fall = e.st === 1 ? Math.round(Math.sqrt(-2 * ITN_CAIXA.y0 / ITN_CAIXA.grav) * 60) : Math.round(Math.sqrt(Math.max(0, -2 * e.y / ITN_CAIXA.grav)) * 60);
  const wait = (e.st === 1 ? ITN_CAIXA.warn - e.t : 0) + fall;
  const pad = ITN_CAIXA.w / 2 + 60;
  return { x0: e.x - pad, x1: e.x + pad, wait, type: 'caixa', key: 'k' + e.n };
}

if (typeof fixturesHint === 'function') {
  const itnBaseHint = fixturesHint;
  fixturesHint = function (M, F) {
    const b = itnBaseHint(M, F), z = itnHint(M, F);
    if (!z) return b;
    if (!b) return z;
    const d = q => Math.abs(F.x - (q.x0 + q.x1) / 2);
    return d(z) < d(b) ? z : b;
  };
}

// lido pela vista e pela IA: o lutador está escondido na fumaça?
function itnHidden(M, slot) { return !!(M && M.itn && M.itn.hide[slot] > 0); }
