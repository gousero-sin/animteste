// Fase 4 do mapa de dinâmicas (src/engine/itens-novos.js + src/palco/itens-novos.js + src/ai/ai-itens-novos.js):
// usos novos de item (gancho, guarda-chuva, bao, fumaça, rede, bola), eventos de item pelo relógio (caixa do mastro,
// janela do Beco, vendedores do Mercado) e clima que muda regra (chuva forte, neve funda, lampião quebrado).
// Tudo só com itens + Regras de palco (opts.fixtures); sem a chave, a luta é a mesma de antes (e sem os arquivos também).
// Rodar: node --test tests/itens-novos.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { simFiles } from './harness.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const API = `\n;({ buildRoster, createMatch, stepMatch, createAI, aiInput, IN, STAGE_PROPS, PAL_USES, prpSpawnOne,
  itmHeld: typeof itmHeld === 'function' ? itmHeld : null, itnSpawnKind: typeof itnSpawnKind === 'function' ? itnSpawnKind : null,
  itnHidden: typeof itnHidden === 'function' ? itnHidden : null, ITN_PROPS: typeof ITN_PROPS === 'object' ? ITN_PROPS : null,
  ITN_HOOK: typeof ITN_HOOK === 'object' ? ITN_HOOK : null, ITN_GLIDE: typeof ITN_GLIDE === 'object' ? ITN_GLIDE : null,
  ITN_EAT: typeof ITN_EAT === 'object' ? ITN_EAT : null, ITN_SMOKE: typeof ITN_SMOKE === 'object' ? ITN_SMOKE : null,
  ITN_NET: typeof ITN_NET === 'object' ? ITN_NET : null, ITN_BALL: typeof ITN_BALL === 'object' ? ITN_BALL : null,
  ITN_CHUVA: typeof ITN_CHUVA === 'object' ? ITN_CHUVA : null, ITN_NEVE: typeof ITN_NEVE === 'object' ? ITN_NEVE : null,
  ITN_CAIXA: typeof ITN_CAIXA === 'object' ? ITN_CAIXA : null,
  fixturesHint: typeof fixturesHint === 'function' ? fixturesHint : null })`;

const MINE = ['src/engine/itens-novos.js', 'src/palco/itens-novos.js', 'src/ai/ai-itens-novos.js'];
function load({ without = [] } = {}) {
  const files = simFiles().filter(f => !without.includes(f));
  const code = files.map(f => fs.readFileSync(path.join(root, f), 'utf8')).join('\n;\n') + API;
  const S = vm.runInContext(code, vm.createContext({ console }), { filename: 'itens-novos-sim.js' });
  S.buildRoster();
  return S;
}
const S = load();
const I = S.IN;

// ---------- utilidades ----------
// partida com itens + Regras de palco, sem elementos fixos nem obstáculos no caminho (só o item pedido)
function setup(stage, kind, o = {}) {
  const M = S.createMatch({ p1: o.p1 || 'monk', p2: o.p2 || 'tide', seed: 3, stage, skipIntro: true, items: true, fixtures: true });
  for (let i = 0; i < 10; i++) S.stepMatch(M, [0, 0]);
  M.fixS = null; M.obsS = null; M.itnS = null;
  const [A, B] = M.fighters;
  M.props = [];
  M.propNextT = 1e9;
  const x0 = o.x0 !== undefined ? o.x0 : -300;
  A.x = x0; B.x = x0 + (o.gap || 400);
  let pr = null;
  if (kind) {
    pr = S.itnSpawnKind(M, x0 + 20, kind);
    assert.ok(pr, `${kind} existe em ${stage}`);
    pr.age = 40;
  }
  for (let i = 0; i < 4; i++) S.stepMatch(M, [0, 0]);
  if (kind && o.pick !== false) {
    run(M, 2, I.DOWN | I.BLOCK); run(M, 20);
    assert.equal(pr.itmBy, 0, `${kind} na mão`);
  }
  return { M, A, B, pr };
}
function run(M, n, a = 0, b = 0, each) {
  const ev = [];
  for (let i = 0; i < n; i++) {
    S.stepMatch(M, [typeof a === 'function' ? a(i) : a, typeof b === 'function' ? b(i) : b]);
    for (const e of M.events) ev.push(Object.assign({}, e));
    if (each && each(i) === true) break;
  }
  return ev;
}
const has = (ev, t) => ev.some(e => e.type === t);
const fnv = (h, s) => { for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619) >>> 0; } return h; };
function key(M) {
  let s = `${M.frame}|${M.phase}|${M.round}|${M.timer}`;
  for (const F of M.fighters) s += `|${F.x}|${F.y}|${F.vx}|${F.vy}|${F.st}|${F.sf}|${F.hp}|${F.mv}`;
  for (const p of M.props) s += `|r${p.id}:${p.kind}:${p.x}:${p.y}:${p.itmBy}:${p.itmArm}`;
  for (const e of M.events) s += `|e${e.type}`;
  return s;
}

// ---------- 1. catálogo ----------
test('os seis usos novos estão no validador e os itens novos nos cenários pedidos; o catálogo antigo não muda', () => {
  for (const u of ['hook', 'glide', 'eat', 'smoke', 'net', 'ball']) assert.ok(S.PAL_USES.includes(u), u);
  const want = { mercado: ['glide', 'eat'], bambuzal: ['glide', 'eat'], fundicao: ['hook'], conves: ['hook', 'net'], beco: ['smoke'], quebramar: ['net'], lunar: ['ball'], recife: ['ball'] };
  for (const [id, uses] of Object.entries(want)) {
    assert.deepEqual(Array.from(S.ITN_PROPS[id], p => p.use).sort(), [...uses].sort(), id);
    for (const p of S.STAGE_PROPS[id]) assert.ok(!['hook', 'glide', 'eat', 'smoke', 'net', 'ball'].includes(p.use), `${id}/${p.kind} fora do catálogo antigo`);
  }
  // sem a chave os itens novos não aparecem; com ela, o segundo prop do começo é um deles
  const off = S.createMatch({ p1: 'monk', p2: 'tide', seed: 2, stage: 'conves', skipIntro: true, items: true });
  assert.ok(off.props.every(p => !S.ITN_PROPS.conves.some(q => q.kind === p.kind)));
  const on = S.createMatch({ p1: 'monk', p2: 'tide', seed: 2, stage: 'conves', skipIntro: true, items: true, fixtures: true });
  assert.ok(on.props.some(p => S.ITN_PROPS.conves.some(q => q.kind === p.kind)));
});

// ---------- 2. impressão digital ----------
function aiFight(SS, stage, extra, frames = 2400) {
  const M = SS.createMatch({ p1: 'tide', p2: 'destiny', seed: 7, stage, skipIntro: true, ...extra });
  const a = SS.createAI(0, 'aggressive', 8, 8), b = SS.createAI(1, 'defensive', 7, 8);
  let h = 0;
  for (let f = 0; f < frames && M.phase !== 'matchEnd'; f++) {
    SS.stepMatch(M, [SS.aiInput(a, M), SS.aiInput(b, M)]);
    h = fnv(h, key(M));
  }
  return h;
}
test('sem Regras de palco a luta é idêntica com e sem os arquivos novos (itens ligados ou não)', () => {
  const S0 = load({ without: MINE });
  for (const stage of ['conves', 'beco', 'mercado', 'lunar', 'bambuzal', 'temple']) {
    assert.equal(aiFight(S, stage, { items: true }), aiFight(S0, stage, { items: true }), `${stage} com itens`);
  }
  // Regras de palco sem itens, num cenário sem clima novo: o mesmo
  for (const stage of ['lava', 'storm']) assert.equal(aiFight(S, stage, { fixtures: true }), aiFight(S0, stage, { fixtures: true }), stage);
});

// ---------- 3. gancho ----------
test('gancho: a corrente pega o rival a 320 px e puxa ele até a frente; na guarda só puxa um pouco; 3 usos', () => {
  const { M, A, B, pr } = setup('conves', 'itnCroque', { gap: 320 });
  const ev = run(M, 2, I.HEAVY).concat(run(M, 40));
  assert.ok(has(ev, 'itnHookCast') && has(ev, 'itnHook'));
  assert.ok(Math.abs(B.x - A.x) < 140, `puxado para perto (${Math.abs(B.x - A.x)})`);
  assert.ok(B.hp < B.hpMax);
  assert.equal(pr.itmUses, S.ITN_HOOK.uses - 1);
  // na guarda
  const g = setup('conves', 'itnCroque', { gap: 320 });
  const x0 = g.B.x;
  const ev2 = run(g.M, 2, I.HEAVY, I.BLOCK).concat(run(g.M, 30, 0, I.BLOCK));
  assert.ok(ev2.some(e => e.type === 'itnHook' && e.block));
  // o puxão (50 px) menos o empurrão da guarda: vem um pouco, nunca até a frente
  assert.ok(x0 - g.B.x >= 20 && x0 - g.B.x <= S.ITN_HOOK.tug + 2, `puxão curto na guarda (${(x0 - g.B.x).toFixed(1)})`);
  assert.ok(Math.abs(g.B.x - g.A.x) > 200);
  // o terceiro puxão gasta o gancho
  const u = setup('fundicao', 'itnHook', { gap: 600 });
  for (let k = 0; k < 3; k++) run(u.M, 2, I.HEAVY), run(u.M, 40);
  assert.ok(u.pr.dead && u.pr.itmBy < 0, 'gancho gasto');
});

test('gancho alto (↑ + Pesado) alcança quem está no ar; o baixo não', () => {
  const hit = heavy => {
    const { M, B } = setup('conves', 'itnCroque', { gap: 300 });
    const ev = run(M, 2, heavy ? I.HEAVY | I.UP : I.HEAVY).concat(run(M, 6));
    B.y = -330; B.vy = -200; B.st = 'air'; B.anim = 'fall';
    return run(M, 12).concat(ev).some(e => e.type === 'itnHook');
  };
  assert.equal(hit(false), false);
  assert.equal(hit(true), true);
});

test('gancho é simétrico: o slot 1 puxa o slot 0 igual, espelhado', () => {
  const a = setup('conves', 'itnCroque', { gap: 320, p2: 'monk' });
  run(a.M, 2, I.HEAVY); run(a.M, 40);
  const b = setup('conves', null, { gap: 320, p2: 'monk' });
  // espelho: o jogador 2 à esquerda com o item
  b.A.x = 300; b.B.x = -20;
  const pr = S.itnSpawnKind(b.M, -40, 'itnCroque'); pr.age = 40;
  run(b.M, 4); run(b.M, 2, 0, I.DOWN | I.BLOCK); run(b.M, 20);
  assert.equal(pr.itmBy, 1);
  run(b.M, 2, 0, I.HEAVY); run(b.M, 40);
  assert.equal(Math.round(Math.abs(b.A.x - b.B.x)), Math.round(Math.abs(a.A.x - a.B.x)));
  assert.equal(b.A.hp, a.B.hp);
});

// ---------- 4. guarda-chuva ----------
test('guarda-chuva: segurando ↑ na descida plana (queda lenta, reserva gasta); sem ele a queda é normal', () => {
  const airtime = kind => {
    const { M, A, pr } = setup('bambuzal', kind, { gap: 600, pick: !!kind });
    let n = 0, vmax = 0, glide = 0;
    run(M, 3, I.UP);
    const ev = run(M, 240, I.UP, 0, () => { n++; vmax = Math.max(vmax, A.vy); return A.y >= 0 && n > 10; });
    glide = ev.filter(e => e.type === 'itnGlide').length;
    return { n, vmax, glide, pool: pr ? pr.itnGlide : 0 };
  };
  const g = airtime('itnUmbrella'), c = airtime(null);
  assert.ok(g.vmax <= S.ITN_GLIDE.vy + 60, `queda limitada (${g.vmax})`);
  assert.ok(c.vmax > 600, `sem guarda-chuva cai rápido (${c.vmax})`);
  assert.ok(g.n > c.n * 1.6, `mais tempo no ar (${g.n} contra ${c.n})`);
  assert.equal(g.glide, 1);
  assert.ok(g.pool < S.ITN_GLIDE.pool);
});

test('guarda-chuva: Pesado no ar é um golpe descendo que acerta quem está embaixo; no chão é a estocada', () => {
  const { M, A, B } = setup('bambuzal', 'itnUmbrella', { gap: 600 });
  run(M, 3, I.UP); run(M, 20, I.UP);
  B.x = A.x + A.face * 70; B.vx = 0;
  const hp = B.hp;
  const ev = run(M, 2, I.HEAVY).concat(run(M, 50));
  assert.ok(has(ev, 'itnDive') && has(ev, 'itnDiveLand'));
  assert.ok(B.hp < hp, 'o mergulho acertou');
  const g = setup('bambuzal', 'itnUmbrella', { gap: 160 });
  const ev2 = run(g.M, 2, I.HEAVY).concat(run(g.M, 30));
  assert.ok(ev2.some(e => e.type === 'itmSwing'), 'estocada');
  assert.ok(g.B.hp < g.B.hpMax);
});

// ---------- 5. bao ----------
test('bao: cura 15 no fim (sem passar da vida cheia); apanhar no meio perde a cura e o bao cai', () => {
  const { M, A, pr } = setup('mercado', 'itnBao', { gap: 700 });
  A.hp = A.hpMax - 100;
  const ev = run(M, 2, I.HEAVY).concat(run(M, 70));
  assert.equal(A.hp, A.hpMax - 100 + S.ITN_EAT.heal);
  assert.ok(pr.dead && has(ev, 'itnEat'));
  const c = setup('bambuzal', 'itnSteamer', { gap: 700 });
  c.A.hp = c.A.hpMax - 4;
  run(c.M, 2, I.HEAVY); run(c.M, 70);
  assert.equal(c.A.hp, c.A.hpMax, 'teto: vida cheia');
  // interrompido
  const d = setup('mercado', 'itnBao', { gap: 700 });
  d.A.hp = d.A.hpMax - 100;
  run(d.M, 2, I.HEAVY); run(d.M, 28);
  assert.equal(d.A.st, 'itmUse');
  d.A.st = 'hitstun'; d.A.sf = 0; d.A.stunT = 14; d.A.anim = 'hitMid';
  const ev3 = run(d.M, 40);
  assert.ok(has(ev3, 'itnEatLost'));
  assert.equal(d.A.hp, d.A.hpMax - 100);
  assert.ok(!d.pr.dead && d.pr.itmBy < 0, 'o bao caiu da mão');
});

// ---------- 6. fumaça ----------
test('fumaça: some da vista por 2 s; golpear mostra de novo; a IA mira onde viu por último', () => {
  const { M, A } = setup('beco', 'itnSmoke', { gap: 250 });
  const ev = run(M, 2, I.HEAVY).concat(run(M, 14));
  assert.ok(has(ev, 'itnSmoke'));
  assert.ok(S.itnHidden(M, 0));
  const ghost = M.itn.ghost[0];
  const ai = S.createAI(1, 'aggressive', 8, 8);
  A.x = ghost + 300;
  S.aiInput(ai, M);
  assert.equal(ai.seen[ai.seen.length - 1].x, ghost, 'a IA não vê onde ele está');
  assert.equal(A.x, ghost + 300, 'a posição real fica intacta');
  run(M, 8);
  assert.ok(S.itnHidden(M, 0));
  const ev2 = run(M, 2, I.LIGHT).concat(run(M, 4));
  assert.ok(ev2.some(e => e.type === 'itnReveal' && e.why === 'attack'));
  assert.ok(!S.itnHidden(M, 0));
  // sem golpear, volta sozinho
  const t = setup('beco', 'itnSmoke', { gap: 600 });
  run(t.M, 2, I.HEAVY); run(t.M, 14);
  assert.ok(S.itnHidden(t.M, 0));
  const ev3 = run(t.M, S.ITN_SMOKE.hide + 2);
  assert.ok(ev3.some(e => e.type === 'itnReveal' && e.why === 'time'));
  assert.equal(t.B.hp, t.B.hpMax, 'a fumaça não machuca');
});

// ---------- 7. rede ----------
test('rede: prende quem está no chão; apertar botões solta mais cedo; apanhar rasga; não pega quem está caído', () => {
  const held = mash => {
    const { M, B } = setup('quebramar', 'itnNet', { gap: 300 });
    const ev = run(M, 2, I.HEAVY).concat(run(M, 40, 0, 0, () => B.st === 'itnNet'));
    assert.ok(has(ev, 'itnNetCatch'), 'pegou');
    let n = 0;
    run(M, 200, 0, i => (mash ? (i % 2 ? I.LIGHT : I.KICK) : 0), () => { n++; return B.st !== 'itnNet'; });
    return n;
  };
  const slow = held(false), fast = held(true);
  assert.ok(slow >= S.ITN_NET.hold - 2, `sem apertar fica ~${S.ITN_NET.hold} (${slow})`);
  assert.ok(fast <= S.ITN_NET.min + 3 && fast < slow / 2, `apertando sai cedo (${fast})`);
  // apanhar rasga
  const h = setup('quebramar', 'itnNet', { gap: 300 });
  run(h.M, 2, I.HEAVY); run(h.M, 40, 0, 0, () => h.B.st === 'itnNet');
  h.B.st = 'hitstun'; h.B.sf = 0; h.B.stunT = 10;
  assert.ok(has(run(h.M, 2), 'itnNetTear'));
  // caído (invulnerável): passa por cima e rasga no chão
  const d = setup('quebramar', 'itnNet', { gap: 300 });
  d.B.inv = 300;
  const ev = run(d.M, 2, I.HEAVY).concat(run(d.M, 60));
  assert.ok(!has(ev, 'itnNetCatch'));
  assert.ok(d.pr.dead);
});

// ---------- 8. bola ----------
test('bola: quica sem quebrar, acerta o rival, para depois dos quiques e volta para o chão; dois arremessos e quebra', () => {
  const { M, B, pr } = setup('lunar', 'itnPumice', { gap: 520 });
  const ev = run(M, 2, I.HEAVY).concat(run(M, 300, 0, 0, () => pr.dead || (pr.thrownBy < 0 && pr.itnFly === '' && pr.itmBy < 0 && M.frame > 0 && pr.vx === 0)));
  assert.ok(ev.some(e => e.type === 'itnBallHit' && !e.own), 'acertou o rival');
  assert.ok(B.hp < B.hpMax);
  const b = ev.filter(e => e.type === 'itnBallBounce').length;
  assert.ok(b >= 1 && b <= S.ITN_BALL.bounces + 1, `quiques (${b})`);
  assert.ok(!pr.dead, 'não quebrou');
  assert.equal(pr.itmUses, S.ITN_BALL.uses - 1);
  assert.ok(has(ev, 'itnBallRest'));
  // a bola volta da parede e acerta quem jogou (dano de cenário, piso de 1)
  const s = setup('recife', 'itnCoconut', { x0: -500, gap: -360 });
  s.B.inv = 400; s.A.hp = 3;
  const ev2 = run(s.M, 2, I.HEAVY).concat(run(s.M, 200));
  assert.ok(ev2.some(e => e.type === 'itnBallHit' && e.own), 'voltou da parede');
  assert.ok(s.A.hp >= 1);
});

// ---------- 9. eventos ----------
test('Convés: a caixa avisa, cai do mastro, acerta quem está embaixo (piso de 1) e solta um item novo', () => {
  const M = S.createMatch({ p1: 'monk', p2: 'tide', seed: 3, stage: 'conves', skipIntro: true, items: true, fixtures: true });
  run(M, 2);
  M.props = []; M.propNextT = 1e9;
  const e = M.itnS.ev;
  e.next = M.itnS.t + 2;
  const ev = run(M, 4);
  assert.ok(has(ev, 'itnCrateWarn'));
  const B = M.fighters[1];
  B.x = e.x; B.vx = 0; B.hp = 1;
  const hint = S.fixturesHint(M, B);
  assert.ok(hint && hint.type === 'caixa' && hint.wait > 0, 'a IA recebe o aviso');
  const ev2 = run(M, 200, 0, 0, () => M.events.some(q => q.type === 'itnCrateLand'));
  assert.ok(has(ev2, 'itnCrateHit'));
  assert.equal(B.hp, 1, 'piso de 1');
  const land = ev2.find(q => q.type === 'itnCrateLand');
  assert.equal(land.kind, 'itnNet');
  assert.ok(M.props.some(p => p.kind === 'itnNet'));
  // quem está agarrado ou em combo não é tocado
  const M2 = S.createMatch({ p1: 'monk', p2: 'tide', seed: 3, stage: 'conves', skipIntro: true, items: true, fixtures: true });
  run(M2, 2);
  M2.itnS.ev.next = M2.itnS.t + 2; run(M2, 4);
  const C = M2.fighters[1];
  const ev3 = run(M2, 200, 0, 0, () => { C.x = M2.itnS.ev.x; C.st = 'cineVictim'; C.y = 0; return M2.events.some(q => q.type === 'itnCrateLand'); });
  assert.ok(!ev3.some(q => q.type === 'itnCrateHit' && q.slot === 1));
});

test('Beco: a janela abre e joga um item; Mercado: o vendedor joga bao atrás de quem perde por muito', () => {
  const M = S.createMatch({ p1: 'monk', p2: 'tide', seed: 3, stage: 'beco', skipIntro: true, items: true, fixtures: true });
  run(M, 2);
  M.props = []; M.propNextT = 1e9;
  M.itnS.ev.next = M.itnS.t + 50;
  const ev = run(M, 60);
  assert.ok(has(ev, 'itnWindowOpen') && has(ev, 'itnWindowToss'));
  assert.ok(M.props.some(p => p.kind === 'itnSmoke'));
  const K = S.createMatch({ p1: 'monk', p2: 'tide', seed: 3, stage: 'mercado', skipIntro: true, items: true, fixtures: true });
  run(K, 2);
  K.props = []; K.propNextT = 1e9;
  const [A, B] = K.fighters;
  A.x = -100; B.x = 200;
  K.itnS.ev.next = K.itnS.t + 1;
  assert.ok(!has(run(K, 30), 'itnVendorToss'), 'sem diferença de vida, nada');
  B.hp = Math.round(B.hpMax * 0.4);
  const ev2 = run(K, 4);
  const toss = ev2.find(q => q.type === 'itnVendorToss');
  assert.ok(toss && toss.slot === 1, 'ajuda quem perde');
  const pr = K.props.find(p => p.kind === 'itnBao');
  run(K, 90, 0, 0, () => pr.y >= 0 && pr.vy === 0);
  assert.ok(Math.sign(pr.x - B.x) === Math.sign(B.x - A.x), 'cai atrás de quem perde');
});

// ---------- 10. clima ----------
test('Bambuzal: depois da chuva forte o chão todo fica liso (desliza depois de soltar o direcional)', () => {
  const slide = wet => {
    const M = S.createMatch({ p1: 'monk', p2: 'tide', seed: 3, stage: 'bambuzal', skipIntro: true, fixtures: true });
    run(M, 2);
    const c = M.itnS.cl;
    if (wet) M.itnS.t = c.at + S.ITN_CHUVA.ramp + 2;
    const [A] = M.fighters;
    A.x = -200;
    run(M, 30, I.RIGHT);
    const x = A.x;
    run(M, 30);
    return A.x - x;
  };
  const dry = slide(false), wet = slide(true);
  assert.ok(wet > dry * 2 && wet > dry + 8, `desliza na chuva (${wet.toFixed(1)} contra ${dry.toFixed(1)})`);
});

test('Templo: a neve junta onde ninguém pisa (fora da placa de gelo) e a neve funda deixa o andar lento', () => {
  const M = S.createMatch({ p1: 'monk', p2: 'tide', seed: 3, stage: 'temple', skipIntro: true, fixtures: true });
  run(M, 2);
  const c = M.itnS.cl, N = S.ITN_NEVE;
  const cellX = i => N.x0 + (i + 0.5) * N.cw;
  for (let i = 0; i < c.cells.length; i++) if (cellX(i) > -700 && cellX(i) < -400) assert.equal(c.cells[i], -1, 'sem neve no gelo');
  const far = c.cells.findIndex((v, i) => v >= 0 && cellX(i) > 600);
  const v0 = c.cells[far];
  run(M, 300);
  assert.ok(c.cells[far] > v0, 'juntou neve longe de todos');
  const walk = deep => {
    const K = S.createMatch({ p1: 'monk', p2: 'tide', seed: 3, stage: 'temple', skipIntro: true, fixtures: true });
    run(K, 2);
    const cc = K.itnS.cl;
    for (let i = 0; i < cc.cells.length; i++) if (cc.cells[i] >= 0) cc.cells[i] = deep ? 1 : 0;
    K.fighters[0].x = 0;
    const ev = run(K, 40, I.RIGHT);
    return { dx: K.fighters[0].x, ev };
  };
  const fundo = walk(true), raso = walk(false);
  assert.ok(fundo.dx < raso.dx * 0.8, `lento na neve funda (${fundo.dx.toFixed(0)} contra ${raso.dx.toFixed(0)})`);
  assert.ok(has(fundo.ev, 'itnSnowDeep'));
});

test('Beco e Abismo: o lampião quebra com item arremessado, apaga e acende de novo depois', () => {
  for (const stage of ['beco', 'abismo']) {
    const M = S.createMatch({ p1: 'monk', p2: 'tide', seed: 3, stage, skipIntro: true, items: true, fixtures: true });
    run(M, 2);
    M.props = []; M.propNextT = 1e9;
    const c = M.itnS.cl;
    const pr = S.prpSpawnOne(M, c.x, 0);
    pr.y = c.y + 30; pr.vx = 0; pr.vy = 0; pr.thrownBy = 0;
    const ev = run(M, 2);
    assert.ok(has(ev, 'itnLampBreak'), stage);
    assert.equal(c.st, 1);
    const ev2 = run(M, c.dark + 2);
    assert.ok(has(ev2, 'itnLampLit'));
  }
});

// ---------- 11. determinismo ----------
test('com itens novos, eventos e clima a luta é determinística e o replay por structuredClone bate', () => {
  for (const stage of ['conves', 'beco', 'mercado', 'bambuzal', 'temple', 'lunar']) {
    const go = () => {
      const M = S.createMatch({ p1: 'tide', p2: 'monk', seed: 11, stage, skipIntro: true, items: true, fixtures: true });
      const a = S.createAI(0, 'aggressive', 9, 8), b = S.createAI(1, 'defensive', 6, 8);
      const ins = [];
      let snap = null, snapAt = 0;
      for (let f = 0; f < 1800 && M.phase !== 'matchEnd'; f++) {
        if (f === 900) { snap = structuredClone(M); snapAt = ins.length; }
        const i = [S.aiInput(a, M), S.aiInput(b, M)];
        ins.push(i);
        S.stepMatch(M, i);
      }
      return { M, ins, snap, snapAt };
    };
    const r1 = go(), r2 = go();
    assert.equal(key(r1.M), key(r2.M), stage);
    if (r1.snap) {
      const R = r1.snap;
      for (let k = r1.snapAt; k < r1.ins.length; k++) S.stepMatch(R, r1.ins[k]);
      assert.equal(key(R), key(r1.M), `${stage} replay`);
    }
  }
});

// ---------- 12. IA ----------
function aiUses(level, stage, kind, o = {}) {
  const { M, A, B } = setup(stage, kind, o);
  if (o.hurt) A.hp -= o.hurt;
  if (o.bhp) B.hp = Math.round(B.hpMax * o.bhp);
  const ai = S.createAI(0, 'aggressive', level, 8);
  const ev = [];
  for (let f = 0; f < 900 && M.phase === 'fight'; f++) {
    S.stepMatch(M, [S.aiInput(ai, M), 0]);
    for (const e of M.events) ev.push(e.type + (e.use ? ':' + e.use : ''));
    if (ev.some(t => t.startsWith('itmUse:') || t === 'itnGlide' || t === 'itnDive')) break;
  }
  return ev;
}
test('IA dos níveis 6 a 9 usa cada item novo com critério; 1 a 5 nunca', () => {
  const cases = [
    ['conves', 'itnCroque', 'itmUse:hook', { gap: 320 }],
    ['bambuzal', 'itnUmbrella', null, { gap: 420 }],
    ['mercado', 'itnBao', 'itmUse:eat', { gap: 700, hurt: 200 }],
    ['beco', 'itnSmoke', 'itmUse:smoke', { gap: 200, x0: 700, bhp: 1 }],
    ['quebramar', 'itnNet', 'itmUse:net', { gap: 420 }],
    ['lunar', 'itnPumice', 'itmUse:ball', { gap: 560 }],
  ];
  for (const [stage, kind, want, o] of cases) {
    const hi = aiUses(8, stage, kind, o);
    if (want) assert.ok(hi.includes(want), `${kind}: nível 8 usa (${want})`);
    else assert.ok(hi.some(t => t === 'itnGlide' || t === 'itnDive' || t === 'itmUse:glide'), `${kind}: nível 8 usa`);
    // os níveis baixos nem pegam o item do chão
    const lo = aiUses(4, stage, kind, { ...o, pick: false });
    assert.ok(!lo.includes('itmPick'), `${kind}: nível 4 não pega`);
  }
});

test('IA reage: sai da rede apertando botões e corre para punir quem come na frente dela', () => {
  const { M, B } = setup('quebramar', 'itnNet', { gap: 300 });
  run(M, 2, I.HEAVY); run(M, 40, 0, 0, () => B.st === 'itnNet');
  assert.equal(B.st, 'itnNet');
  const ai = S.createAI(1, 'defensive', 9, 8);
  let n = 0;
  for (; n < 200 && B.st === 'itnNet'; n++) S.stepMatch(M, [0, S.aiInput(ai, M)]);
  assert.ok(n < S.ITN_NET.hold * 0.6, `nível 9 sai rápido (${n})`);
  // comer na cara da IA: ela vem
  const e = setup('mercado', 'itnBao', { gap: 300 });
  e.A.hp -= 100;
  const bi = S.createAI(1, 'defensive', 9, 8);
  const d0 = Math.abs(e.B.x - e.A.x);
  const ev = [];
  S.stepMatch(e.M, [I.HEAVY, 0]);
  for (let f = 0; f < 60; f++) { S.stepMatch(e.M, [f < 1 ? I.HEAVY : 0, S.aiInput(bi, e.M)]); for (const q of e.M.events) ev.push(q.type); }
  assert.ok(ev.includes('itnEatLost') || Math.abs(e.B.x - e.A.x) < d0 - 80, 'a IA foi punir');
});
