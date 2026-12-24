// Elementos fixos do cenário (src/engine/fixos.js + src/palco/fixos-antigos.js): lustre que cai com quiques na
// parede, barril que explode depois de acertado e gêiser em ciclo. Só rodam com opts.fixtures; sem a opção a luta é
// a mesma de antes. Dano com piso de 1 de vida e nada de mexer em quem está no meio de um combo.
import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { simFiles } from './harness.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const API = `\n;({ buildRoster, createMatch, stepMatch, createAI, aiInput, palcoOf,
  fixturesStep: typeof fixturesStep === 'function' ? fixturesStep : null, fixturesHint: typeof fixturesHint === 'function' ? fixturesHint : null,
  FIX_BARRIL: typeof FIX_BARRIL === 'object' ? FIX_BARRIL : null, FIX_GEISER: typeof FIX_GEISER === 'object' ? FIX_GEISER : null, FIX_LUSTRE: typeof FIX_LUSTRE === 'object' ? FIX_LUSTRE : null })`;

function sim({ without = [] } = {}) {
  const files = simFiles().filter(f => !without.includes(f));
  const code = files.map(f => fs.readFileSync(path.join(root, f), 'utf8')).join('\n;\n') + API;
  const S = vm.runInContext(code, vm.createContext({ console }), { filename: 'fixos-sim.js' });
  S.buildRoster();
  return S;
}

const S = sim();

function fight(stage, extra = {}) {
  const M = S.createMatch({ p1: 'ronin', p2: 'monk', seed: 5, stage, skipIntro: true, fixtures: true, ...extra });
  assert.equal(M.phase, 'fight');
  return M;
}
const fixOf = (M, type) => M.fixS.list.find(f => f.type === type);
const types = M => M.events.map(e => e.type);
// um quadro só dos elementos fixos, com os eventos dados como os do quadro (os quiques chegam por M.events)
function tick(M, events = []) {
  M.events.length = 0;
  M.events.push(...events);
  S.fixturesStep(M);
}

test('as zonas fixas dos cenários antigos estão registradas e são válidas', () => {
  const want = { temple: 'lustre', santuario: 'lustre', lux: 'lustre', necropole: 'lustre', conves: 'barril', quebramar: 'barril', beco: 'barril', lava: 'geiser', recife: 'geiser', acrecao: 'geiser', abismo: 'geiser', lunar: 'geiser' };
  for (const [id, type] of Object.entries(want)) {
    const P = S.palcoOf(id);
    assert.ok(P, `${id} tem ficha de palco`);
    const z = P.zones.filter(q => q.kind === 'fixture');
    assert.equal(z.length, 1, id);
    assert.equal(z[0].type, type, id);
    assert.ok(Math.min(Math.abs(z[0].x0), Math.abs(z[0].x1)) > 300, `${id}: longe dos pontos de partida`);
    assert.ok(Math.max(Math.abs(z[0].x0), Math.abs(z[0].x1)) < 966 - 100, `${id}: longe da parede`);
  }
});

test('sem opts.fixtures (o padrão dos testes antigos) nada roda e a luta é igual', () => {
  const run = extra => {
    const M = S.createMatch({ p1: 'ronin', p2: 'magnus', seed: 9, stage: 'lava', skipIntro: true, ...extra });
    const a = S.createAI(0, 'aggressive', 3, 7), b = S.createAI(1, 'defensive', 4, 7);
    let h = 0;
    for (let f = 0; f < 2400 && M.phase !== 'matchEnd'; f++) {
      S.stepMatch(M, [S.aiInput(a, M), S.aiInput(b, M)]);
      for (const F of M.fighters) h = (Math.imul(h ^ Math.round((F.x + F.y * 3 + F.hp * 7) * 100), 16777619) >>> 0);
    }
    return { h, fix: M.fixS };
  };
  const off = run({}), no = run({ fixtures: false });
  assert.equal(off.fix, null);
  assert.equal(off.h, no.h);
  // e sem os arquivos novos na simulação a impressão digital é a mesma
  const old = sim({ without: ['src/engine/fixos.js', 'src/palco/fixos-antigos.js'] });
  const M = old.createMatch({ p1: 'ronin', p2: 'magnus', seed: 9, stage: 'lava', skipIntro: true });
  const a = old.createAI(0, 'aggressive', 3, 7), b = old.createAI(1, 'defensive', 4, 7);
  let h = 0;
  for (let f = 0; f < 2400 && M.phase !== 'matchEnd'; f++) {
    old.stepMatch(M, [old.aiInput(a, M), old.aiInput(b, M)]);
    for (const F of M.fighters) h = (Math.imul(h ^ Math.round((F.x + F.y * 3 + F.hp * 7) * 100), 16777619) >>> 0);
  }
  assert.equal(h, off.h);
});

test('lustre: balança no primeiro quique da parede dele, cai no segundo e acerta quem está embaixo', () => {
  const M = fight('temple');
  const L = fixOf(M, 'lustre');
  tick(M, [{ type: 'wallBounce', side: -1, slot: 1 }]);
  assert.equal(L.shakes, 0, 'quique na outra parede não conta');
  tick(M, [{ type: 'wallBounce', side: 1, slot: 1 }]);
  assert.equal(L.shakes, 1);
  assert.ok(types(M).includes('fixShake'));
  tick(M, [{ type: 'wallBounce', side: 1, slot: 1 }]);
  assert.equal(L.st, 1, 'caindo');
  assert.ok(types(M).includes('fixDrop'));
  const B = M.fighters[1];
  B.x = 660; B.y = 0;
  const hp0 = B.hp;
  let crash = false;
  for (let i = 0; i < 90 && !crash; i++) { tick(M); crash = types(M).includes('fixCrash'); }
  assert.ok(crash, 'chegou ao chão');
  assert.equal(B.hp, hp0 - S.FIX_LUSTRE.dmg);
  assert.equal(B.st, 'juggle');
  assert.equal(M.fighters[0].hp, M.fighters[0].hpMax, 'quem está longe não leva');
  for (let i = 0; i < S.FIX_LUSTRE.rearm; i++) tick(M);
  assert.equal(L.st, 0, 'volta a ficar pendurado');
  assert.ok(types(M).includes('fixRearm'));
});

test('barril: projétil acende o pavio, a explosão lança quem está perto e quem defende só é empurrado', () => {
  const M = fight('conves');
  const Bar = fixOf(M, 'barril');
  const [A, B] = M.fighters;
  M.projectiles.push({ x: Bar.cx, y: -30, dead: false, owner: 0 });
  tick(M);
  assert.equal(Bar.st, 1);
  assert.ok(types(M).includes('fixFuse'));
  M.projectiles.length = 0;
  A.x = Bar.cx - 80; A.y = 0;
  B.x = Bar.cx + 600; B.y = 0;
  const hpA = A.hp;
  for (let i = 0; i < S.FIX_BARRIL.fuse; i++) tick(M);
  assert.ok(types(M).includes('fixBoom'));
  assert.equal(A.hp, hpA - S.FIX_BARRIL.dmg, 'perto: dano');
  assert.ok(A.vx < 0 && A.vy < 0, 'lançado para longe do barril');
  assert.equal(B.hp, B.hpMax, 'longe: nada');
  assert.equal(Bar.st, 2);
});

test('gêiser: avisa, irrompe no quadro marcado e lança uma vez por erupção; piso de 1 de vida', () => {
  const M = fight('lava');
  const G = fixOf(M, 'geiser');
  const B = M.fighters[1];
  B.x = G.cx; B.y = 0; B.hp = 5;
  let warn = -1, erupt = -1;
  for (let f = 1; f <= G.next && erupt < 0; f++) {
    B.x = G.cx; B.y = 0;
    tick(M);
    if (types(M).includes('fixWarn')) warn = f;
    if (types(M).includes('fixErupt')) erupt = f;
  }
  assert.equal(erupt, S.FIX_GEISER.first);
  assert.equal(erupt - warn, S.FIX_GEISER.warn);
  assert.equal(B.hp, 1, 'nunca nocauteia');
  assert.equal(B.st, 'juggle');
  B.y = 0; B.st = 'idle';
  tick(M);
  assert.ok(!types(M).includes('fixGeyserHit'), 'uma vez por erupção');
});

test('ninguém no meio de um combo é tocado', () => {
  const M = fight('lava');
  const G = fixOf(M, 'geiser');
  const B = M.fighters[1];
  B.x = G.cx; B.y = 0; B.st = 'hitstun';
  const hp0 = B.hp;
  for (let f = 0; f < S.FIX_GEISER.first + 2; f++) { B.x = G.cx; B.st = 'hitstun'; tick(M); }
  assert.equal(B.hp, hp0);
});

test('a dica para a IA aponta o gêiser que vai irromper', () => {
  const M = fight('lava');
  const G = fixOf(M, 'geiser');
  assert.equal(S.fixturesHint(M, M.fighters[0]), null, 'longe da hora: nada');
  G.t = G.next - 30;
  const h = S.fixturesHint(M, M.fighters[0]);
  assert.ok(h && h.type === 'geiser' && h.wait === 30);
});

test('luta inteira com elementos fixos ligados é determinística em todos os cenários com zona fixa', () => {
  for (const stage of ['temple', 'conves', 'lava', 'lux']) {
    const run = () => {
      const M = S.createMatch({ p1: 'ronin', p2: 'monk', seed: 21, stage, skipIntro: true, fixtures: true });
      const a = S.createAI(0, 'aggressive', 1, 8), b = S.createAI(1, 'aggressive', 2, 8);
      let h = 0, ev = 0;
      for (let f = 0; f < 3600 && M.phase !== 'matchEnd'; f++) {
        S.stepMatch(M, [S.aiInput(a, M), S.aiInput(b, M)]);
        for (const e of M.events) if (e.type.startsWith('fix')) ev++;
        for (const F of M.fighters) h = (Math.imul(h ^ Math.round((F.x + F.hp * 7) * 100), 16777619) >>> 0);
      }
      return { h, ev, clone: structuredClone(M.fixS) };
    };
    const r1 = run(), r2 = run();
    assert.equal(r1.h, r2.h, stage);
    assert.equal(r1.ev, r2.ev, stage);
    // os elementos novos (src/palco/fixos-novos.js) somam zonas a estes cenários; o antigo continua sendo o primeiro
    assert.ok(r1.clone && r1.clone.list.length >= 1 && ['lustre', 'barril', 'geiser'].includes(r1.clone.list[0].type), `${stage}: estado copiável pelo replay`);
  }
});

test('IA de nível 7 sai de cima do gêiser que avisa; abaixo do 6 a esquiva nem roda', () => {
  const run = level => {
    const M = fight('lava');
    const G = fixOf(M, 'geiser');
    const a = S.createAI(0, 'defensive', 5, level);
    const F = M.fighters[0];
    G.t = G.next - 50;
    F.x = G.cx; M.fighters[1].x = G.cx + 500;
    let out = false;
    for (let i = 0; i < 48; i++) {
      S.stepMatch(M, [S.aiInput(a, M), 0]);
      if (F.x < G.x0 || F.x > G.x1) out = true;
    }
    return { out, decided: a.fixKey !== undefined };
  };
  const hi = run(7), lo = run(3);
  assert.ok(hi.out && hi.decided, 'nível 7 decide e sai');
  assert.equal(lo.decided, false, 'abaixo do nível 6 a esquiva nem roda');
});

// ---------- cenários novos do Bastidor: as zonas vêm pelo nome (FIX_BY_NAME) ----------
test('cenários novos: as zonas nomeadas viram elementos fixos do tipo certo', () => {
  const want = { mercado: ['brasa', 'liso', 'varal', 'fonte'], telhados: ['gongo', 'liso', 'fonte'], bambuzal: ['liso', 'liso', 'fonte', 'fonte'], fundicao: ['geiser', 'geiser', 'cadinho', 'esteira', 'alavanca'] };
  for (const [stage, list] of Object.entries(want)) {
    const M = fight(stage);
    assert.equal(JSON.stringify(M.fixS.list.map(f => f.type).sort()), JSON.stringify([...list].sort()), stage);
  }
});

test('fogareiro: quem cai derrubado em cima queima um pouco, e só de novo depois da espera', () => {
  const M = fight('mercado');
  const f = fixOf(M, 'brasa');
  const B = M.fighters[1];
  const hp0 = B.hp;
  tick(M, [{ type: 'knockdown', slot: 1, x: f.cx }]);
  assert.equal(B.hp, hp0 - f.dmg);
  assert.ok(types(M).includes('fixBurn'));
  tick(M, [{ type: 'knockdown', slot: 1, x: f.cx }]);
  assert.equal(B.hp, hp0 - f.dmg, 'espera entre queimas');
  tick(M, [{ type: 'knockdown', slot: 1, x: f.x1 + 200 }]);
  assert.equal(B.hp, hp0 - f.dmg, 'fora da zona: nada');
});

test('chão liso: golpe em quem está no óleo ou na poça empurra mais longe', () => {
  for (const stage of ['mercado', 'bambuzal', 'telhados']) {
    const M = fight(stage);
    const f = fixOf(M, 'liso');
    const B = M.fighters[1];
    B.x = f.cx; B.y = 0; B.st = 'hitstun'; B.vx = 300;
    tick(M, [{ type: 'hit', slot: 0, target: 1 }]);
    assert.ok(Math.abs(B.vx - 300 * (1 + f.slip)) < 1e-9, stage);
    assert.ok(types(M).includes('fixSlip'));
    B.x = f.x1 + 300; B.vx = 300;
    tick(M, [{ type: 'hit', slot: 0, target: 1 }]);
    assert.equal(B.vx, 300, `${stage}: fora da zona não muda`);
  }
});

test('varal: quem é lançado alto bate nas lanternas', () => {
  const M = fight('mercado');
  const f = fixOf(M, 'varal');
  const B = M.fighters[1];
  B.st = 'juggle'; B.x = 100; B.y = f.reach - 10;
  const hp0 = B.hp;
  tick(M);
  assert.equal(B.hp, hp0 - f.dmg);
  assert.ok(types(M).includes('fixLantern'));
});

test('gongo: corpo arremessado passando toca e empurra quem está no raio; depois espera', () => {
  const M = fight('telhados');
  const g = fixOf(M, 'gongo');
  const [A, B] = M.fighters;
  B.st = 'juggle'; B.x = g.cx; B.y = -150; B.vx = -700;
  A.x = g.cx + 120; A.y = 0; A.st = 'idle'; A.vx = 0;
  tick(M);
  assert.ok(types(M).includes('fixGong'));
  assert.ok(A.vx > 0, 'quem está perto é empurrado para longe do gongo');
  A.vx = 0;
  tick(M);
  assert.ok(!types(M).includes('fixGong'), 'espera antes de tocar de novo');
});

test('cadinho: dois golpes o tombam; a poça queima quem pisa e acaba', () => {
  const M = fight('fundicao');
  const c = fixOf(M, 'cadinho');
  const [A, B] = M.fighters;
  B.x = -600; A.x = -500;
  const pr = { dead: false, thrownBy: 0, heldBy: -1, x: c.cx, y: -300, w: 40, h: 40, kind: 'fndBarril' };
  M.props = [pr];
  tick(M);
  assert.equal(c.hits, 1);
  assert.ok(types(M).includes('fixRattle'));
  for (let i = 0; i < 30; i++) tick(M);
  assert.equal(c.st, 1, 'tombou');
  M.props = [];
  B.x = c.cx; B.y = 0; B.st = 'idle';
  const hp0 = B.hp;
  tick(M);
  assert.ok(B.hp < hp0 && B.st === 'juggle', 'metal derramado queima e faz pular');
  for (let i = 0; i < 200; i++) tick(M);
  assert.equal(c.st, 2, 'esfriou');
});

test('vapor da fundição: segue o relógio da partida, o mesmo da vista (offset, aviso e sopro)', () => {
  const M = fight('fundicao');
  const v = M.fixS.list.filter(f => f.type === 'geiser').sort((a, b) => a.off - b.off)[0];
  let warn = -1, erupt = -1;
  for (let i = 0; i < 600 && erupt < 0; i++) {
    M.frame++;
    tick(M);
    if (types(M).includes('fixWarn') && warn < 0) warn = M.frame;
    if (types(M).includes('fixErupt')) erupt = M.frame;
  }
  assert.ok(warn >= v.off && (warn - v.off) % v.every === 0, 'aviso no começo do ciclo');
  assert.equal(erupt - warn, v.warn);
});

test('cenários novos: luta inteira com as zonas ligadas é determinística e copiável', () => {
  for (const stage of ['mercado', 'telhados', 'bambuzal', 'fundicao']) {
    const run = seed => {
      const M = S.createMatch({ p1: 'ronin', p2: 'monk', seed, stage, skipIntro: true, fixtures: true });
      const a = S.createAI(0, 'aggressive', seed, 8), b = S.createAI(1, 'aggressive', seed + 1, 8);
      let h = 0, ev = 0;
      for (let f = 0; f < 7200 && M.phase !== 'matchEnd'; f++) {
        S.stepMatch(M, [S.aiInput(a, M), S.aiInput(b, M)]);
        for (const e of M.events) if (e.type.startsWith('fix')) ev++;
        for (const F of M.fighters) h = (Math.imul(h ^ Math.round((F.x + F.hp * 7) * 100), 16777619) >>> 0);
      }
      return { h, ev, clone: structuredClone(M.fixS) };
    };
    // a primeira semente em que alguma zona dispara numa luta de IA (as do Mercado ficam nas pontas)
    let seed = 0, r1 = null;
    for (const sd of [7, 33, 12, 90]) { r1 = run(sd); seed = sd; if (r1.ev > 0) break; }
    assert.ok(r1.ev > 0, `${stage}: alguma zona disparou numa luta de verdade`);
    const r2 = run(seed);
    assert.equal(r1.h, r2.h, stage);
    assert.equal(r1.ev, r2.ev, stage);
    assert.ok(r1.clone && r1.clone.list.length >= 2, stage);
  }
});

test('fonte: golpe na barraca, no mastro ou no colmo solta o item dela, um de cada vez', () => {
  for (const [stage, kind] of [['mercado', 'mktPole'], ['telhados', 'telMast'], ['bambuzal', 'bmbColmo']]) {
    const M = fight(stage);
    const f = fixOf(M, 'fonte');
    assert.equal(f.kind, kind, stage);
    const n0 = M.props.filter(q => !q.dead).length;
    M.props.push({ id: 999, dead: false, thrownBy: 0, heldBy: -1, x: f.cx, y: -100, w: 30, h: 30, kind: 'x' });
    tick(M);
    M.props = M.props.filter(q => q.id !== 999);
    assert.ok(types(M).includes('fixRelease'), stage);
    assert.equal(M.props.filter(q => !q.dead).length, n0 + 1);
    assert.equal(M.props[M.props.length - 1].kind, kind);
    M.props.push({ id: 998, dead: false, thrownBy: 0, heldBy: -1, x: f.cx, y: -100, w: 30, h: 30, kind: 'x' });
    tick(M);
    assert.ok(!types(M).includes('fixRelease'), `${stage}: espera`);
  }
});
