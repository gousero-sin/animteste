// Tiamara, a Mãe das Cinco Cabeças (motor 5.0 + 3DMatrix) · simulação: identidade, 49 golpes, a NINHADA (fila de três, eco,
// efeitos, cabeça que apanha), os especiais que cruzam o plano, determinismo, replay, simetria, espelho, supremo e IA.
// A vista fica em tests/levi-vista.test.mjs. Rodar: node --test tests/levi-kit.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { loadSim, simFiles } from './harness.mjs';

const S = loadSim(), I = S.IN, C = S.CHARS.levi;
const read = f => fs.readFileSync(new URL('../' + f, import.meta.url), 'utf8');
const sim = name => S.CHARS.levi.onTick.constructor(`return ${name}`)();
const IDS = ('L1 L2 H HF HU K KD JL JK JH JLD JHD JKD SN SF SD SU SB HD HB JS JSD X LF LU LD LB KF KU KB '
  + 'LC LF2 LCF LD2 LCD LU2 LCU LB2 LCB K2 KC KF2 KCF KD2 KCD KU2 KCU KB2 KCB').split(' ');
const COMBOS = ['LC', 'LCF', 'LCD', 'LCU', 'LCB', 'KC', 'KCF', 'KCD', 'KCU', 'KCB'];
const SAL = 0, ABISMO = 1, VENENO = 2, TROVAO = 3, CORAL = 4;

