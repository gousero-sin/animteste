// Testes do Emiscero, o Olho do Furacão (motor 5.0 + 3DMatrix) · simulação: identidade, os 49 golpes, as aberturas, os dez
// combos (dano, lado, parede, L e K em qualquer ordem e ritmo), simetria nos dois slots, espelho, replay, supremo e IA.
// A mecânica do furacão fica em tests/emiscero-kit.test.mjs; desenho e som em tests/emiscero-vista.test.mjs.
// Rodar: node --test tests/emiscero.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { loadSim } from './harness.mjs';

const S = loadSim(), I = S.IN, C = S.CHARS.emiscero;
const read = f => fs.readFileSync(new URL('../' + f, import.meta.url), 'utf8');
const sim = name => C.onStart.constructor(`return ${name}`)();
const IDS = ('L1 L2 H HF HU K KD JL JK JH JLD JHD JKD SN SF SD SU SB HD HB JS JSD X LF LU LD LB KF KU KB '
  + 'LC LF2 LCF LD2 LCD LU2 LCU LB2 LCB K2 KC KF2 KCF KD2 KCD KU2 KCU KB2 KCB').split(' ');
const COMBOS = ['LC', 'LCF', 'LCD', 'LCU', 'LCB', 'KC', 'KCF', 'KCD', 'KCU', 'KCB'];
const lim = () => { const A = sim('ARENA'); return A.half - A.wallPad; };

function match(p2 = 'tide', dist = 200) {
  const M = S.createMatch({ p1: 'emiscero', p2, seed: 5, skipIntro: true });
  const [A, B] = M.fighters;
  A.x = -dist / 2; B.x = dist / 2; A.face = 1; B.face = -1;
  S.stepMatch(M, [0, 0]);
  return M;
}
function steps(M, n, a = 0, b = 0, each) {
  const ev = [];
  for (let i = 0; i < n; i++) {
    S.stepMatch(M, [typeof a === 'function' ? a(i) : a, typeof b === 'function' ? b(i) : b]);
    ev.push(...M.events.map(e => Object.assign({}, e)));
    if (each) each(i);
  }
  return ev;
}
const run = (M, F, id, n) => { S.startMoveForTest(M, F, id); return steps(M, n); };
const hitsOf = (ev, slot = 0) => ev.filter(e => e.type === 'hit' && e.slot === slot);

