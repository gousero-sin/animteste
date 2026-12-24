// The Ocean Dawn · Palco Vivo: regras de palco dentro da simulação (docs/plano-ocean-dawn.md §2).
// 1. Impressão digital dupla: sem `rule`, dez lutas roteirizadas de lutadores antigos dão o mesmo hash quadro a quadro
//    com e sem os arquivos de src/rules/ carregados, e o mesmo hash gravado (histórico das regravações em GOLDEN).
// 3. Determinismo com regra e independência de slot. 4. Os números de cada regra. 5. A regra não anda em hitstop,
// cinemática nem super flash, e não mexe em quem está em golpe. 6. Regra nunca nocauteia. 7. A água da Iara se
// conserva no recife com a Maré cheia. 8. Supremos contra a amurada quebrada. 9. Chave desligada. 10. Replay.
// Rodar: node --test tests/palco.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { simFiles } from './harness.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const API = `\n;({ buildRoster, createMatch, stepMatch, createAI, aiInput, CHARS, IN, ARENA, ROUND_TIME, DT, isInvulnerable,
  rules: typeof STAGE_RULES === 'undefined' ? null : STAGE_RULES,
  tideDrag: typeof pvvTideDrag === 'function' ? pvvTideDrag : null,
  startMoveForTest: (M, F, id) => startMove(M, F, id, 0) })`;

// a simulação do index.html, com ou sem os arquivos de src/rules/
function load(withRules) {
  const files = simFiles().filter(f => withRules || !/^src\/rules\//.test(f));
  const code = files.map(f => `// ---- ${f}\n` + fs.readFileSync(path.join(root, f), 'utf8')).join('\n;\n');
  const S = vm.runInContext(code + API, vm.createContext({ console }), { filename: withRules ? 'palco-com-regras.js' : 'palco-sem-regras.js' });
  S.buildRoster();
  return S;
}
const S = load(true);
const S0 = load(false);
const I = S.IN;
const R = id => S.rules && S.rules[id];

// ---------- utilidades ----------
// entradas roteirizadas de semente fixa ('f' e 'b' são frente e trás em relação ao oponente)
function script(seed) {
  let s = seed >>> 0, cur = [0], hold = 0;
  const T = [['f'], ['f', I.LIGHT], ['f', I.KICK], [I.HEAVY], ['b'], [I.BLOCK], [I.JUMP], ['f', I.DASH], [I.DOWN, I.KICK],
    [I.SPECIAL], ['f', I.SPECIAL], [0], [I.LIGHT], [I.KICK], ['f', I.HEAVY], [I.UP, I.LIGHT], [I.SUPER]];
  return (F, O) => {
    if (hold-- <= 0) { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; cur = T[(s >>> 8) % T.length]; hold = 2 + ((s >>> 20) % 10); }
    const fwd = O.x >= F.x ? I.RIGHT : I.LEFT, back = fwd === I.RIGHT ? I.LEFT : I.RIGHT;
    return cur.reduce((m, t) => m | (t === 'f' ? fwd : t === 'b' ? back : t), 0);
  };
}
function fnv(h, str) {
  for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619) >>> 0; }
  return h;
}
function frameKey(M) {
  let s = `${M.frame}|${M.phase}|${M.phaseT}|${M.round}|${M.timer}|${M.hitstop}|${M.cine ? M.cine.f : -1}|${M.wins}`;
  for (const F of M.fighters) {
    s += `|${F.x}|${F.y}|${F.vx}|${F.vy}|${F.st}|${F.sf}|${F.anim}|${F.af}|${F.hp}|${F.meter}|${F.stamina}|${F.mv}|${F.mf}|${F.face}|${F.inv}|${F.comboHits}`;
  }
  for (const P of M.projectiles) s += `|p${P.type}:${P.x}:${P.y}`;
  for (const e of M.events) s += `|e${e.type}`;
  return s;
}
// luta roteirizada: hash de cada quadro e o hash acumulado
function scripted(Sx, p1, p2, k, opts = {}, n = 2400) {
  const M = Sx.createMatch(Object.assign({ p1, p2, seed: 100 + k }, opts));
  const a = script(1000 + k * 7), b = script(2000 + k * 13);
  const hs = [];
  let h = 2166136261;
  for (let i = 0; i < n && M.phase !== 'matchEnd'; i++) {
    const [A, B] = M.fighters;
    Sx.stepMatch(M, [a(A, B), b(B, A)]);
    const v = fnv(2166136261, frameKey(M));
    hs.push(v);
    h = fnv(h, String(v));
  }
  return { M, hs, h: h.toString(16) };
}
function mk(rule, p1 = 'monk', p2 = 'monk', extra = {}) {
  return S.createMatch(Object.assign({ p1, p2, seed: 5, skipIntro: true, rule }, extra));
}
function steps(M, n, a = 0, b = 0) {
  const ev = [];
  for (let i = 0; i < n; i++) {
    S.stepMatch(M, [typeof a === 'function' ? a(i) : a, typeof b === 'function' ? b(i) : b]);
    ev.push(...M.events.map(e => Object.assign({ t: M.ruleS ? M.ruleS.t : -1, frame: M.frame }, e)));
  }
  return ev;
}
function place(M, xa, xb) {
  const [A, B] = M.fighters;
  A.x = xa; B.x = xb; A.face = xb >= xa ? 1 : -1; B.face = -A.face;
}
const LIM = 1000 - 34;
// joga F contra a parede do lado `side` já quicando (malabarismo com quique de parede armado)
function throwAtWall(F, side) {
  F.st = 'juggle'; F.sf = 0; F.stunT = 30; F.wb = true; F.wbUsed = false; F.inv = 0; F.mv = null;
  F.x = side * (LIM - 6); F.y = -120; F.vx = side * 900; F.vy = 0;
}
// a mesma partida, sem a regra, a partir deste quadro
function forkNoRule(M) { const M2 = structuredClone(M); M2.ruleId = null; M2.ruleS = null; return M2; }
const sum = (n0, n1, f) => { let s = 0; for (let t = n0; t < n1; t++) s += f(t); return s; };