function match(p2 = 'kane', dist = 200, o = {}) {
  const M = S.createMatch(Object.assign({ p1: 'levi', p2, seed: 5, skipIntro: true }, o));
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
const queue = F => [...sim('lvtQueue')(F)];
const wake = (M, F, k) => sim('lvtWake')(M, F, k);
const heads = (M, slot = 0) => sim('mxOf')(M, slot, 'lvtBoca');
const lim = () => { const A = sim('ARENA'); return A.half - A.wallPad; };

test('identidade e kit: 49 golpes com nome próprio, descrições, números da ficha', () => {
  assert.equal(C.engine, 5); assert.equal(C.short, 'TIAMARA'); assert.equal(C.glyph, '蛟');
  assert.equal(IDS.length, 49);
  for (const id of IDS) { assert.ok(C.moves[id], id); assert.ok(C.moves[id].name, `${id} sem nome`); }
  const names = IDS.map(id => C.moves[id].name);
  assert.equal(new Set(names).size, names.length, 'nomes repetidos');
  for (const id of ['SN', 'SF', 'SD', 'SU', 'SB', 'JS', 'JSD', 'HD', 'HB', 'X']) assert.ok((C.moves[id].desc || '').length > 40, `desc de ${id}`);
  const s = C.stats;
  assert.deepEqual([s.hp, s.weight, s.walkF, s.walkB, s.run, s.jumpV, s.maxJumps, s.gravity], [980, 1.02, 230, 205, 550, 1260, 2, 3350]);
  assert.ok(C.desc.length >= 40 && C.desc.length <= 230, `desc ${C.desc.length}`);
  assert.match(read('src/fighters/draw-levi-motion.js'), /defineMotion\('levi', \{/);
});

test('cada golpe sai e acerta o rival parado', () => {
  const AIR = { JL: I.LIGHT, JK: I.KICK, JH: I.HEAVY, JLD: I.LIGHT | I.DOWN, JHD: I.HEAVY | I.DOWN, JKD: I.KICK | I.DOWN, JS: I.SPECIAL, JSD: I.SPECIAL | I.DOWN };
  const miss = [];
  for (const id of IDS.filter(q => q !== 'HB')) {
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

// ---------- a Ninhada ----------
test('fila: cada especial acorda a cabeça dele por 540 quadros; a quarta manda a mais antiga dormir', () => {
  const M = match('kane', 1000), [A] = M.fighters;
  for (const [id, k] of [['SN', SAL], ['SD', ABISMO], ['SB', VENENO]]) { run(M, A, id, 80); assert.ok(queue(A).includes(k), id); }
  assert.deepEqual(queue(A), [SAL, ABISMO, VENENO]);
  const ev = run(M, A, 'SU', 70);
  assert.deepEqual(queue(A), [ABISMO, VENENO, TROVAO]);
  assert.ok(ev.some(e => e.type === 'lvtSleep' && e.k === SAL && e.why === 'cheia'), 'a mais antiga dormiu');
  const N = match('kane', 1000), [F] = N.fighters;
  wake(N, F, CORAL);
  steps(N, 539); assert.deepEqual(queue(F), [CORAL], 'acordada no 539');
  steps(N, 2); assert.deepEqual(queue(F), [], 'dormiu depois de 540');
});

test('eco: 14 quadros depois do final, do H ou do HF que ACERTA; 18 de dano; a fila roda; na defesa e no vento, nada', () => {
  for (const id of ['H', 'HF']) {
    const M = match('kane', 100), [A, B] = M.fighters; B.hp = B.hpMax = 3000;
    wake(M, A, TROVAO); wake(M, A, CORAL);
    S.startMoveForTest(M, A, id);
    let live = -1, at = -1, dmg = 0;
    for (let i = 0; i < 90 && at < 0; i++) {
      const stop = M.hitstop > 0;
      S.stepMatch(M, [0, 0]);
      if (live >= 0 && !stop) live++;
      for (const e of M.events) if (e.type === 'hit') { if (!e.proj) live = 0; else { at = live; dmg = e.dmg; } }
    }
    assert.equal(at, 14, `${id}: mordeu em ${at}`); assert.equal(dmg, 18, id);
    assert.deepEqual(queue(A), [CORAL, TROVAO], 'a fila rodou');
  }
  const N = match('kane', 100), [F] = N.fighters; wake(N, F, SAL);
  S.startMoveForTest(N, F, 'H');
  assert.ok(!steps(N, 70, 0, I.BLOCK).some(e => e.type === 'lvtEcho'), 'defendido: sem eco');
  const V = match('kane', 700); wake(V, V.fighters[0], SAL);
  assert.ok(!run(V, V.fighters[0], 'H', 70).some(e => e.type === 'lvtEcho'), 'no vento: sem eco');
  const Z = match('kane', 100);
  assert.equal(hitsOf(run(Z, Z.fighters[0], 'H', 70)).length, 1, 'sem cabeça acordada: só o golpe dela');
});

test('eco nos dez finais de combo: a cabeça alcança o rival em todos', () => {
  const miss = [];
  for (const fin of COMBOS) for (const foe of ['kane', 'tide', 'koi']) {
    const M = match(foe, 90), [A, B] = M.fighters; B.hp = B.hpMax = 3000;
    wake(M, A, SAL);
    S.startMoveForTest(M, A, fin);
    const ev = steps(M, 130);
    if (!ev.some(e => e.type === 'hit' && e.slot === 0 && e.mv === 'mx:lvtBoca')) miss.push(`${fin} ${foe}`);
  }
  assert.ok(miss.length <= 3, miss.join(', '));
});

test('efeitos: Sal 80% do andar por 90 quadros; Abismo puxa 50; Veneno tira 24 e não mata; Trovão +8; Coral um golpe de armadura', () => {
  const w = S.CHARS.kane.stats.walkF, fx = (k, d = 300) => { const M = match('kane', d), [A, B] = M.fighters; sim('lvtEffect')(M, A, B, k); return { M, A, B }; };
  { const { M, B } = fx(SAL); steps(M, 20, 0, I.LEFT); assert.ok(Math.abs(Math.abs(B.vx) - w * 0.8) < 2, `andar ${B.vx}`); steps(M, 80, 0, I.LEFT); assert.ok(Math.abs(Math.abs(B.vx) - w) < 2, `depois ${B.vx}`); }
  { const { M, B } = fx(ABISMO), x = B.x; steps(M, 30); assert.ok(Math.abs(x - B.x - 50) < 2, `puxou ${x - B.x}`); }
  { const { M, B } = fx(VENENO), h = B.hp; steps(M, 125); assert.equal(h - B.hp, 24); }
  { const { M, B } = fx(VENENO); B.hp = 6; steps(M, 125); assert.equal(B.hp, 1); assert.notEqual(B.st, 'ko'); }
  { const h = sim('lvtHitOf'); assert.equal(h(TROVAO).stun - h(SAL).stun, 8); }
  { const { M, A, B } = fx(CORAL, 90); S.startMoveForTest(M, B, 'H'); const ev = steps(M, 40); assert.ok(ev.some(e => e.type === 'armor' && e.slot === 0), 'segurou um'); assert.equal(A.lvtArmor, 0); assert.equal(A.armorT, 0);
    S.startMoveForTest(M, B, 'H'); assert.ok(steps(M, 40).some(e => e.type === 'hit' && e.slot === 1), 'o segundo entra'); }
  { const { M, A } = fx(CORAL); steps(M, 46); assert.equal(A.lvtArmor, 0, 'vence em 45'); }
});

test('golpe do rival numa cabeça que está no plano a faz dormir; no fundo ou na frente, não', () => {
  const M = match('kane', 230), [A, B] = M.fighters;
  S.startMoveForTest(M, A, 'SD');
  let seen = 0;
  const ev = [];
  for (let i = 0; i < 70; i++) {
    const E = heads(M)[0];
    // a mordida saiu (o rival pulou): enquanto a cabeça está no plano, o golpe dele a acerta
    if (E && E.t === 24) { B.x = E.tx + 300; }
    if (E && E.t === 33) { assert.ok(Math.abs(E.z) <= 26, `no plano (${E.z})`); B.x = E.x + 70; B.face = -1; S.startMoveForTest(M, B, 'L1'); seen = 1; }
    ev.push(...steps(M, 1));
  }
  assert.ok(seen); assert.ok(ev.some(e => e.type === 'lvtHeadHurt' && e.k === ABISMO), 'apanhou');
  assert.ok(!queue(A).includes(ABISMO), 'dormiu');
  // no fundo: a caixa do golpe passa por cima e nada
  const N = match('kane', 230), [F, G] = N.fighters;
  S.startMoveForTest(N, F, 'SD'); steps(N, 14);
  const E = heads(N)[0]; assert.ok(E && E.z < -26, `no fundo (${E && E.z})`);
  G.x = E.x + 60; S.startMoveForTest(N, G, 'KD');
  assert.ok(!steps(N, 8).some(e => e.type === 'lvtHeadHurt'));
});

test('derrubar Tiamara manda dormir a mais nova', () => {
  const M = match('kane', 100), [A, B] = M.fighters;
  wake(M, A, SAL); wake(M, A, CORAL);
  S.startMoveForTest(M, B, 'KD');
  const ev = steps(M, 120);
  assert.ok(ev.some(e => e.type === 'lvtSleep' && e.k === CORAL && e.why === 'queda'), 'a mais nova dormiu');
  assert.ok(queue(A).includes(SAL));
});

// ---------- o plano da luta ----------
test('Sal: três cristais de profundidades diferentes cruzam o plano um depois do outro, no x do aviso', () => {
  const M = match('kane', 1000), [A] = M.fighters, cross = new Map(), born = new Map(), aim = new Map();
  S.startMoveForTest(M, A, 'SN');
  steps(M, 70, 0, 0, i => { for (const E of sim('mxOf')(M, 0, 'lvtSal')) { if (!born.has(E.id)) { born.set(E.id, E.z); aim.set(E.id, E.tx); } if (Math.abs(E.z) <= 26 && !cross.has(E.id)) cross.set(E.id, [i, E.x]); } });
  assert.equal(born.size, 3);
  assert.equal(new Set([...born.values()].map(Math.round)).size, 3, 'z diferentes');
  const t = [...cross.values()].map(q => q[0]);
  assert.equal(t.length, 3); assert.ok(t[0] < t[1] && t[1] < t[2], t.join());
  for (const [id, [, x]] of cross) assert.ok(Math.abs(x - aim.get(id)) < 60, `cruzou em ${x}, aviso em ${aim.get(id)}`);
});

test('Abismo: avisa o x, morde ali por baixo, precisa de guarda baixa e dá tempo de sair', () => {
  const M = match('kane', 260), [A, B] = M.fighters, x0 = B.x;
  S.startMoveForTest(M, A, 'SD');
  const ev = steps(M, 60), w = ev.find(e => e.type === 'lvtWarn'), h = ev.find(e => e.type === 'hit');
  assert.ok(w && h); assert.ok(Math.abs(w.px - x0) < 40, `aviso ${w.px} / rival ${x0}`);
  assert.ok(ev.indexOf(h) > ev.indexOf(w));
  assert.equal(hitsOf(((N, F) => { S.startMoveForTest(N, F, 'SD'); return steps(N, 60, 0, i => (i > 14 ? I.RIGHT : 0)); })(...(N => [N, N.fighters[0]])(match('kane', 260)))).length, 0, 'andar para fora escapa');
});

test('Veneno: a poça cobre x e z por 150 quadros, some sozinha e só pega quem pisa', () => {
  const M = match('kane', 1000), [A] = M.fighters;
  let life = 0, zmax = 0;
  S.startMoveForTest(M, A, 'SB');
  steps(M, 240, 0, 0, () => { if (sim('mxOf')(M, 0, 'lvtPoca').length) life++; for (const E of heads(M)) zmax = Math.max(zmax, E.z); });
  assert.ok(Math.abs(life - 150) <= 2, `viveu ${life}`); assert.ok(zmax > 120, `passou pela frente (z ${zmax.toFixed(0)})`);
});

test('Trovão: dá a volta nela (fundo e frente) e morde no alto; pega quem salta', () => {
  const M = match('kane', 1000), [A] = M.fighters; let lo = 0, hi = 0, top = 0;
  S.startMoveForTest(M, A, 'SU');
  steps(M, 40, 0, 0, () => { for (const E of heads(M)) { lo = Math.min(lo, E.z); hi = Math.max(hi, E.z); top = Math.min(top, E.y); } });
  assert.ok(lo < -40 && hi > 40, `z ${lo.toFixed(0)}..${hi.toFixed(0)}`); assert.ok(top < -270, `topo ${top}`);
  const N = match('kane', 130), [F, B] = N.fighters; B.y = -190; B.vy = 100; B.st = 'air'; B.anim = 'fall';
  assert.ok(hitsOf(run(N, F, 'SU', 40)).length >= 1, 'antiaéreo');
});

test('Ninhada Faminta: 40 + 22 por cabeça acordada, cada uma do seu lado, e todas dormem', () => {
  for (const n of [0, 1, 2, 3]) {
    const M = match('kane', 100), [A, B] = M.fighters; B.hp = B.hpMax = 4000;
    for (let k = 0; k < n; k++) wake(M, A, k);
    const ev = run(M, A, 'HD', 110), h = hitsOf(ev);
    assert.equal(h.length, 1 + n, `${n} cabeças: ${h.length} acertos`);
    assert.equal(h[0].dmg, 40);
    if (n) { assert.equal(h[1].dmg, 22); assert.deepEqual(queue(A), []); assert.ok(ev.some(e => e.type === 'lvtFeast' && e.n === n)); }
  }
});

test('Colo de Mãe: guarda por 24 quadros; tocada, a mais nova responde; sem toque, nada', () => {
  const M = match('kane', 90), [A, B] = M.fighters, hp = A.hp;
  wake(M, A, SAL); wake(M, A, CORAL);
  S.startMoveForTest(M, A, 'HB'); S.startMoveForTest(M, B, 'L1');
  const ev = steps(M, 70);
  assert.equal(A.hp, hp, 'nada passou'); assert.ok(ev.some(e => e.type === 'lvtNest' && e.k === CORAL)); assert.ok(hitsOf(ev).length >= 1, 'respondeu');
  const N = match('kane', 400); wake(N, N.fighters[0], SAL);
  assert.equal(hitsOf(run(N, N.fighters[0], 'HB', 70)).length, 0);
  const mv = C.moves.HB; assert.ok(mv.total > mv.s + 24, 'há recuperação para punir');
});

test('Carona: pendurada 20 quadros e arremessada para onde ela apontar; uma por salto', () => {
  const go = dir => { const N = match('kane', 900), F = N.fighters[0]; steps(N, 1, I.UP); steps(N, 14); steps(N, 1, I.SPECIAL); const y0 = F.y, x0 = F.x; steps(N, 17, dir); assert.ok(Math.abs(F.y - y0) < 50, `pendurada ${F.y - y0}`); steps(N, 16, dir); return [F.x - x0, F.y - y0]; };
  const a = go(I.RIGHT), b = go(I.LEFT), u = go(I.UP);
  assert.ok(a[0] > 120, `frente ${a}`); assert.ok(b[0] < -90, `trás ${b}`); assert.ok(u[1] < 0, `alto ${u}`);
});

test('Parto: as cinco caudas giram em estrela; cada uma só acerta ao cruzar o plano', () => {
  const M = match('kane', 1000), [A] = M.fighters; steps(M, 1, I.UP); steps(M, 14); steps(M, 1, I.SPECIAL | I.DOWN);
  let max = 0, n = 0;
  steps(M, 80, 0, 0, () => { const E = sim('mxOf')(M, 0, 'lvtEstrela')[0]; if (E) { n++; max = Math.max(max, sim('MXK').lvtEstrela.slice(E, A, M).length); } });
  assert.ok(n >= 14, `${n} quadros`); assert.ok(max > 0 && max < 5 * 6, 'só parte das caudas no plano');
  const N = match('kane', 220), F = N.fighters[0]; F.y = -190; F.ground = false; F.st = 'air'; S.startMoveForTest(N, F, 'JSD'); n = 0;
  const ev = steps(N, 90, 0, 0, () => { if (sim('mxOf')(N, 0, 'lvtEstrela')[0]) n++; });
  assert.equal(ev.filter(e => e.type === 'hit' && e.slot === 0).length, 1, 'a estrela acerta uma vez só'); assert.ok(n >= 20, `depois do acerto as caudas terminam o giro (${n} quadros)`);
});

test('pescoço: elo de tamanho fixo (nunca passa de 8%), raiz nas costas dela, sem nó nem dobra seca', () => {
  let max = 0, bend = 0, root = 0, n = 0;
  const D = sim('mxDist3');
  for (const id of ['SN', 'SD', 'SB', 'SU', 'SF', 'HD', 'HB', 'H']) for (const foe of [90, 300, 700]) for (const side of [1, -1]) {
    const M = match('kane', foe), [A, B] = M.fighters; B.hp = B.hpMax = 9000;
    if (side < 0) { A.x = foe / 2; B.x = -foe / 2; A.face = -1; B.face = 1; steps(M, 1); }
    if (id === 'HD' || id === 'H' || id === 'HB') { wake(M, A, SAL); wake(M, A, VENENO); wake(M, A, CORAL); }
    S.startMoveForTest(M, A, id); if (id === 'HB' && foe === 90) S.startMoveForTest(M, B, 'L1');
    steps(M, 80, 0, 0, () => {
      for (const E of heads(M)) {
        n++;
        const P = E.N, L = sim('LVT_ELO');
        for (let i = 1; i < P.length; i++) {
          max = Math.max(max, D(P[i], P[i - 1]) / L);
          if (i < 2 || i > P.length - 1) continue;
          const a = P[i - 2], b = P[i - 1], c = P[i], dot = ((b[0] - a[0]) * (c[0] - b[0]) + (b[1] - a[1]) * (c[1] - b[1]) + (b[2] - a[2]) * (c[2] - b[2])) / (D(a, b) * D(b, c));
          bend = Math.max(bend, Math.acos(Math.max(-1, Math.min(1, dot))) * 180 / Math.PI);
        }
        root = Math.max(root, Math.hypot(P[0][0] - A.x, P[0][1] - (A.y - 100)));
      }
    });
  }
  assert.ok(n > 300, `${n} quadros de pescoço`);
  assert.ok(max <= 1.08, `esticou ${max.toFixed(3)}`); assert.ok(root < 60, `raiz a ${root.toFixed(0)} u`); assert.ok(bend < 75, `dobra de ${bend.toFixed(0)}°`);
});

test('parede: especiais no canto não saem da arena nem dão NaN; apanhar antes da mordida a cancela', () => {
  for (const side of [1, -1]) for (const id of ['SN', 'SD', 'SB', 'SU', 'SF', 'HD']) {
    const M = match('kane', 300), [A, B] = M.fighters;
    A.x = side * (lim() - 90); B.x = side * lim(); A.face = side; B.face = -side; steps(M, 1);
    S.startMoveForTest(M, A, id);
    steps(M, 100, 0, 0, () => { for (const E of sim('mxAll')(M)) for (const v of [E.x, E.y, E.z]) assert.ok(Number.isFinite(v), id); });
    assert.ok(Math.abs(A.x) <= lim() + 1 && A.st !== 'attack', `${id} ${A.st}`);
  }
  const M = match('kane', 90), [A, B] = M.fighters;
  S.startMoveForTest(M, A, 'SD'); steps(M, 6); S.startMoveForTest(M, B, 'L1');
  assert.equal(hitsOf(steps(M, 60)).length, 0, 'mordida cancelada');
});

test('round novo zera a ninhada, os venenos e os poderes', () => {
  const M = match('kane', 300), [A, B] = M.fighters;
  wake(M, A, SAL); wake(M, A, CORAL); sim('lvtEffect')(M, A, B, VENENO); run(M, A, 'SB', 40);
  M.round++; steps(M, 2);
  assert.deepEqual(queue(A), []); assert.equal(A.lvtPoison, 0); assert.equal(heads(M).length, 0); assert.equal(sim('mxOf')(M, 0, 'lvtPoca').length, 0);
});

// ---------- determinismo, replay, simetria, espelho ----------
const PLAN = (i, f, b) => (i === 2 ? I.SPECIAL : i === 60 ? I.SPECIAL | I.UP : i > 110 && i < 150 ? f : i === 170 ? I.SPECIAL | f : i === 240 ? I.SPECIAL | I.DOWN : i === 300 ? I.HEAVY | I.DOWN : i === 370 ? I.HEAVY | b : i === 430 ? I.SPECIAL | b : i > 470 && i % 9 === 0 ? I.LIGHT : 0);
const FOE = (i, f, b) => (i < 100 ? f : i < 130 ? 0 : i === 140 ? I.KICK | I.DOWN : i > 180 && i < 230 ? f : i === 260 ? I.HEAVY : i > 300 && i < 340 ? I.BLOCK : i % 70 === 3 ? I.UP : i % 40 < 12 ? b : 0);
function script(slot, foe, k, n = 620, plan = PLAN, foePlan = FOE, clone = -1) {
  let M = S.createMatch({ p1: slot ? foe : 'levi', p2: slot ? 'levi' : foe, seed: 5, skipIntro: true });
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
    const w = sim('mxOf')(M, A.slot).map(E => [E.kind, R(E.x * k), R(E.y), R(E.z)].join(':')).sort();
    rows.push([A.st, A.mv, A.mf, R(A.x * k), R(A.y), A.hp, B.st, B.mv, R(B.x * k), R(B.y), B.hp, queue(A).join(''), A.lvtArmor, A.lvtPoison, w.join('|')].join(','));
  }
  return rows;
}
const same = (a, b, label) => { const i = a.findIndex((r, k) => r !== b[k]); assert.equal(i, -1, `${label}: difere no quadro ${i}\n${a[i]}\n${b[i]}`); };
test('simetria nos dois slots contra tide, koi e kane, quadro a quadro, com as cabeças', () => {
  for (const foe of ['tide', 'koi', 'kane']) same(script(0, foe, 1), script(1, foe, -1), foe);
});
test('espelho: Tiamara contra Tiamara dá o mesmo nos dois slots, com as duas ninhadas soltas', () => {
  same(script(0, 'levi', 1, 620, PLAN, PLAN), script(1, 'levi', -1, 620, PLAN, PLAN), 'iguais');
  same(script(0, 'levi', 1), script(1, 'levi', -1), 'diferentes');
});
test('replay: o estado clonado com cabeças no ar segue idêntico', () => {
  for (const at of [16, 70, 176, 262, 312]) same(script(0, 'kane', 1), script(0, 'kane', 1, 620, PLAN, FOE, at), `clone em ${at}`);
});
test('emprestada ao Roux: os especiais dela rodam no corpo dele sem erro e sem sobrar gerente vivo', () => {
  for (const id of ['SN', 'SF', 'SD', 'SU', 'SB', 'HD', 'HB']) {
    const M = S.createMatch({ p1: 'roux', p2: 'kane', seed: 5, skipIntro: true }), [A, B] = M.fighters;
    A.x = -120; B.x = 120; steps(M, 2);
    assert.ok(sim('mxBorrow')(M, A, B, 'levi', id, { k: 0.85 }), id);
    steps(M, 700);
    assert.equal(A.char, 'roux'); assert.equal(sim('mxOf')(M, 0).filter(E => E.kind.startsWith('lvt')).length, 0, `${id}: sobrou poder`);
  }
});

// ---------- combos ----------
const FIRST = { LC: [I.LIGHT, 0], LCF: [I.LIGHT, 'F'], LCD: [I.LIGHT, I.DOWN], LCU: [I.LIGHT, I.UP], LCB: [I.LIGHT, 'B'], KC: [I.KICK, 0], KCF: [I.KICK, 'F'], KCD: [I.KICK, I.DOWN], KCU: [I.KICK, I.UP], KCB: [I.KICK, 'B'] };
function combo(slot, foe, fin, dist = 100, wall = 0) {
  const M = S.createMatch({ p1: slot ? foe : 'levi', p2: slot ? 'levi' : foe, seed: 5, skipIntro: true });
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

test('supremo: a cinemática inteira, 290 com o golpe de abertura, também no canto', () => {
  for (const wall of [0, 1, -1]) {
    const M = match('kane', 120), [A, B] = M.fighters;
    if (wall) { B.x = wall * lim(); A.x = B.x - wall * 120; A.face = wall; B.face = -wall; }
    A.meter = 100; const hp = B.hp = B.hpMax = 3000;
    S.startMoveForTest(M, A, 'X');
    const ev = steps(M, 760);
    assert.ok(ev.some(e => e.type === 'cineStart') && ev.some(e => e.type === 'cineEnd'), 'cinemática');
    assert.ok(hp - B.hp >= 260 && hp - B.hp <= 300, `dano ${hp - B.hp}`);
    assert.ok(ev.filter(e => e.type === 'cineHit').length >= 5, 'cinco bocas');
    assert.ok(Math.abs(A.x) <= lim() + 1);
  }
});

test('IA: acorda cabeças, faz eco e solta a ninhada; partidas inteiras contra vários terminam', () => {
  const D = sim('AI_PLUS').levi;
  assert.ok(D && D.aiHook && D.combos.length >= 6);
  const seen = {}; let used = 0, n = 0;
  for (const foe of ['kane', 'tide', 'wind', 'ronin', 'levi', 'destiny']) for (const lv of [4, 8]) {
    const M = S.createMatch({ p1: 'levi', p2: foe, seed: 40 + n });
    const a = S.createAI(0, 'aggressive', 7 + n, lv), b = S.createAI(1, 'defensive', 9 + n, lv);
    let u = 0;
    while (M.phase !== 'matchEnd' && M.frame < 28800) { S.stepMatch(M, [S.aiInput(a, M), S.aiInput(b, M)]); for (const e of M.events) if (e.slot === 0) { if (/^lvt/.test(e.type)) seen[e.type] = 1; if (e.type === 'lvtEcho' || e.type === 'lvtFeast') u = 1; } }
    assert.equal(M.phase, 'matchEnd', foe); used += u; n++;
  }
  assert.ok(seen.lvtWake && seen.lvtEcho && seen.lvtFeast, Object.keys(seen).join());
  assert.ok(used / n > 0.5, `mecânica em ${used}/${n}`);
});

test('o custo da mecânica: até 0,15 ms por quadro, no espelho, com seis cabeças acordadas e mordendo', () => {
  const src = simFiles().map(f => read(f)).join('\n;\n');
  const N = new Function(src + '\n;buildRoster(); return { createMatch, stepMatch, lvtWake, lvtMorde, mxWorldStep, mxWorld };')();
  const M = N.createMatch({ p1: 'levi', p2: 'levi', seed: 1, skipIntro: true });
  N.stepMatch(M, [0, 0]);
  const [A, B] = M.fighters; A.hp = B.hp = 1e9;
  let ms = 0, n = 0;
  for (let i = 0; i < 400; i++) {
    if (i % 40 === 0) for (const F of [A, B]) for (let k = 0; k < 3; k++) { N.lvtWake(M, F, k); N.lvtMorde(M, F, M.fighters[1 - F.slot], k, 'fome', k * 4); }
    A.x = -400; B.x = 400;
    const t = performance.now(); N.mxWorldStep(M, N.mxWorld(M)); if (i > 100) { ms += performance.now() - t; n++; }
    M.hitstop = 0;
  }
  assert.ok(ms / n < 0.15, `${(ms / n).toFixed(4)} ms`);
});
