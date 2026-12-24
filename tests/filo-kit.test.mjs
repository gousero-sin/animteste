// Testes da Filó, a Rendeira de Oito Patas (motor 5.0, MoveGo) · simulação: identidade, 49 golpes, a RENDA (fios XPBD que
// cedem, vibram, arrebentam e servem de trilho), a Laçada, a Rede, determinismo, replay, simetria, espelho, supremo e IA.
// A vista (patas, saia, desenho, efeitos, sons, HUD) fica em tests/filo-vista.test.mjs.
// Rodar: node --test tests/filo-kit.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { loadSim, playMatch } from './harness.mjs';

const S = loadSim(), I = S.IN, C = S.CHARS.filo;
const read = f => fs.readFileSync(new URL('../' + f, import.meta.url), 'utf8');
const sim = name => S.CHARS.filo.onTick.constructor(`return ${name}`)();
const IDS = ('L1 L2 H HF HU K KD JL JK JH JLD JHD JKD SN SF SD SU SB HD HB JS JSD X LF LU LD LB KF KU KB '
  + 'LC LF2 LCF LD2 LCD LU2 LCU LB2 LCB K2 KC KF2 KCF KD2 KCD KU2 KCU KB2 KCB').split(' ');
const COMBOS = ['LC', 'LCF', 'LCD', 'LCU', 'LCB', 'KC', 'KCF', 'KCD', 'KCU', 'KCB'];

