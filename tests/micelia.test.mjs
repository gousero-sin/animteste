// Testes de Micélia, a Rainha do Micélio (motor 5.0, MoveGo): identidade e kit; cada golpe sai e acerta contra tide, koi
// e kane; A COLÔNIA (Gray-Scott 1D: crescimento e divisão com números de referência, [0, 1], espelho bit a bit, colônia
// morta não renasce, paredes), a semente, a Marca em 39/40 quadros, o Estouro (dano por célula, Marcas, aviso, poda no
// aviso, parede, consumo), a poda por pouso, golpe baixo e fogo, o andar a 112%, Alimentar, o puxão das hifas; simetria,
// Micélia contra Micélia, clone, pausa, novo round; dez combos espelhados; supremo; IA; auditoria.
// A vista, o HUD e os efeitos estão em micelia-vista.test.mjs. Rodar: node --test tests/micelia.test.mjs
import test from 'node:test'; import assert from 'node:assert/strict'; import fs from 'node:fs'; import vm from 'node:vm';
import path from 'node:path'; import { fileURLToPath } from 'node:url';
import { loadSim, playMatch } from './harness.mjs';

const S = loadSim(), I = S.IN, C = S.CHARS.micelia;
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = f => fs.readFileSync(new URL('../' + f, import.meta.url), 'utf8');
const sim = name => S.createMatch.constructor(`return typeof ${name} === 'undefined' ? undefined : ${name}`)();
const VISIBLE = C ? Object.keys(C.moves).filter(k => !C.moves[k].hidden) : [];
const LIM = 1000 - 34, N = 80, LIVE = 0.22;
const need = () => assert.ok(C, 'CHARS.micelia não existe (o lutador ainda não foi cadastrado)');