// ---------- 1. impressão digital dupla ----------
const OLD_PAIRS = [['monk', 'tide'], ['tide', 'destiny'], ['destiny', 'storm'], ['storm', 'spark'], ['spark', 'koi'],
  ['koi', 'holy'], ['holy', 'peri'], ['peri', 'infernal'], ['infernal', 'hood'], ['hood', 'monk']];
// gravado com o src/engine/sim.js de antes do Palco Vivo (16/11/2026), lutas de 2400 quadros com intro
// holy×peri e peri×infernal regravados em 25/11/2026: o golpe final das cinemáticas passou a ter direção
// (src/engine/cine.js). As lutas são idênticas até o quadro do golpe final de um supremo e divergem ali: holy×peri no
// quadro 1862 (Sem Retorno do Blackholy, era '34ed9b14'), peri×infernal no 2166 (Danação Eterna, era '8ec9ce6d')
// todos regravados em 24/12/2026, e desde então os dez pares são conferidos (os de lutadores refeitos ficavam de fora).
// O que mudou de propósito desde a gravação anterior, provado com as versões do git:
//  - storm e infernal foram refeitos no porte 4.5: os pares deles mudam exatamente nos commits 429b541 e 887f836;
//  - os combos mistos (22/12/2026: soco e chute emendam nas duas ordens, src/engine/fighter.js). Tirando só essas três
//    linhas (moveInput, startMove e cancelTargets), os oito pares sem o holy voltam aos hashes do commit 57a8fc5
//    (tide×destiny volta a '6a2a17d1', o de antes do Palco Vivo);
//  - monk, hood e holy foram refeitos do zero (versão final e 5.0 + 3DMatrix).
// Quem refizer um lutador ou mudar uma regra do motor de propósito regrava os pares afetados e anota o motivo aqui.
const GOLDEN = ['d7caddae', '863b9d3c', '2cdb2542', 'b1879da6', '2c0e4842', '8bfbd3f0', '66fa8215', '42b622cb', '2bb96b41', '69a53ebd'];

test('1. impressão digital dupla: sem rule, src/rules/ carregado ou não dá a mesma luta quadro a quadro', () => {
  OLD_PAIRS.forEach(([p1, p2], k) => {
    const a = scripted(S, p1, p2, k), b = scripted(S0, p1, p2, k);
    assert.equal(a.hs.length, b.hs.length, `${p1}×${p2}: duração`);
    const bad = a.hs.findIndex((v, i) => v !== b.hs[i]);
    assert.equal(bad, -1, `${p1}×${p2}: divergiu no quadro ${bad}`);
    assert.equal(a.M.ruleId, null);
    assert.equal(a.M.ruleS, null);
  });
});

test('1. impressão digital dupla: as dez lutas sem regra batem com o hash gravado', () => {
  const got = OLD_PAIRS.map(([p1, p2], k) => scripted(S, p1, p2, k).h);
  assert.equal(GOLDEN.length, OLD_PAIRS.length);
  OLD_PAIRS.forEach(([p1, p2], k) => assert.equal(got[k], GOLDEN[k], `${p1}×${p2}: a luta sem regra mudou (agora ${JSON.stringify(got)})`));
});

// ---------- 3. determinismo ----------
function aiRun(Sx, rule, p1, p2, seed, n = 3000) {
  const M = Sx.createMatch({ p1, p2, seed, skipIntro: true, rule });
  const a = Sx.createAI(0, 'aggressive', seed * 3 + 1, 'normal'), b = Sx.createAI(1, 'chaotic', seed * 5 + 2, 'normal');
  const hs = [];
  for (let i = 0; i < n && M.phase !== 'matchEnd'; i++) { Sx.stepMatch(M, [Sx.aiInput(a, M), Sx.aiInput(b, M)]); hs.push(fnv(2166136261, frameKey(M) + JSON.stringify(M.ruleS))); }
  return { M, hs };
}

