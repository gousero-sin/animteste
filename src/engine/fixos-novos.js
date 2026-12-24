// Elementos fixos novos (simulação pura e determinística, prefixo `fxn`), no molde dos nove de src/engine/fixos.js:
// para-raios e vento (Tempestade), canhão (Convés), portal (Abismo, Acreção), espelho/cristal que reflete projétil
// (Lux, Santuário, Abismo), areia movediça (Necrópole), gravidade baixa (Lunar, Acreção), gelo (Templo), esteira
// (Fundição), alavanca (Fundição, Lux, Quebra-Mar) e a comporta que a alavanca do Quebra-Mar abre.
// As zonas ficam em src/palco/fixos-novos.js (fxnZonas), à parte das fichas do Bastidor, para não registrar de novo um
// cenário que já tem ficha. Só rodam com opts.fixtures (chave Regras de palco), como os nove de antes. As regras de
// sempre: aviso antes de qualquer perigo, dano pequeno e fixo com piso de 1 de vida (fixHurt), nada mexe em quem está
// em combo, agarrado ou em cinemática (FIX_SKIP), igual para os dois lados, sem sorteio.
// Estado em M.fixS.list: só números e textos. As funções de src/engine/fixos.js só são lidas na hora da chamada, então
// este arquivo carrega sem erro mesmo sem ele (o teste de impressão digital tira o fixos.js do pacote).
// Ver docs/COMBOS.md §4j e docs/cenarios-update/mapa-dinamicas.md §2.4.
'use strict';

// para-raios: ciclo fixo com aviso longo; o raio cai na haste e acerta quem está a até `r`, e quem segura metal a até `pull`
const FXN_RAIO = { first: 600, every: 720, warn: 100, r: 150, pull: 480, dmg: 10, blockDmg: 5, launch: -460, push: 170, stun: 30 };
// vento: rajada em ciclo, um lado de cada vez (alterna, então é igual para os dois); rampa de entrada e saída
const FXN_VENTO = { first: 420, every: 600, warn: 80, gust: 150, ramp: 20, ground: 150, air: 270, proj: 150, prop: 420, slide: 50 };
// canhão: golpe forte, item ou projétil acende o pavio; a bala corre na horizontal e acerta quem estiver na linha
const FXN_CANHAO = { w: 120, h: 130, fuse: 40, speed: 1100, y: -70, reach: 36, top: -110, dmg: 16, launch: -520, push: 520, stun: 30, reload: 900, muzzle: 70 };
// portal: só puxa quem entra rápido (corrida, avanço, pulo); sai do outro com a mesma velocidade e o mesmo sentido
const FXN_PORTAL = { cd: 45, fast: 330, out: 8, sep: 40 };
// espelho/cristal: devolve o projétil (que passa a ser de quem estava do outro lado) e racha no terceiro
const FXN_ESPELHO = { h: 260, hits: 3, rearm: 1500 };
// areia movediça: parado afunda; quanto mais fundo, mais devagar anda; pular sai
const FXN_AREIA = { slow: 0.6, deep: 0.3, sinkT: 90, walkSink: 0.25, still: 0.5 };
// passo maior que isto num quadro é salto de posição (teleporte de golpe, portal, começo de round): não é andar
const FXN_JUMP_DX = 40;
// gravidade baixa: no ar dentro da faixa a gravidade cai para `k` (malabarismo não: quem está em combo não é tocado)
const FXN_GRAV = { k: 0.5 };
// gelo: andar, correr e frear deslizam (a velocidade de verdade vai atrás da pedida aos poucos)
const FXN_GELO = { grip: 0.07 };
// esteira: leva quem está em cima; golpe no motor inverte o sentido
const FXN_ESTEIRA = { speed: 120, motorW: 60, motorH: 130, cd: 90 };
// alavanca: golpe vira a alavanca e age nos elementos do tipo `target` do cenário
const FXN_ALAVANCA = { w: 48, h: 150, cd: 120 };
// comporta: aberta pela alavanca, avisa e solta um jato de água no chão (uma vez por abertura)
const FXN_COMPORTA = { warn: 54, erupt: 36, dmg: 10, launch: -760, stun: 24 };

