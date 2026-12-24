// Elementos fixos do cenário (simulação pura e determinística, prefixo `fix`): lustre ou sino que cai quando a
// parede do lado dele leva quiques, barril que explode depois de acertado e gêiser que irrompe em ciclo com aviso.
// Vêm das zonas `fixture` do definePalco ({ kind: 'fixture', type: 'lustre'|'barril'|'geiser', x0, x1, ... }) e só
// rodam com opts.fixtures ligado (o jogo liga junto com a chave Regras de palco; os testes antigos não passam a
// opção, então a impressão digital deles não muda). Como as regras de palco: dano pequeno e fixo com piso de 1
// de vida (elemento fixo nunca nocauteia), e nunca mexe em quem está no meio de um combo, agarrado ou em cinemática.
// Os cenários do Bastidor declaram as zonas pelo nome (fogareiro, oleo, varal, gongo, vapor, cadinho, poca...):
// FIX_BY_NAME traduz para o tipo daqui, e `type` explícito na zona sempre vence.
// Estado em M.fixS: só números e textos (o replay copia M com structuredClone). Ver docs/COMBOS.md §4j.
'use strict';

const FIX_LUSTRE = { need: 2, h: 250, dmg: 40, stun: 34, launch: -520, rearm: 1500, low: -170 };
const FIX_BARRIL = { w: 54, h: 70, fuse: 42, r: 190, dmg: 34, push: 560, launch: -640, stun: 32, rearm: 1200 };
const FIX_GEISER = { first: 540, every: 720, warn: 96, erupt: 42, dmg: 16, launch: -1020, push: 260, stun: 26 };
const FIX_GRAV = 1950;
// brasa (fogareiro): quem cai derrubado em cima queima; liso (óleo, poça, telha solta): o golpe empurra mais longe
const FIX_BRASA = { dmg: 6, cd: 300 };
const FIX_LISO = { slip: 0.5, max: 0.9 };
// varal de lanternas: quem é lançado alto bate nelas; gongo: corpo arremessado ou golpe forte perto toca e empurra
const FIX_VARAL = { reach: -430, dmg: 4, cd: 240 };
const FIX_GONGO = { y: -200, r: 260, push: 8, cd: 240, near: 160, fly: 300 };
// cadinho pendurado: N golpes o tombam e o metal derrama numa poça que queima por um tempo (uma vez por round)
const FIX_CADINHO = { hits: 2, y0: -470, y1: -170, gap: 24, pour: 180, spillL: 110, spillR: 30, dmg: 6, every: 45, launch: -420, push: 260, stun: 18 };
// fonte (barraca, mastro, colmo): golpe nela solta o item dela no chão, um de cada vez e com espera; pode passar
// em um do limite de props do cenário (PRP_MAX), porque é o jogador que pede
const FIX_FONTE = { h: 220, cd: 600, extra: 1 };
const FIX_BY_NAME = { fogareiro: 'brasa', oleo: 'liso', poca: 'liso', telhasSoltas: 'liso', varal: 'varal', gongo: 'gongo', vapor: 'geiser', cadinho: 'cadinho',
  barraca: 'fonte', mastro: 'fonte', colmo: 'fonte' };
// no meio de um combo ou numa punição o elemento fixo não mexe no lutador (o mesmo critério das ondas)
const FIX_SKIP = new Set(['hitstun', 'juggle', 'frozen', 'thaw', 'gbreak', 'parried', 'grabbed', 'cine', 'cineVictim', 'ko']);

function fixHurt(F, dmg) {
  if (F.hp <= 1) return 0;
  const n = Math.min(dmg, F.hp - 1);
  F.hp -= n;
  return n;
}

function fixLim() { return ARENA.half - ARENA.wallPad; }