test('3. determinismo: com cada regra, a mesma semente dá a mesma partida', () => {
  for (const rule of ['pvvList', 'pvvTide', 'pvvBreak']) {
    const a = aiRun(S, rule, 'monk', 'tide', 21), b = aiRun(S, rule, 'monk', 'tide', 21);
    assert.equal(a.M.ruleId, rule);
    assert.deepEqual(a.hs, b.hs, `${rule}: duas partidas iguais divergiram`);
  }
});

test('3. espelho: na Maré (simétrica), trocar os lutadores de slot e espelhar as posições dá a partida espelhada', () => {
  // o motor em si não é espelhado à risca em contato (o empurrão entre corpos sai na ordem dos slots) e a grade de água
  // da Iara não é simétrica em x; por isso dois lutadores sem grade, que andam, dão dash e recuam sem trocar golpe
  const plan = i => (i % 240 < 60 ? 'f' : i % 240 < 70 ? 'dash' : i % 240 < 150 ? 'b' : i % 240 < 200 ? 'f' : 0);
  const input = (F, i) => {
    const p = plan(i), fwd = F.face > 0 ? I.RIGHT : I.LEFT, back = fwd === I.RIGHT ? I.LEFT : I.RIGHT;
    return p === 'f' ? fwd : p === 'b' ? back : p === 'dash' ? fwd | I.DASH : 0;
  };
  const run = (p1, p2) => {
    const M = S.createMatch({ p1, p2, seed: 9, skipIntro: true, rule: 'pvvTide' });
    place(M, -760, 760);
    const out = [];
    for (let i = 0; i < 4400; i++) {
      const [A, B] = M.fighters;
      S.stepMatch(M, [input(A, A.char === 'storm' ? (i + 37) % 4400 : i), input(B, B.char === 'storm' ? (i + 37) % 4400 : i)]);
      out.push([A.x, B.x, A.st, B.st]);
    }
    return out;
  };
  const a = run('monk', 'storm'), b = run('storm', 'monk');
  for (let i = 0; i < a.length; i++) {
    assert.ok(Math.abs(a[i][0] + b[i][1]) < 1e-9 && Math.abs(a[i][1] + b[i][0]) < 1e-9, `quadro ${i}: ${a[i]} × ${b[i]}`);
    assert.equal(a[i][2], b[i][3]);
  }
  assert.ok(Math.abs(a[a.length - 1][0] + 760) > 1, 'eles deveriam ter andado');
});

test('3. a regra age igual no slot 0 e no 1 (Balanço e Arrebentação)', () => {
  const L = mk('pvvList');
  place(L, -300, 300);
  steps(L, 200);
  assert.ok(Math.abs((L.fighters[0].x + 300) - (L.fighters[1].x - 300)) < 1e-9, 'os dois escorregam o mesmo tanto');
  const W = mk('pvvBreak');
  place(W, -300, 300);
  const ev = steps(W, 700);
  const hits = ev.filter(e => e.type === 'pvvBreakHit');
  assert.deepEqual(hits.map(e => [e.slot, e.dmg]), [[0, 22], [1, 22]]);
});

// ---------- 4. Balanço ----------
test('4. Balanço: inclinação num ciclo de 540 quadros, com aviso a cada troca de sinal', () => {
  assert.ok(R('pvvList'), 'regra pvvList registrada');
  const M = mk('pvvList');
  const ev = steps(M, 1100).filter(e => e.type === 'pvvTilt');
  assert.deepEqual(ev.map(e => e.t), [270, 540, 810, 1080]);
  assert.deepEqual(ev.map(e => e.dir), [-1, 1, -1, 1]);
  assert.ok(Math.abs(M.ruleS.a - Math.sin(2 * Math.PI * 1100 / 540)) < 1e-12);
});

test('4. Balanço: solto no chão escorrega 40·a·DT para o lado baixo; caído, 80·a·DT', () => {
  const M = mk('pvvList');
  const [A, B] = M.fighters;
  steps(M, 270);
  const want = sum(0, 270, t => 40 * Math.sin(2 * Math.PI * t / 540) / 60);
  assert.ok(Math.abs(A.x - (-230 + want)) < 1e-6 && Math.abs(B.x - (230 + want)) < 1e-6, `A ${A.x} B ${B.x} esperado ±230 + ${want}`);
  assert.ok(want > 100);
  // caído, de t = 135 (inclinação máxima) por 20 quadros
  const D = mk('pvvList');
  steps(D, 135);
  const F = D.fighters[0], x = F.x;
  F.st = 'down'; F.sf = 0; F.vx = 0; F.anim = 'knockdown';
  steps(D, 20);
  const wantD = sum(135, 155, t => 80 * Math.sin(2 * Math.PI * t / 540) / 60);
  assert.ok(Math.abs(F.x - (x + wantD)) < 1e-6, `caído: ${F.x - x} esperado ${wantD}`);
});

