// Obstáculos sólidos e paredes que mudam a luta (simulação pura e determinística, prefixo `obs`). Fase 3 do mapa de
// dinâmicas (docs/cenarios-update/mapa-dinamicas.md §2.3 e §2.6):
//  - barricada de caixotes (Beco, Mercado, Quebra-Mar): bloqueia passagem, projéteis e itens; quebra em 3 golpes e
//    solta um item; volta montada depois de um tempo, só com o lugar livre;
//  - coluna (Necrópole, Santuário, Templo): bloqueia projéteis, dá quique e pulo na parede no meio do palco (quem anda
//    passa na frente dela; só o corpo no ar bate); racha no 2º quique, tomba no 4º (quem está embaixo, solto no chão,
//    leva) e é reerguida depois;
//  - muro baixo (Templo, Recife): segura quem anda e o projétil rasteiro; quem pula e o projétil alto passam;
//  - paredes da arena com efeito: elástica (Bambuzal), que rasga (Mercado e Telhados, de papel), perigosa (Lava, Beco,
//    Tempestade) e ring out no molde do Homem ao Mar (Quebra-Mar pela onda, Telhados pelo beiral).
// As zonas ficam em src/palco/obstaculos.js (obsZonas, obsParedes). Só rodam com opts.fixtures (chave Regras de palco).
// Regras de sempre: dano pequeno e fixo com piso de 1 de vida, nada mexe no estado de quem está agarrado ou em
// cinemática (o corpo sólido só não deixa atravessar), efeito de parede nunca em quem saiu de agarrão/supremo até pousar,
// igual nos dois slots, sem sorteio. Estado em M.obsS: só números e textos (o replay copia M com structuredClone).
// Ganchos em stepMatch: obsStep(M) logo depois do solidPush (antes dos projéteis) e obsSettle(M) no fim do quadro.
// Ver docs/COMBOS.md (seção Obstáculos e paredes).
'use strict';

const OBS_BARRICADA = { w: 70, h: 130, need: 3, rearm: 900, pad: 14, dropVy: -420 };
const OBS_COLUNA = { w: 56, h: 400, crack: 2, need: 4, fall: 36, len: 340, foot: 24, dmg: 10, launch: -420, push: 220, stun: 22, rearm: 1200 };
const OBS_MURO = { w: 86, h: 70 };
// quique em corpo sólido: o mesmo do pilar de jade e da parede da arena (velocidade mínima de chegada e de volta)
const OBS_BOUNCE = { vin: 280, vout: 260, k: 0.42, vy: -620 };
// paredes: elástica devolve mais forte e mais alto; papel rasga com quiques (estado 1 e 2) e no 2 só para;
// perigosa tira dano fixo no quique e queima quem se agarra nela
const OBS_ELASTICA = { vx: 1.55, vy: 1.3, jx: 1.2, jy: 1.12 };
const OBS_PAPEL = { st1: 2, st2: 4, drop: 140 };
const OBS_PERIGOSA = { dmg: 5, cling: 24, clingDmg: 3, kick: 220, cd: 60 };
// ring out: quiques que o beiral/parapeito aguenta, dano da queda, recarga, quadros de proteção depois de voltar
const OBS_RING = { rail: 2, dmg: 40, cool: 300, safe: 20, stun: 30, mar: { x: 300, y: -520 }, telhado: { dx: 30, y: -40, vx: 260, vy: -760 } };
const OBS_TYPES = new Set(['barricada', 'coluna', 'muro']);
const OBS_WALLS = new Set(['elastica', 'papel', 'perigosa', 'ringout']);
// estados que o obstáculo nunca empurra (o agarrão e o supremo põem o corpo onde querem)
const OBS_HANDS_OFF = new Set(['grabbed', 'cine', 'cineVictim']);
// no meio de um combo ou numa punição a coluna que cai não acerta (o mesmo critério dos elementos fixos)
const OBS_SKIP = new Set(['hitstun', 'juggle', 'frozen', 'thaw', 'gbreak', 'parried', 'grabbed', 'cine', 'cineVictim', 'ko']);
const OBS_TP = 60;  // passo maior que isto num quadro é salto de posição (teleporte): o lado vem do centro

const OBS_ZONES = {};
const OBS_WALL_DEFS = {};

// zonas de obstáculos de um cenário: [{ type: 'barricada'|'coluna'|'muro', look, x, w?, h?, drop? }]
function obsZonas(id, zones) {
  const list = (zones || []).map(z => {
    if (!OBS_TYPES.has(z.type)) throw new Error(`obstáculos: cenário "${id}": tipo "${z.type}" desconhecido`);
    if (typeof z.x !== 'number') throw new Error(`obstáculos: cenário "${id}": "${z.type}" sem x`);
    return Object.freeze({ ...z });
  });
  OBS_ZONES[id] = Object.freeze([...(OBS_ZONES[id] || []), ...list]);
  return OBS_ZONES[id];
}