const FXN_TYPES = new Set(['raio', 'vento', 'canhao', 'portal', 'espelho', 'areia', 'gravidade', 'gelo', 'esteira', 'alavanca', 'comporta']);
// estados em que o gelo e a areia mexem no passo (golpes de avanço ficam como são)
const FXN_SLIDE_ST = new Set(['idle', 'walk', 'run', 'brake', 'land', 'block', 'dash', 'backdash']);
const FXN_GRAV_ST = new Set(['air', 'airRecover', 'attack']);
// zonas extras por cenário (src/palco/fixos-novos.js); validadas pelo palZone do Bastidor quando ele está carregado
const FXN_ZONES = {};

function fxnZonas(id, zones) {
  const list = (zones || []).map((z, i) => (typeof palZone === 'function' ? palZone(id, z, i) : Object.freeze({ ...z })));
  for (const z of list) {
    if (z.kind !== 'fixture' || !FXN_TYPES.has(z.type)) throw new Error(`fixos novos: cenário "${id}": zona com tipo "${z.type}" desconhecido`);
  }
  FXN_ZONES[id] = Object.freeze([...(FXN_ZONES[id] || []), ...list]);
  return FXN_ZONES[id];
}

function fxnExtraZones(id) { return FXN_ZONES[id] || []; }

function fxnNum(z, k, d) { return typeof z[k] === 'number' ? z[k] : d; }

function fxnMake(z, type, base) {
  // px: x de cada lutador no fim do quadro anterior (o passo medido); `ready` 0 = o primeiro quadro só anota
  const px = [0, 0];
  if (type === 'raio') return { ...base, st: 0, next: fxnNum(z, 'first', FXN_RAIO.first), every: fxnNum(z, 'every', FXN_RAIO.every), warn: FXN_RAIO.warn,
    r: fxnNum(z, 'r', FXN_RAIO.r), pull: fxnNum(z, 'pull', FXN_RAIO.pull), flash: 0 };
  if (type === 'vento') return { ...base, st: 0, next: fxnNum(z, 'first', FXN_VENTO.first), every: fxnNum(z, 'every', FXN_VENTO.every), warn: FXN_VENTO.warn,
    gust: FXN_VENTO.gust, dir: z.dir === 1 ? 1 : -1, cur: 0, k: 0, at: fxnNum(z, 'at', (z.x0 + z.x1) / 2) };
  if (type === 'canhao') return { ...base, st: 0, fuse: 0, dir: z.dir === 1 || z.dir === -1 ? z.dir : (base.cx > 0 ? -1 : 1), by: -1, bx: 0, hit: [0, 0] };
  if (type === 'portal') return { ...base, pair: String(z.pair || ''), to: -1, cd: [0, 0], px, ready: 0 };
  if (type === 'espelho') return { ...base, st: 0, cracks: 0, need: fxnNum(z, 'hits', FXN_ESPELHO.hits), h: fxnNum(z, 'h', FXN_ESPELHO.h), dis: 0 };
  if (type === 'areia') return { ...base, sink: [0, 0], px, deep: [0, 0], ready: 0 };
  if (type === 'gravidade') return { ...base, k: fxnNum(z, 'k', FXN_GRAV.k), inside: [0, 0] };
  if (type === 'gelo') return { ...base, grip: fxnNum(z, 'grip', FXN_GELO.grip), sv: [0, 0], on: [0, 0], px, ready: 0 };
  if (type === 'esteira') {
    const dir = z.dir === 1 ? 1 : -1;
    const mx = typeof z.motor === 'number' ? z.motor : (dir < 0 ? z.x1 + FXN_ESTEIRA.motorW / 2 : z.x0 - FXN_ESTEIRA.motorW / 2);
    return { ...base, dir, mx, wait: 0, run: 0 };
  }
  if (type === 'alavanca') return { ...base, target: String(z.target || ''), on: 0, wait: 0 };
  if (type === 'comporta') return { ...base, st: 0, hit: [0, 0], dmg: fxnNum(z, 'dmg', FXN_COMPORTA.dmg), launch: FXN_COMPORTA.launch, stun: FXN_COMPORTA.stun };
  return null;
}

// liga as duas bocas de cada portal (mesmo `pair`) pelo índice na lista
function fxnLink(list) {
  list.forEach((f, i) => {
    if (f.type !== 'portal') return;
    const j = list.findIndex((g, k) => k !== i && g.type === 'portal' && g.pair === f.pair);
    f.to = j;
  });
}

