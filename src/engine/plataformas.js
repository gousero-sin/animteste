// Plataformas, desnível e beirada (simulação pura e determinística, prefixo `plt`). Fase 5 do mapa de dinâmicas
// (docs/cenarios-update/mapa-dinamicas.md §2.2, §2.7 e §2.9):
//  - plataforma de mão única (beiral alto dos Telhados, degrau do altar da Necrópole, patamar da escada de incêndio do
//    Beco): sobe pulando por baixo (atravessa subindo), pousa caindo de cima, ↓ + pulo desce por ela, quem anda além da
//    borda cai. Em cima vale tudo o que vale no chão: andar, correr, golpear, defender, aparar, agarrar, levar golpe;
//  - beirada (zona `ledge` do Bastidor): caindo perto da borda, com as mãos na altura do topo, o lutador agarra e fica
//    pendurado (estado `ledge`, no molde de `wall` e `rope`). Para o lado da plataforma (ou ↑ junto) sobe (`ledgeUp`),
//    pulo salta, golpe aéreo salta golpeando, ↓ ou para fora solta. Levar golpe solta; pendurado demais, solta sozinho.
// O chão virou função: `pisoY(F)` (src/engine/fighter.js) devolve F.pltG, o topo em que o lutador pousaria agora
// (0 = chão). Só esta camada escreve F.pltG, e só com a chave Regras de palco (opts.fixtures) num cenário com
// plataforma: sem ela F.pltG nem existe, pisoY é 0 e o caminho do código é o de antes (impressão digital igual).
// Ganchos: integrate chama pltFloor (antes da gravidade e no pouso), fighterStep chama pltPre (antes do estado) e
// pltPost (depois da física). Contornos gerais para o que supõe y = 0 (medição do elenco, docs/COMBOS.md §4m):
//  - projétil rasteiro (que nasce no chão ou nos pés de quem está em cima) corre no topo da plataforma e cai pela borda;
//  - cinemática de supremo com os dois no mesmo topo acontece nesse nível quando o roteiro cabe nele; senão o par
//    desce ao chão pelo primeiro trecho do roteiro (sem teleporte);
//  - itens e props caem e repousam no topo; quem está em cima pega o item de cima (e nunca o de baixo).
// Estado em M.pltS: só números e textos (o replay copia M com structuredClone). Igual nos slots 0 e 1, sem sorteio.
// Zonas em src/palco/plataformas.js (pltZonas). Apresentação: src/fx/plataformas.js (2D, sombra, eventos),
// src/fx/relevo-plataformas.js (3D), src/audio/sfx-plataformas.js; IA: src/ai/ai-plataformas.js.
'use strict';

// eps: folga do "estava acima" no pouso; drop: quadros em que a plataforma de onde desceu é ignorada; climbIn: quanto
// para dentro da borda o lutador fica ao terminar de subir
const PLT = { eps: 0.5, drop: 14, dropVy: 80, minH: 60, maxH: 320, climbIn: 26 };
// estados de pé (quem anda além da borda cai) e os que podem descer pela plataforma com ↓ + pulo
const PLT_GROUND_ST = new Set(['idle', 'walk', 'run', 'brake', 'block', 'land', 'dash', 'backdash', 'parry', 'blockstun', 'itmPick']);
const PLT_DROP_ST = new Set(['idle', 'walk', 'run', 'brake', 'block', 'land']);
// beirada: alcance fora da borda e para dentro, janela da mão em volta do topo (acima, abaixo), espera para reagarrar,
// quadros pendurado até cansar, quadros antes de poder agir, quadros da subida, invencível subindo e ao agarrar, fração
// do pulo ao saltar dela, empurrão ao soltar, mão acima do pé (pose de pendurado, escala 1), corpo para fora da borda,
// pé mínimo acima do chão (plataforma baixa demais não tem beirada)
const PLT_LEDGE = { reach: 34, inside: 8, above: 26, below: 46, regrab: 36, hang: 210, minHold: 8, climb: 18, climbInv: 12,
  grabInv: 6, jumpK: 0.86, dropVx: 90, hand: 204, body: 16, feetMin: 18 };
// cinemática: folga além da borda em que o roteiro ainda "cabe" na plataforma
const PLT_CINE = { fit: 24 };
// projétil rasteiro: altura máxima acima do pé para contar como rasteiro, folga além da borda, gravidade da queda
const PLT_PROJ = { low: 14, edge: 8, g: 2600, far: 5000 };
// itens e props: quique (igual ao chão de src/engine/props.js) e o mínimo para quicar
const PLT_PROP = { bounce: 0.36, minV: 180, stop: 60 };
const PLT_TYPES = new Set(['mao']);
const PLT_ZONES = {};

