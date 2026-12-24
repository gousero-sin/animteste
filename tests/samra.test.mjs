// Testes de Samra, a Senhora das Dunas (motor 5.0): identidade e kit; cada golpe sai e acerta; a DUNA como pilha de areia de
// verdade (massa inteira conservada, talude com histerese, empate, cadeia, aviso, onda, resposta do rival, espelho);
// determinismo, replay e simetria da mecânica e dos dez combos nos dois slots; supremo; IA; auditoria de efeitos e sons.
// A vista 5.0 está em tests/samra-vista.test.mjs. Rodar: node --test tests/samra.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import { loadSim, playMatch } from './harness.mjs';

const S = loadSim();
const I = S.IN;
const C = S.CHARS.samra;
const read = f => fs.readFileSync(new URL('../' + f, import.meta.url), 'utf8');
test('Samra está no elenco da simulação', () => assert.ok(C, 'CHARS.samra não existe'));
const sim = name => C.onTick.constructor(`return ${name}`)();
const VISIBLE = C ? Object.keys(C.moves).filter(k => !C.moves[k].hidden) : [];
const N = 80, TOTAL = 240;

function match(p2 = 'tide', dist = 200, o = {}) {
  const M = S.createMatch(Object.assign({ p1: 'samra', p2, seed: 5, skipIntro: true }, o));
  const [A, B] = M.fighters;
  A.x = -dist / 2; B.x = dist / 2; A.face = 1; B.face = -1;
  S.stepMatch(M, [0, 0]);
  return M;
}
function steps(M, n, a = 0, b = 0, each = null) {
  const ev = [];
  for (let i = 0; i < n; i++) {
    S.stepMatch(M, [typeof a === 'function' ? a(i) : a, typeof b === 'function' ? b(i) : b]);
    ev.push(...M.events.map(e => Object.assign({}, e)));
    if (each) each(M, i);
  }
  return ev;
}
const hitsOf = (ev, slot = 0) => ev.filter(e => e.type === 'hit' && e.slot === slot);
const mass = F => sim('smrSum')(F.smrS);
const run = (M, F, id, n = 60) => { S.startMoveForTest(M, F, id); return steps(M, n); };
// põe alturas à mão, tirando do odre
function pile(F, at) {
  const Q = F.smrS;
  for (const [i, v] of at) { Q.sk += Q.h[i] - v; Q.h[i] = v; }
  assert.ok(Q.sk >= 0, 'areia de sobra no odre');
  Q.dirty = 1;
}
const col = x => sim('smrCol')(x, 1);

