// Testes de Lina pedidos pela revisão de 15/12/2026 (o arquivo principal, tests/lina.test.mjs, está no limite de
// 800 linhas): pulo duplo (maxJumps 2) sem renovar a viagem, o gancho da IA que não atropela a defesa e usa o segundo
// pulo, o alcance dos golpes de chão como a ficha define, e a rabiola que pende (não vira vara) andando e correndo.
// Rodar: node --test tests/lina-revisao.test.mjs
import test from 'node:test'; import assert from 'node:assert/strict'; import fs from 'node:fs'; import vm from 'node:vm';
import path from 'node:path'; import { fileURLToPath } from 'node:url';
import { loadSim, simFiles } from './harness.mjs';

const S = loadSim(), I = S.IN, C = S.CHARS.lina;
const sim = name => S.createMatch.constructor(`return typeof ${name} === 'undefined' ? undefined : ${name}`)();
const lnaTier = sim('lnaTier'), AI_PLUS = sim('AI_PLUS');
function match(p2 = 'tide', dist = 800) {
  const M = S.createMatch({ p1: 'lina', p2, seed: 5, skipIntro: true });
  const [A, B] = M.fighters; A.x = -dist / 2; B.x = dist / 2; A.face = 1; B.face = -1; S.stepMatch(M, [0, 0]);
  return M;
}
// salta do chão; `j2` = quadro (depois do salto) em que aperta o segundo pulo; devolve o registro por quadro
function jump(M, j2 = -1, extra = () => 0) {
  const A = M.fighters[0], rows = [];
  S.stepMatch(M, [I.UP, 0]);
  for (let i = 0; i < 140 && !(i > 4 && A.y >= 0); i++) {
    S.stepMatch(M, [i === j2 ? I.UP : extra(i), 0]);
    rows.push({ i, y: -A.y, trip: A.lnaTrip, apex: A.lnaApex, tier: lnaTier(A), jumps: A.jumps, mv: A.mv, ev: M.events.map(e => e.type) });
  }
  return rows;
}

// ---------- pulo duplo ----------
test('pulo duplo: maxJumps 2; o segundo pulo não arma nem devolve viagem, e a queda segue medida do primeiro ápice', () => {
  assert.equal(C.stats.maxJumps, 2);
  for (const j2 of [6, 14, 24, 34]) {
    const rows = jump(match(), j2), at = rows.findIndex(r => r.ev.includes('lnaJump2'));
    assert.ok(at >= 0, `segundo pulo saiu (${j2})`);
    const apex = rows[at].apex;
    assert.ok(rows.slice(at).every(r => r.trip !== 1 || Math.abs(r.apex - apex) < 1e-9), `o ápice congelou (${j2})`);
    assert.ok(Math.max(...rows.slice(at).map(r => r.y)) > apex + 40, `subiu acima do primeiro ápice (${j2})`);
    const best = Math.max(...rows.slice(at).map(r => r.tier)); // pulando cedo, o ápice congela baixo: cabe só a curta, ou nada
    assert.ok(rows[at].trip === 1 && best >= (apex > 160 ? 2 : apex > 100 ? 1 : 0), `a viagem continuou e chegou à faixa ${best} (${j2})`);
    for (const r of rows.slice(at)) {
      if (r.trip !== 1 || r.y < 40) continue;
      const drop = Math.max(apex, r.y) - r.y, want = drop >= 112 ? 2 : drop >= 48 ? 1 : 0;
      assert.equal(r.tier, want, `faixa no quadro ${r.i} (${j2}): queda ${drop.toFixed(1)} desde o primeiro ápice`);
    }
  }
  // gasta a viagem com a rasante curta, pula de novo: continua gasta e o especial dá o corte comum
  const M = match(), A = M.fighters[0];
  let fired = null;
  const rows = jump(M, -1, () => { if (!fired && lnaTier(A) === 1) { fired = 1; return I.SPECIAL; } return 0; });
  assert.ok(rows.some(r => r.mv === 'JS~C'), 'saiu a rasante curta');
  const M2 = match(), A2 = M2.fighters[0];
  S.stepMatch(M2, [I.UP, 0]);
  for (let i = 0; i < 30; i++) S.stepMatch(M2, [0, 0]);
  A2.lnaTrip = 2; // gasta (como depois de uma rasante ou de um mergulho)
  S.stepMatch(M2, [I.UP, 0]);
  assert.equal(A2.jumps, 2, 'o segundo pulo saiu');
  for (let i = 0; i < 6; i++) S.stepMatch(M2, [0, 0]);
  assert.equal(A2.lnaTrip, 2, 'o segundo pulo não devolveu a viagem');
  // sem viagem (fim por fora), o segundo pulo também não arma
  const M3 = match(), A3 = M3.fighters[0];
  S.stepMatch(M3, [I.UP, 0]);
  for (let i = 0; i < 20; i++) S.stepMatch(M3, [0, 0]);
  A3.lnaTrip = 0;
  S.stepMatch(M3, [I.UP, 0]);
  for (let i = 0; i < 6; i++) S.stepMatch(M3, [0, 0]);
  assert.equal(A3.lnaTrip, 0, 'o segundo pulo não armou viagem');
});