// paredes de um cenário: { left: { kind, look, ... }, right: { ... } } (kind: elastica, papel, perigosa, ringout)
function obsParedes(id, walls) {
  const out = {};
  for (const k of ['left', 'right']) {
    const w = walls[k];
    if (!w) continue;
    if (!OBS_WALLS.has(w.kind)) throw new Error(`obstáculos: cenário "${id}": parede "${w.kind}" desconhecida`);
    out[k] = Object.freeze({ ...w });
  }
  OBS_WALL_DEFS[id] = Object.freeze(out);
  return OBS_WALL_DEFS[id];
}

function obsZonesOf(id) { return OBS_ZONES[id] || []; }
function obsWallsOf(id) { return OBS_WALL_DEFS[id] || {}; }
function obsNum(z, k, d) { return typeof z[k] === 'number' ? z[k] : d; }
function obsLim() { return ARENA.half - ARENA.wallPad; }
function obsHalf(F) { return 26 * charOf(F).R.s * sizeOf(F); }

function obsHurt(F, dmg) {
  if (F.hp <= 1) return 0;
  const n = Math.min(dmg, F.hp - 1);
  F.hp -= n;
  return n;
}

// 0 nada, 1 defendeu, 2 acertou
function obsReach(F) {
  if (F.hp <= 0 || OBS_SKIP.has(F.st) || isInvulnerable(F)) return 0;
  return isBlocking(F) ? 1 : 2;
}

function obsMake(z) {
  const base = { type: z.type, look: z.look || z.type, cx: z.x, t: 0, n: 0 };
  if (z.type === 'barricada') {
    const w = obsNum(z, 'w', OBS_BARRICADA.w);
    return { ...base, w, h: obsNum(z, 'h', OBS_BARRICADA.h), st: 0, hits: 0, need: obsNum(z, 'need', OBS_BARRICADA.need),
      drop: String(z.drop || ''), last: [-1, -1], by: -1 };
  }
  if (z.type === 'coluna') {
    return { ...base, w: obsNum(z, 'w', OBS_COLUNA.w), h: obsNum(z, 'h', OBS_COLUNA.h), st: 0, hits: 0,
      need: obsNum(z, 'need', OBS_COLUNA.need), crack: obsNum(z, 'crack', OBS_COLUNA.crack), dir: 1, hit: [0, 0] };
  }
  return { ...base, w: obsNum(z, 'w', OBS_MURO.w), h: obsNum(z, 'h', OBS_MURO.h), st: 0 };
}

function obsWallMake(w) {
  if (!w) return { kind: '', look: '', bounces: 0, st: 0, rail: 0, mode: '', n: 0 };
  return { kind: w.kind, look: w.look || w.kind, bounces: 0, st: 0, rail: obsNum(w, 'rail', OBS_RING.rail), mode: w.mode === 'telhado' ? 'telhado' : 'mar', n: 0 };
}

function obsInit(M) {
  M.obsS = null;
  const o = M.opts || {};
  if (!o.fixtures || !o.stage) return;
  const zones = obsZonesOf(o.stage), walls = obsWallsOf(o.stage);
  if (!zones.length && !walls.left && !walls.right) return;
  M.obsS = {
    list: zones.map(obsMake),
    wall: [obsWallMake(walls.left), obsWallMake(walls.right)],
    guard: [0, 0], cool: [0, 0], ob: [0, 0], safe: [0, 0], cling: [0, 0], ccd: [0, 0],
    px: [M.fighters[0].x, M.fighters[1].x],
  };
}

// o obstáculo está de pé (sólido) agora?
function obsSolid(f) { return f.type === 'muro' || f.st === 0; }
function obsBox(f) { return [f.cx - f.w / 2, -f.h, f.w, f.h]; }
function obsX0(f) { return f.cx - f.w / 2; }
function obsX1(f) { return f.cx + f.w / 2; }

// ---------- golpes na barricada: golpe ativo (uma vez por golpe), item arremessado, projétil, corpo que quica ----------
function obsStrike(M, f, by, how) {
  if (f.type !== 'barricada' || f.st !== 0) return;
  f.hits++;
  f.by = by;
  M.events.push({ type: 'obsCrack', slot: Math.max(0, by), look: f.look, x: f.cx, y: -f.h * 0.6, hits: f.hits, need: f.need, how });
  if (f.hits < f.need) return;
  f.st = 1; f.t = 0; f.n++;
  M.events.push({ type: 'obsBreak', slot: Math.max(0, by), look: f.look, x: f.cx, y: -f.h / 2, how, dir: by === 0 ? 1 : by === 1 ? -1 : 0 });
  obsDrop(M, f);
}