// zonas de plataformas de um cenário: [{ type: 'mao', look, x0, x1, h }] (h = altura do topo acima do chão)
function pltZonas(id, zones) {
  const list = (zones || []).map((z, i) => {
    const zz = typeof palZone === 'function' ? palZone(id, { kind: 'ledge', ...z }, i) : Object.freeze({ kind: 'ledge', ...z });
    if (!PLT_TYPES.has(zz.type)) throw new Error(`plataformas: cenário "${id}": tipo "${zz.type}" desconhecido`);
    if (typeof zz.h !== 'number' || zz.h < PLT.minH || zz.h > PLT.maxH) throw new Error(`plataformas: cenário "${id}": altura ${zz.h} fora de ${PLT.minH}..${PLT.maxH}`);
    return zz;
  });
  PLT_ZONES[id] = Object.freeze([...(PLT_ZONES[id] || []), ...list]);
  return PLT_ZONES[id];
}

function pltExtraZones(id) { return PLT_ZONES[id] || []; }

function pltMake(z) {
  return { type: z.type, look: z.look || 'beiral', x0: z.x0, x1: z.x1, y: -z.h, n: 0 };
}

function pltInit(M) {
  M.pltS = null;
  const o = M.opts || {};
  if (!o.fixtures || !o.stage) return;
  const zones = pltExtraZones(o.stage);
  if (!zones.length) return;
  pltWrapProj();
  M.pltS = {
    list: zones.map(pltMake),
    under: [-1, -1], on: [-1, -1], drop: [0, 0], dropI: [-1, -1],
    hang: [-1, -1], lcd: [0, 0], vy: [0, 0], cine: 0, local: [-1, -1], localO: 0, sh: [0, 0],
  };
  for (const F of M.fighters) F.pltG = 0;
}

// ---------- o chão como função ----------
// topo em que F pousaria agora: o mais alto entre os que estão abaixo de yRef (o pé), ou o chão (0). Grava F.pltG
// (lido por pisoY) e o índice da plataforma em M.pltS.under. Chamada só por integrate e só com M.pltS.
function pltFloor(M, F, yRef) {
  const S = M.pltS;
  let g = 0, gi = -1;
  const ign = S.drop[F.slot] > 0 ? S.dropI[F.slot] : -1;
  const li = S.local[F.slot];
  if (li >= 0) {
    // passo no referencial do topo (pltLocalStep): dentro dele o chão é 0; fora, o chão de verdade fica a -p.y abaixo
    const p = S.list[li];
    const inside = li !== ign && F.x >= p.x0 && F.x <= p.x1 && yRef <= PLT.eps;
    g = inside ? 0 : -p.y; gi = inside ? li : -1;
    F.pltG = g;
    S.under[F.slot] = gi;
    return g;
  }
  for (let i = 0; i < S.list.length; i++) {
    const p = S.list[i];
    if (i === ign || F.x < p.x0 || F.x > p.x1 || p.y < yRef - PLT.eps || p.y >= g) continue;
    g = p.y; gi = i;
  }
  F.pltG = g;
  S.under[F.slot] = gi;
  return g;
}

// índice da plataforma em que F está de pé agora, ou -1
function pltStanding(M, F) {
  const S = M.pltS;
  const i = S ? S.under[F.slot] : -1;
  return i >= 0 && F.y === S.list[i].y && F.vy >= 0 ? i : -1;
}

// topo onde F está de pé (o chão, 0, se não está em plataforma)
function pltLevel(M, F) {
  const i = pltStanding(M, F);
  return i >= 0 ? M.pltS.list[i].y : 0;
}

// ---------- beirada ----------
function pltHand(F) { return PLT_LEDGE.hand * charOf(F).R.s * sizeOf(F); }
function pltBody(F) { return PLT_LEDGE.body * charOf(F).R.s * sizeOf(F); }
function pltEdgeX(p, side) { return side < 0 ? p.x0 : p.x1; }

function pltHangPlace(F, p, side) {
  F.x = pltEdgeX(p, side) + side * pltBody(F);
  F.y = p.y + pltHand(F);
}

function pltEdgeTaken(M, slot, code) {
  return M.pltS.hang[1 - slot] === code;
}