// ---------- identidade ----------
test('identidade: motor 5.0, 49 golpes nomeados, descrições, status e perfil de movimento', () => {
  assert.equal(C.engine, 5);
  assert.deepEqual([C.name, C.short, C.glyph], ['Samra, a Senhora das Dunas', 'SAMRA', '沙']);
  assert.equal(VISIBLE.length, 49);
  const names = VISIBLE.map(id => C.moves[id].name);
  assert.ok(names.every(n => n && n.length >= 3)); assert.equal(new Set(names).size, 49, 'nomes repetidos');
  for (const id of ['SN', 'SF', 'SD', 'SU', 'SB', 'JS', 'JSD', 'HD', 'HB', 'X']) assert.ok(C.moves[id].desc && C.moves[id].desc.length > 40, `${id} sem desc`);
  assert.deepEqual(['SN', 'SF', 'SD', 'SU', 'SB', 'HD', 'HB', 'JS', 'JSD', 'X'].map(id => C.moves[id].name),
    ['Punhado do Deserto', 'Empurrar a Duna', 'Pisar a Crista', 'Coluna de Pó', 'Encher o Odre', 'Areia Movediça', 'Véu de Areia', 'Chuva de Areia', 'Queda da Pedra', 'O Deserto Muda de Lugar']);
  assert.ok(C.desc.length > 40 && C.desc.length <= 260);
  const s = C.stats;
  assert.deepEqual([s.hp, s.walkF, s.walkB, s.run, s.jumpV, s.maxJumps, s.gravity, s.weight], [1020, 220, 185, 500, 1270, 2, 3500, 1.08]);
  assert.equal(C.R.s, 1.05);
  assert.match(read('src/fighters/draw-samra-motion.js'), /defineMotion\('samra', \{/);
});

test('cada golpe sai e acerta o rival parado (chão, ar, especiais e combos)', () => {
  const AIR = { JL: I.LIGHT, JK: I.KICK, JH: I.HEAVY, JLD: I.LIGHT | I.DOWN, JHD: I.HEAVY | I.DOWN, JKD: I.KICK | I.DOWN, JS: I.SPECIAL, JSD: I.SPECIAL | I.DOWN };
  const miss = [];
  for (const id of VISIBLE) {
    if (id === 'X' || id === 'SB') continue;
    let ok = false;
    for (const dist of [70, 100, 130, 170, 240]) {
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

test('abridores acertam rivais de tamanhos diferentes de perto e a 110 u', () => {
  const miss = [];
  for (const foe of ['storm', 'monk']) for (const [ids, ds] of [[['L1', 'LF', 'LD', 'LU', 'LB', 'K', 'KF', 'KD', 'KU', 'KB'], [90, 110]], [['H', 'HF', 'HU'], [60, 110]]]) {
    for (const id of ids) for (const d of ds) {
      const M = match(foe, d);
      if (!hitsOf(run(M, M.fighters[0], id, 40)).length) miss.push(`${id}@${d}x${foe}`);
    }
  }
  assert.deepEqual(miss, []);
});

// ---------- a duna ----------
test('a massa é inteira e conservada em todos os quadros de partidas inteiras contra a IA', () => {
  for (const [foe, lvl] of [['tide', 'mestre'], ['kane', 'normal'], ['samra', 'mestre']]) {
    let bad = 0, moved = 0;
    const r = playMatch(S, { p1: 'samra', p2: foe, seed: 21, l1: lvl, l2: lvl, onFrame(M) {
      for (const F of M.fighters) {
        if (!F.smrS || F.smrRound !== M.round) continue;
        if (mass(F) !== TOTAL) bad++;
        for (let i = 0; i < N; i++) { const v = F.smrS.h[i]; if (!Number.isInteger(v) || v < 0 || v > 32) bad++; }
        if (F.smrS.sk < TOTAL) moved++;
      }
    } });
    assert.equal(r.M.phase, 'matchEnd'); assert.equal(bad, 0, `${foe}: massa ou altura inválida`); assert.ok(moved > 200, `${foe}: areia no chão em ${moved} quadros`);
  }
});

test('talude com histerese: degrau de 5 fica de pé; de 6, desaba e só para em 3 ou menos', () => {
  const M = match('tide', 900), A = M.fighters[0];
  pile(A, [[40, 5]]); steps(M, 30);
  assert.equal(A.smrS.h[40], 5, 'cinco fica');
  pile(A, [[40, 6]]); steps(M, 60);
  const h = A.smrS.h;
  assert.ok(h[40] < 6 && h[40] - h[41] <= 3 && h[40] - h[39] <= 3, `assentou em ${[...h.slice(38, 43)]}`);
  assert.equal(mass(A), TOTAL);
});

test('empate reparte igual para os dois lados e a medida ímpar fica parada', () => {
  const top = sim('smrTopple');
  for (const v of [6, 7, 8, 9, 11, 14, 21, 32]) {
    const h = new Float64Array(N), act = new Float64Array(N);
    h[30] = v;
    assert.ok(top(h, act, 5, 5));
    assert.equal(h[29], h[31], `altura ${v}`); assert.equal(h[30] + h[29] * 2, v);
  }
});

test('o desabamento é simétrico por espelho, passo a passo, em pilhas quaisquer', () => {
  const top = sim('smrTopple');
  let seed = 7;
  const rnd = n => { seed = (seed * 16807) % 2147483647; return seed % n; };
  for (let c = 0; c < 60; c++) {
    const a = new Float64Array(N), b = new Float64Array(N), aa = new Float64Array(N), ab = new Float64Array(N);
    for (let i = 0; i < N; i++) { a[i] = rnd(4) ? rnd(12) : rnd(33); b[N - 1 - i] = a[i]; }
    const cr = c % 3 === 0 ? 3 : 5, cl = 5, sum = a.reduce((t, v) => t + v, 0);
    let n = 0;
    for (; n < 800; n++) {
      const x = top(a, aa, cr, cl), y = top(b, ab, cl, cr);
      assert.equal(x, y);
      for (let i = 0; i < N; i++) assert.ok(a[i] === b[N - 1 - i] && aa[i] === ab[N - 1 - i], `pilha ${c}, passo ${n}, coluna ${i}`);
      if (!x) break;
    }
    assert.ok(n < 800, 'assentou'); assert.equal(a.reduce((t, v) => t + v, 0), sum, 'massa');
    for (let i = 0; i < N - 1; i++) assert.ok(Math.abs(a[i] - a[i + 1]) <= 5, 'nenhum degrau acima do limite');
  }
});

test('cadeia de 23 escorre em silêncio; de 24 canta 16 quadros parada e só então vira onda', () => {
  const pred = sim('smrPredict');
  // procura duas encostas vizinhas em tamanho: previsão exatamente 23 e exatamente 24
  const found = {};
  for (let k = 0; k < 60000 && !(found[23] && found[24]); k++) {
    const Q = sim('smrFresh')(), base = 6 + (k % 20), slope = 3 + (Math.floor(k / 20) % 3), cut = Math.floor(k / 60) % 9;
    let v = base;
    for (let i = 40; i < N && v > 0; i++) { Q.h[i] = v; v -= i - 40 === cut ? 6 : slope - (i % 2 && Math.floor(k / 540) % 2 ? 1 : 0); }
    for (let i = 39, w = base; i > 0 && w > 0; i--) { Q.h[i] = w; w -= 3; }
    if (Q.h.reduce((t, x) => t + x, 0) > TOTAL) continue;
    const p = pred(Q, 5, 5), n = Math.max(p[0], p[1]);
    if ((n === 23 || n === 24) && !found[n]) found[n] = [...Q.h].map((x, i) => [i, x]);
  }
  assert.ok(found[23] && found[24], 'encostas de 23 e de 24 encontradas');
  const small = match('tide', 1700), ev = (pile(small.fighters[0], found[23]), steps(small, 60));
  assert.ok(!ev.some(e => e.type === 'smrSong' || e.type === 'smrFall'), '23 não canta');
  const M = match('tide', 1700), A = M.fighters[0];
  pile(A, found[24]);
  const before = [...A.smrS.h];
  let song = -1, fall = -1, frozen = true;
  for (let i = 0; i < 60; i++) {
    const e = steps(M, 1);
    if (e.some(x => x.type === 'smrSong')) song = i;
    if (e.some(x => x.type === 'smrFall')) { fall = i; break; }
    if (song >= 0 && [...A.smrS.h].some((x, k) => x !== before[k])) frozen = false;
  }
  assert.ok(song >= 0 && fall === song + 16, `cantou em ${song}, caiu em ${fall}`);
  assert.ok(frozen, 'a areia fica parada durante o canto');
});

// uma encosta alta pronta para cair no sentido dir a partir da coluna c
const STEEP = [32, 26, 20, 14, 8, 2];
const steep = (c, dir = 1, extra = 0) => { const o = []; let back = STEEP[0]; for (let k = 1; back - 4 * k > 0; k++) o.push([c - dir * k, back - 4 * k]); STEEP.forEach((v, k) => o.push([c + dir * k, v + (k ? 0 : extra)])); return o; };

test('a onda anda no sentido da queda, acerta uma vez, baixa, com o dano da massa; no ar passa por baixo; dá para defender', () => {
  const go = (b, air) => {
    const M = match('tide', 700), [A, B] = M.fighters;
    pile(A, steep(40)); B.x = 170;
    const hp = B.hp;
    const ev = steps(M, 60, 0, b);
    if (air) assert.ok(true);
    return { ev, lost: hp - B.hp, M };
  };
  const a = go(0), fall = a.ev.find(e => e.type === 'smrFall'), hits = hitsOf(a.ev);
  assert.ok(fall && fall.dir === 1 && fall.n >= 24, 'caiu para a direita');
  assert.equal(hits.length, 1, 'uma vez só');
  assert.equal(hits[0].dmg, sim('smrWaveDmg')(fall.n)); assert.ok(hits[0].dmg <= 100);
  const block = go(I.BLOCK);
  assert.ok(block.ev.some(e => e.type === 'smrWaveHit' && ['block', 'parry'].includes(e.r)), 'defendida'); assert.ok(block.lost < a.lost / 3);
  const song = a.ev.findIndex(e => e.type === 'smrSong'); assert.ok(song >= 0);
  const jump = go(i => (i >= 13 && i < 15 ? I.UP : 0), true);
  assert.equal(hitsOf(jump.ev).length, 0, 'pular o canto escapa');
});

test('avalanche na parede: a areia não sai da arena e a onda acaba nela', () => {
  for (const dir of [1, -1]) {
    const M = match('tide', 200), A = M.fighters[0];
    A.x = -dir * 300; M.fighters[1].x = -dir * 500;
    pile(A, steep(dir > 0 ? 74 : 5, dir).filter(([i]) => i >= 0 && i < N));
    const ev = steps(M, 120);
    assert.ok(ev.some(e => e.type === 'smrFall'), 'caiu'); assert.equal(mass(A), TOTAL);
    assert.ok(!M.projectiles.some(P => P.type === 'smrOnda'), 'a onda acabou');
  }
});

test('avalanche contra Samra: empurra 50 u no sentido da queda, sem dano', () => {
  const M = match('tide', 900), A = M.fighters[0];
  A.x = 60; pile(A, steep(40));
  const hp = A.hp, x0 = A.x, ev = steps(M, 70);
  assert.ok(ev.some(e => e.type === 'smrSelf')); assert.equal(A.hp, hp);
  assert.ok(Math.abs(A.x - x0 - 50) < 1e-6, `andou ${A.x - x0}`);
});

test('odre vazio: o golpe sai, acerta e não põe areia; Encher o Odre traz até 60 de até 160 u', () => {
  const M = match('kane', 150), A = M.fighters[0];
  const at = []; for (let i = 5; i < 35; i++) at.push([i, 8]);
  A.x = 500; M.fighters[1].x = 640; pile(A, at);
  assert.equal(A.smrS.sk, 0);
  const ev = run(M, A, 'SN', 50);
  assert.ok(ev.some(e => e.type === 'smrDry')); assert.ok(hitsOf(ev).length, 'o jorro seco ainda acerta'); assert.equal(A.smrS.sk, 0); assert.equal(mass(A), TOTAL);
  A.x = -500; M.fighters[1].x = 700; steps(M, 60);
  const near = [...A.smrS.h].reduce((t, v, i) => t + (Math.abs((i + 0.5) * 25 - 1000 - A.x) < 160 ? v : 0), 0);
  run(M, A, 'SB', 50);
  assert.ok(A.smrS.sk > 0 && A.smrS.sk <= 60 && A.smrS.sk <= near + 24, `recolheu ${A.smrS.sk} de ${near}`);
});

test('o rival: anda a 86% e a 74% na duna; o pesado e o pouso dele empurram a areia para o outro lado', () => {
  const walk = v => {
    const M = match('kane', 1200), [A, B] = M.fighters, at = [];
    if (v) for (let i = 60; i < 60 + Math.floor(236 / v); i++) at.push([i, v]);
    pile(A, at); A.smrS.dirty = 0; B.x = 700; steps(M, 12, 0, I.LEFT);
    const x = B.x; steps(M, 6, 0, I.LEFT); return x - B.x;
  };
  const base = walk(0), w10 = walk(12), w20 = walk(22);
  assert.ok(Math.abs(w10 / base - 0.86) < 0.02, `86%: ${(w10 / base).toFixed(3)}`); assert.ok(Math.abs(w20 / base - 0.74) < 0.02, `74%: ${(w20 / base).toFixed(3)}`);
  // o pesado: a areia vai para o lado de Samra
  const flat = [[38, 12], [39, 12], [40, 12], [41, 12]], centre = h => { let m = 0, s = 0; for (let i = 0; i < N; i++) { m += h[i] * i; s += h[i]; } return m / s; };
  const M = match('kane', 800), [A, B] = M.fighters;
  pile(A, flat); B.x = 110; steps(M, 40); const c0 = centre(A.smrS.h);
  S.startMoveForTest(M, B, 'H');
  const ev = steps(M, 50);
  assert.ok(ev.some(e => e.type === 'smrFoeShove' && e.why === 'heavy' && e.dir === -1)); assert.ok(centre(A.smrS.h) < c0, 'para o lado de Samra');
  // o pouso
  const M2 = match('kane', 800), [A2, B2] = M2.fighters;
  pile(A2, flat); B2.x = 10; steps(M2, 40);
  const ev2 = steps(M2, 70, 0, i => (i < 2 ? I.UP : 0));
  assert.ok(ev2.some(e => e.type === 'smrFoeShove' && e.why === 'land' && e.dir === -1), 'pousar também empurra');
});

test('o rival consegue derrubar a duna em cima de Samra', () => {
  const M = match('kane', 300), [A, B] = M.fighters;
  A.x = -90; B.x = 110;
  pile(A, [[37, 4], [38, 9], [39, 14], [40, 19], [41, 24], [42, 21], [43, 18], [44, 15], [45, 12], [46, 9]]);
  steps(M, 4);
  let self = false;
  for (let t = 0; t < 4 && !self; t++) { S.startMoveForTest(M, B, 'H'); self = steps(M, 60).some(e => e.type === 'smrSelf'); }
  assert.ok(self, 'a avalanche do rival chegou a Samra');
});

test('projétil baixo do rival some na duna de 20 ou mais e derruba 8 medidas; o alto passa', () => {
  const M = match('kane', 700), [A, B] = M.fighters, at = [];
  for (let i = 38; i < 43; i++) at.push([i, 24]);
  pile(A, at); A.smrS.dirty = 0;
  const PROJ = sim('PROJ'), type = Object.keys(PROJ).find(k => !PROJ[k].solid && !PROJ[k].noReflect && !PROJ[k].noClash && !PROJ[k].step && !PROJ[k].box);
  assert.ok(type, 'um projétil comum');
  const shoot = y => { const P = sim('spawnProjectile')(M, B, A, type, {}); P.owner = 1; P.x = 150; P.y = y; P.vx = -900; P.vy = 0; P.life = 200; return P; };
  shoot(-30);
  const ev = steps(M, 24); assert.ok(ev.some(e => e.type === 'smrEat' && e.dir === -1), 'engoliu o baixo');
  assert.equal(mass(A), TOTAL);
  const M2 = match('kane', 700); pile(M2.fighters[0], at); M2.fighters[0].smrS.dirty = 0;
  const P2 = sim('spawnProjectile')(M2, M2.fighters[1], M2.fighters[0], type, {}); P2.x = 150; P2.y = -150; P2.vx = -900; P2.vy = 0; P2.life = 200;
  assert.ok(!steps(M2, 16).some(e => e.type === 'smrEat'), 'o alto passa');
});

test('espelho: dois campos separados, um gerente só; round novo começa com o odre cheio', () => {
  const M = match('samra', 600), [A, B] = M.fighters;
  run(M, A, 'SN', 50);
  assert.ok(A.smrS.sk < TOTAL && B.smrS.sk === TOTAL, 'cada uma com a sua areia');
  assert.equal(M.projectiles.filter(P => P.type === 'smrMestre').length, 1);
  M.round++; steps(M, 1);
  assert.equal(A.smrS.sk, TOTAL); assert.equal(A.smrS.h.reduce((t, v) => t + v, 0), 0);
});

test('rampa: o pulo de Samra sobe mais de cima da duna', () => {
  const peak = v => { const M = match('kane', 900), A = M.fighters[0]; if (v) pile(A, [20, 21, 22, 23].map(i => [i, v])); A.smrS.dirty = 0; A.x = -450; let y = 0; steps(M, 2, I.UP); steps(M, 40, 0, 0, () => { y = Math.min(y, A.y); }); return -y; };
  const a = peak(0), b = peak(24);
  assert.ok(b > a * 1.25 && b < a * 1.45, `${a.toFixed(0)} → ${b.toFixed(0)}`);
});

// ---------- simetria ----------
const mir = b => (b & ~(I.LEFT | I.RIGHT)) | (b & I.LEFT ? I.RIGHT : 0) | (b & I.RIGHT ? I.LEFT : 0);
function scripted(slot, planA, planB, foe, n = 640) {
  const M = S.createMatch({ p1: slot ? foe : 'samra', p2: slot ? 'samra' : foe, seed: 5, skipIntro: true });
  const k = slot ? -1 : 1, A = M.fighters[slot], B = M.fighters[1 - slot], rows = [];
  A.x = -280 * k; B.x = 280 * k; A.face = k; B.face = -k;
  for (let i = 0; i < n; i++) {
    const a = k > 0 ? planA(i) : mir(planA(i)), b = k > 0 ? planB(i) : mir(planB(i));
    S.stepMatch(M, slot ? [b, a] : [a, b]);
    const h = [...A.smrS.h]; if (slot) h.reverse();
    rows.push([A.st, A.mv, A.hp, (A.x * k).toFixed(3), A.y.toFixed(3), B.st, B.mv, B.hp.toFixed(2), (B.x * k).toFixed(3), B.y.toFixed(3), A.smrS.sk, A.smrS.sing, h.join('.')].join('|'));
  }
  return rows;
}
test('a mecânica é idêntica nos dois slots, quadro a quadro, com a duna caindo', () => {
  const seq = list => i => { const [b, at] = list[Math.floor(i / 60) % list.length]; return i % 60 === (at || 1) ? b : 0; };
  const mix = seq([[I.SPECIAL], [I.SPECIAL], [I.SPECIAL], [I.SPECIAL | I.DOWN], [I.SPECIAL | I.RIGHT], [I.HEAVY | I.DOWN], [I.SPECIAL | I.LEFT]]);
  const foeH = seq([[0], [I.HEAVY, 30], [I.UP | I.LEFT, 20], [I.HEAVY | I.LEFT, 40], [0]]), foeB = i => (i % 90 < 40 ? I.LEFT : I.BLOCK);
  let falls = 0;
  for (const [foe, plan] of [['kane', foeH], ['tide', foeB], ['koi', foeH]]) {
    const a = scripted(0, mix, plan, foe), b = scripted(1, mix, plan, foe), i = a.findIndex((r, k) => r !== b[k]);
    assert.equal(i, -1, `${foe}: difere no quadro ${i}\n${a[i]}\n${b[i]}`);
    if (a.some(r => +r.split('|')[11] > 0)) falls++;
  }
  assert.ok(falls >= 1, 'a duna cantou em algum roteiro');
});
test('espelho Samra × Samra com as mesmas entradas fica simétrico', () => {
  const M = S.createMatch({ p1: 'samra', p2: 'samra', seed: 5, skipIntro: true }), [A, B] = M.fighters;
  A.x = -260; B.x = 260;
  const plan = [I.SPECIAL, I.SPECIAL, I.SPECIAL | I.RIGHT, I.SPECIAL | I.DOWN, I.HEAVY, I.SPECIAL | I.UP];
  for (let i = 0; i < 500; i++) {
    const b = i % 62 === 1 ? plan[Math.floor(i / 62) % plan.length] : 0;
    S.stepMatch(M, [b, mir(b)]);
    assert.ok(Math.abs(A.x + B.x) < 1e-6 && A.hp === B.hp && A.st === B.st, `quadro ${i}: ${A.x} ${B.x} ${A.st} ${B.st} ${A.hp} ${B.hp}`);
    for (let c = 0; c < N; c++) assert.equal(A.smrS.h[c], B.smrS.h[N - 1 - c], `quadro ${i} coluna ${c}`);
  }
});

const FIRST = { LC: [I.LIGHT, 0], LCF: [I.LIGHT, 'F'], LCD: [I.LIGHT, I.DOWN], LCU: [I.LIGHT, I.UP], LCB: [I.LIGHT, 'B'], KC: [I.KICK, 0], KCF: [I.KICK, 'F'], KCD: [I.KICK, I.DOWN], KCU: [I.KICK, I.UP], KCB: [I.KICK, 'B'] };
function comboRun(slot, foe, fin, dist = 100) {
  const M = S.createMatch({ p1: slot ? foe : 'samra', p2: slot ? 'samra' : foe, seed: 5, skipIntro: true });
  const A = M.fighters[slot], B = M.fighters[1 - slot], k = slot ? -1 : 1;
  A.x = -dist / 2 * k; B.x = dist / 2 * k; A.face = k; B.face = -k;
  S.stepMatch(M, [0, 0]);
  const [bit, d] = FIRST[fin], rows = [];
  let seen = false, hits = 0;
  for (let i = 0; i < 260; i++) {
    const fwd = (B.x - A.x) >= 0 ? I.RIGHT : I.LEFT, back = fwd === I.RIGHT ? I.LEFT : I.RIGHT;
    const dir = d === 'F' ? fwd : d === 'B' ? back : d, a = A.mv === fin ? 0 : dir | (i % 3 === 0 ? bit : 0);
    S.stepMatch(M, slot ? [0, a] : [a, 0]);
    if (A.mv === fin) seen = true;
    for (const e of M.events) if (seen && e.type === 'hit' && e.slot === slot) hits++;
    rows.push({ key: [A.mv, A.mf, B.st, Math.round(B.hp), A.smrS.sk].join(','), dx: (B.x - A.x) * k, y: B.y });
    if (seen && A.mv !== fin && A.st !== 'attack') break;
  }
  return { rows, seen, hits, side: Math.sign(B.x - A.x) * k };
}
test('os dez combos fluidos fecham, iguais no slot 0 e no slot 1, contra tide, koi e kane', () => {
  for (const foe of ['tide', 'koi', 'kane']) for (const fin in FIRST) {
    const a = comboRun(0, foe, fin), b = comboRun(1, foe, fin);
    assert.ok(a.seen, `${fin} x ${foe}: não saiu`); assert.ok(a.hits >= C.moves[fin].hits.length, `${fin} x ${foe}: ${a.hits} acertos`);
    const i = a.rows.findIndex((r, k) => !b.rows[k] || r.key !== b.rows[k].key);
    assert.equal(i, -1, `${fin} x ${foe}: difere no quadro ${i}\n${i >= 0 && a.rows[i].key}\n${i >= 0 && b.rows[i] && b.rows[i].key}`);
    const dpos = Math.max(...a.rows.map((r, k) => Math.max(Math.abs(r.dx - b.rows[k].dx), Math.abs(r.y - b.rows[k].y))));
    assert.ok(dpos < 0.01, `${fin} x ${foe}: posição difere ${dpos.toFixed(2)} u`);
    if (fin === 'LCB' || fin === 'KCB') assert.equal(a.side, -1, `${fin} x ${foe}: termina do outro lado`);
  }
});

test('replay: a cópia por structuredClone no meio da avalanche segue bit a bit igual; a mesma semente repete a partida', () => {
  const M = match('tide', 700), A = M.fighters[0];
  pile(A, steep(40)); M.fighters[1].x = 220;
  let guard = 0; while (!M.projectiles.some(P => P.type === 'smrOnda') && guard++ < 60) steps(M, 1);
  assert.ok(guard < 60, 'onda no ar'); steps(M, 3);
  const copy = structuredClone(M);
  assert.equal(Object.prototype.toString.call(copy.fighters[0].smrS.h), '[object Float64Array]');
  const plan = i => (i % 61 === 1 ? I.SPECIAL : i % 61 === 30 ? I.SPECIAL | I.DOWN : i % 7 === 0 ? I.LIGHT : 0);
  const trail = Q => { const o = []; for (let i = 0; i < 260; i++) { S.stepMatch(Q, [plan(i), i % 11 === 0 ? I.HEAVY : 0]); o.push([...Q.fighters[0].smrS.h].join('.') + Q.fighters[0].x + '|' + Q.fighters[1].hp + '|' + Q.projectiles.length); } return o; };
  assert.deepEqual(trail(copy), trail(M));
  const r = [1, 2].map(() => playMatch(S, { p1: 'samra', p2: 'kane', seed: 7, l1: 'normal', l2: 'normal' }));
  assert.equal(r[0].frames, r[1].frames); assert.deepEqual(r[0].wins, r[1].wins);
});

// ---------- especiais com regra própria ----------
test('Pisar a Crista derruba a encosta no limite para o lado do rival; Empurrar a Duna leva a areia', () => {
  const M = match('kane', 560), [A, B] = M.fighters;
  A.x = -120; B.x = 170;
  pile(A, [[37, 12], [38, 15], [39, 18], [40, 20], [41, 15], [42, 10], [43, 5]]);
  steps(M, 20); assert.equal(A.smrS.sing, 0, 'no limite, parada');
  const ev = run(M, A, 'SD', 70), fall = ev.find(e => e.type === 'smrFall');
  assert.ok(fall && fall.dir === 1, 'caiu para o rival'); assert.ok(ev.some(e => e.type === 'smrWaveHit'), 'a onda chegou');
  const M2 = match('kane', 900), A2 = M2.fighters[0];
  A2.x = -200; pile(A2, [[34, 10], [35, 14], [36, 14], [37, 10]]);
  const c = h => { let m = 0, s = 0; for (let i = 0; i < N; i++) { m += h[i] * i; s += h[i]; } return m / s; }, c0 = c(A2.smrS.h);
  run(M2, A2, 'SF', 50); assert.ok(c(A2.smrS.h) > c0 + 1.5, `centro ${c0.toFixed(1)} → ${c(A2.smrS.h).toFixed(1)}`);
});
test('Areia Movediça: pega de perto, não pega no ar nem de longe; sobre 20 medidas enterra e dói mais', () => {
  const grab = (d, v) => { const M = match('kane', d), [A, B] = M.fighters; if (v) pile(A, [-2, -1, 0, 1, 2].map(k => [col(B.x) + k, v])); A.smrS.dirty = 0; const ev = run(M, A, 'HD', 90); return { ev, dmg: hitsOf(ev).reduce((t, e) => t + e.dmg, 0) }; };
  const dry = grab(80, 0), deep = grab(80, 22);
  assert.equal(hitsOf(dry.ev).length, 2); assert.ok(deep.dmg > dry.dmg, `${dry.dmg} → ${deep.dmg}`); assert.ok(deep.ev.some(e => e.type === 'smrBury'));
  assert.equal(hitsOf(grab(240, 0).ev).length, 0);
});
test('Véu de Areia apaga projétil leve', () => {
  const M = match('kane', 500), [A, B] = M.fighters, PROJ = sim('PROJ'), type = Object.keys(PROJ).find(k => !PROJ[k].solid && !PROJ[k].noReflect && !PROJ[k].noClash && !PROJ[k].step && !PROJ[k].box);
  const P = sim('spawnProjectile')(M, B, A, type, {}); P.x = A.x + 260; P.y = -100; P.vx = -700; P.vy = 0; P.life = 200;
  const hp = A.hp; run(M, A, 'HB', 40);
  assert.equal(A.hp, hp); assert.ok(!M.projectiles.includes(P), 'apagado');
});

test('supremo O Deserto Muda de Lugar: 272 ou mais, com cinemática', () => {
  for (const slot of [0, 1]) {
    const M = S.createMatch({ p1: slot ? 'kane' : 'samra', p2: slot ? 'samra' : 'kane', seed: 5, skipIntro: true });
    const A = M.fighters[slot], B = M.fighters[1 - slot]; M.fighters[0].x = -90; M.fighters[1].x = 90;
    A.meter = 100; const hp = B.hp, ev = steps(M, 1, slot ? 0 : I.SUPER, slot ? I.SUPER : 0).concat(steps(M, 460));
    assert.ok(ev.some(e => e.type === 'cineStart')); assert.ok(hp - B.hp >= 272, `dano ${hp - B.hp}`); assert.equal(mass(A), TOTAL);
  }
});

test('IA amontoa, derruba e termina partidas nos níveis 4 e 8', () => {
  let used = 0, n = 0;
  for (const level of ['normal', 'mestre']) for (const foe of ['tide', 'kane', 'storm']) {
    let w = 0;
    const r = playMatch(S, { p1: 'samra', p2: foe, seed: 9 + n, l1: level, l2: level, onFrame: M => { for (const e of M.events) if (e.slot === 0 && e.type === 'smrFall') w++; } });
    assert.equal(r.M.phase, 'matchEnd'); if (w) used++; n++;
  }
  assert.ok(used >= 4, `avalanche em ${used} de ${n} partidas`);
});

// ---------- auditoria e pureza ----------
const MOVE_SRC = ['samra', 'samra-special', 'samra-plus', 'samra-combos', 'samra-extra'].map(f => read(`src/moves/${f}.js`)).join('\n');
const FX_SRC = ['samra', 'samra-combo', 'samra-cine', 'samra-extra'].map(f => read(`src/fx/${f}.js`)).join('\n') + read('src/fighters/draw-samra.js') + read('src/fighters/draw-samra-extra.js');
const SFX_SRC = read('src/audio/sfx-samra.js');
test('todos os sons, impactos, mvfx e eventos referenciados existem', () => {
  const uniq = (src, re) => [...new Set([...src.matchAll(re)].map(m => m[1]))], miss = [];
  for (const n of uniq(MOVE_SRC + FX_SRC, /(?:sfx: |Sound\.sfx\()'(smr\w+)'/g)) if (!new RegExp(`\\b${n}\\(X, t, g[,)]`).test(SFX_SRC)) miss.push('som ' + n);
  for (const n of uniq(MOVE_SRC, /\bfx: '(smr\w+)'/g)) if (!new RegExp(`\\b${n}: \\(x, y`).test(FX_SRC)) miss.push('impacto ' + n);
  const evLines = MOVE_SRC.split('\n').filter(l => /^\s*ev: \[/.test(l)).join('\n');
  for (const n of uniq(evLines, /\[\d+, '(smr\w+)'\]/g).concat(uniq(MOVE_SRC, /name: '(smr\w+)', o:/g))) if (!new RegExp(`\\b${n}\\(F`).test(FX_SRC)) miss.push('mvfx ' + n);
  for (const n of uniq(MOVE_SRC, /emit\(M, (?:done > 0 \? 'smrPour' : )?'(smr\w+)'/g).concat('smrPour')) if (!new RegExp(`\\b${n}\\(e`).test(FX_SRC)) miss.push('evento ' + n);
  const cine = MOVE_SRC.slice(MOVE_SRC.indexOf('CINE.smrDeserto'));
  for (const n of uniq(cine, /\[\d+, '(smrX\w+)'/g)) if (!new RegExp(`\\b${n}\\(e`).test(FX_SRC)) miss.push('cena ' + n);
  for (const n of ['fid.smrSift', 'fid.smrStrap', 'fid.smrWind', 'cine.smrDeserto', 'intro', 'victory', 'jump2', 'jump2b']) if (!C.anims[n]) miss.push('anim ' + n);
  assert.deepEqual(miss, []);
});
test('pureza: sem acaso, relógio, trigonometria no campo nem apresentação na simulação; tudo com o prefixo', () => {
  const strip = s => s.replace(/\/\/.*$/gm, ''), src = strip(MOVE_SRC + read('src/fighters/samra.js'));
  for (const bad of ['Math.random', 'Kairos', 'Date.', 'performance.', 'document.', 'Particles', 'Effects.', 'G.views', 'Sound.']) assert.ok(!src.includes(bad), `proibido: ${bad}`);
  for (const bad of ['Math.sin', 'Math.cos', 'Math.atan2', 'Math.hypot', 'Math.exp', 'Math.pow', '**']) assert.ok(!strip(MOVE_SRC).includes(bad), `no campo: ${bad}`);
  const all = src + strip(FX_SRC + SFX_SRC + ['rig', 'motion'].map(f => read(`src/fighters/draw-samra-${f}.js`)).join('\n'));
  for (const m of all.matchAll(/^(?:function|const|let|class) ([A-Za-z_]\w*)/gm)) assert.match(m[1], /^(smr|SMR_|Smr)/, `global sem prefixo: ${m[1]}`);
});
test('todos os sons SFX.smr* sintetizam sem erro', () => {
  const param = () => ({ value: 0, setValueAtTime() {}, linearRampToValueAtTime() {}, exponentialRampToValueAtTime() {}, setTargetAtTime() {} });
  const node = () => ({ frequency: param(), detune: param(), gain: param(), Q: param(), pan: param(), playbackRate: param(), connect() {}, start() {}, stop() {} });
  const ac = { currentTime: 0, createOscillator: node, createBufferSource: node, createGain: node, createBiquadFilter: node, createStereoPanner: node, createWaveShaper: () => Object.assign(node(), { curve: null }), createDelay: node, createDynamicsCompressor: node };
  const X = { ac, sfx: node(), nb: { duration: 4 }, bb: { duration: 4 }, R: () => 0.5 };
  const { SFX } = vm.runInNewContext(`${read('src/engine/math.js')}\n;${read('src/audio/synth.js')}\n;${read('src/audio/sfx.js')}\n;${SFX_SRC}\n;({ SFX })`);
  const names = Object.keys(SFX).filter(k => k.startsWith('smr'));
  assert.ok(names.length >= 20, `${names.length} sons`);
  for (const k of names) { SFX[k](X, 0, 1); SFX[k](X, 0, 1, { pitch: 1.3 }); }
});