test('4. Balanço: três quiques racham a amurada; o quarto é Homem ao Mar (60, volta em lado·300, y −520)', () => {
  const M = mk('pvvList');
  const [A, B] = M.fighters;
  place(M, -500, 0);
  const cracks = [];
  for (let k = 0; k < 3; k++) {
    throwAtWall(B, 1);
    const ev = steps(M, 1);
    assert.ok(ev.some(e => e.type === 'wallBounce' && e.slot === 1), `quique ${k + 1}`);
    cracks.push(...ev.filter(e => e.type === 'pvvRailCrack' || e.type === 'pvvRailBreak').map(e => e.type + (e.rail ?? '')));
    steps(M, 90);
  }
  assert.deepEqual(cracks, ['pvvRailCrack2', 'pvvRailCrack1', 'pvvRailCrack0', 'pvvRailBreak']);
  assert.deepEqual([...M.ruleS.rail], [3, 0]);
  const hp = B.hp;
  throwAtWall(B, 1);
  const ev = steps(M, 1);
  const ob = ev.find(e => e.type === 'pvvOverboard');
  assert.ok(ob && ob.slot === 1 && ob.side === 1 && ob.dmg === 60, 'Homem ao Mar');
  assert.equal(B.hp, hp - 60);
  assert.deepEqual([B.x, B.y, B.vx, B.vy, B.st], [300, -520, 0, 0, 'juggle']);
  assert.equal(M.ruleS.cool[1], 300);
  // invulnerável na queda inteira e por 20 quadros depois de pousar
  let landed = -1, n = 0;
  for (let i = 0; i < 200 && (landed < 0 || n < 20); i++) {
    steps(M, 1);
    if (landed < 0) assert.ok(S.isInvulnerable(B), `queda, quadro ${i}`);
    if (landed < 0 && B.y >= 0) { landed = i; continue; }
    if (landed >= 0) { n++; assert.ok(B.inv > 0, `${n} quadros depois de pousar`); }
  }
  assert.ok(landed > 0);
  assert.equal(M.ruleS.safe[1], 0);
});

test('4. Balanço: Homem ao Mar tem piso de 1 de vida e recarga de 300 quadros por lutador', () => {
  const M = mk('pvvList');
  const B = M.fighters[1];
  place(M, -500, 0);
  M.ruleS.rail = [0, 0];
  B.hp = 30;
  throwAtWall(B, 1);
  let ev = steps(M, 1);
  assert.ok(ev.some(e => e.type === 'pvvOverboard'));
  assert.equal(B.hp, 1, 'piso de 1');
  steps(M, 120);
  throwAtWall(B, -1);
  ev = steps(M, 1);
  assert.ok(ev.some(e => e.type === 'wallBounce') && !ev.some(e => e.type === 'pvvOverboard'), 'em recarga: quique normal');
  for (let i = 0; i < 400 && M.ruleS.cool[1] > 0; i++) steps(M, 1);
  assert.equal(M.ruleS.cool[1], 0);
  throwAtWall(B, -1);
  ev = steps(M, 1);
  assert.ok(ev.some(e => e.type === 'pvvOverboard' && e.side === -1 && e.dmg === 0), 'depois da recarga, de novo (sem dano: já está em 1)');
  assert.equal(B.hp, 1);
  assert.equal(B.x, -300);
});

test('4. Balanço: não age em quem foi agarrado ou é vítima de supremo até voltar ao chão', () => {
  const M = mk('pvvList');
  const B = M.fighters[1];
  place(M, -500, 0);
  M.ruleS.rail = [0, 0];
  B.st = 'grabbed';
  steps(M, 1);
  assert.equal(M.ruleS.guard[1], 1);
  throwAtWall(B, 1);
  const ev = steps(M, 1);
  assert.ok(ev.some(e => e.type === 'wallBounce') && !ev.some(e => e.type === 'pvvOverboard'));
});

// o quique numa parede sólida (projectile.js, solidPush) sai com pid/ptype: um pilar no meio do palco não é amurada
test('4. Balanço: quique numa parede sólida (pilar de jade) não racha a amurada nem joga ao mar', () => {
  const M = mk('pvvList');
  const B = M.fighters[1];
  place(M, -300, 0);
  steps(M, 1);
  for (const rail of [3, 0]) {
    M.ruleS.rail = [rail, rail];
    B.st = 'juggle'; B.sf = 0; B.y = -120; B.x = 0; B.hp = 500;
    M.events = [{ type: 'wallBounce', slot: 1, x: 0, y: -120, side: 1, wx: 30, ptype: 'shenPillar', pid: 7 }];
    R('pvvList').tick(M, M.ruleS);
    assert.deepEqual([...M.ruleS.rail], [rail, rail], `amurada ${rail}`);
    assert.ok(!M.events.some(e => /^pvv(RailCrack|RailBreak|Overboard)$/.test(e.type)), `amurada ${rail}: nada da regra`);
    assert.equal(B.hp, 500);
    assert.equal(B.x, 0);
  }
});