// caindo perto de uma borda com as mãos na altura do topo: agarra
function pltTryLedge(M, F) {
  const S = M.pltS, s = F.slot;
  if (F.st !== 'air' || F.vy < 0 || S.lcd[s] > 0 || F.hp <= 0 || held(F, IN.DOWN)) return false;
  const hand = pltHand(F), hy = F.y - hand;
  for (let i = 0; i < S.list.length; i++) {
    const p = S.list[i];
    if (p.y + hand > -PLT_LEDGE.feetMin) continue;
    if (hy < p.y - PLT_LEDGE.above || hy > p.y + PLT_LEDGE.below) continue;
    for (const side of [-1, 1]) {
      const ex = pltEdgeX(p, side), out = (F.x - ex) * side;
      if (out < -PLT_LEDGE.inside || out > PLT_LEDGE.reach) continue;
      // segurando para fora: quer ir embora, não agarra
      if (held(F, side > 0 ? IN.RIGHT : IN.LEFT)) continue;
      const code = i * 2 + (side > 0 ? 1 : 0);
      if (pltEdgeTaken(M, s, code)) continue;
      S.hang[s] = code; p.n++;
      consume(M, F, IN.UP | IN.JUMP);
      F.vx = 0; F.vy = 0; F.mv = null; F.airDash = 0; F.jumps = 1;
      F.face = -side;
      F.inv = Math.max(F.inv, PLT_LEDGE.grabInv);
      go(F, 'ledge', 'pltHang');
      pltHangPlace(F, p, side);
      emit(M, 'pltLedge', F, { i, side, ex, ey: p.y, look: p.look });
      return true;
    }
  }
  return false;
}

// solta a beirada: how = 'jump' (pulo), 'drop' (↓ ou para fora), 'tired' (cansou), 'end' (fim do round), 'hit' (golpe)
function pltLetGo(M, F, how) {
  const S = M.pltS, code = S.hang[F.slot];
  const p = S.list[code >> 1], side = (code & 1) ? 1 : -1;
  S.hang[F.slot] = -1;
  S.lcd[F.slot] = PLT_LEDGE.regrab;
  if (how === 'hit') {
    emit(M, 'pltLedgeOff', F, { how, side, ex: pltEdgeX(p, side), ey: p.y, look: p.look });
    return;
  }
  F.jumps = 1; F.airDash = 0;
  if (how === 'jump') {
    const st = statsOf(F);
    F.vy = -st.jumpV * PLT_LEDGE.jumpK;
    F.vx = -side * st.jumpX * 0.45;
    go(F, 'air', 'jump');
  } else {
    F.vx = side * PLT_LEDGE.dropVx; F.vy = 40;
    go(F, 'air', 'fall');
  }
  emit(M, 'pltLedgeOff', F, { how, side, ex: pltEdgeX(p, side), ey: p.y, look: p.look });
}

ST.ledge = (M, F, O) => {
  const S = M.pltS, code = S ? S.hang[F.slot] : -1;
  F.vx = 0; F.vy = 0;
  if (code < 0) { go(F, 'air', 'fall'); return; }
  if (M.phase !== 'fight') { pltLetGo(M, F, 'end'); return; }
  const p = S.list[code >> 1], side = (code & 1) ? 1 : -1;
  F.face = -side;
  pltHangPlace(F, p, side);
  if (F.sf < PLT_LEDGE.minHold) return;
  const inB = side > 0 ? IN.LEFT : IN.RIGHT, outB = side > 0 ? IN.RIGHT : IN.LEFT;
  if (pressed(M, F, IN.UP | IN.JUMP, 4)) {
    consume(M, F, IN.UP | IN.JUMP);
    // ↑ junto com a direção da plataforma sobe; ↑ ou pulo sozinho salta
    if (held(F, inB)) { go(F, 'ledgeUp', 'pltClimb'); emit(M, 'pltClimb', F, { side, ey: p.y, look: p.look }); return; }
    pltLetGo(M, F, 'jump');
    return;
  }
  const r = moveInput(M, F, true);
  if (r && charOf(F).moves[r.id].air) { pltLetGo(M, F, 'jump'); startMove(M, F, r.id, r.mask, r.k); return; }
  if (held(F, inB)) { go(F, 'ledgeUp', 'pltClimb'); emit(M, 'pltClimb', F, { side, ey: p.y, look: p.look }); return; }
  if (held(F, IN.DOWN) || held(F, outB)) { pltLetGo(M, F, 'drop'); return; }
  if (F.sf >= PLT_LEDGE.hang) pltLetGo(M, F, 'tired');
  void O;
};