// a barricada quebrada solta o item dela (o kind do catálogo do cenário), com uma vaga a mais como a fonte
function obsDrop(M, f) {
  if (!f.drop || !M.stageId || !M.props || typeof prpSpawnOne !== 'function') return;
  const cat = prpCatalog(M.stageId), idx = cat.findIndex(c => c.kind === f.drop);
  if (idx < 0 || M.props.filter(q => !q.dead && q.thrownBy < 0).length >= PRP_MAX + 1) return;
  const pr = prpSpawnOne(M, f.cx, idx);
  if (!pr) return;
  pr.y = -f.h * 0.5; pr.vy = OBS_BARRICADA.dropVy; pr.vx = (sgn(-f.cx) || 1) * 60; pr.vrot = 4;
  M.events.push({ type: 'obsDrop', slot: Math.max(0, f.by), look: f.look, x: f.cx, y: pr.y, kind: pr.kind, id: pr.id });
}

function obsAttackStrikes(M, f) {
  const box = obsBox(f);
  for (const A of M.fighters) {
    if (A.st !== 'attack' || f.last[A.slot] === A.aseq) continue;
    const mv = moveOf(A);
    if (!mv || !mv.hits) continue;
    let hit = false;
    for (const h of mv.hits) {
      const k = A.mf - h.f;
      if (k < 0 || k >= h.n) continue;
      for (const b of h.boxes[k]) if (overlapBox(worldBox(A, b), box)) { hit = true; break; }
      if (hit) break;
    }
    if (!hit) continue;
    f.last[A.slot] = A.aseq;
    obsStrike(M, f, A.slot, 'golpe');
    if (f.st !== 0) return;
  }
}

// ---------- corpos: empurra para fora; arremessado contra ele quica (e a coluna gasta) ----------
function obsSide(M, f, F) {
  const px = M.obsS.px[F.slot];
  if (Math.abs(F.x - px) < OBS_TP && (px <= obsX0(f) || px >= obsX1(f))) return px < f.cx ? -1 : 1;
  return F.x < f.cx ? -1 : 1;
}

function obsPushFighter(M, f, F, settle) {
  if (OBS_HANDS_OFF.has(F.st) || F.y < -f.h + 10) return;
  // a coluna fica um passo atrás da faixa da luta: quem anda passa na frente dela; no ar (pulo, corpo arremessado)
  // o corpo bate nela, quica e pode pular dela. Assim ela nunca divide o palco em dois.
  if (f.type === 'coluna' && F.y >= -2) return;
  const half = obsHalf(F);
  if (F.x + half <= obsX0(f) || F.x - half >= obsX1(f)) return;
  const lim = obsLim();
  let side = obsSide(M, f, F);
  let nx = side < 0 ? obsX0(f) - half : obsX1(f) + half;
  if (Math.abs(nx) > lim) { side = -side; nx = side < 0 ? obsX0(f) - half : obsX1(f) + half; }
  F.x = nx;
  const wall = -side;
  if (settle) { if (F.vx * wall > 0) F.vx = 0; return; }
  if (F.wb && !F.wbUsed && (F.st === 'juggle' || F.st === 'hitstun') && F.vx * wall > OBS_BOUNCE.vin && F.hp > 0) {
    obsBounce(M, f, F, wall);
    return;
  }
  if (F.vx * wall > 0) F.vx = 0;
  // o outro lutador colado do lado de fora cede (como contra a parede da arena)
  const O = M.fighters[1 - F.slot];
  if (OBS_HANDS_OFF.has(O.st) || O.y < -130 || F.y < -130) return;
  const minD = half + obsHalf(O), d = O.x - F.x;
  if (sgn(d) === side && Math.abs(d) < minD) O.x = clamp(F.x + side * minD, -lim, lim);
}

function obsBounce(M, f, F, wall) {
  F.wbUsed = true; F.wb = false;
  F.vx = -wall * Math.max(OBS_BOUNCE.vout, Math.abs(F.vx) * OBS_BOUNCE.k);
  F.vy = Math.min(F.vy, OBS_BOUNCE.vy);
  if (F.st !== 'juggle') { setState(F, 'juggle'); F.stunT = Math.max(F.stunT, 30); }
  playAnim(F, 'wallSplat');
  emit(M, 'wallBounce', F, { side: wall, wx: wall > 0 ? obsX0(f) : obsX1(f), ptype: 'obs', look: f.look, otype: f.type });
  if (f.type === 'barricada') obsStrike(M, f, 1 - F.slot, 'quique');
  else if (f.type === 'coluna') obsColumnWear(M, f, F, wall);
}