// a ordem de M.events não decide nada (§2.1): dois quiques no mesmo lado e no mesmo quadro com a amurada em 1
test('4. Balanço: dois quiques no mesmo lado e no mesmo quadro dão o mesmo desfecho em qualquer ordem', () => {
  const out = [];
  for (const order of [[0, 1], [1, 0]]) {
    const M = mk('pvvList');
    steps(M, 1);
    M.ruleS.rail = [3, 1];
    for (const F of M.fighters) { F.st = 'juggle'; F.sf = 0; F.y = -120; F.x = LIM; F.hp = 500; }
    M.events = order.map(slot => ({ type: 'wallBounce', slot, x: LIM, y: -120, side: 1 }));
    R('pvvList').tick(M, M.ruleS);
    out.push({
      rail: [...M.ruleS.rail],
      ev: [...M.events].filter(e => /^pvv(RailCrack|RailBreak|Overboard)$/.test(e.type)).map(e => `${e.type}:${e.slot}`),
      hp: [...M.fighters].map(F => F.hp),
    });
  }
  assert.deepEqual(out[0], out[1]);
  assert.deepEqual(out[0].rail, [3, 0]);
  assert.ok(!out[0].ev.some(e => e.startsWith('pvvOverboard')), 'com a amurada inteira no começo do quadro, ninguém vai ao mar');
  assert.deepEqual(out[0].hp, [500, 500]);
});

// ---------- 4. Maré ----------
test('4. Maré: o nível sobe com o relógio, cheia aos 4200 quadros, com avisos em 0,25, 0,5, 0,75 e 1', () => {
  assert.ok(R('pvvTide'), 'regra pvvTide registrada');
  const M = mk('pvvTide');
  place(M, -100, 100);
  const ev = steps(M, 2101);
  assert.ok(Math.abs(M.ruleS.level - 0.5) < 1e-9, `nível ${M.ruleS.level}`);
  const ev2 = steps(M, 2100);
  assert.equal(M.ruleS.level, 1);
  const marks = [...ev, ...ev2].filter(e => e.type === 'pvvTideMark');
  assert.deepEqual(marks.map(e => e.mark), [1, 2, 3, 4]);
  assert.deepEqual(marks.map(e => S.ROUND_TIME - e.frame), [S.ROUND_TIME - 1051, S.ROUND_TIME - 2101, S.ROUND_TIME - 3151, S.ROUND_TIME - 4201]);
  const T = mk('pvvTide', 'monk', 'monk', { training: true });
  steps(T, 600);
  assert.equal(T.ruleS.level, 0.5, 'no treino, fixa em 0,5');
});

test('4. Maré: fundura d(x) — as pontas enchem na hora, o banco de areia do centro só depois de 24 s', () => {
  const d = R('pvvTide').depth;
  assert.equal(d(1, 1000), 1);
  assert.equal(d(1, -1000), 1);
  assert.ok(Math.abs(d(1, 0) - 0.85) < 1e-12);
  assert.ok(d(0.01, 1000) > 0, 'pontas enchem na hora');
  assert.equal(d(0.3, 0), 0);
  const centre = 0.45 / 1.3 * 4200 / 60;
  assert.ok(centre > 24 && centre < 25, `centro molha aos ${centre} s`);
  assert.equal(d(0.34, 0), 0);
  assert.ok(d(0.35, 0) > 0);
});

function tideAtFull() {
  const M = mk('pvvTide', 'storm', 'monk');
  steps(M, 4201);
  assert.equal(M.ruleS.level, 1);
  place(M, -800, 100);
  return M;
}
function compareMove(M, input, pick) {
  const M2 = forkNoRule(M);
  let dr = 0, df = 0;
  for (let i = 0; i < 30; i++) {
    const a = M.fighters[0], b = M2.fighters[0], xa = a.x, xb = b.x;
    S.stepMatch(M, [input(i), 0]); S.stepMatch(M2, [input(i), 0]);
    if (pick(a) && pick(b)) { dr += a.x - xa; df += b.x - xb; }
  }
  return { dr, df };
}

test('4. Maré: andar e correr perdem 20%·d; dash perde 15%·d; caído desliza 40%·d menos', () => {
  let M = tideAtFull();
  assert.equal(M.fighters[0].moveK, 1, 'sem outra lentidão valendo');
  let r = compareMove(M, () => I.RIGHT, F => F.st === 'walk');
  assert.ok(r.df > 50 && Math.abs(r.dr / r.df - 0.8) < 1e-9, `andar: ${r.dr} / ${r.df}`);
  M = tideAtFull();
  r = compareMove(M, i => (i === 0 ? I.RIGHT | I.DASH : 0), F => F.st === 'dash');
  assert.ok(r.df > 50 && Math.abs(r.dr / r.df - 0.85) < 1e-9, `dash: ${r.dr} / ${r.df}`);
  M = tideAtFull();
  const F = M.fighters[0];
  F.st = 'down'; F.sf = 0; F.vx = 600; F.anim = 'knockdown';
  r = compareMove(M, () => 0, G => G.st === 'down');
  assert.ok(r.df > 20 && Math.abs(r.dr / r.df - 0.6) < 1e-9, `caído: ${r.dr} / ${r.df}`);
});

// ---------- 4. Arrebentação ----------
test('4. Arrebentação: primeira onda aos 600 quadros, aviso 120 antes, depois a cada 840', () => {
  assert.ok(R('pvvBreak'), 'regra pvvBreak registrada');
  const M = mk('pvvBreak');
  place(M, -300, 300);
  const ev = steps(M, 1500);
  assert.deepEqual(ev.filter(e => e.type === 'pvvBreakWarn').map(e => e.t), [480, 1320]);
  assert.deepEqual(ev.filter(e => e.type === 'pvvBreak').map(e => e.t), [600, 1440]);
});