// subindo: sai da borda, joelho no topo e fica de pé um passo para dentro
ST.ledgeUp = (M, F, O) => {
  const S = M.pltS, code = S ? S.hang[F.slot] : -1;
  F.vx = 0; F.vy = 0;
  if (code < 0) { go(F, 'air', 'fall'); return; }
  const p = S.list[code >> 1], side = (code & 1) ? 1 : -1;
  if (F.sf < PLT_LEDGE.climbInv) F.inv = Math.max(F.inv, 1);
  const u = clamp(F.sf / PLT_LEDGE.climb, 0, 1);
  const ex = pltEdgeX(p, side);
  const hx = ex + side * pltBody(F), hy = p.y + pltHand(F), tx = ex - side * PLT.climbIn;
  // primeiro sobe (até o topo), depois entra
  const up = Ease.o2(clamp(u / 0.6, 0, 1)), inn = Ease.sine(clamp((u - 0.35) / 0.65, 0, 1));
  F.y = Math.min(hy + (p.y - 1 - hy) * up, -1);
  F.x = hx + (tx - hx) * inn;
  if (u >= 1) {
    S.hang[F.slot] = -1;
    F.x = tx; F.y = p.y; F.pltG = p.y; S.under[F.slot] = code >> 1;
    F.jumps = 0; F.airDash = 0;
    toNeutral(F, O);
    emit(M, 'pltClimbed', F, { side, ey: p.y, look: p.look });
  }
};

// ---------- ganchos do lutador (embrulho de fighterStep, no fim deste arquivo) ----------
// antes do estado: ↓ + pulo desce pela plataforma
function pltPre(M, F) {
  const S = M.pltS, s = F.slot;
  if (S.drop[s] > 0) S.drop[s]--;
  if (S.lcd[s] > 0) S.lcd[s]--;
  S.vy[s] = F.vy;
  if (M.phase !== 'fight' || !PLT_DROP_ST.has(F.st)) return;
  const i = pltStanding(M, F);
  if (i < 0 || !held(F, IN.DOWN) || !pressed(M, F, IN.JUMP, 4)) return;
  consume(M, F, IN.UP | IN.JUMP);
  S.drop[s] = PLT.drop; S.dropI[s] = i;
  F.vy = PLT.dropVy;
  F.jumps = Math.max(F.jumps, 1);
  F.mv = null;
  go(F, 'air', 'fall');
  const p = S.list[i];
  emit(M, 'pltDrop', F, { i, look: p.look, ey: p.y });
}

// depois da física: pousou, saiu andando pela borda, agarrou a beirada, levou golpe pendurado
function pltPost(M, F) {
  const S = M.pltS, s = F.slot;
  const was = S.on[s];
  let now = pltStanding(M, F);
  // no ar sem altura nenhuma em cima do topo (um roteiro pôs o rival em juggle com y = min(y, -2) quando o atacante já
  // estava em outro nível): o chão faria o mesmo com os 2 px de folga, e ele cai e pousa no quadro seguinte
  if (now >= 0 && F.st === 'juggle' && F.vy === 0) { F.y = S.list[now].y - 2; now = -1; }
  S.on[s] = now;
  // pendurado e o estado mudou (golpe, agarrão, cinemática): a mão abre
  if (S.hang[s] >= 0 && F.st !== 'ledge' && F.st !== 'ledgeUp') pltLetGo(M, F, 'hit');
  if (now >= 0 && was !== now) {
    const p = S.list[now];
    emit(M, 'pltLand', F, { i: now, v: Math.round(S.vy[s]), look: p.look, ey: p.y });
  }
  if (was >= 0 && now < 0 && F.y < pisoY(F) && PLT_GROUND_ST.has(F.st)) {
    // andou além da borda: cai (com o pulo duplo ainda na mão)
    F.jumps = Math.max(F.jumps, 1);
    if (F.st === 'blockstun' || F.st === 'itmPick') return;
    go(F, 'air', 'fall');
    const p = S.list[was];
    emit(M, 'pltEdge', F, { i: was, look: p.look, ey: p.y });
    return;
  }
  if (now < 0) pltTryLedge(M, F);
}