// ---------- IA ----------
test('IA: o gancho não sorteia golpe com o rival atacando (a defesa decide), e a CPU usa o segundo pulo', () => {
  const hook = AI_PLUS.lina.aiHook;
  const M = match('koi', 120), [A, B] = M.fighters, AI = S.createAI(0, 'aggressive', 3, 'mestre');
  // rival no preparo de um golpe: nada sai do gancho em 600 quadros
  let out = 0;
  for (let i = 0; i < 600; i++) {
    M.frame++; B.st = 'attack'; B.mv = 'H'; B.mf = 2; B.y = 0;
    if (hook(AI, M, A, B, Math.abs(B.x - A.x)) !== undefined) out++;
  }
  assert.equal(out, 0, `o gancho apertou ${out} vezes com o rival no preparo`);
  // rival em recuperação, colado: a mala sai, mas no máximo uma decisão a cada 10 quadros
  let hb = 0; const AI2 = S.createAI(0, 'aggressive', 5, 'mestre');
  for (let i = 0; i < 600; i++) {
    M.frame++; A.st = 'idle'; B.st = 'parried'; B.mv = null; AI2.plan = null;
    if (hook(AI2, M, A, B, 120) !== undefined) hb++;
  }
  assert.ok(hb > 0 && hb <= 61, `decisões contra o rival aberto: ${hb}`);
  // a CPU (níveis 4 e 8) usa o segundo pulo em partidas reais
  let j2 = 0;
  for (const level of ['normal', 'mestre']) for (const foe of ['tide', 'kane']) {
    const P = S.createMatch({ p1: 'lina', p2: foe, seed: 31 });
    const ai = [S.createAI(0, 'aggressive', 7, level), S.createAI(1, 'chaotic', 9, level)];
    for (let f = 0; f < 60 * 200 && P.phase !== 'matchEnd'; f++) S.stepMatch(P, [S.aiInput(ai[0], P), S.aiInput(ai[1], P)]);
    j2 += P.fighters[0].lnaCnt.j2;
  }
  assert.ok(j2 > 0, `segundos pulos da CPU: ${j2}`);
});

// ---------- alcance da ficha ----------
test('alcance (da linha do corpo à ponta da caixa, contra Iara parada; "alto" medido do ombro) e avanço dos golpes de chão como na ficha', () => {
  const M0 = match('tide', 400), B0 = M0.fighters[1];
  const half = B0.x - Math.min(...S.hurtboxes(B0).map(b => b[0]));
  const hits = (id, d) => {
    const M = match('tide', d), A = M.fighters[0];
    S.startMoveForTest(M, A, id);
    for (let i = 0; i < 70; i++) { S.stepMatch(M, [0, 0]); if (M.events.some(e => e.type === 'hit' && e.slot === 0)) return true; }
    return false;
  };
  const reach = id => { let lo = 30, hi = 520; while (hi - lo > 2) { const m = (lo + hi) >> 1; if (hits(id, m)) lo = m; else hi = m; } return lo - half; };
  const travel = id => {
    const M = match('tide', 1200), A = M.fighters[0], x0 = A.x;
    let mx = 0;
    S.startMoveForTest(M, A, id);
    for (let i = 0; i < 70 && A.st === 'attack'; i++) { S.stepMatch(M, [0, 0]); mx = Math.max(mx, A.x - x0); }
    return [mx, A.x - x0];
  };
  const FICHA = { L1: 95, L2: 100, H: 140, HF: 175, LD: 100, LB: 105, HB: 150, K: 125, KD: 135, KF: 160, KU: 110, KB: 140 };
  for (const id in FICHA) {
    const r = reach(id);
    assert.ok(Math.abs(r - FICHA[id]) <= FICHA[id] * 0.06 + 2, `${id}: alcance ${r.toFixed(0)}, ficha ${FICHA[id]}`);
  }
  const hf = travel('HF'), lb = travel('LB');
  assert.ok(Math.abs(hf[1] - 110) <= 8, `HF avança ${hf[1].toFixed(0)} (ficha 110)`);
  assert.ok(lb[0] <= 1 && Math.abs(lb[1] + 40) <= 6, `LB: entra ${lb[0].toFixed(0)}, termina ${lb[1].toFixed(0)} (ficha: recua 40)`);
  // "alto" (HU, LU): do ombro (linha central, coxa + canela + tronco acima do chão) ao canto mais distante da caixa,
  // para a frente; e o antiaéreo de chão (HU) ainda alcança Iara com os pés a 180 u do chão
  const R = S.CHARS.lina.R, sh = R.th + R.sh + R.torso;
  const boxes = id => {
    const M = match('tide', 1600), A = M.fighters[0], x0 = A.x, mv = S.CHARS.lina.moves[id], out = [];
    S.startMoveForTest(M, A, id);
    for (let i = 0; i < 60 && A.st === 'attack'; i++) {
      for (const h of mv.hits) { const k = A.mf - h.f; if (k >= 0 && k < h.n) for (const b of h.boxes[k]) { const w = S.worldBox(A, b); out.push([w[0] + w[2] - x0, A.y - w[1], A.y - w[1] - w[3]]); } }
      S.stepMatch(M, [0, 0]);
    }
    return out;
  };
  for (const [id, fi] of [['HU', 105], ['LU', 95]]) {
    const bx = boxes(id), r = Math.max(...bx.flatMap(([x, t, b]) => [Math.hypot(x, t - sh), Math.hypot(x, b - sh)]));
    assert.ok(Math.abs(r - fi) <= fi * 0.06 + 2, `${id}: alcance do ombro ${r.toFixed(0)}, ficha ${fi}, alto`);
    if (id === 'HU') assert.ok(bx.some(([x, t, b]) => t > 180 && x > 60), 'HU alcança um alvo com os pés a 180 u');
  }
});