function fxnLim() { return ARENA.half - ARENA.wallPad; }
function fxnFree(F) { return F.hp > 0 && !FIX_SKIP.has(F.st); }
function fxnGround(F) { return F.y >= -1; }
function fxnIn(f, x) { return x >= f.x0 && x <= f.x1; }

// quem bateu na caixa neste quadro (golpe ativo, item arremessado ou projétil), com a força: [slot, forte] ou null
function fxnStruck(M, box, strongOnly) {
  for (const A of M.fighters) {
    if (A.st !== 'attack') continue;
    const mv = moveOf(A);
    if (!mv || !mv.hits) continue;
    for (const h of mv.hits) {
      const k = A.mf - h.f;
      if (k < 0 || k >= h.n) continue;
      if (strongOnly && !(h.big || (h.stop || 0) >= 7 || (h.dmg || 0) >= 14)) continue;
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

// projétil simples (anda em linha reta pelo vx): os únicos que o portal, o espelho e o vento mexem
function fxnPlainProj(P) {
  if (P.dead || P.hold) return false;
  const def = projDef(P);
  return !!def && !def.step && !def.solid && !def.noReflect;
}

// ---------- para-raios: aviso longo, o raio cai na haste; perto leva choque, e o metal na mão atrai de mais longe ----------
function fxnHoldsMetal(M, F) {
  return (M.props || []).some(pr => !pr.dead && pr.heldBy === F.slot && pr.metal);
}

function fxnRaioStep(M, f) {
  f.t++;
  if (f.flash > 0) f.flash--;
  if (f.t === f.next - f.warn) { f.st = 1; M.events.push({ type: 'fixBoltWarn', slot: 0, look: f.look, x: f.cx, y: 0, x0: f.cx - f.r, x1: f.cx + f.r, warn: f.warn }); }
  if (f.t < f.next) return;
  f.st = 0; f.n++; f.flash = 18;
  f.next = f.t + f.every;
  let hits = 0;
  for (const F of M.fighters) {
    const near = Math.abs(F.x - f.cx) <= f.r;
    const metal = !near && Math.abs(F.x - f.cx) <= f.pull && fxnHoldsMetal(M, F);
    if (!near && !metal) continue;
    const r = fixReach(F);
    if (!r) continue;
    const dir = sgn(F.x - f.cx) || (F.slot === 0 ? -1 : 1);
    if (r === 2) {
      const dmg = fixHurt(F, FXN_RAIO.dmg);
      fixLaunch(F, dir * FXN_RAIO.push, FXN_RAIO.launch, FXN_RAIO.stun);
      M.events.push({ type: 'fixShock', slot: F.slot, look: f.look, x: F.x, y: F.y, dmg, metal: metal ? 1 : 0, rx: f.cx });
    } else {
      const dmg = fixHurt(F, FXN_RAIO.blockDmg);
      F.x = clamp(F.x + dir * 60, -fxnLim(), fxnLim());
      M.events.push({ type: 'fixShock', slot: F.slot, look: f.look, x: F.x, y: F.y, dmg, block: true, metal: metal ? 1 : 0, rx: f.cx });
    }
    hits++;
  }
  M.events.push({ type: 'fixBolt', slot: 0, look: f.look, x: f.cx, y: 0, hits });
}

// ---------- vento: rajada em ciclo, alternando o lado; empurra lutadores soltos, projéteis e props ----------
function fxnVentoStep(M, f) {
  f.t++;
  if (f.st === 0) {
    if (f.t === f.next - f.warn) {
      f.cur = f.n % 2 ? -f.dir : f.dir;
      M.events.push({ type: 'fixGustWarn', slot: 0, look: f.look, x: f.at, y: 0, dir: f.cur, warn: f.warn });
    }
    if (f.t < f.next) return;
    f.st = 1; f.n++;
    f.next = f.t + f.every;
    M.events.push({ type: 'fixGust', slot: 0, look: f.look, x: f.at, y: 0, dir: f.cur, dur: f.gust });
  }
  const age = f.t - (f.next - f.every);
  if (age >= f.gust) {
    f.st = 0; f.k = 0;
    M.events.push({ type: 'fixGustEnd', slot: 0, look: f.look, x: f.at, y: 0, dir: f.cur });
    return;
  }
  // rampa: entra e sai devagar (mais legível e sem tranco)
  const R = FXN_VENTO.ramp;
  f.k = Math.min(1, (age + 1) / R, (f.gust - age) / R);
  const dir = f.cur, lim = fxnLim();
  for (const F of M.fighters) {
    if (!fxnFree(F) || !fxnIn(f, F.x)) continue;
    const v = fxnGround(F) ? FXN_VENTO.ground * (F.st === 'block' || F.st === 'blockstun' ? 0.5 : 1) : FXN_VENTO.air;
    F.x = clamp(F.x + dir * v * f.k * DT, -lim, lim);
  }
  for (const P of M.projectiles || []) {
    if (!fxnPlainProj(P) || !fxnIn(f, P.x)) continue;
    P.x += dir * FXN_VENTO.proj * f.k * DT;
  }
  const plim = lim - 24;
  for (const pr of M.props || []) {
    if (pr.dead || pr.heldBy >= 0 || !fxnIn(f, pr.x)) continue;
    if (pr.y < -1 || pr.thrownBy >= 0) pr.vx += dir * FXN_VENTO.prop * f.k * DT / (pr.mass || 1);
    else pr.x = clamp(pr.x + dir * FXN_VENTO.slide * f.k * DT / (pr.mass || 1), -plim, plim);
  }
}

// ---------- canhão: pavio, tiro e recarga; a bala acende o barril que estiver no caminho ----------
function fxnCanhaoBox(f) { return [f.cx - FXN_CANHAO.w / 2, -FXN_CANHAO.h, FXN_CANHAO.w, FXN_CANHAO.h]; }

function fxnCanhaoStep(M, f) {
  if (f.st === 0) {
    const by = fxnStruck(M, fxnCanhaoBox(f), true);
    if (by === -2) return;
    f.st = 1; f.fuse = FXN_CANHAO.fuse; f.by = by;
    M.events.push({ type: 'fixCannonLit', slot: Math.max(0, by), look: f.look, x: f.cx, y: -FXN_CANHAO.h * 0.7, fuse: f.fuse, dir: f.dir });
    return;
  }
  if (f.st === 1) {
    if (--f.fuse > 0) return;
    f.st = 2; f.n++; f.t = 0; f.hit[0] = 0; f.hit[1] = 0;
    f.bx = f.cx + f.dir * FXN_CANHAO.muzzle;
    M.events.push({ type: 'fixCannonFire', slot: Math.max(0, f.by), look: f.look, x: f.bx, y: FXN_CANHAO.y, dir: f.dir });
    return;
  }
  if (f.st === 2) {
    f.t++;
    f.bx += f.dir * FXN_CANHAO.speed * DT;
    for (const F of M.fighters) {
      if (f.hit[F.slot] || Math.abs(F.x - f.bx) > FXN_CANHAO.reach || F.y < FXN_CANHAO.top) continue;
      const r = fixReach(F);
      if (!r) continue;
      f.hit[F.slot] = 1;
      if (r === 2) {
        const dmg = fixHurt(F, FXN_CANHAO.dmg);
        fixLaunch(F, f.dir * FXN_CANHAO.push, FXN_CANHAO.launch, FXN_CANHAO.stun);
        M.events.push({ type: 'fixCannonHit', slot: F.slot, look: f.look, x: F.x, y: FXN_CANHAO.y, dmg, dir: f.dir });
      } else {
        F.x = clamp(F.x + f.dir * 90, -fxnLim(), fxnLim());
        M.events.push({ type: 'fixCannonHit', slot: F.slot, look: f.look, x: F.x, y: FXN_CANHAO.y, dmg: 0, block: true, dir: f.dir });
      }
    }
    // barril aceso pela bala (o do Convés fica do outro lado do convés)
    for (const b of M.fixS.list) {
      if (b.type !== 'barril' || b.st !== 0 || Math.abs(b.cx - f.bx) > 30) continue;
      b.st = 1; b.fuse = FIX_BARRIL.fuse; b.by = f.by;
      M.events.push({ type: 'fixFuse', slot: Math.max(0, f.by), look: b.look, x: b.cx, y: -FIX_BARRIL.h * 0.6, fuse: b.fuse });
    }
    if (Math.abs(f.bx) < ARENA.half) return;
    f.st = 3; f.t = 0;
    M.events.push({ type: 'fixCannonSplash', slot: 0, look: f.look, x: sgn(f.bx) * ARENA.half, y: FXN_CANHAO.y, dir: f.dir });
    return;
  }
  if (++f.t >= FXN_CANHAO.reload) {
    f.st = 0; f.t = 0; f.by = -1;
    M.events.push({ type: 'fixCannonReady', slot: 0, look: f.look, x: f.cx, y: 0 });
  }
}

// ---------- portal: quem entra rápido sai do outro, com a mesma velocidade; projéteis e itens também passam ----------
function fxnPortalStep(M, f) {
  const o = M.fixS.list[f.to];
  if (!o) return;
  const lim = fxnLim();
  for (const F of M.fighters) {
    const s = F.slot, x0 = f.px[s];
    f.px[s] = F.x;
    if (f.cd[s] > 0) { f.cd[s]--; continue; }
    if (!fxnFree(F) || F.st === 'blockstun' || !fxnIn(f, F.x) || fxnIn(f, x0)) continue;
    const dx = F.x - x0;
    if (Math.abs(dx) < FXN_PORTAL.fast * DT) continue;
    const dir = sgn(dx);
    const nx = clamp(dir > 0 ? o.x1 + FXN_PORTAL.out : o.x0 - FXN_PORTAL.out, -lim, lim);
    // a saída não pode passar da distância máxima entre os dois (resolvePush puxaria de volta)
    const O = M.fighters[1 - s];
    if (Math.abs(nx - O.x) > ARENA.maxSep - FXN_PORTAL.sep) continue;
    F.x = nx; f.px[s] = nx;
    f.cd[s] = FXN_PORTAL.cd; o.cd[s] = FXN_PORTAL.cd; o.px[s] = nx;
    f.n++;
    M.events.push({ type: 'fixPortal', slot: s, look: f.look, x: x0 + dx, y: F.y, tx: nx, dir, what: 'body' });
  }
  for (const P of M.projectiles || []) {
    if (!fxnPlainProj(P) || P.fxnPort || !fxnIn(f, P.x) || !P.vx) continue;
    const dir = sgn(P.vx);
    const from = P.x;
    P.x = dir > 0 ? o.x1 + FXN_PORTAL.out : o.x0 - FXN_PORTAL.out;
    P.fxnPort = 1;
    M.events.push({ type: 'fixPortal', slot: P.owner, look: f.look, x: from, y: P.y, tx: P.x, dir, what: 'proj' });
  }
  for (const pr of M.props || []) {
    if (pr.dead || pr.heldBy >= 0 || pr.thrownBy < 0 || pr.fxnPort || !fxnIn(f, pr.x) || !pr.vx) continue;
    const dir = sgn(pr.vx);
    const from = pr.x;
    pr.x = clamp(dir > 0 ? o.x1 + FXN_PORTAL.out : o.x0 - FXN_PORTAL.out, -lim + 24, lim - 24);
    pr.fxnPort = 1;
    M.events.push({ type: 'fixPortal', slot: pr.thrownBy, look: f.look, x: from, y: pr.y, tx: pr.x, dir, what: 'prop' });
  }
}

// ---------- espelho / cristal: devolve projétil e item arremessado; racha e quebra no terceiro, volta depois ----------
function fxnEspelhoStep(M, f) {
  if (f.st === 1) {
    if (++f.t >= FXN_ESPELHO.rearm) {
      f.st = 0; f.cracks = 0; f.t = 0;
      M.events.push({ type: 'fixMirrorMend', slot: 0, look: f.look, x: f.cx, y: -f.h / 2 });
    }
    return;
  }
  if (f.dis) return;
  const top = -f.h;
  const crossed = (x, vx) => { const x0 = x - vx * DT; return (x0 - f.cx) * (x - f.cx) <= 0 && x0 !== f.cx; };
  for (const P of M.projectiles || []) {
    if (!fxnPlainProj(P) || !P.vx || P.y < top || P.y > 10 || !crossed(P.x, P.vx)) continue;
    const from = sgn(P.vx);
    P.x = f.cx - from * 8;
    P.vx = -P.vx; P.face = -P.face; P.t = Math.min(P.t, 8);
    P.owner = 1 - P.owner;
    fxnCrack(M, f, P.owner, P.y);
    if (f.st === 1) return;
  }
  for (const pr of M.props || []) {
    if (pr.dead || pr.heldBy >= 0 || pr.thrownBy < 0 || !pr.vx || pr.y < top || !crossed(pr.x, pr.vx)) continue;
    const from = sgn(pr.vx);
    pr.x = f.cx - from * (pr.w / 2 + 6);
    pr.vx = -pr.vx * 0.85;
    pr.thrownBy = 1 - pr.thrownBy;
    fxnCrack(M, f, pr.thrownBy, pr.y - pr.h / 2);
    if (f.st === 1) return;
  }
}

function fxnCrack(M, f, slot, y) {
  f.cracks++; f.n++;
  M.events.push({ type: 'fixMirror', slot: Math.max(0, slot), look: f.look, x: f.cx, y, cracks: f.cracks, need: f.need });
  if (f.cracks < f.need) return;
  f.st = 1; f.t = 0;
  M.events.push({ type: 'fixMirrorBreak', slot: Math.max(0, slot), look: f.look, x: f.cx, y: -f.h / 2 });
}

// ---------- areia movediça: parado afunda, andando afunda devagar; o passo encurta com a profundidade; pular sai ----------
function fxnAreiaStep(M, f) {
  for (const F of M.fighters) {
    const s = F.slot, x0 = f.px[s];
    const inside = fxnIn(f, F.x) && F.hp > 0;
    if (!inside || !fxnGround(F) || FIX_SKIP.has(F.st)) {
      // pulou (ou foi lançado) de dentro: sai da areia
      if (f.sink[s] > 0.3 && inside && !fxnGround(F)) M.events.push({ type: 'fixSandOut', slot: s, look: f.look, x: F.x, y: 0, sink: f.sink[s] });
      if (!inside || !fxnGround(F)) { f.sink[s] = 0; f.deep[s] = 0; }
      f.px[s] = F.x;
      continue;
    }
    const dx = F.x - x0;
    if (Math.abs(dx) > FXN_JUMP_DX) { f.px[s] = F.x; continue; }
    const moving = Math.abs(dx) > FXN_AREIA.still;
    if (moving && FXN_SLIDE_ST.has(F.st)) {
      const k = FXN_AREIA.slow - (FXN_AREIA.slow - FXN_AREIA.deep) * f.sink[s];
      F.x = x0 + dx * k;
    }
    f.sink[s] = Math.min(1, f.sink[s] + (moving ? FXN_AREIA.walkSink : 1) / FXN_AREIA.sinkT);
    if (f.sink[s] >= 0.5 && !f.deep[s]) { f.deep[s] = 1; M.events.push({ type: 'fixSandSink', slot: s, look: f.look, x: F.x, y: 0 }); }
    f.px[s] = F.x;
  }
}

// ---------- gravidade baixa: no ar dentro da faixa a gravidade cai (lutadores soltos e props) ----------
function fxnGravidadeStep(M, f) {
  for (const F of M.fighters) {
    const s = F.slot;
    const on = F.y < -1 && fxnIn(f, F.x) && fxnFree(F) && FXN_GRAV_ST.has(F.st) && F.anim !== 'glide';
    if (on && !f.inside[s]) M.events.push({ type: 'fixFloat', slot: s, look: f.look, x: F.x, y: F.y });
    f.inside[s] = on ? 1 : 0;
    if (!on) continue;
    const g = statsOf(F).gravity * (F.grav || 1);
    F.vy -= g * (1 - f.k) * DT;
  }
  for (const pr of M.props || []) {
    if (pr.dead || pr.heldBy >= 0 || pr.y >= -1 || !fxnIn(f, pr.x)) continue;
    pr.vy -= PRP_GRAV * (1 - f.k) * DT;
  }
}

// ---------- gelo: andar, correr, frear e defender deslizam (a velocidade real persegue a pedida aos poucos) ----------
function fxnGeloStep(M, f) {
  const lim = fxnLim();
  for (const F of M.fighters) {
    const s = F.slot, x0 = f.px[s];
    const on = fxnIn(f, F.x) && fxnGround(F) && fxnFree(F) && FXN_SLIDE_ST.has(F.st);
    if (!on) { f.on[s] = 0; f.sv[s] = 0; f.px[s] = F.x; continue; }
    const v = (F.x - x0) / DT;
    if (!f.on[s] || Math.abs(F.x - x0) > FXN_JUMP_DX) { f.on[s] = 1; f.sv[s] = Math.abs(F.x - x0) > FXN_JUMP_DX ? 0 : v; f.px[s] = F.x; continue; }
    f.sv[s] += (v - f.sv[s]) * f.grip;
    F.x = clamp(x0 + f.sv[s] * DT, -lim, lim);
    if (Math.abs(F.x) >= lim) f.sv[s] = 0;
    f.px[s] = F.x;
  }
}

// ---------- esteira: leva quem está em cima (e os props no chão); golpe no motor inverte ----------
function fxnEsteiraStep(M, f) {
  if (f.wait > 0) f.wait--;
  else {
    const W = FXN_ESTEIRA.motorW;
    const by = fxnStruck(M, [f.mx - W / 2, -FXN_ESTEIRA.motorH, W, FXN_ESTEIRA.motorH], false);
    if (by !== -2) {
      f.dir = -f.dir; f.wait = FXN_ESTEIRA.cd; f.n++;
      M.events.push({ type: 'fixBeltFlip', slot: Math.max(0, by), look: f.look, x: f.mx, y: -FXN_ESTEIRA.motorH / 2, dir: f.dir });
    }
  }
  f.run++;
  const lim = fxnLim(), v = f.dir * FXN_ESTEIRA.speed * DT;
  for (const F of M.fighters) {
    if (!fxnFree(F) || !fxnGround(F) || !fxnIn(f, F.x)) continue;
    F.x = clamp(F.x + v, -lim, lim);
  }
  for (const pr of M.props || []) {
    if (pr.dead || pr.heldBy >= 0 || pr.thrownBy >= 0 || pr.y < -1 || !fxnIn(f, pr.x)) continue;
    pr.x = clamp(pr.x + v, -lim + 24, lim - 24);
  }
}

// ---------- alavanca: golpe vira a alavanca; o efeito depende do alvo (vapor, lustre, comporta, espelho) ----------
function fxnAlavancaStep(M, f) {
  if (f.wait > 0) { f.wait--; return; }
  const by = fxnStruck(M, [f.cx - FXN_ALAVANCA.w / 2, -FXN_ALAVANCA.h, FXN_ALAVANCA.w, FXN_ALAVANCA.h], false);
  if (by === -2) return;
  f.on = f.on ? 0 : 1; f.wait = FXN_ALAVANCA.cd; f.n++;
  let acts = 0;
  for (const g of M.fixS.list) {
    if (g === f || g.type !== f.target) continue;
    if (g.type === 'geiser' || g.type === 'espelho') { g.dis = g.dis ? 0 : 1; acts++; }
    else if (g.type === 'lustre' && g.st === 0) { g.st = 1; g.vy = 0; acts++; M.events.push({ type: 'fixDrop', slot: Math.max(0, by), look: g.look, x: g.cx, y: g.y }); }
    else if (g.type === 'comporta' && g.st === 0) { g.st = 1; g.t = 0; acts++; M.events.push({ type: 'fixGateWarn', slot: Math.max(0, by), look: g.look, x: g.cx, y: 0, x0: g.x0, x1: g.x1, warn: FXN_COMPORTA.warn }); }
  }
  M.events.push({ type: 'fixLever', slot: Math.max(0, by), look: f.look, x: f.cx, y: -FXN_ALAVANCA.h / 2, on: f.on, target: f.target, acts });
}

// ---------- comporta: aberta pela alavanca; aviso, jato e fecha ----------
function fxnComportaStep(M, f) {
  if (f.st === 0) return;
  f.t++;
  if (f.st === 1) {
    if (f.t < FXN_COMPORTA.warn) return;
    f.st = 2; f.t = 0; f.n++; f.hit[0] = 0; f.hit[1] = 0;
    M.events.push({ type: 'fixGateBlast', slot: 0, look: f.look, x: f.cx, y: 0, x0: f.x0, x1: f.x1 });
  }
  if (f.st === 2) {
    for (const F of M.fighters) {
      if (f.hit[F.slot] || !fxnIn(f, F.x) || F.y < -60) continue;
      f.hit[F.slot] = 1;
      const r = fixReach(F);
      if (r === 2) {
        const dmg = fixHurt(F, f.dmg);
        fixLaunch(F, sgn(F.x - f.cx || 1) * 120, f.launch, f.stun);
        M.events.push({ type: 'fixGateHit', slot: F.slot, look: f.look, x: F.x, y: F.y, dmg });
      } else if (r === 1) {
        const dir = sgn(F.x - f.cx) || 1;
        F.x = clamp(dir > 0 ? f.x1 + 30 : f.x0 - 30, -fxnLim(), fxnLim());
        M.events.push({ type: 'fixGateHit', slot: F.slot, look: f.look, x: F.x, y: F.y, dmg: 0, block: true });
      }
    }
    if (f.t >= FXN_COMPORTA.erupt) { f.st = 0; f.t = 0; M.events.push({ type: 'fixGateShut', slot: 0, look: f.look, x: f.cx, y: 0 }); }
  }
}

function fxnStep(M, f) {
  if (f.ready === 0) { f.ready = 1; for (const F of M.fighters) f.px[F.slot] = F.x; return; }
  if (f.type === 'raio') fxnRaioStep(M, f);
  else if (f.type === 'vento') fxnVentoStep(M, f);
  else if (f.type === 'canhao') fxnCanhaoStep(M, f);
  else if (f.type === 'portal') fxnPortalStep(M, f);
  else if (f.type === 'espelho') fxnEspelhoStep(M, f);
  else if (f.type === 'areia') fxnAreiaStep(M, f);
  else if (f.type === 'gravidade') fxnGravidadeStep(M, f);
  else if (f.type === 'gelo') fxnGeloStep(M, f);
  else if (f.type === 'esteira') fxnEsteiraStep(M, f);
  else if (f.type === 'alavanca') fxnAlavancaStep(M, f);
  else if (f.type === 'comporta') fxnComportaStep(M, f);
}

// ---------- para a IA (níveis 6 a 9) ----------
// perigo de um elemento novo para F: { x0, x1, wait, type, jump?, key? } ou null (o fixturesHint escolhe o mais perto)
function fxnHint(M, F, f) {
  if (f.type === 'raio') {
    const wait = f.next - f.t;
    if (wait > f.warn) return null;
    const r = fxnHoldsMetal(M, F) ? f.pull : f.r;
    return { x0: f.cx - r - 30, x1: f.cx + r + 30, wait, type: f.type };
  }
  if (f.type === 'canhao' && (f.st === 1 || f.st === 2)) {
    const bx = f.st === 1 ? f.cx + f.dir * FXN_CANHAO.muzzle : f.bx;
    if ((F.x - bx) * f.dir < -FXN_CANHAO.reach) return null;
    const wait = (f.st === 1 ? f.fuse : 0) + Math.round(Math.max(0, Math.abs(F.x - bx) - FXN_CANHAO.reach) / FXN_CANHAO.speed * 60);
    return { x0: Math.min(bx, f.dir * ARENA.half), x1: Math.max(bx, f.dir * ARENA.half), wait, type: f.type, jump: true, key: 'c' + (f.st === 1 ? f.n + 1 : f.n) };
  }
  if (f.type === 'comporta' && f.st > 0) return { x0: f.x0, x1: f.x1, wait: f.st === 1 ? FXN_COMPORTA.warn - f.t : 0, type: f.type };
  // areia: fundo demais, sai pelo lado mais perto (a decisão vale enquanto ela estiver na mesma areia)
  if (f.type === 'areia' && f.sink[F.slot] > 0.35) return { x0: f.x0, x1: f.x1, wait: 0, type: f.type, key: 'a' + f.x0 };
  return null;
}

// para a IA: um elemento que ela pode usar agora contra o rival (canhão ou alavanca entre os dois, ela pertinho)
// → { key, x } ou null. Só lê o estado.
function fxnAiUse(M, F, O) {
  const S = M.fixS;
  if (!S) return null;
  for (const f of S.list) {
    const between = (f.cx - F.x) * (O.x - f.cx) > 0 && Math.abs(F.x - f.cx) < 95;
    if (!between) continue;
    if (f.type === 'canhao' && f.st === 0 && (O.x - f.cx) * f.dir > 80 && O.y > -60) return { key: 'c' + f.n, x: f.cx };
    if (f.type === 'alavanca' && f.wait === 0) {
      const t = S.list.find(g => g.type === f.target && fxnIn(g, O.x));
      if (t && ((t.type === 'lustre' && t.st === 0) || (t.type === 'comporta' && t.st === 0))) return { key: 'l' + f.n, x: f.cx };
    }
  }
  return null;
}