test('identidade: 49 golpes com nome próprio, descrições, números da ficha e nada do sistema antigo', () => {
  assert.equal(C.engine, 5); assert.equal(C.short, 'EMISCERO'); assert.equal(C.glyph, '霆');
  assert.equal(IDS.length, 49);
  for (const id of IDS) { assert.ok(C.moves[id], id); assert.ok(C.moves[id].name, `${id} sem nome`); }
  const names = IDS.map(id => C.moves[id].name);
  assert.equal(new Set(names).size, names.length, 'nomes repetidos');
  for (const id of ['SN', 'SF', 'SD', 'SU', 'SB', 'JS', 'JSD', 'HD', 'HB', 'X']) assert.ok((C.moves[id].desc || '').length > 40, `desc de ${id}`);
  const s = C.stats;
  assert.deepEqual([s.hp, s.weight, s.walkF, s.walkB, s.run, s.jumpV, s.maxJumps, s.gravity, C.rig.scale], [1040, 1.12, 228, 200, 560, 1320, 2, 3400, 1.07]);
  assert.ok(C.desc.length >= 40 && C.desc.length <= 230, `desc ${C.desc.length}`);
  assert.ok(!Object.keys(S.PROJ).some(k => /^ems/.test(k)), 'nenhum projétil do sistema antigo');
  for (const f of ['fighters/emiscero.js', 'moves/emiscero.js', 'moves/emiscero-special.js', 'moves/emiscero-plus.js', 'moves/emiscero-combos.js']) {
    assert.doesNotMatch(read('src/' + f), /fulgurito|epicentro|emsMestre|Math\.random/i, f);
  }
  assert.match(read('src/fighters/draw-emiscero-motion.js'), /defineMotion\('emiscero', \{/);
});

test('cada golpe sai e acerta o rival parado', () => {
  const AIR = { JL: I.LIGHT, JK: I.KICK, JH: I.HEAVY, JLD: I.LIGHT | I.DOWN, JHD: I.HEAVY | I.DOWN, JKD: I.KICK | I.DOWN, JS: I.SPECIAL, JSD: I.SPECIAL | I.DOWN };
  const miss = [];
  for (const id of IDS) {
    let ok = false;
    for (const dist of [70, 90, 120, 170, 240, 300]) {
      for (const w of AIR[id] ? [4, 8, 14, 20, 26, 32, 38] : [0]) {
        const M = match('kane', dist), [A, B] = M.fighters;
        B.hp = B.hpMax = 3000;
        if (AIR[id]) { steps(M, 1, I.UP); steps(M, w); steps(M, 1, AIR[id]); } else S.startMoveForTest(M, A, id);
        if (hitsOf(steps(M, 90)).length) { ok = true; break; }
      }
      if (ok) break;
    }
    if (!ok) miss.push(id);
  }
  assert.deepEqual(miss, []);
});

test('as aberturas acertam de pé a 90 e 110; o básico a 60 e 110', () => {
  const miss = [];
  for (const [ids, ds] of [[['L1', 'LF', 'LU', 'LD', 'LB', 'K', 'KF', 'KU', 'KD', 'KB'], [90, 110]], [['L1', 'H', 'HF', 'HU', 'K', 'KD', 'HB'], [60, 110]]]) {
    for (const id of ids) for (const d of ds) for (const foe of ['kane', 'tide']) {
      const M = match(foe, d);
      if (!hitsOf(run(M, M.fighters[0], id, 60)).length) miss.push(`${id}@${d} ${foe}`);
    }
  }
  assert.deepEqual(miss, []);
});

// ---------- simetria, espelho, replay ----------
const PLAN = (i, f, b) => (i === 2 ? I.SPECIAL : i > 50 && i < 90 ? f : i === 95 || i === 104 || i === 113 ? I.LIGHT : i === 150 ? I.SPECIAL | I.DOWN : i === 210 ? I.HEAVY | b : i > 226 && i < 300 ? b
  : i === 320 ? I.SPECIAL : i === 380 ? I.SPECIAL | b : i === 430 ? I.UP : i === 442 ? I.SPECIAL : i === 460 ? f : i === 520 ? I.HEAVY | I.DOWN : i > 560 && i % 9 === 0 ? I.KICK | (i % 5 === 0 ? I.UP : 0) : 0);
// parado enquanto o Emiscero surfa por cima dele: quem ANDA no quadro exato em que os dois se cruzam se vira um quadro antes
// num dos slots (faceOpponent do motor lê a posição do momento; vale para qualquer pulo por cima, não só para este)
const FOE = (i, f, b) => (i > 430 && i < 510 ? 0 : i < 60 ? f : i < 90 ? 0 : i === 130 ? I.KICK | I.DOWN : i > 180 && i < 210 ? f : i === 350 ? I.HEAVY : i > 390 && i < 430 ? I.BLOCK : i % 90 === 3 ? I.UP : i % 40 < 12 ? b : 0);
function script(slot, foe, k, n = 760, plan = PLAN, foePlan = FOE, clone = -1) {
  let M = S.createMatch({ p1: slot ? foe : 'emiscero', p2: slot ? 'emiscero' : foe, seed: 5, skipIntro: true });
  const set = () => [M.fighters[slot], M.fighters[1 - slot]];
  let [A, B] = set();
  A.x = -190 * k; B.x = 190 * k; A.face = k; B.face = -k;
  S.stepMatch(M, [0, 0]);
  const rows = [], R = v => Math.round(v * 100) / 100 + 0;
  for (let i = 0; i < n; i++) {
    if (i === clone) { M = structuredClone(M); [A, B] = set(); }
    const fb = F => (F.face > 0 ? [I.RIGHT, I.LEFT] : [I.LEFT, I.RIGHT]);
    const a = plan(i, ...fb(A)), b = foePlan(i, ...fb(B));
    S.stepMatch(M, slot ? [b, a] : [a, b]);
    const w = sim('mxAll')(M).filter(E => E.slot === slot).map(E => `${E.kind}:${R(E.x * k)}:${R(E.y)}:${R(E.z)}:${E.lvl || 0}`).join(' ');
    rows.push([A.st, A.mv, A.mf, R(A.x * k), R(A.y), R(A.mxZ || 0), A.hp, B.st, B.mv, R(B.x * k), R(B.y), R(B.mxZ || 0), B.hp, w].join(','));
  }
  return rows;
}
const same = (a, b, label) => { const i = a.findIndex((r, k) => r !== b[k]); assert.equal(i, -1, `${label}: difere no quadro ${i}\n${a[i]}\n${b[i]}`); };
test('simetria nos dois slots contra tide, koi e kane, quadro a quadro, com o furacão e as pedras', () => {
  for (const foe of ['tide', 'koi', 'kane']) same(script(0, foe, 1), script(1, foe, -1), foe);
});
test('espelho: Emiscero contra Emiscero dá o mesmo nos dois slots', () => {
  same(script(0, 'emiscero', 1), script(1, 'emiscero', -1), 'espelho');
});
test('replay: o estado clonado segue idêntico (na órbita, na volta, surfando, soltando)', () => {
  const base = script(0, 'kane', 1);
  for (const at of [60, 160, 232, 250, 390, 450, 530]) same(base, script(0, 'kane', 1, 760, PLAN, FOE, at), `clone em ${at}`);
});

// ---------- combos ----------
const FIRST = { LC: [I.LIGHT, 0], LCF: [I.LIGHT, 'F'], LCD: [I.LIGHT, I.DOWN], LCU: [I.LIGHT, I.UP], LCB: [I.LIGHT, 'B'], KC: [I.KICK, 0], KCF: [I.KICK, 'F'], KCD: [I.KICK, I.DOWN], KCU: [I.KICK, I.UP], KCB: [I.KICK, 'B'] };
function combo(slot, foe, fin, dist = 100, wall = 0) {
  const M = S.createMatch({ p1: slot ? foe : 'emiscero', p2: slot ? 'emiscero' : foe, seed: 5, skipIntro: true });
  const A = M.fighters[slot], B = M.fighters[1 - slot], k = slot ? -1 : 1;
  A.x = -dist / 2 * k; B.x = dist / 2 * k; if (wall) { B.x = k * lim(); A.x = B.x - k * dist; }
  A.face = k; B.face = -k; B.hp = B.hpMax = 3000;
  S.stepMatch(M, [0, 0]);
  const [bit, d] = FIRST[fin]; let dmg = 0, n = 0, saw = false, z0 = 0, z1 = 0; const rows = [];
  for (let i = 0; i < 230; i++) {
    const f = B.x >= A.x ? I.RIGHT : I.LEFT, b = f === I.RIGHT ? I.LEFT : I.RIGHT, dir = d === 'F' ? f : d === 'B' ? b : d;
    const inp = saw ? 0 : dir | (i % 3 === 0 ? bit : 0);
    S.stepMatch(M, slot ? [0, inp] : [inp, 0]);
    if (A.mv === fin) saw = true;
    for (const e of M.events) if (e.type === 'hit' && e.slot === slot && A.mv === fin) { dmg += e.dmg; n++; }
    const z = fin === 'KC' ? A.mxZ || 0 : B.mxZ || 0; z0 = Math.min(z0, z); z1 = Math.max(z1, z);
    rows.push([A.mv, A.mf, Math.round(A.x * k * 10) + 0, Math.round(A.y * 10) + 0, B.st, Math.round(B.x * k * 10) + 0, Math.round(B.y * 10) + 0, Math.round((B.mxZ || 0) * 10) + 0, B.hp].join(','));
  }
  return { saw, dmg, n, rows, side: (B.x - A.x) * k, A, B, z0, z1 };
}
test('os dez combos saem pela sequência, acertam os três golpes, têm dano na faixa e são iguais nos dois slots', () => {
  const bad = [];
  for (const fin of COMBOS) for (const foe of ['tide', 'koi', 'kane']) {
    const a = combo(0, foe, fin), b = combo(1, foe, fin);
    if (!a.saw) { bad.push(`${fin} ${foe} não saiu`); continue; }
    const sum = C.moves[fin].hits.reduce((t, h) => t + h.dmg, 0), K = fin[0] === 'K';
    if (sum < (K ? 125 : 110) || sum > (K ? 150 : 135)) bad.push(`${fin} total ${sum}`);
    if (a.n < 3) bad.push(`${fin} ${foe}: ${a.n} acertos`);
    if (a.dmg < sum * 0.45) bad.push(`${fin} ${foe} deu ${a.dmg} de ${sum}`);
    same(a.rows, b.rows, `${fin} ${foe}`);
  }
  assert.deepEqual(bad, []);
  for (const fin of ['LCB', 'KCB']) assert.ok(combo(0, 'kane', fin).side < 0, `${fin} termina do outro lado`);
});
test('os combos em volta usam a profundidade de verdade e devolvem mxZ a zero', () => {
  for (const fin of ['LCU', 'KCU', 'KC']) { const r = combo(0, 'kane', fin); assert.ok(r.z0 < -50 && r.z1 > 50, `${fin}: ${r.z0} a ${r.z1}`); assert.equal(r.B.mxZ || 0, 0, fin); assert.equal(r.A.mxZ || 0, 0, fin); }
  assert.ok(combo(0, 'kane', 'LCB').z1 > 70, 'LCB pela frente'); assert.ok(combo(0, 'kane', 'KCB').z0 < -70, 'KCB por trás');
});
test('combos na parede: não travam e a posição fica dentro da arena', () => {
  for (const fin of COMBOS) { const r = combo(0, 'kane', fin, 100, 1); assert.ok(r.saw, fin); assert.ok(Math.abs(r.A.x) <= lim() + 1 && ['idle', 'walk'].includes(r.A.st), `${fin} ${r.A.st}`); assert.equal(r.B.noPush || 0, 0, `${fin} noPush`); }
});
test('L e K emendam em qualquer ordem, nos ritmos de 7, 8 e 14 quadros', () => {
  const bad = [];
  for (const gap of [7, 8, 14]) for (const seq of ['LLL', 'LLK', 'LKL', 'LKK', 'KLL', 'KLK', 'KKL', 'KKK']) {
    const M = match('kane', 96), [A, B] = M.fighters; B.hp = B.hpMax = 3000;
    let press = 0; const mv = new Set();
    const ev = steps(M, 150, i => { if (i % gap === 0 && press < 3) return seq[press++] === 'L' ? I.LIGHT : I.KICK; return 0; }, 0, () => { if (A.mv) mv.add(A.mv); });
    const combos = hitsOf(ev).map(e => e.combo);
    if (mv.size < 3 || Math.max(0, ...combos) < 3) bad.push(`${seq}@${gap}: ${[...mv].join()} combo ${Math.max(0, ...combos)}`);
  }
  assert.deepEqual(bad, []);
});

test('supremo: a cinemática inteira, 260 ou mais, também nos cantos; o furacão se desfaz', () => {
  for (const wall of [0, 1, -1]) {
    const M = match('kane', 120), [A, B] = M.fighters;
    if (wall) { B.x = wall * lim(); A.x = B.x - wall * 120; A.face = wall; B.face = -wall; }
    sim('emsPlant')(M, A, B, A.x - 300 * (wall || 1), 3);
    A.meter = 100; const hp = B.hp = B.hpMax = 3000;
    S.startMoveForTest(M, A, 'X');
    const ev = steps(M, 700);
    assert.ok(ev.some(e => e.type === 'cineStart') && ev.some(e => e.type === 'cineEnd'), 'cinemática');
    assert.ok(hp - B.hp >= 285 && hp - B.hp <= 320, `dano ${hp - B.hp}`);
    assert.ok(ev.filter(e => e.type === 'cineHit').length >= 4, 'quatro golpes');
    assert.equal(sim('mxAll')(M).length, 0, 'o furacão se desfez');
    assert.ok(Math.abs(A.x) <= lim() + 1 && Math.abs(B.x) <= lim() + 1);
  }
});

test('IA: semeia, faz crescer e arranca do chão; partidas inteiras contra vários terminam', () => {
  const D = sim('AI_PLUS').emiscero;
  assert.ok(D && D.aiHook && D.combos.length >= 6);
  const seen = {}; let used = 0, n = 0;
  for (const foe of ['kane', 'tide', 'wind', 'ronin', 'emiscero', 'destiny']) for (const lv of [4, 8]) {
    const M = S.createMatch({ p1: 'emiscero', p2: foe, seed: 40 + n });
    const a = S.createAI(0, 'aggressive', 7 + n, lv), b = S.createAI(1, 'defensive', 9 + n, lv);
    let u = 0;
    while (M.phase !== 'matchEnd' && M.frame < 28800) {
      S.stepMatch(M, [S.aiInput(a, M), S.aiInput(b, M)]);
      for (const e of M.events) if (e.slot === 0 && /^ems[A-Z]/.test(e.type)) { seen[e.type] = (seen[e.type] || 0) + 1; if (e.type === 'emsVolta') u = 1; }
    }
    assert.equal(M.phase, 'matchEnd', foe); used += u; n++;
  }
  for (const t of ['emsSemear', 'emsNivel', 'emsVolta', 'emsAperto', 'emsSoltar']) assert.ok(seen[t], `${t}: ${JSON.stringify(seen)}`);
  assert.ok(used / n > 0.5, `volta em ${used}/${n}`);
});