// ---------- rabiola ----------
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = f => fs.readFileSync(path.join(root, f), 'utf8');
function viewCtx() {
  const all = [...read('index.html').matchAll(/<script src="([^"]+)"><\/script>/g)].map(m => m[1]);
  const views = all.filter(f => /src\/(v2|v3|v4|v5)\/(?!kairos|debris)|fighters\/(ragdoll|view|draw[a-z0-9-]*)\.js/.test(f));
  const ctx = vm.createContext({ console: { log() {}, error: console.error, warn() {} }, location: { search: '?motor=5' }, URLSearchParams,
    Particles: { spawn() {}, burst() {} }, PT: {}, Decals: new Proxy({}, { get: () => () => {} }) });
  for (const f of [...simFiles(), ...views]) new vm.Script(read(f), { filename: path.join(root, f) }).runInContext(ctx);
  const K = new vm.Script('({ buildRoster, createMatch, stepMatch, makeFighterView, IN })').runInContext(ctx);
  K.buildRoster();
  return K;
}
test('rabiola: pende andando e correndo (ângulo contra a vertical), balança, e não estica além de 1,15× antes do corte', () => {
  const K = viewCtx();
  const scene = (inp) => {
    const M = K.createMatch({ p1: 'lina', p2: 'koi', seed: 7, skipIntro: true }), [A, B] = M.fighters;
    A.x = -700; B.x = 900;
    const v = K.makeFighterView(A, 0);
    const angs = [];
    let raw = 0;
    for (let f = 0; f < 200 && A.x < 800; f++) {
      K.stepMatch(M, [typeof inp === 'function' ? inp(f) : inp, 0]);
      v.step(A, M.hitstop > 0);
      raw = Math.max(raw, v.extra.tailRaw());
      const R = v.extra.tail, P = R.pts;
      if (f >= 60) angs.push(Math.abs(Math.atan2(P[R.n - 1][0] - P[0][0], P[R.n - 1][1] - P[0][1])) * 180 / Math.PI);
    }
    const mean = angs.reduce((s, a) => s + a, 0) / angs.length;
    return { mean, spread: Math.max(...angs) - Math.min(...angs), raw };
  };
  for (const [nome, inp] of [['andando', K.IN.RIGHT], ['correndo', f => (f === 1 ? 0 : K.IN.RIGHT)], ['recuando', K.IN.LEFT]]) {
    const r = scene(inp);
    assert.ok(r.mean < 50, `${nome}: a rabiola fica a ${r.mean.toFixed(0)}° da vertical (vara)`);
    assert.ok(r.spread > 4, `${nome}: a rabiola não balança (${r.spread.toFixed(1)}°)`);
    assert.ok(r.raw <= 1.15, `${nome}: esticou ${r.raw.toFixed(3)}× antes do corte`);
  }
});
