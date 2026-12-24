// Testes da Ikra, a Deusa dos Reflexos (motor 5.0, MoveGo): identidade e kit; cada golpe sai e acerta; a mecânica do
// ESPELHO (o Eixo, o Reflexo que repete com 45% do dano, a Pinça de Prata, a Travessia que troca de lugar ou recua
// cravando um Caco, Estilhaçar e os CACOS físicos num MoveGoWorld da simulação, o chamado que volta cortando, o espelho
// que o rival parte, o Espelho Líquido); invulnerabilidade a projétil, reflexo e radar comido do rival; simetria nos dois
// slots quadro a quadro, também Ikra contra Ikra; os dez combos contra tide, koi e kane; determinismo e replay; supremo;
// a IA rival que não enxerga as entidades sem corpo; a IA da Ikra; auditoria de efeitos e sons; pureza; a vista 5.0
// numa partida inteira (manto e crescente) e o boneco da seleção.
// Rodar: node --test tests/ikra.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { loadSim, simFiles, playMatch } from './harness.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = f => fs.readFileSync(path.join(root, f), 'utf8');
// durante a obra dos MultiGods, um kit alheio quebrado não derruba estes testes: sem ele, carrega o resto
const OTHERS = /(^|\/)(draw-|sfx-)?(ann|flux|roux|emiscero)(-[a-z]+)?\.js$/;
function loadSimSafe() {
  try { return loadSim(); } catch (err) {
    console.warn(`loadSim() falhou (${err.message.split('\n')[0]}); carregando sem os MultiGods em obra`);
    const ctx = vm.createContext({ console });
    const code = simFiles().filter(f => !OTHERS.test(f)).map(f => `// ---- ${f}\n${read(f)}`).join('\n;\n');
    const S = vm.runInContext(`${code}\n;({ buildRoster, createMatch, stepMatch, createAI, aiInput, aiConfig, aiLevelKey, CHARS, MOVES, PROJ, IN, AI_STYLES, AI_LEVELS, AI_LEVEL_ORDER, frameAdvantage, moveReach, hurtboxes, worldBox, spawnProjectile, holdProj, releaseHold, histAt, histPush, startMoveForTest: (M, F, id) => startMove(M, F, id, 0) })`, ctx, { filename: 'sim-bundle.js' });
    S.buildRoster();
    return S;
  }
}

const S = loadSimSafe();
const I = S.IN;
const C = S.CHARS.ikra;
const sim = name => S.createMatch.constructor(`return ${name}`)();
const ikrRefX = sim('ikrRefX'), killProj = sim('killProj'), mgHash = sim('mgHash');
const [OFF, FLY, REST, CALL] = ['IKR_C_OFF', 'IKR_C_FLY', 'IKR_C_REST', 'IKR_C_CALL'].map(sim);
const VISIBLE = Object.keys(C.moves).filter(k => !C.moves[k].hidden);

function match(p2 = 'tide', dist = 200, p1 = 'ikra', o = {}) {
  const M = S.createMatch(Object.assign({ p1, p2, seed: 5, skipIntro: true }, o));
  const [A, B] = M.fighters;
  A.x = -dist / 2; B.x = dist / 2; A.face = 1; B.face = -1;
  S.stepMatch(M, [0, 0]);
  return M;
}
function steps(M, n, a = 0, b = 0) {
  const ev = [];
  for (let i = 0; i < n; i++) {
    S.stepMatch(M, [typeof a === 'function' ? a(i) : a, typeof b === 'function' ? b(i) : b]);
    ev.push(...M.events.map(e => Object.assign({}, e)));
  }
  return ev;
}
const typ = (ev, t) => ev.filter(e => e.type === t);
const hitsOf = (ev, slot = 0) => ev.filter(e => e.type === 'hit' && e.slot === slot);
function run(M, F, id, n = 60) { S.startMoveForTest(M, F, id); return steps(M, n); }
// o Eixo traçado a ~170 u na frente dela (SD), com o rival forte para não cair
function withAxis(foe = 'kane', dist = 400) {
  const M = match(foe, dist), [A, B] = M.fighters;
  B.hp = B.hpMax = 3000;
  run(M, A, 'SD', 34);
  return M;
}