// lança F para o alto (e para `dir`): sai do que estava fazendo e cai em malabarismo, sem quique de parede/chão
function fixLaunch(F, vx, vy, stun) {
  F.mv = null;
  F.vx = vx; F.vy = vy;
  F.y = Math.min(F.y, -2);
  F.wb = false; F.gb = false;
  go(F, 'juggle', 'airHit');
  F.stunT = Math.max(F.stunT || 0, stun);
}

// o que acontece quando o elemento alcança F: 0 nada, 1 defendeu, 2 acertou
function fixReach(F) {
  if (F.hp <= 0 || FIX_SKIP.has(F.st) || isInvulnerable(F)) return 0;
  return isBlocking(F) ? 1 : 2;
}

function fixNum(z, k, def) { return typeof z[k] === 'number' ? z[k] : def; }

function fixTypeOf(z) { return z.type || FIX_BY_NAME[z.name] || null; }

function fixMake(z) {
  const type = fixTypeOf(z);
  if (!type) return null;
  const cx = (z.x0 + z.x1) / 2;
  const base = { type, look: z.look || z.name || type, x0: z.x0, x1: z.x1, cx, t: 0, n: 0 };
  if (type === 'lustre') return { ...base, st: 0, shakes: 0, need: fixNum(z, 'need', FIX_LUSTRE.need), side: z.side === -1 || z.side === 1 ? z.side : (cx < 0 ? -1 : 1), y: -fixNum(z, 'h', FIX_LUSTRE.h), vy: 0, hangY: -fixNum(z, 'h', FIX_LUSTRE.h) };
  if (type === 'barril') return { ...base, st: 0, fuse: 0, by: -1 };
  if (type === 'geiser') {
    // com `period` (vapor da fundição) o ciclo segue o relógio da partida (M.frame), o mesmo que a vista do cenário
    // usa para o chiado e a coluna: aviso em [0, warn), sopro em [warn, warn + on) depois da defasagem `offset`
    const lift = fixNum(z, 'lift', 0);
    const own = { dmg: fixNum(z, 'dmg', FIX_GEISER.dmg), launch: lift ? -lift * 1.4 : FIX_GEISER.launch, stun: lift ? 20 : FIX_GEISER.stun };
    if (typeof z.period === 'number') return { ...base, ...own, clock: 1, st: 0, ph: 0, hit: [0, 0], every: z.period, off: fixNum(z, 'offset', 0),
      warn: fixNum(z, 'warn', FIX_GEISER.warn), erupt: fixNum(z, 'on', FIX_GEISER.erupt), next: 0 };
    return { ...base, ...own, st: 0, next: fixNum(z, 'first', FIX_GEISER.first), every: fixNum(z, 'every', FIX_GEISER.every), hit: [0, 0],
      warn: FIX_GEISER.warn, erupt: FIX_GEISER.erupt };
  }
  if (type === 'brasa') return { ...base, dmg: fixNum(z, 'dmg', FIX_BRASA.dmg), cd: fixNum(z, 'cd', FIX_BRASA.cd), wait: 0 };
  if (type === 'liso') {
    const slip = typeof z.slip === 'number' ? z.slip : typeof z.slide === 'number' ? z.slide / 100 : FIX_LISO.slip;
    return { ...base, slip: clamp(slip, 0, FIX_LISO.max) };
  }
  if (type === 'varal') return { ...base, reach: fixNum(z, 'reach', FIX_VARAL.reach), dmg: fixNum(z, 'dmg', FIX_VARAL.dmg), cd: FIX_VARAL.cd, wait: 0 };
  if (type === 'gongo') return { ...base, y: fixNum(z, 'y', FIX_GONGO.y), r: fixNum(z, 'radius', FIX_GONGO.r), push: fixNum(z, 'push', FIX_GONGO.push), cd: fixNum(z, 'cd', FIX_GONGO.cd), wait: 0 };
  if (type === 'cadinho') return { ...base, st: 0, hits: 0, need: fixNum(z, 'hits', FIX_CADINHO.hits), gap: 0, burn: [0, 0],
    px0: z.x0 - FIX_CADINHO.spillL, px1: z.x1 + FIX_CADINHO.spillR };
  if (type === 'fonte') return { ...base, kind: z.spawn || z.drop || '', wait: 0, pid: -1 };
  // os elementos novos (para-raios, vento, canhão, portal...) ficam em src/engine/fixos-novos.js
  if (typeof fxnMake === 'function') return fxnMake(z, type, base);
  return null;
}