// ---------- supremo com cinemática ----------
// os dois no mesmo topo e o roteiro cabe nele: tudo acontece nesse nível; senão quem estava em cima desce até o chão pelo
// primeiro trecho do roteiro (em vez de aparecer lá embaixo no quadro seguinte)
function pltCineLift(M, A, D) {
  const S = M.pltS, c = M.cine;
  // o roteiro pode ter sido montado no referencial de um topo (supremo saído do passo do lutador ou do combate):
  // S.sh diz quanto cada um está deslocado; o y absoluto é F.y + S.sh
  const ia = pltStandingAbs(M, A), id = pltStandingAbs(M, D);
  if (ia < 0 && id < 0) return;
  const T = c.tracks;
  if (ia >= 0 && ia === id) {
    const p = S.list[ia];
    const fits = [...T.a, ...T.v].every(k => k[1] >= p.x0 - PLT_CINE.fit && k[1] <= p.x1 + PLT_CINE.fit);
    if (fits) {
      for (const [tr, F] of [[T.a, A], [T.v, D]]) {
        for (const k of tr) {
          // a chave do quadro 0 que já é a posição absoluta atual fica onde está
          if (k[0] === 0 && !S.sh[F.slot] && Math.abs(k[2] - F.y) < 1) continue;
          k[2] += p.y;
        }
      }
      S.cine = 1;
      emit(M, 'pltCine', A, { mode: 'level', ey: p.y - S.sh[A.slot] });
      return;
    }
  }
  for (const [tr, F, i] of [[T.a, A, ia], [T.v, D, id]]) {
    if (i < 0) continue;
    const k0 = tr.find(k => k[0] === 0);
    const y = F.y + S.sh[F.slot];
    if (k0 && k0[2] > y) k0[2] = y;
  }
  S.cine = 2;
  emit(M, 'pltCine', A, { mode: 'ground', ey: -S.sh[A.slot] });
}

// de pé num topo, em coordenadas absolutas (vale também dentro de um referencial deslocado)
function pltStandingAbs(M, F) {
  const S = M.pltS, i = S.under[F.slot];
  if (i < 0) return -1;
  return F.y + S.sh[F.slot] === S.list[i].y && F.vy >= 0 ? i : -1;
}

if (typeof startCine === 'function') {
  const pltBaseCine = startCine;
  startCine = function (M, A, D, id) {
    const ok = pltBaseCine(M, A, D, id);
    if (ok && M.pltS && M.cine) pltCineLift(M, A, D);
    return ok;
  };
}

// ---------- projéteis rasteiros ----------
// o projétil que nasce no chão (ou nos pés) de quem está de pé numa plataforma ganha a base P.pltB: o passo dele roda
// como se o topo fosse o chão (P.y relativo) e, além da borda, a base cai até o chão
function pltProjBorn(M, F, O, P) {
  const def = projDef(P);
  if (!def || def.solid || P.hold) return;
  let i = -1, base = 0;
  for (const G of def.worldOut ? [O, F] : [F, O]) {
    const k = pltStanding(M, G);
    if (k < 0) continue;
    const p = M.pltS.list[k];
    if (P.x < p.x0 - PLT_PROJ.edge || P.x > p.x1 + PLT_PROJ.edge) continue;
    // no chão de baixo (o golpe pôs P.y = 0) ou nos pés de quem está em cima
    if (P.y > -PLT_PROJ.low) { P.y += p.y; i = k; base = p.y; break; }
    if (Math.abs(P.y - p.y) < PLT_PROJ.low) { i = k; base = p.y; break; }
  }
  if (i < 0) return;
  P.pltB = base; P.pltI = i; P.pltV = 0; P.pltLow = 1;
  // o evento de nascimento (efeito e som na apresentação) vai para a altura nova
  for (let k = M.events.length - 1; k >= 0; k--) if (M.events[k].type === 'proj' && M.events[k].id === P.id) { M.events[k].py = P.y; break; }
}

// referencial corrente: 0 no absoluto; dentro do passo de um lutador num topo, do contato ou do passo de um projétil
// nascido num topo, a altura desse topo (todos os projéteis estão deslocados por ela; ver pltFrameRun)
let pltFrameB = 0;

// projétil rasteiro que passou da borda: a base desce como quem cai
function pltProjEdge(M, P) {
  const p = M.pltS.list[P.pltI];
  if (!p || !P.pltLow || !(P.pltB < 0)) return;
  if (P.x >= p.x0 - PLT_PROJ.edge && P.x <= p.x1 + PLT_PROJ.edge) return;
  P.pltV += PLT_PROJ.g * DT;
  P.pltB = Math.min(0, P.pltB + P.pltV * DT);
}

// roda fn com tudo no referencial do topo de altura b: os lutadores da lista e todos os projéteis descem b; os eventos
// emitidos e os projéteis criados voltam ao absoluto no fim (o que nasceu marcado pltAbs já estava no absoluto)
function pltFrameRun(M, fighters, b, fn) {
  const S = M.pltS, ev0 = M.events.length, prev = pltFrameB;
  for (const F of fighters) pltShiftF(M, F, -b);
  for (const P of M.projectiles) P.y -= b;
  pltFrameB = b;
  try {
    fn();
  } finally {
    pltFrameB = prev;
    for (const F of fighters) pltShiftF(M, F, b);
    for (const P of M.projectiles) { if (P.pltAbs) { delete P.pltAbs; continue; } P.y += b; }
    pltEventsUp(M, ev0, b);
  }
  void S;
}