// cada quique gasta a coluna: racha no `crack`, tomba no `need` para o lado para onde o corpo vinha
function obsColumnWear(M, f, F, wall) {
  f.hits++;
  M.events.push({ type: 'obsColumnHit', slot: F.slot, look: f.look, x: f.cx, y: F.y - 100, hits: f.hits, need: f.need, cracked: f.hits >= f.crack ? 1 : 0 });
  if (f.hits < f.need) return;
  f.st = 1; f.t = 0; f.dir = wall; f.n++; f.hit[0] = 0; f.hit[1] = 0;
  M.events.push({ type: 'obsColumnFall', slot: F.slot, look: f.look, x: f.cx, y: 0, dir: wall, x0: obsFallX0(f), x1: obsFallX1(f), warn: OBS_COLUNA.fall });
}

function obsFallX0(f) { return Math.min(f.cx + f.dir * OBS_COLUNA.foot, f.cx + f.dir * (OBS_COLUNA.foot + OBS_COLUNA.len)); }
function obsFallX1(f) { return Math.max(f.cx + f.dir * OBS_COLUNA.foot, f.cx + f.dir * (OBS_COLUNA.foot + OBS_COLUNA.len)); }

// a coluna tombando: no fim da queda acerta quem está solto no chão embaixo dela
function obsColumnStep(M, f) {
  if (f.st === 1) {
    if (++f.t < OBS_COLUNA.fall) return;
    f.st = 2; f.t = 0;
    const x0 = obsFallX0(f), x1 = obsFallX1(f);
    let hits = 0;
    for (const F of M.fighters) {
      if (F.x < x0 || F.x > x1 || F.y < -90) continue;
      const r = obsReach(F);
      if (!r) continue;
      hits++;
      if (r === 2) {
        const dmg = obsHurt(F, OBS_COLUNA.dmg);
        fixLaunchObs(F, f.dir * OBS_COLUNA.push, OBS_COLUNA.launch, OBS_COLUNA.stun);
        M.events.push({ type: 'obsCrush', slot: F.slot, look: f.look, x: F.x, y: F.y, dmg });
      } else {
        F.x = clamp(F.x + f.dir * 70, -obsLim(), obsLim());
        M.events.push({ type: 'obsCrush', slot: F.slot, look: f.look, x: F.x, y: F.y, dmg: 0, block: true });
      }
    }
    M.events.push({ type: 'obsColumnLand', slot: 0, look: f.look, x: f.cx, y: 0, dir: f.dir, x0, x1, hits });
    return;
  }
  if (f.st === 2 && ++f.t >= OBS_COLUNA.rearm && obsClear(M, f)) {
    f.st = 0; f.t = 0; f.hits = 0;
    M.events.push({ type: 'obsRebuild', slot: 0, look: f.look, x: f.cx, y: 0, otype: f.type });
  }
}

// lança para o alto (a mesma reação dos elementos fixos)
function fixLaunchObs(F, vx, vy, stun) {
  F.mv = null;
  F.vx = vx; F.vy = vy;
  F.y = Math.min(F.y, -2);
  F.wb = false; F.gb = false;
  go(F, 'juggle', 'airHit');
  F.stunT = Math.max(F.stunT || 0, stun);
}

// o lugar está livre para remontar? nenhum lutador nem item em cima (nunca prender ninguém dentro do sólido)
function obsClear(M, f) {
  const x0 = obsX0(f) - OBS_BARRICADA.pad, x1 = obsX1(f) + OBS_BARRICADA.pad;
  for (const F of M.fighters) {
    const half = obsHalf(F);
    if (F.x + half > x0 && F.x - half < x1) return false;
  }
  return !(M.props || []).some(pr => !pr.dead && pr.x + pr.w / 2 > x0 && pr.x - pr.w / 2 < x1);
}

function obsBarricadaStep(M, f) {
  if (f.st === 0) { obsAttackStrikes(M, f); return; }
  if (++f.t >= OBS_BARRICADA.rearm && obsClear(M, f)) {
    f.st = 0; f.t = 0; f.hits = 0; f.last[0] = -1; f.last[1] = -1;
    M.events.push({ type: 'obsRebuild', slot: 0, look: f.look, x: f.cx, y: 0, otype: f.type });
  }
}