test('4. Arrebentação: no chão, 22 de dano, 16 de atordoamento e empurrão de 420 para a terra em 14 quadros', () => {
  const M = mk('pvvBreak');
  const A = M.fighters[0];
  place(M, -600, 300);
  steps(M, 599);
  let ev = [], x = 0, hp = A.hp;
  for (let i = 0; i < 40 && !ev.some(e => e.type === 'pvvBreakHit' && e.slot === 0); i++) { x = A.x; ev = steps(M, 1); }
  const hit = ev.find(e => e.type === 'pvvBreakHit' && e.slot === 0);
  assert.ok(hit && hit.dmg === 22);
  assert.equal(A.hp, hp - 22);
  assert.equal(A.st, 'hitstun');
  assert.equal(A.stunT, 16);
  steps(M, 14);
  assert.ok(Math.abs(A.x - (x + 420)) < 1e-6, `empurrão ${A.x - x}`);
});

test('4. Arrebentação: defender só empurra (120 em 8 quadros); no ar, nada', () => {
  const M = mk('pvvBreak');
  const [A, B] = M.fighters;
  place(M, -400, 300);
  steps(M, 599, 0, I.BLOCK);
  const hb = B.hp, ha = A.hp;
  A.st = 'air'; A.sf = 0; A.y = -100; A.vy = -900; A.anim = 'fall';
  let x = 0, ev = [];
  for (let i = 0; i < 60 && !ev.some(e => e.type === 'pvvBreakHit' && e.slot === 1); i++) { x = B.x; ev = steps(M, 1, 0, I.BLOCK); }
  const hit = ev.find(e => e.type === 'pvvBreakHit' && e.slot === 1);
  assert.ok(hit && hit.block && hit.dmg === 0, 'defendendo');
  assert.equal(B.hp, hb);
  steps(M, 8, 0, I.BLOCK);
  assert.ok(Math.abs(B.x - (x + 120)) < 1e-6, `empurrão na defesa ${B.x - x}`);
  assert.equal(A.hp, ha, 'no ar a onda passa por baixo');
  assert.equal(M.ruleS.hit[0], 1);
});

test('4. Arrebentação: golpe com armadura ativa não é interrompido; só o dano entra', () => {
  let found = false;
  for (let off = 0; off < 24 && !found; off++) {
    // versão final: o Monge da Gravidade refeito não tem armadura no HF; os Punhos de Lava têm (HF, quadros 2 a 20)
    const M = mk('pvvBreak', 'lava', 'storm');
    const A = M.fighters[0];
    place(M, -500, 500);
    steps(M, 590 + off);
    S.startMoveForTest(M, A, 'HF');
    for (let i = 0; i < 40; i++) {
      const ev = steps(M, 1);
      const hit = ev.find(e => e.type === 'pvvBreakHit' && e.slot === 0);
      if (!hit) continue;
      if (hit.armor) { found = true; assert.equal(hit.dmg, 22); assert.equal(A.st, 'attack'); assert.equal(A.mv, 'HF'); }
      break;
    }
  }
  assert.ok(found, 'a frente deveria pegar a Lava com a armadura do HF ativa em algum instante');
});

// §2.1: o empurrão só vale no chão, em estado livre, caído ou no atordoamento da própria onda; golpe e pulo o encerram
test('5. Arrebentação: quem defende a onda e logo ataca ou pula sai do empurrão (o golpe e o pulo ficam iguais)', () => {
  for (const [name, after, out] of [['golpe', I.LIGHT, F => F.st === 'attack'], ['pulo', I.JUMP, F => F.st === 'prejump' || F.y < 0]]) {
    const M = mk('pvvBreak');
    const A = M.fighters[0];
    place(M, -200, 400);
    let t = 0;
    for (; t < 700 && !M.ruleS.hit[0]; t++) steps(M, 1, I.BLOCK);
    assert.equal(M.ruleS.push[0], 8, `${name}: defendeu e ganhou o empurrão`);
    const M2 = forkNoRule(M);
    const A2 = M2.fighters[0];
    let seen = 0;
    for (let i = 0; i < 30; i++) {
      const xa = A.x, xb = A2.x;
      S.stepMatch(M, [after, 0]); S.stepMatch(M2, [after, 0]);
      assert.equal(A.st, A2.st, `${name}, quadro ${i}`);
      if (out(A)) { seen++; assert.ok(Math.abs((A.x - xa) - (A2.x - xb)) < 1e-9, `${name}, quadro ${i}: ${A.st} andou ${A.x - xa} e sem regra ${A2.x - xb}`); }
    }
    assert.ok(seen > 0, `${name}: deveria ter saído do chão livre`);
    assert.equal(M.ruleS.push[0], 0, `${name}: o empurrão acabou`);
  }
});