// ---------- identidade ----------
test('identidade: motor 5.0, 49 golpes nomeados, frases, status, aparelhos e perfil de movimento', () => {
  assert.equal(C.engine, 5);
  assert.equal(C.name, 'Ikra, a Deusa dos Reflexos');
  assert.equal(C.short, 'IKRA');
  assert.equal(C.glyph, '映');
  assert.equal(VISIBLE.length, 49);
  for (const id of Object.keys(C.moves)) assert.ok(C.moves[id].name && C.moves[id].name.length >= 3, `${id} sem nome`);
  for (const id of ['SN', 'SF', 'SD', 'SU', 'SB', 'JS', 'JSD', 'HD', 'HB', 'X']) assert.ok(C.moves[id].desc && C.moves[id].desc.length > 40, `${id} sem desc`);
  assert.ok(C.desc.length > 40 && C.desc.length <= 260, `desc com ${C.desc.length}`);
  const s = C.stats;
  assert.deepEqual([s.hp, s.walkF, s.walkB, s.run, s.maxJumps, s.weight], [950, 255, 225, 605, 2, 0.92]);
  assert.equal(C.R.s, 1.02);
  assert.equal(C.look.bloodless, '#9ecbff', 'deusa de espelho não sangra');
  for (const n of ['fid.ikrSpin', 'fid.ikrCloak', 'fid.ikrGaze', 'cine.ikrGaleria', 'intro', 'victory', 'getup', 'land']) assert.ok(C.anims[n], `animação ${n}`);
  assert.match(read('src/fighters/draw-ikra-motion.js'), /defineMotion\('ikra', \{/);
  assert.match(read('src/fighters/draw-ikra.js'), /attach: ikrLookAttach/);
  assert.match(read('src/moves/ikra-extra.js'), /new MoveGoWorld\(IKR_NB, IKR_NJ/);
});

// ---------- cada golpe ----------
test('cada golpe sai e acerta o rival parado (chão, ar, especiais e combos)', () => {
  const AIR = { JL: I.LIGHT, JK: I.KICK, JH: I.HEAVY, JLD: I.LIGHT | I.DOWN, JHD: I.HEAVY | I.DOWN, JKD: I.KICK | I.DOWN, JS: I.SPECIAL, JSD: I.SPECIAL | I.DOWN };
  // o Eixo (SD), a Travessia (SB) e o Espelho Líquido (HB) não batem sozinhos: estão nos testes da mecânica
  const SKIP = new Set(['X', 'SD', 'SB', 'HB']);
  const miss = [];
  for (const id of VISIBLE) {
    if (SKIP.has(id)) continue;
    let ok = false;
    for (const dist of [80, 120, 170, 240, 340]) {
      if (ok) break;
      for (const w of AIR[id] ? [6, 10, 16, 20, 26, 30, 36, 40] : [0]) {
        const M = match('kane', dist), [A, B] = M.fighters;
        B.hp = B.hpMax = 3000;
        if (AIR[id]) { steps(M, 1, I.UP); steps(M, w); steps(M, 1, AIR[id]); } else S.startMoveForTest(M, A, id);
        if (hitsOf(steps(M, 110)).length) { ok = true; break; }
      }
    }
    if (!ok) miss.push(id);
  }
  assert.deepEqual(miss, []);
});

// ---------- a mecânica ----------
test('Traçar o Espelho: o Eixo nasce a ~170 u na frente, dura 6 s e o Reflexo fica do outro lado do plano', () => {
  const M = match('kane', 400), [A] = M.fighters;
  const ev = run(M, A, 'SD', 30);
  const ax = typ(ev, 'ikrAxis');
  assert.equal(ax.length, 1, 'o Eixo nasceu');
  assert.ok(Math.abs(A.ikrAxX - (A.x + 170)) < 6, `Eixo em ${A.ikrAxX.toFixed(1)} (Ikra em ${A.x})`);
  assert.ok(A.ikrAxT > 300 && A.ikrAxT <= 360 && A.ikrAxMax === 360, `tempo ${A.ikrAxT}/${A.ikrAxMax}`);
  assert.ok(Math.abs(ikrRefX(A) - (2 * A.ikrAxX - A.x)) < 1e-9, 'o Reflexo espelha a Ikra no plano');
  // o tempo acaba e o Eixo some com o evento de fim
  const ev2 = steps(M, A.ikrAxT + 2);
  assert.equal(A.ikrAxT, 0);
  assert.ok(typ(ev2, 'ikrAxisEnd').some(e => e.why === 'time'), 'fim por tempo');
  // perto da parede, o Reflexo fica dentro da arena
  const M2 = match('kane', 400), [A2] = M2.fighters;
  A2.x = 700; A2.face = 1;
  run(M2, A2, 'SD', 30);
  const lim = sim('ikrLim')();
  assert.ok(Math.abs(ikrRefX(A2)) <= lim + 1e-9, `Reflexo em ${ikrRefX(A2)} (limite ${lim})`);
});

test('o Reflexo repete o golpe com 45% do dano; com o rival entre os dois, a Pinça de Prata fecha', () => {
  // só o Reflexo alcança o rival
  {
    const M = withAxis(), [A, B] = M.fighters;
    B.x = ikrRefX(A) - 70; S.stepMatch(M, [0, 0]);
    const hp0 = B.hp, ev = run(M, A, 'H', 50);
    assert.deepEqual(typ(ev, 'ikrRefHit').map(e => e.r), ['hit']);
    assert.equal(hp0 - B.hp, Math.round(C.moves.H.hits[0].dmg * 0.45), `dano do Reflexo ${hp0 - B.hp}`);
  }
  // os dois acertam: a Pinça
  for (const d of [90, 130]) {
    const M = withAxis(), [A, B] = M.fighters;
    B.x = A.ikrAxX + 4; A.x = B.x - d; A.face = 1; B.face = -1; S.stepMatch(M, [0, 0]);
    const hp0 = B.hp, ev = run(M, A, 'H', 50);
    assert.equal(typ(ev, 'ikrPinca').length, 1, `Pinça a ${d} u`);
    assert.equal(typ(ev, 'ikrRefHit').length, 1);
    assert.ok(hp0 - B.hp > C.moves.H.hits[0].dmg, `a Pinça soma (${hp0 - B.hp})`);
  }
  // as duas Lâminas: a dela e a gêmea do Reflexo fecham a Pinça
  {
    const M = withAxis(), [A, B] = M.fighters;
    B.x = A.ikrAxX; A.x = B.x - 300; S.stepMatch(M, [0, 0]);
    const ev = run(M, A, 'SN', 70);
    assert.equal(hitsOf(ev).length, 2, 'as duas lâminas acertam');
    assert.equal(typ(ev, 'ikrPinca').length, 1);
  }
});

test('Travessia pelo Vidro: com o Eixo troca de lugar com o Reflexo e o rastro corta; sem ele recua e crava um Caco', () => {
  {
    const M = match('kane', 140), [A, B] = M.fighters;
    B.hp = B.hpMax = 3000;
    run(M, A, 'SD', 34);
    B.x = A.ikrAxX; S.stepMatch(M, [0, 0]);
    const x0 = A.x, refx = ikrRefX(A), hp0 = B.hp, ev = run(M, A, 'SB', 30);
    assert.equal(typ(ev, 'ikrSwap').length, 1);
    assert.ok(Math.abs(A.x - refx) < 40, `foi para onde estava o Reflexo (${A.x.toFixed(0)} ~ ${refx.toFixed(0)})`);
    assert.ok(A.x > B.x && x0 < B.x, 'passou para o outro lado do rival');
    assert.equal(A.face, -1, 'virou para o rival');
    assert.deepEqual(typ(ev, 'ikrTrailHit').map(e => e.r), ['hit']);
    assert.ok(hp0 - B.hp > 0, 'o rastro cortou');
  }
  {
    const M = match('kane', 200), [A] = M.fighters;
    const x0 = A.x, ev = run(M, A, 'SB', 30);
    assert.ok(A.x - x0 < -40, `recuou ${(A.x - x0).toFixed(0)} u`);
    assert.equal(typ(ev, 'ikrCacoPlant').length, 1);
    assert.equal(A.ikrCS.filter(s => s === REST).length, 1, 'um Caco cravado no chão');
    // a recarga da Travessia
    assert.ok(A.cd && A.cd.SB > 0, 'recarga');
  }
});

test('Estilhaçar: o vidro vira quatro Cacos físicos que cortam, assentam no chão e voltam cortando no chamado', () => {
  const M = withAxis(), [A, B] = M.fighters;
  B.x = A.ikrAxX + 30; S.stepMatch(M, [0, 0]);
  const hp0 = B.hp, ev = run(M, A, 'HD', 120);
  assert.deepEqual(typ(ev, 'ikrShatter').map(e => e.mode), ['hd']);
  assert.equal(A.ikrAxT, 0, 'o Eixo foi gasto');
  assert.ok(typ(ev, 'ikrCacoCut').length >= 1, 'os Cacos cortaram');
  assert.ok(hp0 - B.hp > 0);
  assert.equal(typ(ev, 'ikrCacoRest').length, 4, 'os quatro assentaram');
  assert.equal(A.ikrCS.join(''), [REST, REST, REST, REST].join(''));
  // os Cacos são corpos de verdade, parados no chão (o mundo é o Float64Array F.ikrW)
  assert.equal(Object.prototype.toString.call(A.ikrW), '[object Float64Array]');
  const pts = C.cameraPoints(A);
  assert.ok(pts && pts.length === 4, 'quatro pontos para a câmera');
  for (const q of pts) assert.ok(q[1] > -30 && q[1] <= 0.5, `Caco no chão (y ${q[1].toFixed(1)})`);
  // o chamado: voltam para ela, cortando quem estiver no caminho
  B.x = A.x + 120; S.stepMatch(M, [0, 0]);
  const hp1 = B.hp, ev2 = run(M, A, 'SU', 80);
  assert.deepEqual(typ(ev2, 'ikrCall').map(e => e.n), [4]);
  assert.ok(typ(ev2, 'ikrCacoCut').length >= 1 && hp1 - B.hp > 0, 'voltaram cortando');
  assert.equal(typ(ev2, 'ikrCacoHome').length, 4);
  assert.equal(A.ikrCS.join(''), [OFF, OFF, OFF, OFF].join(''));
  void CALL; void FLY;
});

test('o rival parte o espelho com dois golpes fortes no plano: Cacos sem gume; o Espelho Líquido absorve o golpe', () => {
  {
    const M = withAxis(), [A, B] = M.fighters;
    A.x = 500; B.x = A.ikrAxX - 60; B.face = 1; S.stepMatch(M, [0, 0]);
    const ev = [];
    for (let k = 0; k < 2; k++) { B.x = A.ikrAxX - 60; ev.push(...run(M, B, 'H', 40)); }
    assert.equal(typ(ev, 'ikrAxisCrack').length, 2, 'duas trincas');
    assert.deepEqual(typ(ev, 'ikrShatter').map(e => e.mode), ['break']);
    assert.equal(A.ikrAxT, 0);
    assert.equal(typ(ev, 'ikrCacoCut').length, 0, 'o espelho partido não corta');
  }
  {
    const M = match('kane', 120), [A, B] = M.fighters;
    S.startMoveForTest(M, A, 'HB'); steps(M, 2);
    const hp0 = A.hp, ev = run(M, B, 'H', 40);
    assert.equal(typ(ev, 'ikrAbsorb').length, 1);
    assert.equal(A.hp, hp0, 'nenhum dano');
  }
});

test('o rival: Lâmina rebatida pelo giro de reflexo, Cacos que atravessam a invulnerabilidade a projétil, radar comido', () => {
  // o Giro de Guarda da Lança da Tempestade rebate a Lâmina: o rival não sofre, a Ikra leva
  {
    const M = match('storm', 420), [A, B] = M.fighters, hpA = A.hp, hpB = B.hp;
    S.startMoveForTest(M, A, 'SN');
    let started = false;
    const ev = [];
    for (let i = 0; i < 90; i++) {
      const R = M.projectiles.find(P => !P.dead && P.type === 'ikrLamina');
      if (!started && R && Math.abs(B.x - R.x) < 180) { S.startMoveForTest(M, B, 'SN'); started = true; }
      ev.push(...steps(M, 1));
    }
    assert.ok(started && typ(ev, 'reflect').length, 'rebatida');
    assert.equal(B.hp, hpB);
    assert.ok(A.hp < hpA, 'voltou contra ela');
  }
  // invulnerável a projétil: os Cacos passam sem cortar; sem a invulnerabilidade o chamado corta
  {
    const M = withAxis(), [A, B] = M.fighters;
    B.x = A.ikrAxX + 30; S.stepMatch(M, [0, 0]);
    const hp0 = B.hp;
    S.startMoveForTest(M, A, 'HD');
    const ev = [];
    for (let i = 0; i < 120; i++) { B.pinv = 1; ev.push(...steps(M, 1)); }
    assert.equal(typ(ev, 'ikrCacoCut').length, 0);
    assert.equal(B.hp, hp0);
    B.pinv = 0; B.x = A.x + 120; S.stepMatch(M, [0, 0]);
    const ev2 = run(M, A, 'SU', 80);
    assert.ok(typ(ev2, 'ikrCacoCut').length >= 1, 'sem a invulnerabilidade, a volta corta');
  }
  // o radar que outro kit come leva o gume do Caco
  {
    const M = withAxis(), [A, B] = M.fighters;
    B.x = A.ikrAxX + 200; S.stepMatch(M, [0, 0]);
    S.startMoveForTest(M, A, 'HD');
    let R = null;
    for (let i = 0; i < 40 && !R; i++) { steps(M, 1); R = M.projectiles.find(P => !P.dead && P.type === 'ikrCaco'); }
    assert.ok(R, 'o radar do Caco nasceu');
    const i = R.ikrI;
    killProj(M, R, 'swallow');
    steps(M, 2);
    assert.equal(A.ikrCH[i], 1, 'o Caco perdeu o gume');
  }
});

// ---------- simetria ----------
function mechScript(slot, foe, k) {
  const M = S.createMatch({ p1: slot ? foe : 'ikra', p2: slot ? 'ikra' : foe, seed: 5, skipIntro: true });
  const A = M.fighters[slot], B = M.fighters[1 - slot];
  A.x = -150 * k; B.x = 150 * k; A.face = k; B.face = -k;
  S.stepMatch(M, [0, 0]);
  const rows = [], fwd = k > 0 ? I.RIGHT : I.LEFT, back = k > 0 ? I.LEFT : I.RIGHT;
  const plan = i => (i === 0 ? I.SPECIAL | I.DOWN : i === 40 ? I.HEAVY : i === 90 ? I.SPECIAL | back : i === 150 ? I.SPECIAL | I.DOWN
    : i === 190 ? I.HEAVY | I.DOWN : i === 300 ? I.SPECIAL | I.UP : i === 380 ? I.SPECIAL : i > 420 && i < 450 ? fwd : i % 13 === 0 ? I.LIGHT : 0);
  for (let i = 0; i < 480; i++) {
    const a = plan(i);
    S.stepMatch(M, slot ? [0, a] : [a, 0]);
    const pts = A.ikrCS.map((s, c) => (s ? `${s}:${Math.round(((C.cameraPoints(A) || []).length) * 10 + c)}` : '0')).join('|');
    rows.push([A.mv, A.mf, A.st, A.face * k, A.ikrAxT, Math.round((A.ikrAxX - A.x) * k * 100), pts, B.st, B.face * k, B.hp, Math.round((B.x - A.x) * k * 100), Math.round(B.y * 100)].join(','));
  }
  return rows;
}
test('simetria: a mecânica no slot 0 e espelhada no slot 1, contra tide, koi e kane, quadro a quadro', () => {
  for (const foe of ['tide', 'koi', 'kane']) {
    const a = mechScript(0, foe, 1), b = mechScript(1, foe, -1);
    const i = a.findIndex((r, q) => r !== b[q]);
    assert.equal(i, -1, `${foe}: difere no quadro ${i}\n${a[i]}\n${b[i]}`);
  }
});

function iiScript(slot, k, plan, foePlan) {
  const M = S.createMatch({ p1: 'ikra', p2: 'ikra', seed: 11, skipIntro: true });
  const A = M.fighters[slot], B = M.fighters[1 - slot];
  A.x = -170 * k; B.x = 170 * k; A.face = k; B.face = -k;
  S.stepMatch(M, [0, 0]);
  const rows = [];
  const st = F => [Math.round(F.x * k * 100), Math.round(F.y * 100), F.face * k, F.hp, F.st, F.mv, F.mf, F.ikrAxT, Math.round(F.ikrAxX * k * 100), F.ikrCS.join(''), F.ikrAxHits].join(',');
  for (let i = 0; i < 600 && M.phase === 'fight'; i++) {
    const fa = A.face > 0 ? I.RIGHT : I.LEFT, ba = A.face > 0 ? I.LEFT : I.RIGHT, fb = B.face > 0 ? I.RIGHT : I.LEFT, bb = B.face > 0 ? I.LEFT : I.RIGHT;
    const a = plan(i, fa, ba), b = foePlan(i, fb, bb);
    S.stepMatch(M, slot ? [b, a] : [a, b]);
    rows.push(st(A) + '/' + st(B));
  }
  return rows;
}
test('Ikra contra Ikra: o mesmo resultado com as duas em qualquer slot, quadro a quadro (um gerente, foto antes de aplicar)', () => {
  const espelho = (i, f, b) => (i === 2 ? I.SPECIAL | I.DOWN : i > 30 && i < 50 ? f : i === 60 ? I.HEAVY : i === 110 ? I.SPECIAL | b : i === 170 ? I.SPECIAL | I.DOWN : i === 210 ? I.HEAVY | I.DOWN : i === 330 ? I.SPECIAL | I.UP : i === 400 ? I.SPECIAL : i % 17 === 0 ? I.LIGHT : 0);
  const guarda = (i, f, b) => (i % 90 === 45 ? I.SPECIAL : i % 90 === 70 ? I.KICK | I.DOWN : b);
  const mesmo = (i, f, b) => espelho((i + 7) % 600, f, b);
  const pesado = (i, f) => (i % 50 === 20 ? I.HEAVY : i % 50 < 15 ? f : 0);
  for (const [name, plan, foe] of [['espelho × guarda', espelho, guarda], ['espelho × espelho', espelho, mesmo], ['espelho × pesado', espelho, pesado]]) {
    const a = iiScript(0, 1, plan, foe), b = iiScript(1, -1, plan, foe);
    const i = a.findIndex((r, q) => r !== b[q]);
    assert.equal(i, -1, `${name}: difere no quadro ${i}\n${a[i]}\n${b[i]}`);
    assert.equal(a.length, b.length, `${name}: duração`);
  }
});

const FIRST = { LC: [I.LIGHT, 0], LCF: [I.LIGHT, 'F'], LCD: [I.LIGHT, I.DOWN], LCU: [I.LIGHT, I.UP], LCB: [I.LIGHT, 'B'], KC: [I.KICK, 0], KCF: [I.KICK, 'F'], KCD: [I.KICK, I.DOWN], KCU: [I.KICK, I.UP], KCB: [I.KICK, 'B'] };
function comboRun(slot, foe, fin, dist = 100) {
  const M = S.createMatch({ p1: slot ? foe : 'ikra', p2: slot ? 'ikra' : foe, seed: 5, skipIntro: true });
  const A = M.fighters[slot], B = M.fighters[1 - slot], k = slot ? -1 : 1;
  A.x = -dist / 2 * k; B.x = dist / 2 * k; A.face = k; B.face = -k;
  S.stepMatch(M, [0, 0]);
  const [bit, d] = FIRST[fin], rows = [];
  let seen = false, dmg = 0, hits = 0;
  for (let i = 0; i < 260; i++) {
    const fwd = (B.x - A.x) >= 0 ? I.RIGHT : I.LEFT, back = fwd === I.RIGHT ? I.LEFT : I.RIGHT;
    const dir = d === 'F' ? fwd : d === 'B' ? back : d, a = A.mv === fin ? 0 : dir | (i % 3 === 0 ? bit : 0);
    S.stepMatch(M, slot ? [0, a] : [a, 0]);
    if (A.mv === fin) seen = true;
    for (const e of M.events) if (seen && e.type === 'hit' && e.slot === slot) { dmg += e.dmg; hits++; }
    rows.push({ key: [A.mv, A.mf, A.ikrCS.join(''), A.ikrAxT, B.st, Math.round(B.hp)].join(','), dx: (B.x - A.x) * k, y: B.y });
    if (seen && A.mv !== fin && A.st !== 'attack') break;
  }
  return { rows, seen, dmg, hits, side: Math.sign(B.x - A.x) * k };
}
test('os dez combos fluidos fecham, iguais no slot 0 e no slot 1, contra tide, koi e kane', () => {
  for (const foe of ['tide', 'koi', 'kane']) {
    for (const fin in FIRST) {
      const a = comboRun(0, foe, fin), b = comboRun(1, foe, fin);
      assert.ok(a.seen, `${fin} x ${foe}: o combo fluido saiu`);
      assert.ok(a.hits >= 3, `${fin} x ${foe}: ${a.hits} acertos`);
      assert.equal(a.rows.length, b.rows.length, `${fin} x ${foe}: duração`);
      const i = a.rows.findIndex((r, q) => r.key !== b.rows[q].key);
      assert.equal(i, -1, `${fin} x ${foe}: slot 1 difere no quadro ${i}\n${i >= 0 && a.rows[i].key}\n${i >= 0 && b.rows[i].key}`);
      const dpos = Math.max(...a.rows.map((r, q) => Math.max(Math.abs(r.dx - b.rows[q].dx), Math.abs(r.y - b.rows[q].y))));
      assert.ok(dpos < 0.01, `${fin} x ${foe}: posição do rival difere ${dpos.toFixed(2)} u`);
      if (fin === 'LCB' || fin === 'KCB') assert.equal(a.side, -1, `${fin} x ${foe}: termina com o rival do outro lado`);
    }
  }
});

test('determinismo e replay: a cópia por structuredClone (com o Float64Array dos Cacos) segue bit a bit igual', () => {
  const M = withAxis('tide', 300), [A] = M.fighters;
  run(M, A, 'HD', 18);
  assert.ok(A.ikrCS.some(s => s === FLY), 'os Cacos estão voando');
  const copy = structuredClone(M);
  assert.equal(Object.prototype.toString.call(copy.fighters[0].ikrW), '[object Float64Array]');
  const plan = i => (i === 40 ? I.SPECIAL | I.UP : i === 90 ? I.SPECIAL | I.DOWN : i === 130 ? I.SPECIAL | I.LEFT : i % 7 === 0 ? I.LIGHT : 0);
  const hashes = MM => { const out = []; for (let i = 0; i < 220; i++) { S.stepMatch(MM, [plan(i), i % 11 === 0 ? I.KICK : 0]); const F = MM.fighters[0]; out.push(`${mgHash(F.ikrW)}:${MM.fighters[1].hp}:${F.ikrCS.join('')}:${F.ikrAxT}`); } return out; };
  assert.deepEqual(hashes(copy), hashes(M));
  const r1 = playMatch(S, { p1: 'ikra', p2: 'kane', seed: 7, l1: 'normal', l2: 'normal' }), r2 = playMatch(S, { p1: 'ikra', p2: 'kane', seed: 7, l1: 'normal', l2: 'normal' });
  assert.equal(r1.frames, r2.frames); assert.deepEqual(r1.wins, r2.wins);
  assert.equal(mgHash(r1.M.fighters[0].ikrW), mgHash(r2.M.fighters[0].ikrW));
});

// ---------- supremo ----------
test('supremo Galeria do Infinito Solar-Lunar: 260 ou mais, com a cinemática própria', () => {
  const M = match('kane', 220), [A, B] = M.fighters;
  A.meter = 100;
  const hp0 = B.hp;
  const ev = steps(M, 1, I.SUPER).concat(steps(M, 420));
  assert.ok(typ(ev, 'cineStart').length, 'cinemática');
  assert.ok(hp0 - B.hp >= 260, `dano ${hp0 - B.hp}`);
  const fx = new Set(typ(ev, 'cinefx').map(e => e.name));
  for (const n of ['ikrXLake', 'ikrXMirrors', 'ikrXIkraLight', 'ikrXFluxLight', 'ikrXCutGo', 'ikrXCross', 'ikrXClose', 'ikrXSettle']) assert.ok(fx.has(n), `cinefx ${n}`);
  assert.equal(typ(ev, 'ikrXSetup').length, 1);
  assert.equal(A.ikrAxT, 0, 'nada da mecânica sobra depois da cena');
});

// ---------- IA ----------
// o oráculo de out/porte45/chrono/fantasma.mjs: a mesma partida com as entidades sem corpo (o gerente e o eco do Reflexo)
// escondidas da lista só enquanto as duas IAs decidem. Se as partidas são iguais quadro a quadro, nenhuma IA as lê
test('as entidades sem corpo não mudam a IA rival (com e sem elas, a mesma partida quadro a quadro)', () => {
  const ghost = P => P.type === 'ikrMestre' || P.type === 'ikrEco';
  const wrapped = Object.assign(Object.create(S), { aiInput(a, M) { const keep = M.projectiles; M.projectiles = keep.filter(P => !ghost(P)); try { return S.aiInput(a, M); } finally { M.projectiles = keep; } } });
  let n = 0;
  for (const [foe, level, side] of [['kane', 'normal', 0], ['tide', 'mestre', 1], ['storm', 'mestre', 0]]) {
    const p = side === 0 ? ['ikra', foe] : [foe, 'ikra'];
    const trace = SX => { const t = []; const r = playMatch(SX, { p1: p[0], p2: p[1], s1: 'aggressive', s2: 'chaotic', l1: level, l2: level, seed: 41 + n * 7, maxFrames: 60 * 60 * 2, onFrame: M => { const [A, B] = M.fighters; t.push(`${A.x.toFixed(2)},${A.hp},${A.st},${B.x.toFixed(2)},${B.hp},${B.st}`); } }); return { t, r }; };
    const a = trace(S), b = trace(wrapped);
    const i = a.t.findIndex((r, q) => r !== b.t[q]);
    assert.equal(i, -1, `${foe} (${level}): a IA mudou no quadro ${i}`);
    n++;
  }
});

test('a IA da Ikra usa o espelho em partidas reais e termina partidas nos níveis 4 e 8', () => {
  let used = 0, n = 0;
  for (const level of ['normal', 'mestre']) for (const foe of ['tide', 'kane']) {
    let mech = 0;
    const r = playMatch(S, { p1: 'ikra', p2: foe, seed: 9 + n, l1: level, l2: level, onFrame: M => { for (const e of M.events) if (e.slot === 0 && (e.type === 'ikrAxis' || e.type === 'ikrSwap' || e.type === 'ikrShatter' || e.type === 'ikrCacoPlant')) mech++; } });
    assert.equal(r.M.phase, 'matchEnd', `${level} x ${foe} terminou`);
    if (mech) used++;
    n++;
  }
  assert.ok(used >= 3, `mecânica em ${used} de ${n} partidas`);
});

// ---------- auditoria de efeitos e sons, pureza ----------
const MOVE_SRC = ['ikra', 'ikra-special', 'ikra-plus', 'ikra-combos', 'ikra-extra'].map(f => read(`src/moves/${f}.js`)).join('\n');
const FX_SRC = ['ikra', 'ikra-combo', 'ikra-cine', 'ikra-extra'].map(f => read(`src/fx/${f}.js`)).join('\n') + read('src/fighters/draw-ikra.js');
const SFX_SRC = read('src/audio/sfx-ikra.js');
test('todos os sons, impactos, mvfx e eventos referenciados existem', () => {
  const uniq = (src, re) => [...new Set([...src.matchAll(re)].map(m => m[1]))];
  for (const n of uniq(MOVE_SRC + FX_SRC, /(?:sfx: |Sound\.sfx\()'(ikr\w+)'/g)) assert.ok(new RegExp(`\\b${n}\\(X, t, g[,)]`).test(SFX_SRC), `som ausente: ${n}`);
  for (const n of uniq(MOVE_SRC, /\bfx: '(ikr\w+)'/g)) assert.ok(new RegExp(`\\b${n}: \\(x, y`).test(FX_SRC), `impacto ausente: ${n}`);
  const evLines = MOVE_SRC.split('\n').filter(l => /^\s*ev: \[/.test(l)).join('\n');
  for (const n of uniq(evLines, /\[\d+, '(ikr\w+)'\]/g).concat(uniq(MOVE_SRC, /name: '(ikr\w+)', o:/g))) assert.ok(new RegExp(`\\b${n}\\(F`).test(FX_SRC), `mvfx ausente: ${n}`);
  for (const n of uniq(MOVE_SRC, /emit\(M, '(ikr\w+)'/g)) assert.ok(new RegExp(`\\b${n}\\(e`).test(FX_SRC), `evento ausente: ${n}`);
  for (const ev of ['ikrXLake', 'ikrXMirrors', 'ikrXIkraLight', 'ikrXFluxLight', 'ikrXCutGo', 'ikrXCross', 'ikrXClose', 'ikrXSettle']) assert.ok(new RegExp(`\\b${ev}\\(`).test(FX_SRC), `cinefx ausente: ${ev}`);
  // a Flux do supremo é a vista real dela (o molde do Puppet da seleção): nenhuma função ou constante da Flux chamada à
  // mão, nenhuma cópia do corpo dela (os nomes das animações dela, entre aspas, são o que a vista toca)
  const cine = read('src/fx/ikra-cine.js'), code = cine.replace(/\/\/.*$/gm, '').replace(/'[^'\n]*'/g, "''");
  assert.ok(!/\bflx[A-Z_]|\bFLX_/.test(code), 'ikra-cine.js não usa globais da Flux');
  assert.ok(!/ikrXFlux(Head|Skel|Draw|Arm|Leg|Torso|Cloak|Halo|Sun)|IKR_X_FLUX_K|IKR_FLX/.test(cine), 'ikra-cine.js sem a cópia à mão da Flux');
  assert.match(cine, /char: 'flux'/); assert.match(cine, /makeFighterView\(F, slot\)/); assert.match(cine, /drawFighter\(/);
});
test('pureza da simulação: sem Math.random, trigonometria do JS no mundo dos Cacos, DOM nem apresentação; tudo com o prefixo', () => {
  const src = (MOVE_SRC + read('src/fighters/ikra.js')).replace(/\/\/.*$/gm, '');
  for (const bad of ['Math.random', 'Kairos', 'Date.', 'performance.', 'document.', 'Particles', 'Effects.', 'G.views', 'Sound.']) assert.ok(!src.includes(bad), `proibido: ${bad}`);
  const world = read('src/moves/ikra-extra.js').replace(/\/\/.*$/gm, '');
  for (const bad of ['Math.sin', 'Math.cos', 'Math.atan2', 'Math.hypot', 'Math.exp', 'Math.pow', '**']) assert.ok(!world.includes(bad), `mundo dos Cacos: ${bad}`);
  const tops = [...src.matchAll(/^(?:function|const|let|class) ([A-Za-z_]\w*)/gm)].map(m => m[1]);
  for (const n of tops) assert.match(n, /^(ikr|IKR)/, `global sem prefixo: ${n}`);
  const view = ['src/fighters/draw-ikra-rig.js', 'src/fighters/draw-ikra.js', 'src/fighters/draw-ikra-motion.js', 'src/fighters/draw-ikra-extra.js', 'src/fx/ikra.js', 'src/fx/ikra-combo.js', 'src/fx/ikra-cine.js', 'src/fx/ikra-extra.js', 'src/audio/sfx-ikra.js'].map(read).join('\n').replace(/\/\/.*$/gm, '');
  for (const n of [...view.matchAll(/^(?:function|const|let|class) ([A-Za-z_]\w*)/gm)].map(m => m[1])) assert.match(n, /^(ikr|IKR|Ikr)/, `global da vista sem prefixo: ${n}`);
});
test('todos os sons SFX.ikr* sintetizam sem erro', () => {
  const param = () => ({ value: 0, setValueAtTime() {}, linearRampToValueAtTime() {}, exponentialRampToValueAtTime() {}, setTargetAtTime() {} });
  const node = () => ({ frequency: param(), detune: param(), gain: param(), Q: param(), pan: param(), playbackRate: param(), connect() {}, start() {}, stop() {} });
  const ac = { currentTime: 0, createOscillator: node, createBufferSource: node, createGain: node, createBiquadFilter: node, createStereoPanner: node, createWaveShaper: () => Object.assign(node(), { curve: null }), createDelay: node, createDynamicsCompressor: node, createConvolver: node };
  const X = { ac, sfx: node(), nb: { duration: 4 }, bb: { duration: 4 }, R: () => 0.5 };
  const { SFX } = vm.runInNewContext(`${read('src/engine/math.js')}\n;${read('src/audio/synth.js')}\n;${read('src/audio/sfx.js')}\n;${SFX_SRC}\n;({ SFX })`);
  const names = Object.keys(SFX).filter(k => k.startsWith('ikr'));
  assert.ok(names.length >= 20, `${names.length} sons`);
  for (const k of names) { SFX[k](X, 0, 1); SFX[k](X, 0, 1, { pitch: 1.3 }); }
});

// ---------- a vista 5.0 ----------
function viewCtx(extra = '') {
  const all = [...read('index.html').matchAll(/<script src="([^"]+)"><\/script>/g)].map(m => m[1]);
  const views = all.filter(f => /src\/(v2|v3|v4|v5)\/(?!kairos|debris)|fighters\/(ragdoll|view|draw[a-z0-9-]*)\.js/.test(f));
  const build = keep => {
    const ctx = vm.createContext({ console: { log() {}, error: console.error, warn() {} }, location: { search: '' },
      Particles: { spawn() {}, burst() {} }, PT: {}, Decals: new Proxy({}, { get: () => () => {} }) });
    const code = [...simFiles(), ...views].filter(keep).map(f => `// ---- ${f}\n${read(f)}`).join('\n;\n') + (extra ? `\n;\n${extra}` : '');
    const K = vm.runInContext(`${code}\n;({ buildRoster, CHARS, createMatch, stepMatch, createAI, aiInput, makeFighterView, startMove, PX, IN, drawFighter, drawShadow,
      V5: typeof FighterViewV5 !== 'undefined' ? FighterViewV5 : null, MOTION45: typeof MOTION45 !== 'undefined' ? MOTION45 : null,
      SIS: typeof ikrXSisterMake !== 'undefined' ? { ok: ikrXSisterOk, make: ikrXSisterMake, step: ikrXSisterStep, draw: ikrXSisterDraw, plan: IKR_X_SISTER_PLAN, cap: IKR_X_SISTER_CAP,
        sync: ikrXSisterSync, paint: ikrXSisterPaint } : null })`, ctx, { filename: 'ikra-view.js' });
    K.buildRoster();
    return K;
  };
  try { return build(() => true); } catch (err) {
    console.warn(`vista inteira falhou (${err.message.split('\n')[0]}); sem os MultiGods em obra`);
    return build(f => !OTHERS.test(f));
  }
}
function mockCtx() {
  const check = (...v) => { for (const x of v) assert.ok(Number.isFinite(x), `canvas recebeu valor não finito: ${x}`); };
  const grad = () => ({ addColorStop(o) { check(o); } });
  const target = {
    canvas: { width: 1280, height: 720 }, measureText: () => ({ width: 10 }), getTransform: () => ({ a: 1, b: 0, c: 0, d: 1, e: 640, f: 520 }), createPattern: () => null,
    createLinearGradient(a, b, c, d) { check(a, b, c, d); return grad(); }, createRadialGradient(a, b, c, d, e, f) { check(a, b, c, d, e, f); return grad(); },
    moveTo(x, y) { check(x, y); }, lineTo(x, y) { check(x, y); }, quadraticCurveTo(...a) { check(...a); }, bezierCurveTo(...a) { check(...a); },
    arc(x, y, r, a0, a1) { check(x, y, r, a0, a1); assert.ok(r >= 0, `raio ${r}`); }, ellipse(x, y, rx, ry, ...o) { check(x, y, rx, ry, ...o); assert.ok(rx >= 0 && ry >= 0, `elipse ${rx} ${ry}`); },
    translate(x, y) { check(x, y); }, rotate(a) { check(a); }, scale(x, y) { check(x, y); }, fillRect(...a) { check(...a); }, rect(...a) { check(...a); },
  };
  return new Proxy(target, { get: (o, k) => (k in o ? o[k] : typeof k === 'string' ? (() => {}) : undefined), set: (o, k, v) => { o[k] = v; return true; } });
}
function finite(view, label) {
  for (const j of ['hip', 'neck', 'head', 'eF', 'hF', 'eB', 'hB', 'kF', 'fF', 'kB', 'fB']) {
    const p = view.S[j];
    assert.ok(p && Number.isFinite(p[0]) && Number.isFinite(p[1]) && Math.abs(p[0]) < 6000 && Math.abs(p[1]) < 6000, `${label}: ${j} = ${p}`);
  }
  const ex = view.extra, cl = ex.cloak;
  for (let i = 0; i < cl.n; i++) assert.ok(Number.isFinite(cl.x[i]) && Number.isFinite(cl.y[i]), `${label}: manto`);
  assert.ok(Number.isFinite(ex.cres.x + ex.cres.y + ex.cres.a), `${label}: crescente`);
}
// o MANTO medido nos nós (molde: out/multigods/ikra/vista-ikra.mjs): o ângulo de cada segmento com o "para baixo" do
// corpo no cone de −7° a 74°, as colunas sem cruzar, a dobra no ar ≤ 29°, o elo sem esticar e o crescente atrás das costas
function cloakMeter() {
  const DEG = 180 / Math.PI, COLS = 4, ROWS = 6;
  const a = { n: 0, lo: Infinity, hi: -Infinity, cross: 0, bend: 0, stretch: 0, back: Infinity };
  a.measure = view => {
    const S2 = view.S, ex = view.extra, cl = ex.cloak;
    if (!cl.ready) return;
    const f = Math.sign(S2.face) || 1;
    let ux = S2.neck[0] - S2.hip[0], uy = S2.neck[1] - S2.hip[1];
    const d = Math.hypot(ux, uy) || 1; ux /= d; uy /= d;
    const ox = uy * f, oy = -ux * f, dx = -ux, dy = -uy;
    a.n++;
    const ang = [];
    for (let c = 0; c < COLS; c++) {
      ang.push([]);
      for (let r = 1; r < ROWS; r++) {
        const i0 = (r - 1) * COLS + c, i1 = r * COLS + c, sx = cl.x[i1] - cl.x[i0], sy = cl.y[i1] - cl.y[i0];
        const t = Math.atan2(sx * ox + sy * oy, sx * dx + sy * dy) * DEG;
        ang[c].push(t); a.lo = Math.min(a.lo, t); a.hi = Math.max(a.hi, t);
      }
    }
    for (let c = 1; c < COLS; c++) for (let r = 0; r < ROWS - 1; r++) if (ang[c - 1][r] - ang[c][r] > 0.5) { a.cross++; break; }
    for (let c = 0; c < COLS; c++) for (let r = 1; r < ROWS - 1; r++) if (!(cl.floorRows & ((1 << r) | (1 << (r + 1))))) a.bend = Math.max(a.bend, Math.abs(ang[c][r] - ang[c][r - 1]));
    a.stretch = Math.max(a.stretch, cl.stretch());
    if (ex.cres.ready) {
      const fa = Math.max(0.35, Math.abs(S2.face));
      a.back = Math.min(a.back, ((ex.cres.x - S2.neck[0]) * ox + (ex.cres.y - S2.neck[1]) * oy) / (S2.R.s * fa));
    }
  };
  a.check = label => {
    assert.ok(a.lo >= -7.5 && a.hi <= 74.5, `${label}: manto de ${a.lo.toFixed(1)}° a ${a.hi.toFixed(1)}° (cone −7° a 74°)`);
    assert.equal(a.cross, 0, `${label}: colunas cruzadas em ${a.cross} quadros`);
    assert.ok(a.bend <= 29.5, `${label}: dobra no ar ${a.bend.toFixed(1)}°`);
    assert.ok(a.stretch <= 1.0001, `${label}: elo ${a.stretch.toFixed(3)}`);
    assert.ok(a.back >= 23.5, `${label}: crescente a ${a.back.toFixed(1)} u atrás da linha das costas`);
  };
  return a;
}

test('manto da noite e crescente: no cone, sem cruzar, sem dobra no ar, sem esticar (andar 1500 q, parado, pulos, golpes, supremo)', () => {
  const K = viewCtx(), I2 = K.IN;
  const M = K.createMatch({ p1: 'ikra', p2: 'kane', seed: 3, skipIntro: true });
  const [A, B] = M.fighters;
  A.x = -500; B.x = 700;
  const v = K.makeFighterView(A, 0), acc = cloakMeter();
  const go = (n, inp) => { for (let i = 0; i < n; i++) { K.stepMatch(M, [typeof inp === 'function' ? inp(i) : inp, 0]); v.step(A, M.hitstop > 0); acc.measure(v); } };
  const plan = i => { const k = i % 300; return k < 90 ? I2.RIGHT : k < 120 ? 0 : k < 210 ? I2.LEFT : k < 230 ? 0 : k < 232 ? I2.RIGHT : k < 236 ? 0 : I2.RIGHT; };
  for (let i = 0; i < 1500; i++) { go(1, plan(i)); if (A.x > 400) A.x = -500; }
  A.x = -300; go(240, 0);
  for (const dir of [0, I2.RIGHT, I2.LEFT, I2.RIGHT]) { go(1, I2.UP | dir); go(70, dir); A.x = Math.max(-500, Math.min(300, A.x)); }
  go(1, I2.UP); go(14, 0); go(1, I2.UP); go(80, 0);
  B.x = A.x + 180; B.face = -1;
  for (const inp of [I2.HEAVY, I2.KICK, I2.KICK | I2.LEFT, I2.KICK | I2.DOWN, I2.KICK | I2.UP, I2.HEAVY | I2.RIGHT, I2.KICK | I2.RIGHT, I2.LIGHT, I2.HEAVY | I2.UP, I2.HEAVY | I2.DOWN, I2.SPECIAL, I2.SPECIAL | I2.RIGHT]) {
    go(1, inp); go(55, 0); B.x = A.x + 180; B.hp = B.hpMax;
  }
  go(1, I2.SPECIAL | I2.DOWN); go(40, 0); go(1, I2.SPECIAL | I2.LEFT); go(50, 0);
  B.x = A.x + 220; A.meter = 100; go(1, I2.SUPER); go(420, 0);
  acc.check('roteiro');
  assert.equal(v.extra.cloakResets, 0, 'o manto nunca disparou');
  assert.ok(acc.n > 3000);
});

test('vista 5.0: partida inteira contra a IA com esqueleto, manto e crescente finitos; o HUD desenha', () => {
  const K = viewCtx();
  assert.ok(K.MOTION45 && K.MOTION45.ikra, 'perfil registrado');
  const M = K.createMatch({ p1: 'ikra', p2: 'kane', seed: 11 });
  const vs = M.fighters.map((F, i) => K.makeFighterView(F, i));
  assert.ok(vs[0] instanceof K.V5, 'vista 5.0 (MoveGo)');
  const ai = [K.createAI(0, 'aggressive', 19, 'mestre'), K.createAI(1, 'chaotic', 23, 'mestre')];
  const ctx = mockCtx(), L = K.CHARS.ikra.look, acc = cloakMeter();
  let f = 0, labels = new Set();
  while (M.phase !== 'matchEnd' && f < 60 * 60 * 6) {
    K.stepMatch(M, [K.aiInput(ai[0], M), K.aiInput(ai[1], M)]);
    for (const e of M.events) if (e.type === 'hit') vs[e.target].impulse(e, e.dmg);
    for (let i = 0; i < 2; i++) vs[i].step(M.fighters[i], M.hitstop > 0);
    const F = M.fighters[0];
    acc.measure(vs[0]);
    if (f % 3 === 0) finite(vs[0], `quadro ${f} (${F.st} ${F.mv})`);
    if (f % 15 === 0) {
      K.drawFighter(ctx, vs[0], vs[0].S, { time: f / 60, frame: f, alpha: 1, M });
      L.hudDraw(ctx, M, F, { x: 20, y: 20, w: 300, h: 18, K: 1, side: 0 });
      L.hudDraw(ctx, M, F, { x: 900, y: 20, w: 300, h: 18, K: 1, side: 1 });
      const lb = L.hudLabel(M, F);
      if (lb) labels.add(lb.text.split(' ·')[0].replace(/ \d.*$/, ''));
    }
    f++;
  }
  assert.equal(M.phase, 'matchEnd');
  acc.check('partida contra a IA');
  assert.equal(vs[0].extra.cloakResets, 0, 'o manto nunca disparou');
  assert.ok(labels.has('SEM ESPELHO') && labels.size >= 2, `rótulos do HUD: ${[...labels].join(', ')}`);
});

test('o boneco da seleção (sem estado de luta, env.M null) desenha a Ikra em todas as animações de cena', () => {
  const K = viewCtx();
  const F = { char: 'ikra', slot: 0, x: 0, y: 0, vx: 0, vy: 0, face: 1, st: 'idle', anim: 'idle', af: 0, aseq: 0, armorT: 0 };
  const view = K.makeFighterView(F, 0), ctx = mockCtx();
  for (const anim of ['idle', 'intro', 'victory', 'fid.ikrSpin', 'fid.ikrCloak', 'fid.ikrGaze']) {
    F.anim = anim; F.af = 0; F.aseq++;
    for (let i = 0; i < 160; i++) { F.af++; view.step(F, false); K.drawShadow(ctx, view.S); K.drawFighter(ctx, view, view.S, { time: i / 60, frame: i, alpha: 1, M: null }); }
    finite(view, anim);
  }
  // o HUD fora da partida (sem M) não quebra
  const L = K.CHARS.ikra.look, G = { ikrCS: [0, 0, 0, 0], ikrAxT: 0, cd: {} };
  L.hudDraw(ctx, null, G, { x: 0, y: 0, w: 200, h: 18, K: 1, side: 0 });
  assert.equal(L.hudLabel(null, G).text, 'SEM ESPELHO');
});

test('a Flux do supremo é a vista real dela (molde do Puppet): chaves em ordem, corpo inteiro se mexendo, valores finitos', () => {
  // o ajudante de src/fx/ikra-cine.js, do plano das chaves até antes da Ikra de luz, rodado no contexto da vista
  const cine = read('src/fx/ikra-cine.js'), a = cine.indexOf('const IKR_X_SISTER_PLAN'), b = cine.indexOf('// a Ikra de luz dentro do espelho');
  assert.ok(a > 0 && b > a, 'ajudante da irmã no ikra-cine.js');
  const K = viewCtx(`const IKR_X_GOLD_RGB = '255,206,110';\n${cine.slice(a, b)}`);
  const plan = K.SIS.plan;
  for (let i = 1; i < plan.length; i++) assert.ok(plan[i][0] > plan[i - 1][0], `chave ${plan[i][0]} depois de ${plan[i - 1][0]}`);
  if (!K.CHARS.flux) { assert.equal(K.SIS.ok(), false, 'sem a Flux, a cinemática segue sem ela'); return; }
  assert.ok(K.SIS.ok());
  const found = plan.filter(k => K.CHARS.flux.anims[k[1]]).length;
  assert.ok(found >= plan.length - 2, `animações reais da Flux no plano: ${found} de ${plan.length}`);
  const P = K.SIS.make(0, -1, 1), ctx = mockCtx(), seen = [];
  const env = { time: 0, frame: 0, cam: null, alpha: 1, M: null, V: null };
  while (P.f <= K.SIS.cap) {
    K.SIS.step(P);
    if (P.f % 10 === 0) {
      const S = P.view.S;
      for (const j of ['hip', 'neck', 'head', 'eF', 'hF', 'eB', 'hB', 'kF', 'fF', 'kB', 'fB']) assert.ok(Number.isFinite(S[j][0]) && Number.isFinite(S[j][1]), `quadro ${P.f}: ${j}`);
      K.SIS.draw(ctx, P, env, 1);
      seen.push(['hip', 'head', 'hF', 'hB', 'fF', 'fB'].map(j => [S[j][0], S[j][1]]));
    }
  }
  // o corpo inteiro se mexe: cabeça, as duas mãos e os dois pés andam bastante ao longo da cena (não só um braço)
  const span = k => { let lo = [Infinity, Infinity], hi = [-Infinity, -Infinity]; for (const q of seen) { lo = lo.map((v, i) => Math.min(v, q[k][i])); hi = hi.map((v, i) => Math.max(v, q[k][i])); } return Math.hypot(hi[0] - lo[0], hi[1] - lo[1]); };
  for (const [k, n, min] of [[1, 'cabeça', 12], [2, 'mão da frente', 30], [3, 'mão de trás', 30], [4, 'pé da frente', 12], [5, 'pé de trás', 12]]) assert.ok(span(k) >= min, `${n} anda ${span(k).toFixed(1)} u na cena`);
});

test('a Flux do supremo que lança erro sai da cena (e.sister = false): a cinemática segue e a pilha do canvas fecha', () => {
  const cine = read('src/fx/ikra-cine.js'), a = cine.indexOf('const IKR_X_SISTER_PLAN'), b = cine.indexOf('// a Ikra de luz dentro do espelho');
  const K = viewCtx(`const IKR_X_GOLD_RGB = '255,206,110';\n${cine.slice(a, b)}`);
  if (!K.CHARS.flux) return;
  const st = f => ({ f, A: { slot: 0 } }), env = { time: 0, frame: 0, cam: null, alpha: 1, M: null, V: null };
  // erro no passo da vista: a irmã sai e não renasce no resto da cena
  const e = { mR: 300, side: 1 }, P = K.SIS.sync(e, st(10));
  assert.ok(P && P.f === 11, 'a irmã nasce e anda até o quadro da cena');
  P.view.step = () => { throw new Error('vista quebrada'); };
  assert.equal(K.SIS.sync(e, st(20)), null);
  assert.equal(e.sister, false, 'erro no passo: irmã ausente');
  assert.equal(K.SIS.sync(e, st(30)), null, 'ausente até o fim da cena');
  // erro no desenho, no meio da vista dela (com save() aninhados abertos): a pilha volta a zero e a irmã sai
  const base = mockCtx();
  const mk = (failAt) => {
    const r = { depth: 0, calls: 0, thrown: false };
    r.save = function () { r.depth++; }; r.restore = function () { r.depth--; };
    r.ctx = new Proxy({ save: r.save, restore: r.restore }, {
      get(o, k) {
        if (k in o) return o[k];
        const v = base[k];
        if (typeof v !== 'function') return v;
        return (...args) => { if (failAt && !r.thrown && r.depth >= 2 && ++r.calls >= failAt) { r.thrown = true; throw new Error('canvas quebrado'); } return v(...args); };
      },
      set(o, k, v) { o[k] = v; return true; },
    });
    return r;
  };
  const ok = mk(0), e1 = { mR: 300, side: 1 }, P1 = K.SIS.sync(e1, st(100));
  K.SIS.paint(ok.ctx, e1, P1, env, 1);
  assert.equal(ok.depth, 0, 'desenho sem erro: pilha fechada');
  assert.equal(e1.sister, P1, 'desenho sem erro: a irmã continua');
  assert.equal(ok.ctx.save, ok.save, 'o save() do canvas volta a ser o dele');
  const bad = mk(25), e2 = { mR: 300, side: 1 }, P2 = K.SIS.sync(e2, st(100));
  K.SIS.paint(bad.ctx, e2, P2, env, 1);
  assert.ok(bad.thrown, 'o canvas lançou no meio da vista da Flux');
  assert.equal(bad.depth, 0, 'os save() que a vista deixou abertos foram fechados');
  assert.equal(e2.sister, false, 'erro no desenho: irmã ausente');
  assert.equal(bad.ctx.save, bad.save); assert.equal(bad.ctx.restore, bad.restore);
  assert.equal(K.SIS.sync(e2, st(110)), null, 'e não volta no quadro seguinte');
});