// ---------- projéteis e itens ----------
// projétil que o obstáculo segura: os que andam pelo palco (não os sólidos, os presos, os que nascem no chão do rival)
function obsProjBlockable(P) {
  if (P.dead || P.hold) return false;
  const def = projDef(P);
  return !!def && !def.solid && !def.noClash && !def.worldOut;
}

function obsProjStep(M, f) {
  const box = obsBox(f);
  for (const P of M.projectiles) {
    if (!obsProjBlockable(P)) continue;
    if (f.type === 'muro' && P.y < -f.h) continue;   // projétil alto passa por cima do muro baixo
    if (!overlapBox(projBox(P), box)) continue;
    const side = P.vx ? -sgn(P.vx) : (P.x < f.cx ? -1 : 1);
    killProj(M, P, 'blocked');
    M.events.push({ type: 'obsBlock', slot: P.owner, look: f.look, x: side < 0 ? obsX0(f) : obsX1(f), y: P.y, otype: f.type, ptype: P.type });
    obsStrike(M, f, P.owner, 'projetil');
  }
}

function obsPropStep(M, f) {
  const x0 = obsX0(f), x1 = obsX1(f), lim = obsLim() - 24;
  for (const pr of M.props || []) {
    if (pr.dead || pr.heldBy >= 0 || pr.itmBy >= 0 || pr.y < -f.h + 4) continue;
    if (pr.x + pr.w / 2 <= x0 || pr.x - pr.w / 2 >= x1) continue;
    const from = pr.vx ? -sgn(pr.vx) : (pr.x < f.cx ? -1 : 1);
    pr.x = clamp(from < 0 ? x0 - pr.w / 2 - 1 : x1 + pr.w / 2 + 1, -lim, lim);
    if (pr.thrownBy >= 0 && Math.abs(pr.vx) > 200) {
      const by = pr.thrownBy;
      pr.vx = -pr.vx * 0.4; pr.vrot *= -0.6;
      M.events.push({ type: 'obsBlock', slot: by, look: f.look, x: from < 0 ? x0 : x1, y: pr.y - pr.h / 2, otype: f.type, prop: pr.kind });
      obsStrike(M, f, by, 'item');
    } else pr.vx = 0;
  }
}

// ---------- paredes da arena ----------
function obsGuardStep(M, S) {
  M.fighters.forEach((F, i) => {
    if (OBS_HANDS_OFF.has(F.st)) S.guard[i] = 1;
    else if (S.guard[i] && F.y >= 0 && F.st !== 'juggle' && F.st !== 'ko') S.guard[i] = 0;
  });
}

// quique na parede da arena neste quadro, por slot: o lado (±1) ou 0. A parede de projétil ou de obstáculo traz `ptype`.
function obsArenaBounces(M) {
  const side = [0, 0];
  for (const e of M.events) {
    if (e.type !== 'wallBounce' || e.pid !== undefined || e.ptype !== undefined) continue;
    if (e.slot === 0 || e.slot === 1) side[e.slot] = e.side < 0 ? -1 : 1;
  }
  return side;
}

function obsWallBounces(M, S) {
  const side = obsArenaBounces(M);
  const rail0 = [S.wall[0].rail, S.wall[1].rail];
  for (let i = 0; i < 2; i++) {
    const F = M.fighters[i];
    if (!side[i] || S.guard[i] || F.hp <= 0 || F.st !== 'juggle') continue;
    const k = side[i] < 0 ? 0 : 1, W = S.wall[k];
    if (W.kind === 'elastica') obsWallSpring(M, F, W, side[i]);
    else if (W.kind === 'papel') obsWallPaper(M, F, W, side[i]);
    else if (W.kind === 'perigosa') obsWallBurn(M, S, F, W, side[i], false);
    else if (W.kind === 'ringout') obsWallRing(M, S, F, W, side[i], rail0[k]);
  }
}

function obsWallSpring(M, F, W, side) {
  F.vx *= OBS_ELASTICA.vx;
  F.vy *= OBS_ELASTICA.vy;
  W.n++;
  M.events.push({ type: 'obsSpring', slot: F.slot, look: W.look, x: F.x, y: F.y, side, k: OBS_ELASTICA.vx });
}

function obsWallPaper(M, F, W, side) {
  const torn = W.st >= 2;
  W.bounces++; W.n++;
  const st = W.bounces >= OBS_PAPEL.st2 ? 2 : W.bounces >= OBS_PAPEL.st1 ? 1 : 0;
  if (torn) {
    // rasgada: o papel não devolve, o corpo para e cai junto da parede
    F.vx = 0;
    F.vy = Math.max(F.vy, OBS_PAPEL.drop);
  }
  if (st !== W.st) W.st = st;
  M.events.push({ type: 'obsTear', slot: F.slot, look: W.look, x: F.x, y: F.y, side, st: W.st, stop: torn ? 1 : 0 });
}