// o passo de um projétil com roteiro próprio lê e mexe nos lutadores (o gêiser segue a dona, os núcleos do Monolito, da
// Brasa e da Cerração aplicam gravidade, seguro, calor e névoa). Ele roda no referencial em que o lutador rodou o
// próprio passo: o nascido num topo leva junto quem está nesse topo (e todos os projéteis); o núcleo fora do palco
// (sólido, worldOut ou longe de tudo) leva cada lutador para o topo dele.
function pltProjFrame(M, P, def, run) {
  const S = M.pltS;
  if (pltFrameB !== 0 || S.local[0] >= 0 || S.local[1] >= 0) { run(); return; }
  if (P.pltB !== undefined) {
    pltProjEdge(M, P);
    const b = P.pltB, p = S.list[P.pltI];
    const on = p && b === p.y ? M.fighters.filter(F => pltLocalOf(M, F) === P.pltI) : [];
    if (b === 0) { run(); return; }
    pltFrameRun(M, on, b, run);
    return;
  }
  const core = def.solid && (def.worldOut || Math.abs(P.x) > PLT_PROJ.far);
  if (!core) { run(); return; }
  const moved = [];
  for (const F of M.fighters) {
    const i = pltLocalOf(M, F);
    if (i < 0) continue;
    const b = S.list[i].y;
    pltShiftF(M, F, -b);
    moved.push([F, b]);
  }
  try { run(); } finally { for (const [F, b] of moved) pltShiftF(M, F, b); }
}

// embrulha uma vez cada projétil (só os nascidos num topo e os núcleos mudam de referencial)
function pltWrapProj() {
  if (typeof PROJ === 'undefined') return;
  for (const k of Object.keys(PROJ)) {
    const def = PROJ[k];
    if (!def || def.pltWrapped) continue;
    def.pltWrapped = true;
    if (typeof def.step === 'function') {
      const base = def.step;
      def.step = function (M, P) {
        if (!M.pltS) return base.call(this, M, P);
        pltProjFrame(M, P, def, () => base.call(this, M, P));
      };
    }
    // caixa própria presa ao chão ([x, -altura, ...], o gêiser da Iara, o pilar do Shen): calculada no topo do
    // projétil e devolvida no referencial corrente
    if (typeof def.box === 'function') {
      const box = def.box;
      def.box = function (P) {
        const d = (P.pltB || 0) - pltFrameB;
        if (!d) return box.call(this, P);
        P.y -= d;
        let b;
        try { b = box.call(this, P); } finally { P.y += d; }
        return [b[0], b[1] + d, b[2], b[3]];
      };
    }
  }
}

if (typeof spawnProjectile === 'function') {
  const pltBaseSpawn = spawnProjectile;
  spawnProjectile = function (M, F, O, type, o) {
    const P = pltBaseSpawn(M, F, O, type, o);
    if (!M.pltS || !P) return P;
    if (pltFrameB === 0) { pltProjBorn(M, F, O, P); return P; }
    const li = M.pltS.list.findIndex(p => p.y === pltFrameB);
    // nasceu no passo de quem está no referencial do topo: P.y ainda é relativo (pltLocalStep soma a base no fim).
    // No chão de mentira (y perto de 0) é rasteiro: corre no topo. O que nasce no mundo sob o rival que está em outro
    // nível (worldOut) já está no lugar certo: sai do embrulho
    const def = projDef(P);
    if (def && def.worldOut && (def.solid || !M.pltS.localO)) { P.pltAbs = 1; return P; }
    // todo projétil nascido no referencial do topo continua nele (muitos guardam alturas próprias, P.y0, P.top...);
    // só o rasteiro (y perto de 0) cai quando passa da borda
    P.pltB = pltFrameB; P.pltI = li; P.pltV = 0;
    P.pltLow = def && !def.solid && P.y > -PLT_PROJ.low ? 1 : 0;
    return P;
  };
}