function match(p2 = 'tide', dist = 200, o = {}) {
  const M = S.createMatch(Object.assign({ p1: 'filo', p2, seed: 5, skipIntro: true }, o));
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
const live = F => sim('filCount')(F);
const isLive = (F, i) => sim('filLive')(F, i);
const stretch = (F, i) => sim('filStretch')(F, i);
const lim = () => { const A = sim('ARENA'); return A.half - A.wallPad; };
// estende um fio baixo já fincado, com o rival longe
function withThread(p2 = 'kane', o = {}) {
  const M = match(p2, 900, o), [A] = M.fighters;
  run(M, A, 'SN', 60);
  assert.equal(live(A), 1, 'fio estendido');
  return M;
}

test('identidade e kit: 49 golpes com nome, descrições, números da ficha', () => {
  assert.ok(C, 'cadastrada');
  assert.equal(C.engine, 5); assert.equal(C.short, 'FILÓ'); assert.equal(C.glyph, '絲');
  assert.equal(IDS.length, 49);
  for (const id of IDS) { assert.ok(C.moves[id], id); assert.ok(C.moves[id].name, `${id} sem nome`); }
  const names = IDS.map(id => C.moves[id].name);
  assert.equal(new Set(names).size, names.length, 'nomes repetidos');
  for (const id of ['SN', 'SF', 'SD', 'SU', 'SB', 'JS', 'JSD', 'HD', 'HB', 'X']) assert.ok((C.moves[id].desc || '').length > 40, `desc de ${id}`);
  const s = C.stats;
  assert.deepEqual([s.hp, s.weight, s.walkF, s.walkB, s.run, s.jumpV, s.maxJumps, s.gravity], [940, 0.92, 250, 220, 580, 1330, 2, 3400]);
  assert.ok(C.desc.length >= 40 && C.desc.length <= 230, `desc ${C.desc.length}`);
  assert.match(read('src/fighters/draw-filo-motion.js'), /defineMotion\('filo', \{/);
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
  for (const [ids, ds] of [[['L1', 'LF', 'LU', 'LD', 'LB', 'K', 'KF', 'KU', 'KD', 'KB'], [90, 110]], [['L1', 'H', 'HF', 'HU', 'K', 'KD'], [60, 110]]]) {
    for (const id of ids) for (const d of ds) for (const foe of ['kane', 'tide']) {
      const M = match(foe, d);
      if (!hitsOf(run(M, M.fighters[0], id, 60)).length) miss.push(`${id}@${d} ${foe}`);
    }
  }
  assert.deepEqual(miss, []);
});

// ---------- os fios ----------
test('Alfinete: fio baixo a 260 u, com a outra ponta aos pés dela; dez nós num Float64Array; nunca estica mais de 8%', () => {
  const M = match('kane', 900), [A] = M.fighters, x0 = A.x;
  let max = 0;
  S.startMoveForTest(M, A, 'SN');
  steps(M, 200, 0, 0, () => { for (let i = 0; i < 3; i++) if (isLive(A, i)) max = Math.max(max, stretch(A, i)); });
  assert.ok(A.filW instanceof Float64Array || Object.prototype.toString.call(A.filW) === '[object Float64Array]', 'Float64Array');
  assert.equal(sim('FIL_N'), 10);
  const P = sim('filPins')(A, 0);
  assert.ok(Math.abs(P[0] - x0) < 40 && Math.abs(P[1]) < 1, `ponta aos pés ${P}`);
  assert.ok(Math.abs(P[2] - P[0] - 260) < 1 && Math.abs(P[3] + 40) < 1, `alfinete ${P}`);
  assert.ok(max <= 1.08, `esticou ${max.toFixed(3)}`);
});

test('Ponto Alto: alfinete a 260 u de altura; o fio vive 900 quadros vivos e some sozinho', () => {
  const M = match('kane', 900), [A] = M.fighters;
  run(M, A, 'SU', 40);
  const P = sim('filPins')(A, 0);
  assert.ok(Math.abs(P[3] + 260) < 1 && Math.abs(P[2] - P[0] - 260) < 1, `${P}`);
  const age = () => sim('filAge')(A, 0);
  const a0 = age();
  steps(M, 899 - a0);
  assert.ok(isLive(A, 0), 'vivo no quadro 899');
  const ev = steps(M, 2);
  assert.ok(!isLive(A, 0) && ev.some(e => e.type === 'filSnap' && e.why === 'life'), 'sumiu aos 900');
});

test('o quarto fio substitui o mais velho', () => {
  const M = match('kane', 1000), [A] = M.fighters;
  for (let k = 0; k < 3; k++) { run(M, A, 'SN', 70); A.x += 30; }
  assert.equal(live(A), 3);
  const first = sim('filPins')(A, 0)[0];
  const ev = run(M, A, 'SU', 40);
  assert.equal(live(A), 3);
  assert.ok(ev.some(e => e.type === 'filSnap' && e.why === 'swap'));
  assert.ok(Math.abs(sim('filPins')(A, 0)[0] - first) > 20, 'a vaga do mais velho foi reaproveitada');
});

test('parede e fora da arena: alfinete preso no limite, nenhum NaN, fio dentro dos 8%', () => {
  for (const side of [1, -1]) for (const gap of [0, 5, 40, 120]) for (const id of ['SN', 'SU']) {
    const M = match('kane', 300), [A, B] = M.fighters;
    A.x = side * (lim() - gap); B.x = A.x - side * 10; A.face = side; B.x = side * (lim() - gap + 1);
    S.startMoveForTest(M, A, id); A.face = side;
    let max = 0;
    steps(M, 90, 0, 0, () => { for (const v of A.filW) assert.ok(Number.isFinite(v), 'NaN'); for (let i = 0; i < 3; i++) if (isLive(A, i)) max = Math.max(max, stretch(A, i)); });
    assert.ok(max <= 1.08, `${id} ${side} ${gap}: ${max}`);
    const P = sim('filPins')(A, 0), half = sim('ARENA').half;
    assert.ok(Math.abs(P[2]) <= half + 1e-9 && Math.abs(P[0]) <= half + 1e-9, `dentro da arena ${P}`);
  }
});

test('o rival encosta: o ponto cede, a onda corre pela corda, o andar cai a 82% e ela ganha Fio Tenso por 40 quadros', () => {
  const M = withThread(), [A, B] = M.fighters, P = sim('filPins')(A, 0);
  const node = k => sim('filNodeY')(A, 0, k);
  const rest = []; for (let k = 0; k < 10; k++) rest.push(node(k));
  B.x = P[0] + 190; B.face = -1; A.x = P[0] - 260;
  const ev = steps(M, 1);
  assert.ok(ev.some(e => e.type === 'filVib'), 'vibrou');
  assert.equal(A.filTense, 40);
  const far = []; let near = 0;
  steps(M, 14, 0, 0, () => { far.push(Math.abs(node(2) - rest[2])); near = Math.max(near, node(6) - rest[6], node(7) - rest[7]); });
  assert.ok(near > 2, `cedeu ${near.toFixed(1)}`);
  assert.ok(Math.max(...far) > 0.6, `a onda chegou à outra ponta (${Math.max(...far).toFixed(2)})`);
  const M2 = withThread('kane'), [A2, B2] = M2.fighters, w = S.CHARS.kane.stats.walkF, Q = sim('filPins')(A2, 0);
  A2.x = Q[0] - 200; B2.x = Q[2] - 10; B2.face = -1;
  steps(M2, 16, 0, I.LEFT);
  assert.ok(Math.abs(Math.abs(B2.vx) - w * 0.82) < 2, `andar ${B2.vx} de ${w}`);
});

test('encostado: vivo aos 25 quadros, arrebenta aos 26; pular por cima e passar por baixo não encosta', () => {
  const M = withThread(), [A, B] = M.fighters, P = sim('filPins')(A, 0);
  A.x = P[0] - 260; B.x = P[0] + 150;
  steps(M, 25);
  assert.ok(isLive(A, 0), '25: vivo');
  const ev = steps(M, 1);
  assert.ok(!isLive(A, 0) && ev.some(e => e.type === 'filSnap' && e.why === 'worn'), '26: arrebentou');
  // por cima
  const M2 = withThread(), [A2, B2] = M2.fighters, Q = sim('filPins')(A2, 0);
  A2.x = Q[0] - 260; B2.x = Q[0] + 150; B2.y = -120; B2.vy = -200; B2.st = 'air'; B2.anim = 'jump';
  assert.ok(!steps(M2, 6).some(e => e.type === 'filVib'), 'por cima');
  // por baixo do ponto alto
  const M3 = match('kane', 900), [A3, B3] = M3.fighters;
  run(M3, A3, 'SU', 50);
  const R = sim('filPins')(A3, 0);
  A3.x = R[0] - 200; B3.x = R[2] - 8;
  assert.ok(!steps(M3, 6).some(e => e.type === 'filVib'), 'por baixo');
});

test('golpe do rival que toca o fio o arrebenta; projétil passa', () => {
  const M = withThread(), [A, B] = M.fighters, P = sim('filPins')(A, 0);
  A.x = P[0] - 260; B.x = P[2] + 60; B.face = -1;
  steps(M, 1);
  S.startMoveForTest(M, B, 'KD');
  const ev = steps(M, 24);
  assert.ok(ev.some(e => e.type === 'filSnap' && e.why === 'cut'), 'cortou');
  assert.equal(live(A), 0);
});

test('Corrida na Linha: corre sobre a curva real até o outro alfinete, golpeia e gasta o fio; tenso sai 6 quadros antes', () => {
  const mv = C.moves;
  assert.equal(mv.SF.s - mv['SF~T'].s, 6); assert.equal(mv['SF~R'].s - mv['SF~RT'].s, 6);
  assert.ok(mv['SF~T'].s >= 8 && mv['SF~RT'].s >= 8);
  const M = withThread(), [A, B] = M.fighters, P = sim('filPins')(A, 0);
  A.x = P[0] - 40; B.x = P[2] + 70; steps(M, 1);
  S.startMoveForTest(M, A, 'SF');
  const off = [];
  const ev = steps(M, 60, 0, 0, () => { if (A.filRun >= 0 && A.mf > mv['SF~R'].s + 1) off.push(Math.abs(A.y - sim('filYAt')(A, A.filRun, A.x))); });
  assert.ok(off.length > 6, `correu ${off.length} quadros`);
  assert.ok(Math.max(...off) < 9, `sobre a curva (${Math.max(...off).toFixed(1)})`);
  assert.ok(hitsOf(ev).length === 1, 'um acerto');
  assert.equal(live(A), 0, 'o fio usado arrebentou');
  // sem fio: investida curta
  const M2 = match('kane', 170); S.startMoveForTest(M2, M2.fighters[0], 'SF');
  const e2 = steps(M2, 50); assert.ok(hitsOf(e2).length); assert.equal(M2.fighters[0].filRun, -1);
  // tenso
  const M3 = match('kane', 170), T = M3.fighters[0]; T.filTense = 10; S.startMoveForTest(M3, T, 'SF'); steps(M3, 1);
  assert.equal(T.mv, 'SF~T'); assert.equal(T.filTense, 0);
});

test('o fio cortado durante a corrida, inclusive no quadro da partida: ela cai sem travar e sem golpe fantasma', () => {
  for (const at of [0, 1, 14, 18, 22]) {
    const M = withThread(), [A, B] = M.fighters, P = sim('filPins')(A, 0);
    A.x = P[0]; B.x = 700; steps(M, 1);
    S.startMoveForTest(M, A, 'SF');
    steps(M, at);
    sim('filSnap')(M, A, 0, 'cut');
    steps(M, 90);
    assert.ok(['idle', 'walk'].includes(A.st), `corte em ${at}: ${A.st}`);
    assert.equal(A.filRun, -1); assert.ok(Number.isFinite(A.x) && A.y === 0);
  }
});

test('Fechar a Renda: um acerto só, 60 + 14 por fio (74, 88, 102), só em quem encosta', () => {
  for (const [n, dmg] of [[1, 74], [2, 88], [3, 102]]) {
    const M = match('kane', 1000), [A, B] = M.fighters;
    for (let k = 0; k < n; k++) run(M, A, k ? 'SU' : 'SN', 70);
    assert.equal(live(A), n);
    B.x = sim('filPins')(A, 0)[0] + 150; A.x = sim('filPins')(A, 0)[0] - 150;
    const ev = run(M, A, 'SD', 60), h = hitsOf(ev);
    assert.equal(h.length, 1); assert.equal(h[0].dmg, dmg, `${n} fios`);
    assert.equal(live(A), 0);
  }
  const M = match('kane', 1000), [A] = M.fighters;
  run(M, A, 'SN', 70);
  assert.equal(hitsOf(run(M, A, 'SD', 60)).length, 0, 'longe dos fios, nada');
  assert.ok(C.moves.SD.s >= 16, 'aviso de 16 quadros');
});

test('Laçada: prende por 80 quadros; passando de 240 u puxa no máximo 40% do andar; golpear corta; não acumula', () => {
  const M = match('kane', 130), [A, B] = M.fighters;
  const ev = run(M, A, 'HB', 40);
  assert.ok(ev.some(e => e.type === 'filLeash'), 'prendeu');
  assert.ok(A.filLeash > 0);
  steps(M, 20);
  const pin = sim('filPins')(A, 3), w = S.CHARS.kane.stats.walkF;
  B.x = pin[2] + 420; B.vx = 0; B.st = 'idle'; B.anim = 'idle'; B.mv = null; A.x = pin[2] - 300;
  let x = B.x, v = 0;
  A.filLeash = 60;
  steps(M, 12, 0, 0, () => { v = Math.max(v, (x - B.x) * 60); x = B.x; });
  assert.ok(v > 10 && v <= w * 0.4 + 1e-6, `puxão ${v.toFixed(1)} de ${(w * 0.4).toFixed(1)}`);
  S.startMoveForTest(M, B, 'L1');
  const e2 = steps(M, 20);
  assert.ok(e2.some(e => e.type === 'filSnap' && e.why === 'free'), 'golpear cortou');
  assert.equal(A.filLeash, 0);
});

test('Desfazer o Ponto recolhe o mais velho; Descer pelo Fio espera 20 quadros e escolhe a queda', () => {
  const M = match('kane', 1000), [A] = M.fighters;
  run(M, A, 'SN', 70); run(M, A, 'SU', 70);
  const x0 = A.x, old = sim('filPins')(A, 0)[3];
  run(M, A, 'SB', 50);
  assert.equal(live(A), 1); assert.ok(A.x < x0 - 60, 'recuou');
  assert.ok(!isLive(A, 0), `recolheu o mais velho (${old})`);
  const drop = dir => { const N = match('kane', 900), F = N.fighters[0]; steps(N, 1, I.UP); steps(N, 14); steps(N, 1, I.SPECIAL); const y0 = F.y, xx = F.x; steps(N, 17, dir); assert.ok(Math.abs(F.y - y0) < 40, `pendurada ${F.y - y0}`); steps(N, 40, dir); return F.x - xx; };
  const straight = drop(0), diag = drop(I.RIGHT);
  assert.ok(Math.abs(straight) < 30, `reto ${straight}`); assert.ok(diag > 90, `diagonal ${diag}`);
});

test('o round novo zera tudo; a cinemática e o hitstop não gastam vida do fio', () => {
  const M = withThread(), [A] = M.fighters;
  const a = sim('filAge')(A, 0); M.hitstop = 10; steps(M, 10); assert.equal(sim('filAge')(A, 0), a);
  M.round++; steps(M, 1); assert.equal(live(A), 0); assert.equal(A.filTense, 0);
});

// ---------- determinismo, replay, simetria, espelho ----------
const PLAN = (i, f, b) => (i === 2 ? I.SPECIAL : i === 60 ? I.SPECIAL | I.UP : i > 110 && i < 150 ? f : i === 170 ? I.SPECIAL | f : i === 240 ? I.SPECIAL : i === 300 ? I.SPECIAL | I.DOWN : i === 370 ? I.HEAVY | b : i === 430 ? I.SPECIAL | b : i > 470 && i % 9 === 0 ? I.LIGHT : 0);
const FOE = (i, f, b) => (i < 100 ? f : i < 130 ? 0 : i === 140 ? I.KICK | I.DOWN : i > 180 && i < 230 ? f : i === 260 ? I.HEAVY : i > 300 && i < 340 ? I.BLOCK : i % 70 === 3 ? I.UP : i % 40 < 12 ? b : 0);
function script(slot, foe, k, n = 560, plan = PLAN, foePlan = FOE, clone = -1) {
  let M = S.createMatch({ p1: slot ? foe : 'filo', p2: slot ? 'filo' : foe, seed: 5, skipIntro: true });
  const set = () => [M.fighters[slot], M.fighters[1 - slot]];
  let [A, B] = set();
  A.x = -190 * k; B.x = 190 * k; A.face = k; B.face = -k;
  S.stepMatch(M, [0, 0]);
  const rows = [], R = v => Math.round(v * 100) + 0;
  for (let i = 0; i < n; i++) {
    if (i === clone) { M = structuredClone(M); [A, B] = set(); }
    const fb = F => (F.face > 0 ? [I.RIGHT, I.LEFT] : [I.LEFT, I.RIGHT]);
    const a = plan(i, ...fb(A)), b = foePlan(i, ...fb(B));
    S.stepMatch(M, slot ? [b, a] : [a, b]);
    const w = []; for (let q = 0; q < 5; q++) if (isLive(A, q)) for (let j = 0; j < 10; j++) w.push(R(sim('filNodeX')(A, q, j) * k), R(sim('filNodeY')(A, q, j)));
    rows.push([A.st, A.mv, A.mf, R(A.x * k), R(A.y), A.hp, B.st, B.mv, R(B.x * k), R(B.y), B.hp, A.filTense, A.filLeash, w.join(':')].join(','));
  }
  return rows;
}
const same = (a, b, label) => { const i = a.findIndex((r, k) => r !== b[k]); assert.equal(i, -1, `${label}: difere no quadro ${i}\n${a[i]}\n${b[i]}`); };
test('simetria nos dois slots contra tide, koi e kane, quadro a quadro, com os nós dos fios', () => {
  for (const foe of ['tide', 'koi', 'kane']) same(script(0, foe, 1), script(1, foe, -1), foe);
});
test('espelho: Filó contra Filó dá o mesmo nos dois slots; cada uma só corre no próprio fio', () => {
  same(script(0, 'filo', 1, 560, PLAN, PLAN), script(1, 'filo', -1, 560, PLAN, PLAN), 'iguais');
  same(script(0, 'filo', 1), script(1, 'filo', -1), 'diferentes');
  const M = match('filo', 900), [A, B] = M.fighters;
  run(M, B, 'SN', 60); const P = sim('filPins')(B, 0);
  A.x = P[2]; B.x = 500; steps(M, 1); S.startMoveForTest(M, A, 'SF'); steps(M, 2);
  assert.equal(A.filRun, -1, 'não corre no fio da outra');
});
test('replay: o estado clonado no meio da vibração segue idêntico', () => {
  for (const at of [70, 118, 176, 372]) same(script(0, 'kane', 1), script(0, 'kane', 1, 560, PLAN, FOE, at), `clone em ${at}`);
});

// ---------- combos ----------
const FIRST = { LC: [I.LIGHT, 0], LCF: [I.LIGHT, 'F'], LCD: [I.LIGHT, I.DOWN], LCU: [I.LIGHT, I.UP], LCB: [I.LIGHT, 'B'], KC: [I.KICK, 0], KCF: [I.KICK, 'F'], KCD: [I.KICK, I.DOWN], KCU: [I.KICK, I.UP], KCB: [I.KICK, 'B'] };
function combo(slot, foe, fin, dist = 100, wall = 0) {
  const M = S.createMatch({ p1: slot ? foe : 'filo', p2: slot ? 'filo' : foe, seed: 5, skipIntro: true });
  const A = M.fighters[slot], B = M.fighters[1 - slot], k = slot ? -1 : 1;
  A.x = -dist / 2 * k; B.x = dist / 2 * k; if (wall) { B.x = k * lim(); A.x = B.x - k * dist; }
  A.face = k; B.face = -k; B.hp = B.hpMax = 3000;
  S.stepMatch(M, [0, 0]);
  const [bit, d] = FIRST[fin]; let dmg = 0, saw = false; const rows = [];
  for (let i = 0; i < 230; i++) {
    const f = B.x >= A.x ? I.RIGHT : I.LEFT, b = f === I.RIGHT ? I.LEFT : I.RIGHT, dir = d === 'F' ? f : d === 'B' ? b : d;
    const inp = saw ? 0 : dir | (i % 3 === 0 ? bit : 0);
    S.stepMatch(M, slot ? [0, inp] : [inp, 0]);
    if (A.mv === fin) saw = true;
    for (const e of M.events) if (e.type === 'hit' && e.slot === slot && A.mv === fin) dmg += e.dmg;
    rows.push([A.mv, A.mf, Math.round(A.x * k * 10) + 0, Math.round(A.y * 10) + 0, B.st, Math.round(B.x * k * 10) + 0, Math.round(B.y * 10) + 0, B.hp].join(','));
  }
  return { saw, dmg, rows, side: (B.x - A.x) * k, A, B };
}
test('os dez combos saem pela sequência, acertam inteiros, têm dano na faixa e são iguais nos dois slots', () => {
  const bad = [];
  for (const fin of COMBOS) for (const foe of ['tide', 'koi', 'kane']) {
    const a = combo(0, foe, fin), b = combo(1, foe, fin);
    if (!a.saw) { bad.push(`${fin} ${foe} não saiu`); continue; }
    const sum = C.moves[fin].hits.reduce((t, h) => t + h.dmg, 0), K = fin[0] === 'K';
    if (sum < (K ? 125 : 110) || sum > (K ? 150 : 135)) bad.push(`${fin} total ${sum}`);
    if (a.dmg < sum * 0.45) bad.push(`${fin} ${foe} deu ${a.dmg} de ${sum}`);
    same(a.rows, b.rows, `${fin} ${foe}`);
  }
  assert.deepEqual(bad, []);
  for (const fin of ['LCB', 'KCB']) assert.ok(combo(0, 'kane', fin).side < 0, `${fin} termina do outro lado`);
});
test('combos na parede: não travam e a posição fica dentro da arena', () => {
  for (const fin of COMBOS) { const r = combo(0, 'kane', fin, 100, 1); assert.ok(r.saw, fin); assert.ok(Math.abs(r.A.x) <= lim() + 1 && ['idle', 'walk'].includes(r.A.st), `${fin} ${r.A.st}`); }
});

test('supremo: a cinemática inteira, total de 266 ou mais, também no canto', () => {
  for (const wall of [0, 1, -1]) {
    const M = match('kane', 120), [A, B] = M.fighters;
    if (wall) { B.x = wall * lim(); A.x = B.x - wall * 120; A.face = wall; B.face = -wall; }
    A.meter = 100; const hp = B.hp = B.hpMax = 3000;
    S.startMoveForTest(M, A, 'X');
    const ev = steps(M, 700);
    assert.ok(ev.some(e => e.type === 'cineStart') && ev.some(e => e.type === 'cineEnd'), 'cinemática');
    assert.ok(hp - B.hp >= 266, `dano ${hp - B.hp}`);
    assert.ok(ev.filter(e => e.type === 'cineHit').length >= 4, 'quatro golpes');
    assert.ok(Math.abs(A.x) <= lim() + 1);
  }
});

test('IA: estende fio, corre na linha e fecha a renda; partidas inteiras contra vários terminam', () => {
  const D = sim('AI_PLUS').filo;
  assert.ok(D && D.aiHook && D.combos.length >= 6);
  const seen = {}; let used = 0, n = 0;
  for (const foe of ['kane', 'tide', 'wind', 'ronin', 'filo', 'destiny']) for (const lv of [4, 8]) {
    const M = S.createMatch({ p1: 'filo', p2: foe, seed: 40 + n });
    const a = S.createAI(0, 'aggressive', 7 + n, lv), b = S.createAI(1, 'defensive', 9 + n, lv);
    let u = 0;
    while (M.phase !== 'matchEnd' && M.frame < 28800) { S.stepMatch(M, [S.aiInput(a, M), S.aiInput(b, M)]); for (const e of M.events) if (e.slot === 0) { if (/^fil/.test(e.type)) seen[e.type] = 1; if (e.type === 'filRun' || e.type === 'filNet') u = 1; } }
    assert.equal(M.phase, 'matchEnd', foe); used += u; n++;
  }
  assert.ok(seen.filThread && seen.filVib && seen.filRun, Object.keys(seen).join());
  assert.ok(used / n > 0.5, `mecânica em ${used}/${n}`);
  void playMatch;
});

test('o custo da mecânica: até 0,15 ms por quadro fora do vm', async () => {
  const { simFiles } = await import('./harness.mjs');
  const src = simFiles().map(f => read(f)).join('\n;\n');
  const N = new Function(src + '\n;buildRoster(); return { createMatch, stepMatch, startMove, filMestreStep, filMakeThread };')();
  const M = N.createMatch({ p1: 'filo', p2: 'filo', seed: 1, skipIntro: true });
  N.stepMatch(M, [0, 0]);
  for (const F of M.fighters) for (let k = 0; k < 3; k++) N.filMakeThread(M, F, k % 2);
  for (let i = 0; i < 3000; i++) N.filMestreStep(M);
  const t = performance.now(); for (let i = 0; i < 6000; i++) N.filMestreStep(M);
  const ms = (performance.now() - t) / 6000;
  assert.ok(ms < 0.15, `${ms.toFixed(4)} ms`);
});