function obsWallBurn(M, S, F, W, side, cling) {
  const dmg = obsHurt(F, cling ? OBS_PERIGOSA.clingDmg : OBS_PERIGOSA.dmg);
  W.n++;
  M.events.push({ type: 'obsBurn', slot: F.slot, look: W.look, x: F.x, y: F.y, side, dmg, cling: cling ? 1 : 0 });
  void S;
}

// beiral/parapeito: os quiques racham; com ele vencido, o próximo joga para fora (e a onda leva, no Quebra-Mar)
function obsWallRing(M, S, F, W, side, rail0) {
  const wave = W.mode === 'mar' && obsWaveNear(M);
  if (rail0 > 0 && !wave) {
    if (W.rail === 0) return;
    W.rail--;
    M.events.push({ type: 'obsRailCrack', slot: F.slot, look: W.look, x: F.x, y: F.y, side, rail: W.rail });
    return;
  }
  if (S.cool[F.slot] > 0) return;
  obsRingOut(M, S, F, W, side, wave);
}

// a onda da Arrebentação (regra pvvBreak) recuando ou passando: o mar leva mesmo com o parapeito inteiro
function obsWaveNear(M) {
  if (M.ruleId !== 'pvvBreak' || !M.ruleS || typeof PVV_BREAK === 'undefined') return false;
  const R = M.ruleS;
  return R.front !== null || R.next - R.t <= PVV_BREAK.warn;
}

function obsRingOut(M, S, F, W, side, wave) {
  const i = F.slot, lim = obsLim();
  const dmg = obsHurt(F, OBS_RING.dmg);
  M.events.push({ type: 'obsRingOut', slot: i, look: W.look, x: F.x, y: F.y, side, dmg, mode: W.mode, wave: wave ? 1 : 0 });
  F.wb = false; F.gb = false; F.wbUsed = true;
  F.comboHits = 0; F.comboDmg = 0; F.juggle = 0; F.mv = null;
  if (W.mode === 'telhado') {
    const R = OBS_RING.telhado;
    F.x = side * (lim - R.dx); F.y = R.y; F.vx = -side * R.vx; F.vy = R.vy;
  } else {
    F.x = side * OBS_RING.mar.x; F.y = OBS_RING.mar.y; F.vx = 0; F.vy = 0;
  }
  go(F, 'juggle', 'airHit');
  F.stunT = OBS_RING.stun;
  F.inv = Math.max(F.inv, 2);
  S.cool[i] = OBS_RING.cool;
  S.ob[i] = 1;
  S.px[i] = F.x;
}

// volta do ring out: invulnerável enquanto cai e por `safe` quadros depois de pousar
function obsRingReturn(M, S) {
  M.fighters.forEach((F, i) => {
    if (S.cool[i] > 0) S.cool[i]--;
    if (S.ob[i]) {
      F.inv = Math.max(F.inv, 2);
      if (F.y >= 0) { S.ob[i] = 0; S.safe[i] = OBS_RING.safe; M.events.push({ type: 'obsBack', slot: i, x: F.x, y: 0 }); }
    } else if (S.safe[i] > 0) {
      S.safe[i]--;
      F.inv = Math.max(F.inv, 2);
    }
  });
}

// pulo na parede elástica sai mais forte; agarrado na perigosa queima e solta
function obsWallJumps(M, S) {
  for (const e of M.events) {
    if (e.type !== 'wallJump' || (e.slot !== 0 && e.slot !== 1)) continue;
    const F = M.fighters[e.slot], k = e.side < 0 ? 0 : 1, W = S.wall[k];
    if (W.kind !== 'elastica' || Math.abs(F.x) < obsLim() - 2 || S.guard[e.slot]) continue;
    F.vx *= OBS_ELASTICA.jx; F.vy *= OBS_ELASTICA.jy;
    M.events.push({ type: 'obsSpring', slot: e.slot, look: W.look, x: F.x, y: F.y, side: e.side, jump: 1 });
  }
}

function obsClingStep(M, S) {
  M.fighters.forEach((F, i) => {
    if (S.ccd[i] > 0) S.ccd[i]--;
    const side = F.wall || 0, W = side ? S.wall[side < 0 ? 0 : 1] : null;
    if (F.st !== 'wall' || !W || W.kind !== 'perigosa' || Math.abs(F.x) < obsLim() - 2 || S.guard[i]) { S.cling[i] = 0; return; }
    if (++S.cling[i] < OBS_PERIGOSA.cling || S.ccd[i] > 0) return;
    S.cling[i] = 0; S.ccd[i] = OBS_PERIGOSA.cd;
    obsWallBurn(M, S, F, W, side, true);
    go(F, 'air', 'fall');
    F.vx = -side * OBS_PERIGOSA.kick;
  });
}