test('5. Arrebentação: quem levou a onda e leva outro acerto no atordoamento dela sai do empurrão', () => {
  const M = mk('pvvBreak');
  const A = M.fighters[0];
  place(M, -600, 300);
  for (let t = 0; t < 700 && !M.ruleS.hit[0]; t++) steps(M, 1);
  assert.equal(A.st, 'hitstun');
  assert.ok(M.ruleS.push[0] > 0);
  A.comboHits++;
  const M2 = forkNoRule(M);
  for (let i = 0; i < 14; i++) {
    S.stepMatch(M, [0, 0]); S.stepMatch(M2, [0, 0]);
    assert.equal(A.x, M2.fighters[0].x, `quadro ${i}: sem empurrão da onda depois do outro acerto`);
  }
  assert.equal(M.ruleS.push[0], 0);
});

// ---------- 5. quando a regra não anda ----------
test('5. a regra não anda em hitstop nem em super flash', () => {
  const M = mk('pvvList');
  steps(M, 100);
  const t = M.ruleS.t, x = M.fighters[0].x;
  M.hitstop = 20;
  steps(M, 20);
  assert.equal(M.ruleS.t, t);
  assert.equal(M.fighters[0].x, x);
  M.freeze = { slot: 1, t: 0, dur: 15 };
  steps(M, 15);
  assert.equal(M.ruleS.t, t);
  assert.equal(M.fighters[0].x, x);
});

test('5. a regra não mexe em quem está em golpe (Balanço e Maré)', () => {
  for (const rule of ['pvvList', 'pvvTide']) {
    const M = mk(rule, 'monk', 'storm');
    steps(M, rule === 'pvvList' ? 135 : 4201);
    place(M, -700, 200);
    const M2 = forkNoRule(M);
    S.startMoveForTest(M, M.fighters[0], 'HF'); S.startMoveForTest(M2, M2.fighters[0], 'HF');
    for (let i = 0; i < 40 && M.fighters[0].st === 'attack'; i++) {
      S.stepMatch(M, [0, 0]); S.stepMatch(M2, [0, 0]);
      if (M.fighters[0].st === 'attack') assert.equal(M.fighters[0].x, M2.fighters[0].x, `${rule}: quadro ${i}`);
    }
  }
});

// ---------- 6. regra nunca nocauteia ----------
test('6. regra nunca nocauteia: Homem ao Mar e onda com 1 de vida deixam 1', () => {
  const W = mk('pvvBreak');
  place(W, -600, 300);
  W.fighters[0].hp = 10; W.fighters[1].hp = 1;
  const ev = steps(W, 700);
  assert.equal(W.fighters[0].hp, 1);
  assert.equal(W.fighters[1].hp, 1);
  assert.ok(!ev.some(e => e.type === 'roundKO'));
  assert.equal(W.phase, 'fight');
  for (const rule of ['pvvList', 'pvvTide', 'pvvBreak']) {
    const { M } = aiRun(S, rule, 'storm', 'destiny', 33, 5000);
    for (const F of M.fighters) assert.ok(Number.isFinite(F.x) && Number.isFinite(F.y) && Number.isFinite(F.hp), `${rule}: valores finitos`);
  }
});

// ---------- 7. Iara ----------
test('7. Iara no recife com a Maré cheia: a água dela se conserva exata e moveK nunca fica abaixo do menor efeito', () => {
  for (const [p1, p2, seed] of [['tide', 'storm', 4], ['monk', 'tide', 9]]) {
    const M = S.createMatch({ p1, p2, seed, skipIntro: true, rule: 'pvvTide' });
    M.timer = S.ROUND_TIME - 4200;
    const a = S.createAI(0, 'aggressive', seed * 3 + 1, 'normal'), b = S.createAI(1, 'chaotic', seed * 5 + 2, 'normal');
    let worst = 0;
    for (let i = 0; i < 4000 && M.phase !== 'matchEnd'; i++) {
      S.stepMatch(M, [S.aiInput(a, M), S.aiInput(b, M)]);
      for (const F of M.fighters) {
        if (F.char !== 'tide' || !F.tdeFloor) continue;
        worst = Math.max(worst, Math.abs(F.tdeHeld + F.tdeFloor.reduce((s, v) => s + v, 0) - 100));
      }
    }
    assert.ok(worst < 1e-6, `${p1}×${p2}: a soma da água da Iara saiu de 100 (${worst})`);
  }
  const drag = S.tideDrag;
  for (const moveK of [0.6, 0.72, 0.8, 0.9, 1, 1.25]) {
    for (const d of [0, 0.3, 0.7, 1]) {
      for (const st of ['walk', 'run']) {
        const eff = moveK * (1 - drag({ st, moveK }, d)), rule = 1 - 0.2 * d;
        assert.ok(eff >= Math.min(moveK, rule) - 1e-12, `moveK ${moveK}, d ${d}: ${eff}`);
        assert.ok(eff <= moveK + 1e-12, 'nunca acelera');
        assert.ok(Math.abs(eff - Math.min(moveK, rule)) < 1e-12, 'vale o maior efeito, nunca a soma');
      }
    }
  }
});