function fixturesInit(M) {
  M.fixS = null;
  const o = M.opts || {};
  if (!o.fixtures || !o.stage || o.props === false || typeof palcoOf !== 'function') return;
  const P = palcoOf(o.stage);
  // zonas dos elementos novos (src/palco/fixos-novos.js): à parte da ficha, também em cenário sem ficha (Tempestade)
  const extra = typeof fxnExtraZones === 'function' ? fxnExtraZones(o.stage) : [];
  if (!P && !extra.length) return;
  const list = [...(P ? P.zones : []), ...extra].map(fixMake).filter(Boolean);
  if (typeof fxnLink === 'function') fxnLink(list);
  if (list.length) M.fixS = { list };
}

// ---------- lustre / sino: balança a cada quique na parede do lado dele e cai no N-ésimo ----------
function fixLustreStep(M, f) {
  if (f.st === 0) {
    for (const e of M.events) {
      if (e.type !== 'wallBounce' || (e.side < 0 ? -1 : 1) !== f.side) continue;
      f.shakes++;
      M.events.push({ type: 'fixShake', slot: e.slot, look: f.look, x: f.cx, y: f.y, shakes: f.shakes, need: f.need });
      if (f.shakes >= f.need) { f.st = 1; f.vy = 0; M.events.push({ type: 'fixDrop', slot: e.slot, look: f.look, x: f.cx, y: f.y }); break; }
    }
    return;
  }
  if (f.st === 1) {
    f.vy += FIX_GRAV * DT;
    f.y = Math.min(0, f.y + f.vy * DT);
    if (f.y < 0) return;
    f.st = 2; f.t = 0; f.n++;
    let hits = 0;
    for (const F of M.fighters) {
      if (F.x < f.x0 || F.x > f.x1 || F.y < FIX_LUSTRE.low) continue;
      const r = fixReach(F);
      if (r === 2) {
        const dmg = fixHurt(F, FIX_LUSTRE.dmg);
        fixLaunch(F, sgn(F.x - f.cx || 1) * 220, FIX_LUSTRE.launch, FIX_LUSTRE.stun);
        M.events.push({ type: 'fixCrushHit', slot: F.slot, look: f.look, x: F.x, y: F.y, dmg });
        hits++;
      } else if (r === 1) {
        F.x = clamp(F.x + sgn(F.x - f.cx || 1) * 60, -fixLim(), fixLim());
        M.events.push({ type: 'fixCrushHit', slot: F.slot, look: f.look, x: F.x, y: F.y, dmg: 0, block: true });
      }
    }
    M.events.push({ type: 'fixCrash', slot: 0, look: f.look, x: f.cx, y: 0, hits });
    return;
  }
  // caído: volta a ficar pendurado depois de um tempo (uma corda nova desce do alto)
  if (++f.t >= FIX_LUSTRE.rearm) {
    f.st = 0; f.shakes = 0; f.y = f.hangY; f.vy = 0; f.t = 0;
    M.events.push({ type: 'fixRearm', slot: 0, look: f.look, x: f.cx, y: f.y });
  }
}

// ---------- barril: golpe ativo ou item arremessado acende o pavio; explode e lança quem estiver perto ----------
function fixBarrilBox(f) { return [f.cx - FIX_BARRIL.w / 2, -FIX_BARRIL.h, FIX_BARRIL.w, FIX_BARRIL.h]; }