// ---------- coluna: encostado no ar dá para pular dela (e se agarrar, como na parede) ----------
function obsColumnTouch(M, S) {
  for (const F of M.fighters) {
    if (F.y >= -2 || F.wall || OBS_HANDS_OFF.has(F.st)) continue;
    const half = obsHalf(F);
    for (const f of S.list) {
      if (f.type !== 'coluna' || f.st !== 0 || F.y < -f.h) continue;
      if (Math.abs(F.x + half - obsX0(f)) <= 2) { F.wall = 1; break; }
      if (Math.abs(F.x - half - obsX1(f)) <= 2) { F.wall = -1; break; }
    }
  }
}

// ---------- passo (stepMatch, depois do solidPush e antes dos projéteis) ----------
function obsStep(M) {
  const S = M.obsS;
  if (!S) return;
  const fight = M.phase === 'fight';
  if (fight) { obsGuardStep(M, S); obsRingReturn(M, S); }
  for (const f of S.list) {
    if (fight && f.type === 'barricada') obsBarricadaStep(M, f);
    else if (fight && f.type === 'coluna') obsColumnStep(M, f);
    if (!obsSolid(f)) continue;
    for (const F of M.fighters) obsPushFighter(M, f, F);
    if (!obsSolid(f)) continue;   // o quique pode ter acabado de quebrar a barricada
    obsProjStep(M, f);
    if (obsSolid(f)) obsPropStep(M, f);
  }
  if (fight) {
    obsWallBounces(M, S);
    obsWallJumps(M, S);
    obsClingStep(M, S);
  }
  obsColumnTouch(M, S);
}

// fim do quadro (depois dos elementos fixos e da regra de palco, que também mexem nos corpos: gelo, esteira, vento):
// ninguém termina o quadro dentro de um sólido. Só posição, sem quique nem evento.
function obsSettle(M) {
  const S = M.obsS;
  if (!S) return;
  for (const f of S.list) if (obsSolid(f)) for (const F of M.fighters) obsPushFighter(M, f, F, true);
  S.px[0] = M.fighters[0].x; S.px[1] = M.fighters[1].x;
}

// ---------- para a apresentação e a IA ----------
// estado de cada parede (0 inteira, 1 rachada, 2 rasgada/vencida) para o desenho seguir a simulação
function obsWallState(M, side) {
  const S = M && M.obsS;
  if (!S) return 0;
  const W = S.wall[side < 0 ? 0 : 1];
  if (W.kind === 'papel') return W.st;
  if (W.kind === 'ringout') return W.rail <= 0 ? 2 : W.rail < OBS_RING.rail ? 1 : 0;
  return 0;
}

// ---------- IA (níveis 6 a 9; chamada por src/ai/ai.js com M.obsS) ----------
// Só lê o que o jogador vê. Cada decisão é sorteada uma vez por situação (pela inteligência) e vira um plano curto;
// sem M.obsS nada aqui roda nem sorteia, então as outras partidas não mudam.
const OBS_AI = { level: 6, near: 100, wallNear: 200, cover: 220, projSeen: 560, reroll: 120 };

function obsAiDecide(AI, key, base) {
  if (AI.obsKey !== key) { AI.obsKey = key; AI.obsGo = aiRand(AI) < base + AI.cfg.iq * 0.6; }
  return AI.obsGo;
}

function obsAiPlan(AI, M, plan) {
  AI.combo = null;
  AI.plan = plan.map(s => ({ ...s }));
  AI.obsBusy = M.frame + plan.reduce((n, s) => n + s.n, 0);
  const first = AI.plan[0];
  if (--first.n <= 0) AI.plan.shift();
  return first.bits;
}

// coluna tombando: sai de baixo pelo lado mais perto
function obsAiFalling(AI, M, F, S) {
  for (const f of S.list) {
    if (f.type !== 'coluna' || f.st !== 1) continue;
    const x0 = obsFallX0(f), x1 = obsFallX1(f);
    if (F.x < x0 - 30 || F.x > x1 + 30 || !obsAiDecide(AI, 'f' + f.n + ':' + M.round, 0.35)) continue;
    const bit = F.x - x0 < x1 - F.x ? IN.LEFT : IN.RIGHT;
    return obsAiPlan(AI, M, [{ bits: bit, n: 16 }]);
  }
  return undefined;
}