// ---------- itens e props ----------
// cair e repousar no topo (src/engine/props.js só conhece o chão): depois do passo dos props, quem cruzou o topo
// descendo para nele, com o mesmo quique do chão; arremessado da mão quebra ao tocar
function pltProps(M) {
  const S = M.pltS;
  for (const pr of M.props || []) {
    if (pr.dead || pr.heldBy >= 0 || pr.itmBy >= 0) { pr.pltPy = pr.y; continue; }
    const y0 = pr.pltPy === undefined ? pr.y : pr.pltPy;
    pr.pltPy = pr.y;
    if (pr.vy < 0) continue;
    for (const p of S.list) {
      if (pr.x < p.x0 || pr.x > p.x1 || y0 > p.y + PLT.eps || pr.y < p.y) continue;
      pr.y = p.y;
      if (pr.vy > PLT_PROP.minV && !(pr.itmArm >= 0)) {
        pr.bounces = (pr.bounces || 0) + 1;
        if (pr.itmDmg > 0 && typeof prpBreak === 'function') { prpBreak(M, pr, 'ground', sgn(pr.vx) || 1); break; }
        if (pr.thrownBy >= 0 && (pr.vy > 480 || pr.bounces >= 2)) {
          pr.hp--;
          if (pr.hp <= 0 && typeof prpBreak === 'function') { prpBreak(M, pr, 'ground', sgn(pr.vx) || 1); break; }
        }
        pr.vy = -pr.vy * PLT_PROP.bounce;
        pr.vx *= 0.68;
        pr.vrot *= 0.55;
        M.events.push({ type: 'pltProp', slot: Math.max(0, pr.thrownBy), id: pr.id, kind: pr.kind, mat: pr.mat, x: pr.x, y: p.y });
      } else {
        pr.vy = 0;
        pr.vx = approach(pr.vx, 0, 1400 * DT);
        pr.vrot = approach(pr.vrot || 0, 0, 18 * DT);
        if (Math.abs(pr.vx) < PLT_PROP.stop) { pr.thrownBy = -1; pr.magBoost = 0; }
      }
      pr.pltPy = pr.y;
      break;
    }
  }
  M.props = (M.props || []).filter(pr => !pr.dead);
}

// pegar e usar item de cima da plataforma: src/engine/itens.js só aceita o pé no chão (y >= -2) e item no chão.
// Para quem está de pé num topo, o passo dos itens roda no referencial desse topo: o lutador e os props que repousam
// nele descem até o chão de mentira; os de outros níveis saem do alcance. Tudo volta no mesmo passo.
if (typeof itmPre === 'function') {
  const pltBaseItm = itmPre;
  itmPre = function (M, F, O) {
    const i = M.pltS ? M.pltS.local[F.slot] : -1;
    if (i < 0) return pltBaseItm(M, F, O);
    // o lutador já está no referencial do topo (pltLocalStep); os props entram nele aqui
    const b = M.pltS.list[i].y, saved = [], mine = [];
    for (const pr of M.props || []) {
      if (pr.itmBy === F.slot) mine.push(pr);
      if (pr.dead || pr.heldBy >= 0 || pr.itmBy >= 0) continue;
      saved.push([pr, pr.y]);
      pr.y = Math.abs(pr.y - b) < 2 ? pr.y - b : -9999;
    }
    try {
      pltBaseItm(M, F, O);
    } finally {
      for (const [pr, y] of saved) pr.y = pr.itmBy === F.slot ? pr.y + b : y;
      // o item que estava na mão e foi solto agora caiu no chão de mentira: volta para o topo
      for (const pr of mine) if (pr.itmBy !== F.slot) pr.y += b;
    }
  };
}

// ---------- passo do lutador no referencial do topo ----------
// Quem tem o topo de uma plataforma como chão (de pé nele ou no ar acima dele) roda o próprio passo (estado, golpe,
// roteiro do lutador, física) com o topo fazendo de chão: y relativo a ele. Assim todo golpe que supõe y = 0 (pousar,
// agarrar, F.y >= 0, O.y < -2, P.y = 0, o agarrão que põe o rival numa altura fixa) funciona igual lá em cima. O rival
// entra junto no mesmo referencial quando o chão dele é o mesmo topo; os projéteis do lutador, o passado guardado
// (golpes que voltam no tempo) e os eventos do passo também. No fim tudo volta ao absoluto.
function pltLocalOf(M, F) {
  const S = M.pltS, i = S.under[F.slot];
  if (i < 0 || S.drop[F.slot] > 0 && S.dropI[F.slot] === i) return -1;
  const p = S.list[i];
  return F.pltG === p.y && F.y <= p.y && F.st !== 'ledge' && F.st !== 'ledgeUp' ? i : -1;
}

// S.sh: quanto o lutador está deslocado agora (y absoluto = F.y + S.sh)
function pltShiftF(M, F, d) {
  M.pltS.sh[F.slot] -= d;
  F.y += d;
  F.pltG = (F.pltG || 0) + d;
  for (const h of F.hist) h.y += d;
}