function fixBarrilStruck(M, f) {
  const box = fixBarrilBox(f);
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
    if (P.dead || P.x < box[0] || P.x > box[0] + box[2] || P.y < box[1] || P.y > 0) continue;
    return P.owner;
  }
  return -2;
}

function fixBarrilStep(M, f) {
  if (f.st === 0) {
    const by = fixBarrilStruck(M, f);
    if (by === -2) return;
    f.st = 1; f.fuse = FIX_BARRIL.fuse; f.by = by;
    M.events.push({ type: 'fixFuse', slot: Math.max(0, by), look: f.look, x: f.cx, y: -FIX_BARRIL.h * 0.6, fuse: f.fuse });
    return;
  }
  if (f.st === 1) {
    if (--f.fuse > 0) return;
    f.st = 2; f.t = 0; f.n++;
    let hits = 0;
    for (const F of M.fighters) {
      const d = Math.hypot(F.x - f.cx, (F.y - 60) * 0.7);
      if (d > FIX_BARRIL.r) continue;
      const dir = sgn(F.x - f.cx) || (F.slot === 0 ? -1 : 1);
      const r = fixReach(F);
      if (r === 2) {
        const dmg = fixHurt(F, FIX_BARRIL.dmg);
        fixLaunch(F, dir * FIX_BARRIL.push, FIX_BARRIL.launch, FIX_BARRIL.stun);
        M.events.push({ type: 'fixBlastHit', slot: F.slot, look: f.look, x: F.x, y: F.y, dmg });
        hits++;
      } else if (r === 1) {
        F.x = clamp(F.x + dir * 90, -fixLim(), fixLim());
        M.events.push({ type: 'fixBlastHit', slot: F.slot, look: f.look, x: F.x, y: F.y, dmg: 0, block: true });
      }
    }
    M.events.push({ type: 'fixBoom', slot: Math.max(0, f.by), look: f.look, x: f.cx, y: -FIX_BARRIL.h * 0.5, hits });
    return;
  }
  if (++f.t >= FIX_BARRIL.rearm) {
    f.st = 0; f.t = 0; f.by = -1;
    M.events.push({ type: 'fixRearm', slot: 0, look: f.look, x: f.cx, y: 0 });
  }
}

// ---------- gêiser: ciclo fixo com aviso; quem está no chão em cima dele é lançado ----------
// fase no relógio da partida: 0 quieto, 1 aviso, 2 sopro; `next` = quadros até o próximo sopro (para a IA)
function fixClockPhase(M, f) {
  if (M.frame < f.off) return [0, f.off + f.warn - M.frame];
  const t = (M.frame - f.off) % f.every;
  if (t < f.warn) return [1, f.warn - t];
  if (t < f.warn + f.erupt) return [2, 0];
  return [0, f.every - t + f.warn];
}

function fixGeiserClockStep(M, f) {
  // desligado pela alavanca (src/engine/fixos-novos.js): fica quieto; religado no meio do sopro, espera o próximo aviso
  if (f.dis) { f.st = 0; f.ph = -1; f.next = 1e6; return; }
  const [ph, wait] = fixClockPhase(M, f);
  if (f.ph === -1 && ph === 2) { f.st = 0; f.next = f.every; return; }
  f.next = wait;
  if (ph !== f.ph) {
    if (ph === 1) M.events.push({ type: 'fixWarn', slot: 0, look: f.look, x: f.cx, y: 0, x0: f.x0, x1: f.x1 });
    if (ph === 2) { f.n++; f.hit[0] = 0; f.hit[1] = 0; M.events.push({ type: 'fixErupt', slot: 0, look: f.look, x: f.cx, y: 0, x0: f.x0, x1: f.x1 }); }
    f.ph = ph;
  }
  f.st = ph === 2 ? 1 : 0;
  if (f.st === 1) fixGeiserBlast(M, f);
}