function match(p2 = 'tide', dist = 200, p1 = 'micelia', o = {}) {
  const M = S.createMatch(Object.assign({ p1, p2, seed: 5, skipIntro: true }, o));
  const [A, B] = M.fighters;
  A.x = -dist / 2; B.x = dist / 2; A.face = 1; B.face = -1; S.stepMatch(M, [0, 0]);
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
const hitsOf = (ev, slot = 0) => ev.filter(e => e.type === 'hit' && e.slot === slot);
const of = (ev, type, slot = 0) => ev.filter(e => e.type === type && e.slot === slot);
function run(M, F, id, n = 60) { S.startMoveForTest(M, F, id); return steps(M, n); }
const widths = V => sim('mclRuns')(V).map(r => r[1] - r[0] + 1);
// põe um foco de n células vivas com o centro em x, já formado
function focus(M, F, x, n) {
  sim('mclInit')(M, F);
  const a = Math.round((x + 1000) / 25 - n / 2);
  for (let i = a; i < a + n; i++) { F.mclV[i] = 0.42; F.mclU[i] = 0.4; }
  F.mclN = sim('mclCount')(F.mclV);
  return [a, a + n - 1];
}

// ---------- identidade ----------
test('identidade: motor 5.0, 49 golpes nomeados, frases, status da ficha e perfil de movimento', () => {
  need();
  assert.equal(C.engine, 5); assert.equal(C.name, 'Micélia, a Rainha do Micélio'); assert.equal(C.glyph, '菌');
  assert.equal(VISIBLE.length, 49, `visíveis: ${VISIBLE.length}`);
  for (const id of Object.keys(C.moves)) assert.ok(C.moves[id].name && C.moves[id].name.length >= 3, `${id} sem nome`);
  assert.equal(new Set(VISIBLE.map(id => C.moves[id].name)).size, 49, 'nomes repetidos');
  for (const id of ['SN', 'SF', 'SD', 'SU', 'SB', 'JS', 'JSD', 'HD', 'HB', 'X']) assert.ok(C.moves[id].desc && C.moves[id].desc.length > 40, `${id} sem desc`);
  assert.ok(C.desc.length > 40 && C.desc.length <= 200, `desc ${C.desc.length}`);
  const s = C.stats;
  assert.deepEqual([s.hp, s.weight, s.walkF, s.walkB, s.run, s.jumpV, s.maxJumps, s.gravity], [980, 1, 215, 185, 490, 1280, 2, 3500]);
  assert.equal(C.R.s, 1.04);
  assert.match(read('src/fighters/draw-micelia-motion.js'), /defineMotion\('micelia', \{/);
  assert.match(read('src/moves/micelia-extra.js'), /CHAR_DEFS\.micelia = MCL_DEF;\s*$/);
});

test('arquivos: 15 de src, nenhum acima de 800 linhas, 160 a 260 KB no total e desenho com 26 KB ou mais', () => {
  const files = ['fighters/micelia', 'fighters/draw-micelia', 'fighters/draw-micelia-rig', 'fighters/draw-micelia-motion', 'fighters/draw-micelia-extra',
    'moves/micelia', 'moves/micelia-special', 'moves/micelia-plus', 'moves/micelia-combos', 'moves/micelia-extra',
    'fx/micelia', 'fx/micelia-combo', 'fx/micelia-cine', 'fx/micelia-extra', 'audio/sfx-micelia'];
  let total = 0, draw = 0;
  for (const f of files) {
    const src = read(`src/${f}.js`), b = Buffer.byteLength(src);
    assert.ok(src.split('\n').length <= 800, `${f}: linhas`);
    total += b; if (/draw-micelia/.test(f)) draw += b;
  }
  assert.ok(total >= 160 * 1024 && total <= 260 * 1024, `total ${(total / 1024).toFixed(1)} KB`);
  assert.ok(draw >= 26 * 1024, `desenho ${(draw / 1024).toFixed(1)} KB`);
});

test('cada golpe sai e acerta o rival parado (chão, ar, especiais e combos), contra tide, koi e kane', () => {
  need();
  const AIR = { JL: I.LIGHT, JK: I.KICK, JH: I.HEAVY, JLD: I.LIGHT | I.DOWN, JHD: I.HEAVY | I.DOWN, JKD: I.KICK | I.DOWN, JS: I.SPECIAL, JSD: I.SPECIAL | I.DOWN };
  const miss = [];
  // SN e SB não batem à distância de um golpe: SN encosta a mão, SB só alimenta
  for (const foe of ['tide', 'koi', 'kane']) for (const id of VISIBLE) {
    if (id === 'X' || id === 'SB') continue;
    let ok = false;
    for (const dist of [80, 120, 170, 240, 340]) {
      if (ok) break;
      for (const w of AIR[id] ? [4, 14, 26, 34, 40] : [0]) {
        const M = match(foe, dist), [A, B] = M.fighters;
        B.hp = B.hpMax = 3000;
        if (AIR[id]) { steps(M, 1, I.UP | I.RIGHT); steps(M, w + 4, I.RIGHT); steps(M, 1, AIR[id]); } else S.startMoveForTest(M, A, id);
        if (hitsOf(steps(M, 120)).length) { ok = true; break; }
      }
    }
    if (!ok) miss.push(`${id} x ${foe}`);
  }
  assert.deepEqual(miss, []);
});

// ---------- o campo ----------
function field(n = N) { return { U: new Float64Array(n).fill(1), V: new Float64Array(n), U2: new Float64Array(n), V2: new Float64Array(n) }; }
function fstep(f, food = 1) { sim('mclFieldStep')(f.U, f.V, f.U2, f.V2, food); [f.U, f.U2, f.V, f.V2] = [f.U2, f.U, f.V2, f.V]; }
const sow = (f, a, n) => { for (let i = a; i < a + n; i++) { f.U[i] = 0.5; f.V[i] = Math.max(f.V[i], 0.4); } };

test('Gray-Scott: um foco de 5 dobra entre 5 e 7 s, divide-se em 7+7 aos 14 s e a colônia não passa de 45% do chão', () => {
  need();
  const f = field(), at = {};
  sow(f, 38, 5);
  let max = 0;
  for (let t = 0; t <= 5400; t++) {
    if (t % 60 === 0) { at[t / 60] = widths(f.V).join('+'); max = Math.max(max, widths(f.V).reduce((a, b) => a + b, 0)); }
    fstep(f);
  }
  assert.deepEqual([at[0], at[2], at[4], at[6], at[10], at[12], at[14], at[30]], ['5', '7', '9', '11', '13', '15', '7+7', '7+7']);
  assert.ok(max <= 36, `máximo ${max} células`);
});

test('Gray-Scott: valores sempre em [0, 1], paredes sem fluxo, colônia morta não renasce e o espelho sai igual bit a bit', () => {
  need();
  const a = field(), b = field();
  sow(a, 0, 5); sow(a, 21, 7); sow(a, 60, 4);
  for (let i = 0; i < N; i++) { b.U[i] = a.U[N - 1 - i]; b.V[i] = a.V[N - 1 - i]; }
  for (let t = 0; t < 6000; t++) {
    const food = t % 900 < 90 ? 2 : 1;
    fstep(a, food); fstep(b, food);
    if (t % 25) continue;
    for (let i = 0; i < N; i++) {
      assert.ok(a.U[i] >= 0 && a.U[i] <= 1 && a.V[i] >= 0 && a.V[i] <= 1, `célula ${i}: ${a.U[i]} ${a.V[i]}`);
      assert.ok(a.U[i] === b.U[N - 1 - i] && a.V[i] === b.V[N - 1 - i], `espelho difere na célula ${i}, passo ${t}`);
    }
  }
  const d = field(); d.U.fill(0.6);
  for (let t = 0; t < 2000; t++) fstep(d);
  assert.ok(d.V.every(v => v === 0), 'sem V não nasce nada');
  // uma franja abaixo do limiar morre
  const e = field(); for (let i = 30; i < 34; i++) e.V[i] = 0.05;
  for (let t = 0; t < 2000; t++) fstep(e);
  assert.equal(widths(e.V).length, 0);
});

test('células: o ponto espelhado cai na célula espelhada, e fora da arena não há célula', () => {
  need();
  const cell = sim('mclCellOf'), cx = sim('mclCellX');
  for (const x of [0.001, 1, 24.999, 25, 25.001, 312.5, 966, 999.9]) assert.equal(cell(x, 1), N - 1 - cell(-x, 1), `x ${x}`);
  assert.equal(cell(0, 1), 40); assert.equal(cell(0, -1), 39);
  assert.equal(cell(1000, 1), -1); assert.equal(cell(-1200, 1), -1);
  assert.equal(cx(40), 12.5); assert.equal(cx(0), -987.5);
});

test('semear: SN planta a 110 u, SF a 340 u (golpe baixo) e JSD no pouso; no máximo 10 células por golpe; na parede encosta', () => {
  need();
  for (const [id, d] of [['SN', 110], ['SF', 340]]) {
    const M = match('tide', 1500), [A] = M.fighters, x0 = A.x;
    const ev = run(M, A, id, 60), p = of(ev, 'mclPlant');
    assert.equal(p.length, 1, `${id}: ${p.length} focos`);
    assert.ok(p[0].n <= 10 && p[0].n >= 3);
    assert.ok(Math.abs(p[0].px - A.x - d) <= 45 || Math.abs(p[0].px - x0 - d) <= 45, `${id}: a ${p[0].px - x0} u`);
    assert.equal(widths(A.mclV).length, 1);
  }
  const M = match('tide', 340), [A, B] = M.fighters;
  const h = hitsOf(run(M, A, 'SF', 60)); void B;
  assert.ok(h.length >= 1, 'o fio acerta quem está a 340 u');
  // quem pula o fio não leva
  const Mj = match('tide', 340), [Aj] = Mj.fighters;
  S.startMoveForTest(Mj, Aj, 'SF');
  assert.equal(hitsOf(steps(Mj, 60, 0, i => (i === 8 ? I.UP : 0))).length, 0, 'o pulo passa por cima do fio');
  // mergulho
  const M2 = match('tide', 1400), [A2] = M2.fighters;
  steps(M2, 1, I.UP); steps(M2, 16); steps(M2, 1, I.SPECIAL | I.DOWN);
  assert.equal(A2.mv, 'JSD');
  assert.equal(of(steps(M2, 60), 'mclPlant').length, 1);
  // na parede
  const M3 = match('tide', 300), [A3] = M3.fighters;
  A3.x = LIM; A3.face = 1;
  const p3 = of(run(M3, A3, 'SN', 50), 'mclPlant')[0];
  assert.ok(p3 && widths(A3.mclV)[0] >= p3.n, 'plantou inteiro, encostado na parede');
});

// ---------- a Marca ----------
test('Marca: 39 quadros seguidos sobre célula viva não marcam, 40 marcam; sair zera; até 3; 600 quadros cada', () => {
  need();
  const M = match('tide', 700), [A, B] = M.fighters;
  focus(M, A, B.x, 9);
  steps(M, 39); assert.equal(sim('mclMarks')(A), 0, '39');
  const e = steps(M, 1); assert.equal(sim('mclMarks')(A), 1, '40'); assert.equal(of(e, 'mclMark').length, 1);
  // sair da colônia no quadro 39 da segunda zera a conta
  steps(M, 39); B.x -= 400; steps(M, 1); assert.equal(sim('mclMarks')(A), 1); assert.equal(A.mclStand, 0);
  B.x += 400; steps(M, 39); assert.equal(sim('mclMarks')(A), 1); steps(M, 1); assert.equal(sim('mclMarks')(A), 2);
  steps(M, 200); assert.equal(sim('mclMarks')(A), 3, 'teto de 3');
  A.mclV.fill(0); steps(M, 601); assert.equal(sim('mclMarks')(A), 0, 'expiram em 600');
  assert.equal(B.hp, B.hpMax, 'a Marca não dá dano');
});

// ---------- o Estouro ----------
function burstAt(n, marks = 0, o = {}) {
  const M = match(o.foe || 'tide', o.dist || 700), [A, B] = M.fighters;
  if (o.bx !== undefined) { B.x = o.bx; A.x = o.ax; A.face = Math.sign(B.x - A.x); B.face = -A.face; steps(M, 1); }
  B.hp = B.hpMax = 3000;
  focus(M, A, o.fx === undefined ? B.x : o.fx, n);
  for (let i = 0; i < marks; i++) A.mclMk[i] = 600;
  S.startMoveForTest(M, A, 'SD');
  return { M, A, B };
}
test('Estouro: 34 + 5 por célula, teto de 14, 6% por Marca; aviso de 20 quadros; consome o foco inteiro e as Marcas', () => {
  need();
  const dmg = sim('mclBurstDmg');
  assert.deepEqual([dmg(0, 0), dmg(7, 0), dmg(14, 0), dmg(20, 0), dmg(14, 3)], [34, 69, 104, 104, 123]);
  for (const [n, marks] of [[7, 0], [11, 2]]) {
    const { M, A } = burstAt(n, marks);
    let warn = -1, boom = -1, hit = null, cells = 0;
    for (let i = 0; i < 70; i++) {
      const ev = steps(M, 1);
      if (of(ev, 'mclWarn').length) warn = i;
      const b = of(ev, 'mclBurst')[0];
      if (b) { boom = i; cells = b.n; }
      const h = hitsOf(ev)[0]; if (h && !hit) hit = h;
    }
    assert.equal(boom - warn, 20, `aviso de ${boom - warn}`);
    assert.ok(hit, 'acertou'); assert.ok(cells >= n && cells <= n + 2);
    assert.equal(hit.dmg, dmg(cells, marks), `dano ${hit.dmg} com ${cells} células`);
    assert.equal(A.mclN, 0, 'foco consumido'); assert.equal(sim('mclMarks')(A), 0, 'Marcas gastas');
    steps(M, 300); assert.equal(A.mclN, 0, 'a franja não rebrota');
  }
});
test('Estouro: escolhe o foco mais perto do rival e deixa os outros; bloqueável; podado no aviso, falha', () => {
  need();
  const { M, A, B } = burstAt(9);
  focus(M, A, -200, 7);
  const ev = steps(M, 60, 0, I.BLOCK);
  assert.equal(of(ev, 'mclBurst').length, 1);
  assert.equal(widths(A.mclV).length, 1, 'o outro foco ficou');
  assert.ok(B.hp > B.hpMax - 40, 'defendido');
  const q = burstAt(9);
  steps(q.M, 12); q.A.mclV.fill(0);
  const e2 = steps(q.M, 50);
  assert.equal(of(e2, 'mclBurst').length, 0); assert.equal(of(e2, 'mclFizz').length, 1); assert.equal(hitsOf(e2).length, 0);
  // sem colônia: sai um sopro fraco na frente dela, que não conta como Estouro
  const z = match('tide', 160), [Z] = z.fighters;
  const e3 = run(z, Z, 'SD', 60);
  assert.equal(hitsOf(e3)[0].dmg, 34);
});
test('Estouro na parede: o foco encostado acerta quem está no canto, dos dois lados', () => {
  need();
  for (const k of [1, -1]) {
    const { M, B } = burstAt(7, 0, { bx: LIM * k, ax: (LIM - 420) * k, fx: 900 * k });
    assert.equal(hitsOf(steps(M, 60)).length, 1); assert.ok(Math.abs(B.x) <= LIM);
  }
});
test('Estouro: quem saiu de cima a tempo não leva', () => {
  need();
  const { M } = burstAt(7);
  assert.equal(hitsOf(steps(M, 60, 0, i => (i === 1 ? 0 : I.LEFT))).length, 0, 'a corrida curta para fora basta');
});

// ---------- a poda ----------
test('poda: o rival que pousa de um pulo zera 45 u; correr por cima não poda; o pulo dela não poda', () => {
  need();
  const M = match('tide', 700), [A, B] = M.fighters;
  focus(M, A, B.x, 13);
  const ev = steps(M, 70, 0, i => (i === 0 ? I.UP : 0)), p = of(ev, 'mclPrune');
  assert.equal(p.length, 1); assert.equal(p[0].why, 'land'); assert.ok(p[0].n >= 3 && p[0].n <= 4, `${p[0].n} células`);
  const M2 = match('tide', 700), [A2, B2] = M2.fighters;
  focus(M2, A2, B2.x - 120, 9);
  assert.equal(of(steps(M2, 50, 0, i => (i === 0 || i === 2 ? I.LEFT : i > 2 ? I.LEFT : 0)), 'mclPrune').length, 0, 'andar e correr');
  const M3 = match('tide', 700), [A3] = M3.fighters;
  focus(M3, A3, A3.x, 9);
  assert.equal(of(steps(M3, 70, i => (i === 0 ? I.UP : 0)), 'mclPrune').length, 0, 'ela pousa sem podar');
});
test('poda: os golpes baixos do rival (KD, HD) zeram 45 u uma vez cada; um golpe comum não', () => {
  need();
  const hot = id => {
    const M = match('kane', 700), [A, B] = M.fighters;
    focus(M, A, B.x - 60, 17);
    S.startMoveForTest(M, B, id);
    return of(steps(M, 50), 'mclPrune');
  };
  const kd = hot('KD'); assert.equal(kd.length, 1); assert.equal(kd[0].why, 'low');
  assert.equal(hot('L1').length, 0);
});
test('poda: fogo zera 90 u; cada tipo de MCL_FIRE existe de verdade no elenco', () => {
  need();
  const fire = sim('MCL_FIRE'), seen = new Set(), add = h => h && h.fx && seen.add(h.fx);
  for (const id in S.CHARS) for (const m in S.CHARS[id].moves) (S.CHARS[id].moves[m].hits || []).forEach(add);
  const P = sim('PROJ'), X = sim('CINE');
  for (const k in P) add(P[k].hit);
  for (const k in X) { add(X[k].final && X[k].final.hit); for (const e of X[k].events || []) add(e[2]); }
  const src = fs.readdirSync(path.join(root, 'src/moves')).filter(f => !f.startsWith('micelia')).map(f => read('src/moves/' + f)).join('\n');
  for (const fx of fire) assert.ok(seen.has(fx) || new RegExp(`fx: '${fx}'`).test(src), `fogo sem dono: ${fx}`);
  assert.ok(fire.size >= 12);
  // o pirata acende o chão (a chama é o impacto de um golpe no chão)
  let owner = null;
  for (const id in S.CHARS) for (const m in S.CHARS[id].moves) { const mv = S.CHARS[id].moves[m]; if (!owner && !mv.air && !mv.super && !mv.hidden && (mv.hits || []).some(h => fire.has(h.fx))) owner = [id, m]; }
  assert.ok(owner, 'algum golpe de fogo no chão');
  const M = match(owner[0], 700), [A, B] = M.fighters;
  focus(M, A, B.x - 60, 25);
  S.startMoveForTest(M, B, owner[1]);
  const p = of(steps(M, 70), 'mclPrune').filter(e => e.why === 'fire');
  assert.ok(p.length >= 1, `${owner}: não podou`); assert.ok(p[0].n >= 6, `${p[0].n} células`);
});

// ---------- dela ----------
test('em célula viva ela anda a 112%; a lentidão que vem de fora manda; sem cura', () => {
  need();
  const walk = on => {
    const M = match('tide', 1500), [A] = M.fighters;
    if (on) for (let i = 0; i < 4; i++) focus(M, A, A.x + 60 + i * 150, 6);
    A.hp = 500;
    steps(M, 6, I.RIGHT); if (on) A.mclV.fill(0.4);
    const x0 = A.x; steps(M, 10, I.RIGHT);
    assert.equal(A.hp, 500);
    return A.x - x0;
  };
  const r = walk(true) / walk(false);
  assert.ok(Math.abs(r - 1.12) < 0.02, `razão ${r}`);
  const M = match('tide', 700), [A] = M.fighters;
  A.mclV.fill(0.4); A.moveK = 0.6; A.moveT = 30; steps(M, 5, I.RIGHT);
  assert.equal(A.moveK, 0.6);
});
test('Alimentar: 90 quadros de crescimento apressado; o foco passa do que cresceria sozinho', () => {
  need();
  const grow = feed => {
    const M = match('tide', 1500), [A] = M.fighters;
    run(M, A, 'SN', 40);
    if (feed) { const ev = run(M, A, 'SB', 40); assert.equal(of(ev, 'mclFeedOn').length, 1); steps(M, 120); } else steps(M, 160);
    assert.equal(A.mclFeed, 0);
    return A.mclN;
  };
  const a = grow(true), b = grow(false);
  assert.ok(a >= b + 3, `${a} contra ${b}`);
});
test('Rede de Hifas: sem Marca não puxa; com Marca, puxa 20 u a mais para a colônia', () => {
  need();
  const pull = marks => {
    const M = match('tide', 130), [A, B] = M.fighters;
    focus(M, A, -300, 7);
    for (let i = 0; i < marks; i++) A.mclMk[i] = 600;
    const ev = run(M, A, 'HD', 50);
    assert.ok(hitsOf(ev).length >= 1);
    return [B.x, of(ev, 'mclPull').length];
  };
  const [x0, n0] = pull(0), [x1, n1] = pull(1);
  assert.equal(n0, 0); assert.equal(n1, 1);
  assert.ok(Math.abs(x0 - x1 - 20) < 1.5, `diferença ${x0 - x1}`);
});
test('Estipe: sobre a colônia sai a versão alta, que alcança mais acima', () => {
  need();
  const top = on => {
    const M = match('tide', 1200), [A] = M.fighters;
    if (on) focus(M, A, A.x + 56, 7);
    run(M, A, 'SU', 2);
    assert.equal(A.mv, on ? 'SU~C' : 'SU');
    return C.moves[A.mv].hits[0].box[1];
  };
  assert.ok(top(true) < top(false) - 40);
});

// ---------- simetria, espelho, clone, pausa, round ----------
const hash = V => { let h = 0; for (let i = 0; i < V.length; i++) h = (h * 31 + Math.round(V[i] * 1e9)) % 1e9; return h; };
function mechScript(slot, foe, k) {
  const M = S.createMatch({ p1: slot ? foe : 'micelia', p2: slot ? 'micelia' : foe, seed: 5, skipIntro: true });
  const A = M.fighters[slot], B = M.fighters[1 - slot];
  A.x = -210 * k; B.x = 210 * k; A.face = k; B.face = -k;
  S.stepMatch(M, [0, 0]);
  const fwd = k > 0 ? I.RIGHT : I.LEFT, back = k > 0 ? I.LEFT : I.RIGHT;
  const plan = i => (i === 0 ? I.SPECIAL : i === 60 ? I.SPECIAL | fwd : i === 130 ? I.SPECIAL | back : i === 260 ? I.SPECIAL | I.DOWN : i === 340 ? I.UP | fwd : i === 360 ? I.SPECIAL | I.DOWN
    : i === 430 ? I.SPECIAL | I.UP : i === 500 ? I.HEAVY | I.DOWN : i === 600 ? I.SPECIAL | I.DOWN : 0);
  const foePlan = i => (i === 180 ? I.UP | back : i === 300 ? I.KICK | I.DOWN : i === 420 ? I.UP : 0);
  const rows = [];
  for (let i = 0; i < 700; i++) {
    const a = plan(i), b = foePlan(i);
    S.stepMatch(M, slot ? [b, a] : [a, b]);
    const V = k > 0 ? A.mclV : Float64Array.from(A.mclV).reverse();
    rows.push([A.mv, A.mf, A.st, A.mclN, hash(V), A.mclStand, A.mclMk.join('/'), Math.round(A.x * k * 100), Math.round(A.y * 100), B.st, B.hp, Math.round(B.x * k * 100), Math.round(B.y * 100)].join(','));
  }
  return rows;
}
test('simetria: a mecânica no slot 0 e espelhada no slot 1, contra tide, koi e kane, quadro a quadro', () => {
  need();
  for (const foe of ['tide', 'koi', 'kane']) {
    const a = mechScript(0, foe, 1), b = mechScript(1, foe, -1), i = a.findIndex((r, k) => r !== b[k]);
    assert.equal(i, -1, `${foe}: difere no quadro ${i}\n${a[i]}\n${b[i]}`);
    assert.ok(a.some(r => +r.split(',')[3] > 8), `${foe}: a colônia cresceu`);
  }
});
test('Micélia contra Micélia: dois campos que não se misturam, um gerente só, e o mesmo resultado em qualquer slot', () => {
  need();
  const script = (slot, k) => {
    const M = S.createMatch({ p1: 'micelia', p2: 'micelia', seed: 11, skipIntro: true });
    const A = M.fighters[slot], B = M.fighters[1 - slot], rows = [];
    A.x = -190 * k; B.x = 190 * k; A.face = k; B.face = -k; S.stepMatch(M, [0, 0]);
    const p = (F, i, t) => { const f = F.face > 0 ? I.RIGHT : I.LEFT, b = F.face > 0 ? I.LEFT : I.RIGHT; i += t; return i % 150 === 0 ? I.SPECIAL : i % 150 === 50 ? I.SPECIAL | f : i % 150 === 100 ? I.SPECIAL | I.DOWN : i % 150 === 130 ? I.UP | (t ? b : f) : i % 150 === 80 ? I.KICK | I.DOWN : 0; };
    for (let i = 0; i < 620 && M.phase === 'fight'; i++) {
      const a = p(A, i, 0), b = p(B, i, 37);
      S.stepMatch(M, slot ? [b, a] : [a, b]);
      const rev = V => (k > 0 ? V : Float64Array.from(V).reverse());
      rows.push([A.hp, A.st, A.mv, Math.round(A.x * k * 100), A.mclN, hash(rev(A.mclV)), B.hp, B.st, B.mv, Math.round(B.x * k * 100), B.mclN, hash(rev(B.mclV))].join(','));
      assert.equal(M.projectiles.filter(P => !P.dead && P.type === 'mclMestre').length, 1);
    }
    return rows;
  };
  const a = script(0, 1), b = script(1, -1), i = a.findIndex((r, k) => r !== b[k]);
  assert.equal(i, -1, `difere no quadro ${i}\n${a[i]}\n${b[i]}`);
  const M = match('micelia', 700), [A, B] = M.fighters;
  run(M, A, 'SN', 40);
  assert.ok(A.mclN > 0 && B.mclN === 0);
});
test('clone: structuredClone no meio do crescimento e do aviso segue bit a bit igual', () => {
  need();
  const M = match('kane', 320), [A] = M.fighters;
  run(M, A, 'SN', 50); run(M, A, 'SB', 50); run(M, A, 'SD', 14);
  const plan = i => (i === 40 ? I.SPECIAL : i === 90 ? I.UP : i === 98 ? I.SPECIAL | I.DOWN : i % 11 === 0 ? I.LIGHT : 0);
  const trace = MM => { const out = []; for (let i = 0; i < 200; i++) { S.stepMatch(MM, [plan(i), i % 13 === 0 ? I.KICK | I.DOWN : 0]); const [P, Q] = MM.fighters; out.push([P.x, P.y, P.mv, P.mf, hash(P.mclV), hash(P.mclU), P.mclMk.join(), Q.hp, Q.st].join()); } return out; };
  const copy = structuredClone(M);
  assert.deepEqual(trace(copy), trace(M));
  const r1 = playMatch(S, { p1: 'micelia', p2: 'kane', seed: 7, l1: 'normal', l2: 'normal' }), r2 = playMatch(S, { p1: 'micelia', p2: 'kane', seed: 7, l1: 'normal', l2: 'normal' });
  assert.equal(r1.frames, r2.frames); assert.deepEqual(r1.wins, r2.wins);
});
test('pausa: o campo não anda no hitstop nem no super flash; novo round: campo, Marcas e contas voltam ao começo', () => {
  need();
  const M = match('tide', 500), [A, B] = M.fighters;
  run(M, A, 'SN', 50);
  const h0 = hash(A.mclV);
  M.hitstop = 10; steps(M, 10); assert.equal(hash(A.mclV), h0, 'hitstop');
  B.meter = 100; steps(M, 1, 0, I.SUPER);
  let n = 0; const h1 = hash(A.mclV);
  while (M.freeze && n < 80) { steps(M, 1); if (M.freeze) assert.equal(hash(A.mclV), h1); n++; }
  A.mclMk = [600, 600, 0]; A.mclFeed = 40; B.hp = 1; B.x = A.x + 70; B.y = 0; B.st = 'idle'; A.st = 'idle'; A.mv = null;
  S.startMoveForTest(M, A, 'L1');
  for (let i = 0; i < 700 && !(M.round === 2 && M.phase === 'fight'); i++) steps(M, 1);
  assert.equal(M.round, 2); steps(M, 1);
  assert.ok(A.mclV.every(v => v === 0) && A.mclU.every(u => u === 1)); assert.equal(sim('mclMarks')(A), 0); assert.equal(A.mclFeed, 0); assert.equal(A.mclN, 0);
});
test('o gerente não muda a partida de quem luta contra ela: a IA rival ignora a entidade sem corpo', () => {
  need();
  const play = ghost => {
    const M = match('kane', 500), ai = S.createAI(1, 'aggressive', 23, 'mestre'), rows = [];
    for (let i = 0; i < 400; i++) {
      const P = M.projectiles.find(p => p.type === 'mclMestre'), k = M.projectiles.indexOf(P);
      if (ghost) M.projectiles.splice(k, 1);
      const b = S.aiInput(ai, M);
      if (ghost) M.projectiles.splice(k, 0, P);
      S.stepMatch(M, [0, b]); rows.push([b, M.fighters[1].x, M.fighters[0].hp].join());
    }
    return rows;
  };
  assert.deepEqual(play(true), play(false));
});

// ---------- combos ----------
const FIRST = { LC: [I.LIGHT, 0], LCF: [I.LIGHT, 'F'], LCD: [I.LIGHT, I.DOWN], LCU: [I.LIGHT, I.UP], LCB: [I.LIGHT, 'B'], KC: [I.KICK, 0], KCF: [I.KICK, 'F'], KCD: [I.KICK, I.DOWN], KCU: [I.KICK, I.UP], KCB: [I.KICK, 'B'] };
function comboRun(slot, foe, fin, dist = 100) {
  const M = S.createMatch({ p1: slot ? foe : 'micelia', p2: slot ? 'micelia' : foe, seed: 5, skipIntro: true });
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
    rows.push({ key: [A.mv, A.mf, B.st, Math.round(B.hp)].join(','), dx: (B.x - A.x) * k, y: B.y });
    if (seen && A.mv !== fin && A.st !== 'attack') break;
  }
  return { rows, seen, dmg, hits, side: Math.sign(B.x - A.x) * k };
}
test('os dez combos fluidos fecham, iguais no slot 0 e no slot 1, contra tide, koi e kane', () => {
  need();
  for (const foe of ['tide', 'koi', 'kane']) for (const fin in FIRST) {
    const a = comboRun(0, foe, fin), b = comboRun(1, foe, fin);
    assert.ok(a.seen, `${fin} x ${foe}: saiu`); assert.ok(a.hits >= 3, `${fin} x ${foe}: ${a.hits} acertos`);
    assert.equal(a.rows.length, b.rows.length, `${fin} x ${foe}: duração`);
    const i = a.rows.findIndex((r, k) => r.key !== b.rows[k].key);
    assert.equal(i, -1, `${fin} x ${foe}: slot 1 difere no quadro ${i}`);
    const dpos = Math.max(...a.rows.map((r, k) => Math.max(Math.abs(r.dx - b.rows[k].dx), Math.abs(r.y - b.rows[k].y))));
    assert.ok(dpos < 0.01, `${fin} x ${foe}: posição difere ${dpos.toFixed(2)} u`);
    if (fin === 'LCB' || fin === 'KCB') assert.equal(a.side, -1, `${fin} x ${foe}: troca de lado`);
  }
});

// ---------- supremo ----------
test('supremo Primavera Debaixo da Terra: 268 ou mais no meio e nos dois cantos, com cinemática, dentro da arena', () => {
  need();
  for (const [ax, bx] of [[-100, 120], [-LIM + 30, -LIM + 220], [LIM - 220, LIM - 30]]) {
    const M = match('kane', 220), [A, B] = M.fighters;
    A.x = ax; B.x = bx; A.face = bx > ax ? 1 : -1; B.face = -A.face; A.meter = 100;
    const hp0 = B.hp, ev = steps(M, 1, I.SUPER).concat(steps(M, 520));
    assert.ok(ev.some(e => e.type === 'cineStart'), `cinemática (${ax})`);
    assert.ok(hp0 - B.hp >= 268, `dano ${hp0 - B.hp} (${ax})`);
    for (const F of [A, B]) assert.ok(Number.isFinite(F.x) && Math.abs(F.x) <= LIM + 1e-6 && F.y <= 0);
  }
});

// ---------- IA ----------
test('IA: semeia e estoura em mais da metade das partidas nos níveis 4 e 8, e as partidas terminam', () => {
  need();
  let used = 0, n = 0;
  for (const level of ['normal', 'mestre']) for (const foe of ['tide', 'kane']) {
    const r = playMatch(S, { p1: 'micelia', p2: foe, seed: 9 + n, l1: level, l2: level });
    assert.equal(r.M.phase, 'matchEnd');
    const c = r.M.fighters[0].mclCnt;
    if (c.seed && c.burst) used++;
    n++;
  }
  assert.ok(used > n / 2, `mecânica em ${used} de ${n}`);
});

// ---------- auditoria e pureza ----------
const MOVE_SRC = ['micelia', 'micelia-special', 'micelia-plus', 'micelia-combos', 'micelia-extra'].map(f => read(`src/moves/${f}.js`)).join('\n');
const FX_SRC = ['micelia', 'micelia-combo', 'micelia-cine', 'micelia-extra'].map(f => read(`src/fx/${f}.js`)).join('\n');
const DRAW_SRC = ['draw-micelia', 'draw-micelia-rig', 'draw-micelia-motion', 'draw-micelia-extra'].map(f => read(`src/fighters/${f}.js`)).join('\n');
const SFX_SRC = read('src/audio/sfx-micelia.js');
test('todos os sons, impactos, mvfx e eventos referenciados existem', () => {
  need();
  const uniq = (src, re) => [...new Set([...src.matchAll(re)].map(m => m[1]))];
  const sfx = uniq(MOVE_SRC + FX_SRC + DRAW_SRC, /(?:sfx: |Sound\.sfx\()'(mcl\w+)'/g);
  assert.ok(sfx.length >= 12, `${sfx.length} sons`);
  for (const n of sfx) assert.ok(new RegExp(`\\b${n}\\(X, t, g[,)]`).test(SFX_SRC), `som ausente: ${n}`);
  for (const n of uniq(MOVE_SRC, /\bfx: '(mcl\w+)'/g)) assert.ok(new RegExp(`\\b${n}: \\(x, y`).test(FX_SRC), `impacto ausente: ${n}`);
  const evLines = MOVE_SRC.split('\n').filter(l => /^\s*ev: \[/.test(l)).join('\n');
  for (const n of uniq(evLines, /\[\d+, '(mcl\w+)'\]/g)) assert.ok(new RegExp(`\\b${n}\\(F`).test(FX_SRC), `mvfx ausente: ${n}`);
  for (const n of uniq(MOVE_SRC, /emit\(M, '(mcl\w+)'/g)) assert.ok(new RegExp(`\\b${n}\\(e`).test(FX_SRC), `evento ausente: ${n}`);
  for (const n of ['fid.mclListen', 'fid.mclSpore', 'fid.mclBrim', 'cine.mclPrimavera', 'intro', 'victory']) assert.ok(C.anims[n], `animação ${n}`);
});
test('pureza da simulação: sem acaso, relógio, DOM nem apresentação; tudo com o prefixo', () => {
  const src = (MOVE_SRC + read('src/fighters/micelia.js')).replace(/\/\/.*$/gm, '');
  for (const bad of ['Math.random', 'Kairos', 'Date.', 'performance.', 'document.', 'Particles', 'Effects.', 'G.views', 'Sound.', 'Camera.']) assert.ok(!src.includes(bad), `proibido: ${bad}`);
  const tops = [...(src + DRAW_SRC + '\n' + FX_SRC + '\n' + SFX_SRC).replace(/\/\/.*$/gm, '').matchAll(/^(?:function|const|let|class) ([A-Za-z_]\w*)/gm)].map(m => m[1]);
  for (const n of tops) assert.match(n, /^(mcl|MCL_|Mcl)/, `global sem prefixo: ${n}`);
});
test('todos os sons SFX.mcl* sintetizam sem erro', () => {
  const param = () => ({ value: 0, setValueAtTime() {}, linearRampToValueAtTime() {}, exponentialRampToValueAtTime() {}, setTargetAtTime() {} });
  const node = () => ({ frequency: param(), detune: param(), gain: param(), Q: param(), pan: param(), playbackRate: param(), connect() {}, start() {}, stop() {} });
  const ac = { currentTime: 0, createOscillator: node, createBufferSource: node, createGain: node, createBiquadFilter: node, createStereoPanner: node, createWaveShaper: () => Object.assign(node(), { curve: null }), createDelay: node, createDynamicsCompressor: node, createConvolver: node };
  const X = { ac, sfx: node(), nb: { duration: 4 }, bb: { duration: 4 }, R: () => 0.5 }, sctx = vm.createContext({});
  for (const f of ['src/engine/math.js', 'src/audio/synth.js', 'src/audio/sfx.js', 'src/audio/sfx-micelia.js']) new vm.Script(read(f), { filename: path.join(root, f) }).runInContext(sctx);
  const { SFX } = new vm.Script('({ SFX })').runInContext(sctx), names = Object.keys(SFX).filter(k => k.startsWith('mcl'));
  assert.ok(names.length >= 14, `${names.length} sons`);
  for (const k of names) { SFX[k](X, 0, 1); SFX[k](X, 0, 1, { pitch: 1.3 }); }
});

// os testes comuns de sim.test.mjs param no primeiro lutador que falha e não chegam aqui: os mesmos casos, só com ela
test('alcance comum do elenco: L1 H HF HU K KD acertam a 60 e a 110 u; o supremo conecta a 260 u e tira 250 ou mais', () => {
  need(); const miss = [];
  for (const id of ['L1', 'H', 'HF', 'HU', 'K', 'KD']) for (const dist of [60, 110]) {
    const M = match('storm', dist); S.startMoveForTest(M, M.fighters[0], id);
    if (!steps(M, 60).some(e => e.type === 'hit' && e.slot === 0)) miss.push(id + ' a ' + dist);
  }
  assert.deepEqual(miss, []);
  const M = match('storm', 260), [A, B] = M.fighters; A.meter = 100;
  const seen = new Set(steps(M, 420, i => (i === 0 ? I.SUPER : 0)).map(e => e.type));
  for (const t of ['superFlash', 'cineStart', 'cineFinal', 'cineEnd']) assert.ok(seen.has(t), 'faltou ' + t);
  assert.ok(B.hpMax - B.hp >= 250); assert.equal(M.cine, null);
});