function pltLocalStep(M, F, O, base) {
  const S = M.pltS;
  const i = S.cine || pltFrameB !== 0 ? -1 : pltLocalOf(M, F);
  if (i < 0) { base(M, F, O); return; }
  const b = S.list[i].y;
  const withO = pltLocalOf(M, O) === i && O.st !== 'cine' && O.st !== 'cineVictim';
  S.local[F.slot] = i; S.localO = withO ? 1 : 0;
  try {
    pltFrameRun(M, withO ? [F, O] : [F], b, () => base(M, F, O));
  } finally {
    S.local[F.slot] = -1; S.localO = 0;
    // o chão gravado no passo (relativo) volta ao absoluto
    S.under[F.slot] = F.pltG === b ? i : -1;
  }
}

if (typeof fighterStep === 'function') {
  const pltBaseFighter = fighterStep;
  fighterStep = function (M, F, O) {
    if (!M.pltS) return pltBaseFighter(M, F, O);
    pltPre(M, F);
    pltLocalStep(M, F, O, pltBaseFighter);
    pltPost(M, F);
  };
}

// o contato (src/engine/combat.js: combatStep) roda depois dos dois passos, no absoluto. Com os dois no mesmo topo,
// roda no referencial dele: o onHit dos golpes (agarrar, engolir, prender) põe o rival em y = 0 como no chão
if (typeof combatStep === 'function') {
  const pltBaseCombat = combatStep;
  combatStep = function (M) {
    const S = M.pltS;
    if (!S || S.cine || pltFrameB !== 0) return pltBaseCombat(M);
    const [A, B] = M.fighters;
    const i = pltLocalOf(M, A);
    if (i < 0 || pltLocalOf(M, B) !== i) return pltBaseCombat(M);
    const b = S.list[i].y;
    S.local[0] = S.local[1] = i; S.localO = 1;
    try {
      pltFrameRun(M, [A, B], b, () => pltBaseCombat(M));
    } finally {
      S.local[0] = S.local[1] = -1; S.localO = 0;
      for (const F of [A, B]) S.under[F.slot] = F.pltG === b ? i : -1;
    }
  };
}

function pltEventsUp(M, ev0, b) {
  for (let k = ev0; k < M.events.length; k++) {
    const e = M.events[k];
    if (typeof e.y === 'number') e.y += b;
    if (typeof e.py === 'number') e.py += b;
    if (typeof e.ey === 'number') e.ey += b;
  }
}

// ---------- passo da partida ----------
function pltStep(M) {
  const S = M.pltS;
  if (!S) return;
  pltProps(M);
  if (S.cine && !M.cine) S.cine = 0;
}

// entra no começo de cada round e no fim de cada quadro, depois das cordas (src/engine/cordas.js); sem a chave Regras
// de palco (ou sem o fixos.js no pacote) nada daqui roda
if (typeof fixturesInit === 'function') {
  const pltBaseInit = fixturesInit;
  fixturesInit = function (M) { pltBaseInit(M); pltInit(M); };
}
if (typeof fixturesStep === 'function') {
  const pltBaseStep = fixturesStep;
  fixturesStep = function (M) { pltBaseStep(M); pltStep(M); };
}

// ---------- poses: pendurado na beirada (mãos no topo, à frente) e subindo ----------
Object.assign(POSES, {
  pltHang: { rot: 0, hip: [-4, -88], ln: 4, hd: -6, hF: [14, -62], hB: [6, -63], fF: [10, -6], fB: [-2, -2], kF: -1, kB: -1, sF: 1, sB: 1 },
  pltPull: { rot: 0, hip: [-6, -104], ln: 22, hd: 4, hF: [18, -30], hB: [10, -26], fF: [14, -40], fB: [-6, -10] },
  pltKnee: { rot: 0, hip: [-2, -60], ln: 26, hd: 2, hF: [30, 10], hB: [12, 24], fF: [26, -2], fB: [-24, 0] },
});
Object.assign(GENERIC_ANIMS, {
  pltHang: { k: [[0, { p: 'pltHang', sq: 0.92 }], [5, { p: 'pltHang', sq: 1 }, 'o'], [40, { p: 'pltHang', fF: [12, -10], fB: [-6, -4] }, 'sine'], [80, 'pltHang', 'sine']], loop: true, len: 80, blend: 3 },
  pltClimb: { k: [[0, 'pltHang'], [7, 'pltPull', 'o'], [13, 'pltKnee', 'sine'], [18, 'ready', 'sine']], blend: 2 },
});