function fixGeiserBlast(M, f) {
  for (const F of M.fighters) {
    if (f.hit[F.slot] || F.x < f.x0 || F.x > f.x1 || F.y < -60) continue;
    f.hit[F.slot] = 1;
    const r = fixReach(F);
    if (r === 2) {
      const dmg = fixHurt(F, f.dmg);
      fixLaunch(F, sgn(F.x - f.cx || 1) * 120, f.launch, f.stun);
      M.events.push({ type: 'fixGeyserHit', slot: F.slot, look: f.look, x: F.x, y: F.y, dmg });
    } else if (r === 1) {
      // quem defende é empurrado para fora da coluna
      const dir = sgn(F.x - f.cx) || 1;
      F.x = clamp(dir > 0 ? f.x1 + 30 : f.x0 - 30, -fixLim(), fixLim());
      M.events.push({ type: 'fixGeyserHit', slot: F.slot, look: f.look, x: F.x, y: F.y, dmg: 0, block: true });
    }
  }
}

function fixGeiserStep(M, f) {
  if (f.clock) { fixGeiserClockStep(M, f); return; }
  if (f.dis) { f.st = 0; return; }
  f.t++;
  if (f.st === 0) {
    if (f.t === f.next - f.warn) M.events.push({ type: 'fixWarn', slot: 0, look: f.look, x: f.cx, y: 0, x0: f.x0, x1: f.x1 });
    if (f.t < f.next) return;
    f.st = 1; f.n++; f.hit[0] = 0; f.hit[1] = 0;
    f.next = f.t + f.every;
    M.events.push({ type: 'fixErupt', slot: 0, look: f.look, x: f.cx, y: 0, x0: f.x0, x1: f.x1 });
  }
  if (f.st === 1) {
    fixGeiserBlast(M, f);
    if (f.t >= f.next - f.every + f.erupt) f.st = 0;
  }
}

// ---------- brasa (fogareiro): quem cai derrubado em cima queima um pouco ----------
function fixBrasaStep(M, f) {
  if (f.wait > 0) { f.wait--; return; }
  for (const e of M.events) {
    if (e.type !== 'knockdown' || e.x < f.x0 || e.x > f.x1) continue;
    const F = M.fighters[e.slot];
    if (!F || F.hp <= 0) continue;
    const dmg = fixHurt(F, f.dmg);
    f.wait = f.cd; f.n++;
    M.events.push({ type: 'fixBurn', slot: F.slot, look: f.look, x: F.x, y: 0, dmg });
    return;
  }
}

// ---------- liso (óleo, poça, telha solta): golpe ou defesa no chão escorregadio empurra mais longe ----------
function fixLisoStep(M, f) {
  for (const e of M.events) {
    let D = null;
    if (e.type === 'hit') D = M.fighters[e.target];
    else if (e.type === 'block') D = M.fighters[e.slot];
    if (!D || D.y < -1 || D.x < f.x0 || D.x > f.x1 || (D.st !== 'hitstun' && D.st !== 'blockstun')) continue;
    D.vx *= 1 + f.slip;
    f.n++;
    M.events.push({ type: 'fixSlip', slot: D.slot, look: f.look, x: D.x, y: 0, slip: f.slip });
  }
}

// ---------- varal: quem é lançado alto bate nas lanternas ----------
function fixVaralStep(M, f) {
  if (f.wait > 0) { f.wait--; return; }
  for (const F of M.fighters) {
    if (F.st !== 'juggle' || F.y > f.reach || F.x < f.x0 || F.x > f.x1 || F.hp <= 0) continue;
    const dmg = fixHurt(F, f.dmg);
    f.wait = f.cd; f.n++;
    M.events.push({ type: 'fixLantern', slot: F.slot, look: f.look, x: F.x, y: F.y, dmg, dir: sgn(F.vx) || 1 });
    return;
  }
}