// ---------- 8. supremos contra a amurada quebrada ----------
test('8. o supremo de dez lutadores com o rival na amurada quebrada termina sem erro e com o dano de sempre', () => {
  for (const p1 of ['monk', 'tide', 'destiny', 'storm', 'spark', 'koi', 'holy', 'peri', 'infernal', 'hood']) {
    const M = mk('pvvList', p1, 'storm');
    place(M, LIM - 260, LIM);
    M.ruleS.rail = [0, 0];
    M.fighters[0].meter = 100;
    const M2 = forkNoRule(M);
    const ev = [];
    for (let i = 0; i < 480; i++) {
      const t = M.ruleS.t, cine = !!M.cine;
      S.stepMatch(M, [i === 0 ? I.SUPER : 0, 0]); S.stepMatch(M2, [i === 0 ? I.SUPER : 0, 0]);
      if (cine && M.cine) assert.equal(M.ruleS.t, t, `${p1}: a regra andou na cinemática`);
      ev.push(...M.events);
    }
    const types = new Set(ev.map(e => e.type));
    for (const t of ['superFlash', 'cineStart', 'cineFinal', 'cineEnd']) assert.ok(types.has(t), `${p1}: faltou ${t}`);
    assert.ok(!types.has('pvvOverboard'), `${p1}: Homem ao Mar no meio do supremo`);
    const B = M.fighters[1], B2 = M2.fighters[1];
    assert.equal(B.hpMax - B.hp, B2.hpMax - B2.hp, `${p1}: dano diferente do de sempre`);
    assert.ok(B.hpMax - B.hp >= 250, `${p1}: supremo causou só ${B.hpMax - B.hp}`);
  }
});

// ---------- 9. chave desligada ----------
test('9. sem regra, regra desconhecida, chave desligada e ?regra=0: M.ruleId é nulo', () => {
  assert.equal(S.createMatch({ p1: 'monk', p2: 'tide' }).ruleId, null);
  assert.equal(S.createMatch({ p1: 'monk', p2: 'tide', rule: 'nada' }).ruleId, null);
  assert.equal(S.createMatch({ p1: 'monk', p2: 'tide', rule: 'pvvTide' }).ruleId, 'pvvTide');
  // a decisão de src/main.js, isolada
  const src = fs.readFileSync(path.join(root, 'src/main.js'), 'utf8');
  const m = src.match(/function stageRuleOf\([^)]*\) \{[\s\S]*?\n\}/);
  assert.ok(m, 'src/main.js deveria ter stageRuleOf');
  assert.ok(/createMatch\(\{[^\n]*rule: stageRuleOf\(/.test(src), 'createMatch recebe a regra do cenário');
  const ruleOf = vm.runInNewContext(`(${m[0]})`, { STAGE_RULES: S.rules });
  const conves = { rule: 'pvvList' };
  const q = s => new URLSearchParams(s);
  assert.equal(ruleOf(conves, q(''), {}), 'pvvList', 'ligada por padrão');
  assert.equal(ruleOf(conves, q(''), { stageRules: true }), 'pvvList');
  assert.equal(ruleOf(conves, q(''), { stageRules: false }), null, 'chave desligada');
  assert.equal(ruleOf(conves, q('?regra=0'), { stageRules: true }), null, '?regra=0');
  assert.equal(ruleOf({}, q(''), {}), null, 'cenário sem regra');
  assert.equal(ruleOf({}, q('?regra=pvvBreak'), {}), 'pvvBreak', '?regra=<id> força a regra (capturas)');
  assert.equal(ruleOf(conves, q('?regra=nada'), {}), 'pvvList');
  for (const r of [null, 'nada']) assert.equal(S.createMatch({ p1: 'monk', p2: 'tide', rule: r }).ruleId, null);
});

// ---------- 10. replay ----------
test('10. o replay de uma partida com regra reproduz a partida (o estado da regra é só dado)', () => {
  for (const rule of ['pvvList', 'pvvTide', 'pvvBreak']) {
    const M = S.createMatch({ p1: 'storm', p2: 'monk', seed: 12, skipIntro: true, rule });
    M.ruleS && rule === 'pvvList' && (M.ruleS.rail = [1, 1]);
    const a = S.createAI(0, 'aggressive', 37, 'normal'), b = S.createAI(1, 'chaotic', 62, 'normal');
    let snap = null;
    const inputs = [], hs = [];
    for (let i = 0; i < 1800 && M.phase !== 'matchEnd'; i++) {
      if (i === 600) snap = structuredClone(M);
      const inp = [S.aiInput(a, M), S.aiInput(b, M)];
      S.stepMatch(M, inp);
      if (snap) { inputs.push(inp); hs.push(fnv(2166136261, frameKey(M) + JSON.stringify(M.ruleS))); }
    }
    assert.deepEqual(JSON.parse(JSON.stringify(snap.ruleS)), snap.ruleS, `${rule}: estado da regra não é só dado`);
    const R2 = structuredClone(snap);
    const hs2 = inputs.map(inp => { S.stepMatch(R2, inp); return fnv(2166136261, frameKey(R2) + JSON.stringify(R2.ruleS)); });
    assert.deepEqual(hs2, hs, `${rule}: o replay divergiu`);
  }
});