// projétil do rival vindo e uma coluna de pé perto: passa para trás dela (quem anda passa na frente da coluna)
function obsAiCover(AI, M, F, O, S) {
  const P = M.projectiles.find(q => q.owner === O.slot && obsProjBlockable(q) && q.vx && sgn(q.vx) === sgn(F.x - q.x) && Math.abs(F.x - q.x) < OBS_AI.projSeen);
  if (!P) return undefined;
  for (const f of S.list) {
    if (f.type !== 'coluna' || f.st !== 0 || Math.abs(f.cx - F.x) > OBS_AI.cover) continue;
    if ((f.cx - P.x) * (F.x - f.cx) > 0) return undefined;   // já está atrás dela
    if (!obsAiDecide(AI, 'c' + P.id, 0.35)) return undefined;
    const tx = f.cx + sgn(f.cx - P.x) * (f.w / 2 + 40);
    const bit = tx > F.x ? IN.RIGHT : IN.LEFT;
    return obsAiPlan(AI, M, [{ bits: bit, n: Math.min(50, Math.ceil(Math.abs(tx - F.x) / 4) + 2) }]);
  }
  return undefined;
}

// barricada entre os dois: quebra (pesado colado nela) ou pula por cima (pulo e pulo duplo para a frente)
function obsAiBarricade(AI, M, F, O, S) {
  for (const f of S.list) {
    if (f.type !== 'barricada' || f.st !== 0 || (f.cx - F.x) * (O.x - f.cx) <= 0) continue;
    const face = Math.abs(F.x - f.cx) - f.w / 2 - obsHalf(F);
    if (face > OBS_AI.near) continue;
    if (!obsAiDecide(AI, 'b' + f.n + ':' + M.round + ':' + Math.floor(M.frame / OBS_AI.reroll), 0.4)) return undefined;
    const t = f.cx > F.x ? IN.RIGHT : IN.LEFT;
    // metade das vezes pula; senão (ou com ela quase no fim) chega junto e quebra com o pesado
    if (AI.obsJumpKey !== AI.obsKey) { AI.obsJumpKey = AI.obsKey; AI.obsJump = aiRand(AI) < 0.5 ? 1 : 0; }
    if (face < 30 && (f.hits >= f.need - 1 || !AI.obsJump)) return obsAiPlan(AI, M, [{ bits: IN.HEAVY, n: 2 }, { bits: 0, n: 22 }]);
    if (!AI.obsJump) return obsAiPlan(AI, M, [{ bits: t, n: Math.max(2, Math.ceil(face / 4)) }]);
    return obsAiPlan(AI, M, [{ bits: IN.UP | t, n: 3 }, { bits: t, n: 13 }, { bits: IN.UP | t, n: 3 }, { bits: t, n: 18 }]);
  }
  return undefined;
}

// parede perigosa ou beiral/parapeito já rachado: colada nela, volta para o meio (por cima do rival se ele estiver no caminho)
function obsAiWall(AI, M, F, O, S) {
  const lim = obsLim(), side = sgn(F.x);
  if (!side || Math.abs(F.x) < lim - OBS_AI.wallNear) return undefined;
  const W = S.wall[side < 0 ? 0 : 1];
  const bad = W.kind === 'perigosa' || (W.kind === 'ringout' && (W.rail < OBS_RING.rail || (W.mode === 'mar' && obsWaveNear(M))));
  if (!bad || !obsAiDecide(AI, 'w' + side + ':' + Math.floor(M.frame / 90), 0.3)) return undefined;
  const bit = side > 0 ? IN.LEFT : IN.RIGHT;
  if (sgn(O.x - F.x) === -side && Math.abs(O.x - F.x) < 160) return obsAiPlan(AI, M, [{ bits: IN.UP | bit, n: 3 }, { bits: bit, n: 16 }]);
  return obsAiPlan(AI, M, [{ bits: bit, n: 14 + Math.floor(aiRand(AI) * 8) }]);
}

function obsAiStep(AI, M, F, O, dist) {
  const S = M.obsS;
  if (!S || AI.cfg.level < OBS_AI.level || F.y < -2 || M.phase !== 'fight') return undefined;
  if (AI.obsBusy > M.frame || !aiFree(F)) return undefined;
  void dist;
  let bits = obsAiFalling(AI, M, F, S);
  if (bits === undefined) bits = obsAiCover(AI, M, F, O, S);
  if (bits === undefined) bits = obsAiBarricade(AI, M, F, O, S);
  if (bits === undefined) bits = obsAiWall(AI, M, F, O, S);
  return bits;
}