// ---------- gongo: corpo arremessado passando ou golpe forte perto toca; o som empurra quem está no raio ----------
function fixGongoStep(M, f) {
  if (f.wait > 0) { f.wait--; return; }
  let by = -1, power = 0, dir = 1;
  for (const e of M.events) {
    if (e.type !== 'hit' || !e.big || !Number.isFinite(e.px) || Math.abs(e.px - f.cx) > FIX_GONGO.near) continue;
    by = e.slot; power = 1; dir = e.dir || 1; break;
  }
  if (by < 0) for (const F of M.fighters) {
    if (F.st !== 'juggle' || Math.abs(F.vx) < FIX_GONGO.fly || F.x < f.x0 - 40 || F.x > f.x1 + 40 || F.y > -40 || F.y < f.y - 160) continue;
    by = F.slot; power = 1.3; dir = sgn(F.vx) || 1; break;
  }
  if (by < 0) return;
  f.wait = f.cd; f.n++;
  let hits = 0;
  for (const F of M.fighters) {
    if (Math.abs(F.x - f.cx) > f.r || F.y < -2) continue;
    const r = fixReach(F);
    if (!r) continue;
    const away = sgn(F.x - f.cx) || dir;
    F.vx += away * f.push * 60 * (r === 1 ? 0.5 : 1);
    hits++;
  }
  M.events.push({ type: 'fixGong', slot: Math.max(0, by), look: f.look, x: f.cx, y: f.y, power, dir, hits });
}

// ---------- cadinho: N golpes o tombam; o metal derrama numa poça que queima (uma vez por round) ----------
// quem acerta a caixa neste quadro: golpe ativo, item arremessado ou -2
function fixStruckBox(M, box) {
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
  return -2;
}

function fixCadinhoStruck(M, f) {
  const by = fixStruckBox(M, [f.x0, FIX_CADINHO.y0, f.x1 - f.x0, FIX_CADINHO.y1 - FIX_CADINHO.y0]);
  if (by !== -2) return by;
  for (const F of M.fighters) {
    if (F.st === 'juggle' && F.x > f.x0 && F.x < f.x1 && F.y < FIX_CADINHO.y1 && F.y > FIX_CADINHO.y0 - 100) return 1 - F.slot;
  }
  return -2;
}

function fixCadinhoStep(M, f) {
  if (f.st === 0) {
    if (f.gap > 0) { f.gap--; return; }
    const by = fixCadinhoStruck(M, f);
    if (by === -2) return;
    f.hits++; f.gap = FIX_CADINHO.gap;
    M.events.push({ type: 'fixRattle', slot: Math.max(0, by), look: f.look, x: f.cx, y: -320, hits: f.hits, need: f.need });
    if (f.hits < f.need) return;
    f.st = 1; f.t = 0; f.n++;
    M.events.push({ type: 'fixSpill', slot: Math.max(0, by), look: f.look, x: f.cx, y: 0, x0: f.px0, x1: f.px1, t: FIX_CADINHO.pour });
    return;
  }
  if (f.st !== 1) return;
  for (const F of M.fighters) {
    if (f.burn[F.slot] > 0) f.burn[F.slot]--;
    if (f.burn[F.slot] > 0 || F.x < f.px0 || F.x > f.px1 || F.y < -6) continue;
    const r = fixReach(F);
    if (r !== 2) continue;
    f.burn[F.slot] = FIX_CADINHO.every;
    const dmg = fixHurt(F, FIX_CADINHO.dmg);
    const dir = sgn(F.x - (f.px0 + f.px1) / 2) || (F.slot === 0 ? -1 : 1);
    fixLaunch(F, dir * FIX_CADINHO.push, FIX_CADINHO.launch, FIX_CADINHO.stun);
    M.events.push({ type: 'fixScald', slot: F.slot, look: f.look, x: F.x, y: 0, dmg });
  }
  if (++f.t >= FIX_CADINHO.pour) { f.st = 2; M.events.push({ type: 'fixCool', slot: 0, look: f.look, x: f.cx, y: 0 }); }
}

// ---------- fonte: golpe na barraca, no mastro ou no colmo solta o item dela ----------
function fixFonteStep(M, f) {
  if (f.wait > 0) { f.wait--; return; }
  if (!M.stageId || !M.props || typeof prpSpawnOne !== 'function') return;
  const live = M.props.find(q => q.id === f.pid && !q.dead);
  // conta os que estão parados no chão ou na mão (um item voando contra a fonte não ocupa vaga)
  if (live || M.props.filter(q => !q.dead && q.thrownBy < 0).length >= PRP_MAX + FIX_FONTE.extra) return;
  const by = fixStruckBox(M, [f.x0, -FIX_FONTE.h, f.x1 - f.x0, FIX_FONTE.h]);
  if (by === -2) return;
  const cat = prpCatalog(M.stageId);
  const idx = cat.findIndex(c => c.kind === f.kind);
  if (idx < 0) return;
  const pr = prpSpawnOne(M, f.cx, idx);
  if (!pr) return;
  pr.y = -FIX_FONTE.h * 0.6; pr.vy = -120; pr.vx = (sgn(f.cx) || 1) * -90; pr.vrot = 3;
  f.pid = pr.id; f.wait = FIX_FONTE.cd; f.n++;
  M.events.push({ type: 'fixRelease', slot: Math.max(0, by), look: f.look, x: f.cx, y: pr.y, kind: f.kind, id: pr.id });
}

function fixturesStep(M) {
  const S = M.fixS;
  if (!S || M.phase !== 'fight') return;
  for (const f of S.list) {
    if (f.type === 'lustre') fixLustreStep(M, f);
    else if (f.type === 'barril') fixBarrilStep(M, f);
    else if (f.type === 'geiser') fixGeiserStep(M, f);
    else if (f.type === 'brasa') fixBrasaStep(M, f);
    else if (f.type === 'liso') fixLisoStep(M, f);
    else if (f.type === 'varal') fixVaralStep(M, f);
    else if (f.type === 'gongo') fixGongoStep(M, f);
    else if (f.type === 'cadinho') fixCadinhoStep(M, f);
    else if (f.type === 'fonte') fixFonteStep(M, f);
    else if (typeof fxnStep === 'function') fxnStep(M, f);
  }
}

// para a IA (nível 6+): o perigo mais próximo de F neste quadro (x0, x1 e quadros até ele) ou null
function fixturesHint(M, F) {
  const S = M.fixS;
  if (!S) return null;
  let best = null;
  for (const f of S.list) {
    if (typeof fxnHint === 'function' && FXN_TYPES.has(f.type)) {
      const z = fxnHint(M, F, f);
      if (z && (!best || Math.abs(F.x - (z.x0 + z.x1) / 2) < Math.abs(F.x - (best.x0 + best.x1) / 2))) best = z;
      continue;
    }
    if (f.dis) continue;
    let wait = -1;
    if (f.type === 'geiser') wait = f.st === 1 ? 0 : f.clock ? f.next : f.next - f.t;
    else if (f.type === 'lustre' && f.st === 1) wait = 0;
    else if (f.type === 'barril' && f.st === 1) wait = f.fuse;
    else if (f.type === 'cadinho' && f.st === 1) wait = 0;
    if (wait < 0 || wait > (f.type === 'geiser' ? f.warn : FIX_GEISER.warn)) continue;
    const pad = f.type === 'barril' ? FIX_BARRIL.r : 40;
    const zone = f.type === 'cadinho' ? { x0: f.px0, x1: f.px1, wait, type: f.type }
      : { x0: Math.min(f.x0, f.cx - pad), x1: Math.max(f.x1, f.cx + pad), wait, type: f.type };
    if (!best || Math.abs(F.x - (zone.x0 + zone.x1) / 2) < Math.abs(F.x - (best.x0 + best.x1) / 2)) best = zone;
  }
  return best;
}
