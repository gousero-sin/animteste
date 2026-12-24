// Testes do kit de Qiu, o Mestre do Cerco (motor 5.0): identidade e status da ficha (com o pulo duplo pedido pelo
// usuário), arquivos, cada golpe contra tide, koi e kane, as Duas Liberdades nos casos da ficha §6 que os contratos
// de tests/weiqi.test.mjs não cobrem (disputa 11/12, sair e saltar zera, pedra própria inofensiva, interrupção no
// 17/18, defesa, aparo, armadura, andar e projéteis iguais com e sem pedras, novo round, cenário com regra e itens),
// dez combos espelhados, supremo nos dois cantos, IA nos níveis 4 e 8 (mecânica e segundo pulo), Qiu × Mei quando
// ela existir, pureza, auditoria de sons e efeitos, e a vista 5.0 inteira (esqueleto, panos, HUD, efeitos e sons).
// Rodar: node --test tests/weiqi-kit.test.mjs
import test from 'node:test'; import assert from 'node:assert/strict'; import fs from 'node:fs'; import vm from 'node:vm';
import path from 'node:path'; import { fileURLToPath } from 'node:url';
import { loadSim, simFiles, playMatch } from './harness.mjs';

const S = loadSim(), I = S.IN, C = S.CHARS.weiqi;
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = f => fs.readFileSync(path.join(root, f), 'utf8');
const sim = name => S.createMatch.constructor(`return typeof ${name} === 'undefined' ? undefined : ${name}`)();
const VISIBLE = Object.keys(C.moves).filter(k => !C.moves[k].hidden);
const FILES = ['src/fighters/weiqi.js', 'src/fighters/draw-weiqi.js', 'src/fighters/draw-weiqi-rig.js', 'src/fighters/draw-weiqi-motion.js',
  'src/fighters/draw-weiqi-extra.js', 'src/moves/weiqi.js', 'src/moves/weiqi-stones.js', 'src/moves/weiqi-special.js', 'src/moves/weiqi-plus.js',
  'src/moves/weiqi-combos.js', 'src/moves/weiqi-extra.js', 'src/fx/weiqi.js', 'src/fx/weiqi-combo.js', 'src/fx/weiqi-cine.js',
  'src/fx/weiqi-extra.js', 'src/audio/sfx-weiqi.js'];

function match(p2 = 'tide', dist = 200, p1 = 'weiqi', o = {}) {
  const M = S.createMatch(Object.assign({ p1, p2, seed: 5, skipIntro: true }, o));
  const [A, B] = M.fighters;
  A.x = -dist / 2; B.x = dist / 2; A.face = 1; B.face = -1; S.stepMatch(M, [0, 0]);
  return M;
}
function steps(M, n, a = 0, b = 0) {
  const ev = [];
  for (let i = 0; i < n; i++) { S.stepMatch(M, [typeof a === 'function' ? a(i) : a, typeof b === 'function' ? b(i) : b]); ev.push(...M.events.map(e => ({ ...e }))); }
  return ev;
}
const hitsOf = (ev, slot = 0) => ev.filter(e => e.type === 'hit' && e.slot === slot);
// duas pedras em volta do rival: A em -120, pedras em 0 (SN) e 240 (SF), rival em 120
function siege(p2 = 'tide', o = {}) {
  const M = match(p2, 240, 'weiqi', o), [A, B] = M.fighters;
  A.x = -120; B.x = 120; A.face = 1; B.face = -1;
  S.startMoveForTest(M, A, 'SN'); steps(M, 30);
  S.startMoveForTest(M, A, 'SF'); steps(M, 40);
  A.x = -120; B.x = 120; A.face = 1; B.face = -1;
  return M;
}

// ---------- identidade ----------
test('identidade: motor 5.0, 49 golpes nomeados, status da ficha com o pulo duplo pedido pelo usuário', () => {
  assert.equal(C.engine, 5);
  assert.equal(C.name, 'Qiu, o Mestre do Cerco');
  assert.equal(VISIBLE.length, 49, `visíveis: ${VISIBLE.length}`);
  for (const id of Object.keys(C.moves)) assert.ok(C.moves[id].name && C.moves[id].name.length >= 3, `${id} sem nome`);
  const s = C.stats;
  assert.deepEqual([s.hp, s.weight, s.walkF, s.walkB, s.run, s.jumpV, s.maxJumps, s.gravity], [970, 0.96, 235, 200, 550, 1320, 2, 3400]);
  assert.ok(s.jump2V > 0 && s.jump2V < s.jumpV, 'segundo pulo mais curto');
  for (const a of ['jump2', 'jump2b', 'intro', 'victory', 'ko', 'block', 'land', 'getup', 'dash', 'brake', 'hitHigh', 'hitLow']) assert.ok(C.anims[a], `animação ${a}`);
  assert.ok(C.moves['SD~C'] && C.moves['SD~C'].hidden, 'variante oculta SD~C');
  assert.equal(C.moves.X.super, true);
  assert.match(read('src/moves/weiqi-extra.js'), /CHAR_DEFS\.weiqi = WQI_DEF;\s*$/);
  assert.match(read('docs/travessia/ficha-weiqi.md'), /\| 970 \| 0,96 \| 1,02 \| 235 \/ 200 \| 550 \| 1320 \| 2 \| 3400 \|/);
});

test('arquivos: nenhum acima de 800 linhas, 160 a 260 KB no total e desenho com 26 KB ou mais', () => {
  let total = 0, draw = 0;
  for (const f of FILES) {
    const src = read(f), lines = src.split('\n').length;
    assert.ok(lines <= 800, `${f}: ${lines} linhas`);
    total += Buffer.byteLength(src);
    if (/draw-weiqi/.test(f)) draw += Buffer.byteLength(src);
  }
  const kb = n => (n / 1024).toFixed(1);
  assert.ok(total >= 160 * 1024 && total <= 260 * 1024, `total ${kb(total)} KB`);
  assert.ok(draw >= 26 * 1024, `desenho ${kb(draw)} KB`);
});

// ---------- cada golpe ----------
test('cada golpe sai e acerta o rival parado (chão, ar, especiais e combos), contra tide, koi e kane', () => {
  const AIR = { JL: I.LIGHT, JK: I.KICK, JH: I.HEAVY, JLD: I.LIGHT | I.DOWN, JHD: I.HEAVY | I.DOWN, JKD: I.KICK | I.DOWN, JS: I.SPECIAL, JSD: I.SPECIAL | I.DOWN };
  const miss = [];
  for (const foe of ['tide', 'koi', 'kane']) {
    for (const id of VISIBLE) {
      if (id === 'X') continue;
      let ok = false;
      for (const dist of [70, 110, 150, 200, 260, 340]) {
        if (ok) break;
        for (const w of AIR[id] ? [4, 14, 26, 34] : [0]) {
          const M = match(foe, dist), [A, B] = M.fighters;
          B.hp = B.hpMax = 3000;
          if (AIR[id]) { steps(M, 1, I.UP | I.RIGHT); steps(M, w + 4, I.RIGHT); steps(M, 1, AIR[id]); } else S.startMoveForTest(M, A, id);
          if (hitsOf(steps(M, 110)).length) { ok = true; break; }
        }
      }
      if (!ok) miss.push(`${id} x ${foe}`);
    }
  }
  assert.deepEqual(miss, []);
});

// ---------- Duas Liberdades: casos da ficha §6 ----------
test('o rival dentro do cerco leva o pulso; disputa 11 mantém, 12 retira; sair ou saltar zera a contagem', () => {
  const M = siege(), [A, B] = M.fighters;
  assert.equal(A.wqiStones.length, 2);
  S.startMoveForTest(M, A, 'SD');
  const hp = B.hp, ev = steps(M, 30);
  assert.ok(ev.some(e => e.type === 'wqiPulse'), 'pulso');
  assert.equal(hp - B.hp, 64, 'dano do pulso');
  for (const [n, kept] of [[11, true], [12, false]]) {
    const N = siege(), [P, Q] = N.fighters, x = P.wqiStones[1].x;
    Q.x = x; steps(N, 1); Q.x = x;
    steps(N, n, 0, 0);
    // quem pisa tem de ficar parado no ponto: o teste segura o x
    assert.equal(P.wqiStones.some(s => s.x === x), kept, `disputa ${n}`);
  }
  const N = siege(), [P, Q] = N.fighters, x = P.wqiStones[1].x;
  Q.x = x; steps(N, 6); Q.x = x + 60; steps(N, 2);
  assert.equal(P.wqiStones.find(s => s.x === x).contest, 0, 'sair zera');
  Q.x = x; steps(N, 6); Q.y = -20; Q.vy = -800; Q.st = 'air'; steps(N, 2);
  assert.equal(P.wqiStones.find(s => s.x === x).contest, 0, 'saltar zera');
});

test('a pedra própria não atrapalha Qiu: andar por cima e os projéteis do rival saem iguais com e sem pedras', () => {
  const walk = withStones => {
    const M = match('tide', 400), [A] = M.fighters;
    if (withStones) A.wqiStones = [{ id: 1, x: -150, life: 300, contest: 0 }, { id: 2, x: -60, life: 300, contest: 0 }];
    steps(M, 40, I.RIGHT);
    return [A.x, A.y, A.st];
  };
  assert.deepEqual(walk(true), walk(false));
  const shoot = withStones => {
    const M = match('ice', 500), [A, B] = M.fighters;
    if (withStones) A.wqiStones = [{ id: 1, x: -100, life: 300, contest: 0 }, { id: 2, x: 120, life: 300, contest: 0 }];
    S.startMoveForTest(M, B, 'SN');
    const ev = steps(M, 70);
    return [Math.round(A.hp), ev.filter(e => e.type === 'hit').length, M.projectiles.length];
  };
  assert.deepEqual(shoot(true), shoot(false));
});

test('interromper o SD~C no quadro 17 não gasta o par; no 18 o pulso já saiu', () => {
  for (const [at, left] of [[17, 2], [18, 0]]) {
    const M = siege(), [A, B] = M.fighters;
    B.x = -400; // fora do cerco: o pulso sai em branco
    S.startMoveForTest(M, A, 'SD');
    steps(M, at);
    // um golpe do rival tira Qiu do golpe
    A.st = 'hitstun'; A.mv = null; A.stunT = 20; A.sf = 0;
    steps(M, 2);
    assert.equal(A.wqiStones.length, left, `quadro ${at}`);
  }
});

test('defesa, aparo e salto contra o pulso: dano zero ou de guarda, e o par gasto do mesmo jeito', () => {
  for (const how of ['block', 'jump']) {
    const M = siege(), [A, B] = M.fighters;
    S.startMoveForTest(M, A, 'SD');
    const hp = B.hp;
    const ev = steps(M, 26, 0, i => (how === 'block' ? I.BLOCK | I.DOWN : i === 4 ? I.UP : 0));
    assert.ok(hp - B.hp < 64, `${how}: ${hp - B.hp}`);
    assert.equal(A.wqiStones.length, 0, `${how}: par gasto`);
    if (how === 'block') assert.ok(ev.some(e => e.type === 'wqiPulseContact' && e.result !== 'hit') || hp - B.hp < 20, 'pulso defendido');
  }
});

test('pulo duplo (pedido do usuário): o segundo salto sai com animação própria e o cerco ainda pega quem volta ao chão', () => {
  // o segundo salto do Qiu: evento n = 2, animação jump2 (ou jump2b recuando) e altura extra
  const M = match('tide', 600), [A] = M.fighters;
  let ev = steps(M, 1, I.UP | I.RIGHT).concat(steps(M, 12, I.RIGHT));
  const y1 = A.y;
  ev = ev.concat(steps(M, 1, 0), steps(M, 1, I.UP | I.RIGHT), steps(M, 6, I.RIGHT));
  const j2 = ev.filter(e => e.type === 'jump' && e.slot === 0 && e.n >= 2);
  assert.equal(j2.length, 1, 'segundo salto');
  assert.ok(A.anim === 'jump2' || A.anim === 'jump2b', `animação ${A.anim}`);
  assert.ok(A.y < y1, 'o segundo salto sobe mais');
  ev = steps(M, 4, I.UP | I.RIGHT);
  assert.equal(ev.filter(e => e.type === 'jump' && e.slot === 0).length, 0, 'não há terceiro salto');
  // o rival escapa com dois saltos durante o aviso: o pulso erra e o par é gasto
  const N = siege(), [P, Q] = N.fighters;
  S.startMoveForTest(N, P, 'SD');
  const hp = Q.hp;
  steps(N, 2, 0, I.UP); steps(N, 8, 0, 0); steps(N, 2, 0, I.UP); steps(N, 14, 0, 0);
  assert.equal(Q.hp, hp, 'no ar, o pulso não pega');
  assert.equal(P.wqiStones.length, 0, 'o par foi gasto');
  // o rival pula duas vezes antes do aviso e pousa dentro: o cerco funciona como antes
  const O2 = siege(), [P2, Q2] = O2.fighters;
  steps(O2, 2, 0, I.UP); steps(O2, 8, 0, 0); steps(O2, 2, 0, I.UP);
  let k = 0; while (Q2.y < 0 && k++ < 120) steps(O2, 1, 0, 0);
  steps(O2, 8, 0, 0);
  Q2.x = 120;
  assert.ok(wqiInside(P2, Q2), 'pousou entre as pedras');
  S.startMoveForTest(O2, P2, 'SD');
  const hp2 = Q2.hp; steps(O2, 26);
  assert.equal(hp2 - Q2.hp, 64, 'pulso pega quem voltou ao chão');
});
const wqiInside = (F, O) => { const xs = F.wqiStones.map(s => s.x).sort((a, b) => a - b); return xs.length === 2 && O.x > xs[0] && O.x < xs[1]; };

test('novo round limpa as pedras; cenário com regra e itens não muda a captura', () => {
  const M = siege(), [A, B] = M.fighters;
  B.hp = 1; S.startMoveForTest(M, A, 'SD');
  let k = 0; while (M.phase === 'fight' && k++ < 60) S.stepMatch(M, [0, 0]);
  k = 0; while (M.phase !== 'fight' && k++ < 900) S.stepMatch(M, [0, 0]);
  assert.equal(M.phase, 'fight');
  assert.equal(A.wqiStones.length, 0, 'novo round sem pedras');
  for (const stage of ['temple', 'conves']) {
    let N;
    try { N = siege('tide', { stage, items: true }); } catch { continue; }
    const [P, Q] = N.fighters;
    if (P.wqiStones.length !== 2) continue;
    S.startMoveForTest(N, P, 'SD');
    const hp = Q.hp; steps(N, 26);
    assert.equal(hp - Q.hp, 64, stage);
  }
});

// ---------- combos ----------
const FIRST = { LC: [I.LIGHT, 0], LCF: [I.LIGHT, 'F'], LCD: [I.LIGHT, I.DOWN], LCU: [I.LIGHT, I.UP], LCB: [I.LIGHT, 'B'], KC: [I.KICK, 0], KCF: [I.KICK, 'F'], KCD: [I.KICK, I.DOWN], KCU: [I.KICK, I.UP], KCB: [I.KICK, 'B'] };
function comboRun(slot, foe, fin, dist = 100) {
  const M = S.createMatch({ p1: slot ? foe : 'weiqi', p2: slot ? 'weiqi' : foe, seed: 5, skipIntro: true });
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
    rows.push({ key: [A.mv, A.mf, B.st, Math.round(B.hp)].join(','), dx: (B.x - A.x) * k, y: B.y });
    if (seen && A.mv !== fin && A.st !== 'attack') break;
  }
  return { rows, seen, hits };
}
test('os dez combos fluidos fecham, iguais no slot 0 e no slot 1, contra tide, koi e kane', () => {
  for (const foe of ['tide', 'koi', 'kane']) {
    for (const fin in FIRST) {
      const a = comboRun(0, foe, fin), b = comboRun(1, foe, fin);
      assert.ok(a.seen, `${fin} x ${foe}: o combo fluido saiu`);
      assert.ok(a.hits >= 3, `${fin} x ${foe}: ${a.hits} acertos`);
      assert.equal(a.rows.length, b.rows.length, `${fin} x ${foe}: duração`);
      const i = a.rows.findIndex((r, j) => r.key !== b.rows[j].key);
      assert.equal(i, -1, `${fin} x ${foe}: slot 1 difere no quadro ${i}`);
      const dpos = Math.max(...a.rows.map((r, j) => Math.max(Math.abs(r.dx - b.rows[j].dx), Math.abs(r.y - b.rows[j].y))));
      assert.ok(dpos < 0.01, `${fin} x ${foe}: posição difere ${dpos.toFixed(2)} u`);
    }
  }
});

// ---------- supremo ----------
test('supremo A Última Interseção: 260 ou mais (270 da ficha) nos dois cantos e no meio, com cinemática', () => {
  const LIM = 1000 - 34;
  for (const [ax, bx] of [[-100, 20], [-LIM + 30, -LIM + 150], [LIM - 150, LIM - 30]]) {
    const M = match('kane', 220), [A, B] = M.fighters;
    A.x = ax; B.x = bx; A.face = bx > ax ? 1 : -1; B.face = -A.face; A.meter = 100;
    const hp0 = B.hp;
    const ev = steps(M, 1, I.SUPER).concat(steps(M, 480));
    assert.ok(ev.some(e => e.type === 'cineStart'), `cinemática (${ax})`);
    assert.ok(hp0 - B.hp >= 260, `dano ${hp0 - B.hp} (${ax})`);
    for (const F of [A, B]) assert.ok(Number.isFinite(F.x) && Math.abs(F.x) <= LIM + 1e-6 && F.y <= 0, `posição ${F.x},${F.y}`);
  }
});

// ---------- IA ----------
test('IA nos níveis 4 e 8: partidas terminam, o cerco aparece e o segundo pulo é usado', () => {
  let mech = 0, jump2 = 0, n = 0;
  for (const level of [4, 8]) for (const foe of ['tide', 'kane', 'koi', 'ronin', 'yong']) {
    let m = 0;
    const r = playMatch(S, { p1: 'weiqi', p2: foe, seed: 11 + n, l1: level, l2: level, onFrame: M => {
      for (const e of M.events) if (e.slot === 0) { if (e.type === 'wqiPlaced') m++; if (e.type === 'jump' && e.n >= 2) jump2++; }
    } });
    assert.equal(r.M.phase, 'matchEnd', `${level} x ${foe} terminou`);
    if (m) mech++;
    n++;
  }
  assert.ok(mech > n / 2, `pedras em ${mech} de ${n} partidas`);
  assert.ok(jump2 > 0, 'segundo pulo usado');
});

test('Qiu × Mei: os dois lados terminam e o cerco funciona contra ela (só quando a Mei existe)', t => {
  if (!S.CHARS.bianlian) { t.skip('bianlian ainda não cadastrada'); return; }
  for (const side of [0, 1]) {
    const r = playMatch(S, { p1: side ? 'bianlian' : 'weiqi', p2: side ? 'weiqi' : 'bianlian', seed: 21 + side, l1: 6, l2: 6 });
    assert.equal(r.M.phase, 'matchEnd');
  }
  const M = siege('bianlian'), [A, B] = M.fighters;
  S.startMoveForTest(M, A, 'SD');
  const hp = B.hp; steps(M, 26);
  assert.ok(hp - B.hp > 0, 'pulso acerta a Mei parada');
});

// ---------- pureza e auditoria ----------
const MOVE_SRC = ['weiqi', 'weiqi-stones', 'weiqi-special', 'weiqi-plus', 'weiqi-combos', 'weiqi-extra'].map(f => read(`src/moves/${f}.js`)).join('\n');
const FX_SRC = ['weiqi', 'weiqi-combo', 'weiqi-cine', 'weiqi-extra'].map(f => read(`src/fx/${f}.js`)).join('\n');
const SFX_SRC = read('src/audio/sfx-weiqi.js');
test('pureza da simulação: sem acaso, relógio, DOM nem apresentação; tudo com o prefixo', () => {
  const src = (MOVE_SRC + read('src/fighters/weiqi.js')).replace(/\/\/.*$/gm, '');
  for (const bad of ['Math.random', 'Kairos', 'Date.', 'performance.', 'document.', 'Particles', 'Effects.', 'G.views', 'Sound.', 'Camera.']) assert.ok(!src.includes(bad), `proibido: ${bad}`);
  const all = FILES.map(read).join('\n').replace(/\/\/.*$/gm, '');
  const tops = [...all.matchAll(/^(?:function|const|let|class) ([A-Za-z_]\w*)/gm)].map(m => m[1]);
  for (const n of tops) assert.match(n, /^(wqi|WQI_)/, `global sem prefixo: ${n}`);
});
test('todos os sons, impactos, mvfx, eventos e passos do supremo referenciados existem', () => {
  const uniq = (src, re) => [...new Set([...src.matchAll(re)].map(m => m[1]))];
  const sfx = uniq(MOVE_SRC + FX_SRC, /(?:sfx: |Sound\.sfx\()'(wqi\w+)'/g);
  assert.ok(sfx.length >= 12, `${sfx.length} sons`);
  for (const n of sfx) assert.ok(new RegExp(`\\b${n}\\(X, t, g[,)]`).test(SFX_SRC), `som ausente: ${n}`);
  for (const n of uniq(MOVE_SRC, /\bfx: '(wqi\w+)'/g)) assert.ok(new RegExp(`\\b${n}\\(x, y`).test(FX_SRC), `impacto ausente: ${n}`);
  for (const n of uniq(MOVE_SRC, /\[[^\[\]]*?, '(wqi\w+)'(?:, \{[^}]*\})?\]/g)) if (!S.CHARS.tide.anims[n]) assert.ok(new RegExp(`\\b${n}\\((F|e|\\))`).test(FX_SRC), `mvfx/cinefx ausente: ${n}`);
  for (const n of uniq(MOVE_SRC, /emit\(M, '(wqi\w+)'/g)) assert.ok(new RegExp(`\\b${n}\\(e`).test(FX_SRC), `evento ausente: ${n}`);
});
test('todos os sons SFX.wqi* sintetizam sem erro', () => {
  const schedule = (value, time) => assert.ok(Number.isFinite(time) && time >= 0, `tempo de áudio inválido: ${time}`);
  const param = () => ({ value: 0, setValueAtTime: schedule, linearRampToValueAtTime: schedule, exponentialRampToValueAtTime: schedule, setTargetAtTime: schedule });
  const node = () => ({ frequency: param(), detune: param(), gain: param(), Q: param(), pan: param(), playbackRate: param(), connect() {}, start() {}, stop() {} });
  const ac = { currentTime: 0, createOscillator: node, createBufferSource: node, createGain: node, createBiquadFilter: node, createStereoPanner: node, createWaveShaper: () => Object.assign(node(), { curve: null }), createDelay: node, createDynamicsCompressor: node, createConvolver: node };
  const X = { ac, sfx: node(), nb: { duration: 4 }, bb: { duration: 4 }, R: () => 0.5 };
  const sctx = vm.createContext({});
  for (const f of ['src/engine/math.js', 'src/audio/synth.js', 'src/audio/sfx.js', 'src/audio/sfx-weiqi.js']) new vm.Script(read(f), { filename: path.join(root, f) }).runInContext(sctx);
  const SFX = new vm.Script('SFX', {}).runInContext(sctx);
  const names = Object.keys(SFX).filter(k => k.startsWith('wqi'));
  assert.ok(names.length >= 25, `${names.length} sons`);
  for (const n of names) SFX[n](X, 0, 1, { pitch: 1.1 });
});

// ---------- vista ----------
function viewCtx(extra = [], stubs = {}) {
  const html = read('index.html');
  const all = [...html.matchAll(/<script src="([^"]+)"><\/script>/g)].map(m => m[1]);
  const views = all.filter(f => /src\/(v2|v3|v4|v5)\/(?!kairos|debris)|fighters\/(ragdoll|view|draw[a-z-]*)\.js/.test(f));
  const ctx = vm.createContext({ console: { log() {}, error: console.error, warn() {} }, location: { search: '' }, URLSearchParams,
    Particles: { spawn() {}, burst() {} }, PT: {}, Decals: new Proxy({}, { get: () => () => {} }), ...stubs });
  for (const f of [...simFiles(), ...views, ...extra]) new vm.Script(read(f), { filename: path.join(root, f) }).runInContext(ctx);
  const K = new vm.Script(`({ buildRoster, CHARS, createMatch, stepMatch, createAI, aiInput, makeFighterView, startMove, PX, IN, drawFighter, drawShadow,
    PROJ, CINE, wqiDrawArena: typeof wqiDrawArena === 'function' ? wqiDrawArena : null })`, { filename: 'weiqi-view-api.js' }).runInContext(ctx);
  K.buildRoster();
  return K;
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
const clothLen = p => { let L = 0; for (let i = 1; i < p.points.length; i++) L += Math.hypot(p.points[i][0] - p.points[i - 1][0], p.points[i][1] - p.points[i - 1][1]); return L; };

test('vista 5.0: partida inteira contra a IA com esqueleto e panos finitos; abas e manga nunca esticam além de 1,15×', () => {
  const K = viewCtx(), ctx = mockCtx();
  const M = K.createMatch({ p1: 'weiqi', p2: 'weiqi', seed: 8 });
  const views = M.fighters.map((F, i) => K.makeFighterView(F, i));
  const ai = [K.createAI(0, 'aggressive', 3, 8), K.createAI(1, 'chaotic', 4, 8)];
  let worst = 0, lying = 0, standing = 0;
  for (let f = 0; f < 60 * 70 && M.phase !== 'matchEnd'; f++) {
    K.stepMatch(M, [K.aiInput(ai[0], M), K.aiInput(ai[1], M)]);
    for (let i = 0; i < 2; i++) {
      const v = views[i]; v.step(M.fighters[i], M.hitstop > 0);
      if (f % 5) continue;
      const S = v.skel ? v.skel(0.5) : v.S;
      K.drawFighter(ctx, v, S, { M, time: f / 60, frame: f, alpha: 0.5 });
      for (const j of ['hip', 'neck', 'head', 'hF', 'hB', 'fF', 'fB']) assert.ok(Number.isFinite(v.S[j][0]) && Number.isFinite(v.S[j][1]), `${j}`);
      const ex = v.extra, Fi = M.fighters[i];
      // as abas nunca passam do piso; deitado, a aba cai ao longo do corpo (não fica em pé como tábua)
      for (const p of ex.robe) if (p.ready) {
        for (const r of p.rows) assert.ok(r.left[1] <= 0.5 && r.right[1] <= 0.5, `aba abaixo do piso em ${Fi.st}: ${r.left[1].toFixed(1)}, ${r.right[1].toFixed(1)}`);
        if (Fi.st === 'koDown' || (Fi.st === 'down' && Fi.sf > 6)) {
          lying++;
          const a = p.points[0], b = p.points.at(-1);
          if (Math.abs(b[1] - a[1]) > Math.abs(b[0] - a[0]) * 0.8) standing++;
        }
      }
      for (const p of [...ex.robe, ex.sleeve]) if (p.ready) {
        const rest = p.segments.reduce((a, b) => a + b, 0) * v.S.R.s * (v.S.k || 1);
        worst = Math.max(worst, clothLen(p) / rest);
      }
    }
    if (f % 5 === 0 && K.wqiDrawArena) K.wqiDrawArena(ctx, M);
  }
  assert.ok(worst <= 1.15, `pano esticou ${worst.toFixed(3)}×`);
  assert.ok(lying > 0, 'a partida passou por um Qiu deitado');
  assert.ok(standing <= lying * 0.1, `aba em pé no chão em ${standing} de ${lying} amostras`);
});

test('HUD: o rótulo segue as pedras e as saídas do rival; o desenho roda nos dois lados', () => {
  const K = viewCtx(), ctx = mockCtx(), look = K.CHARS.weiqi.look;
  const M = K.createMatch({ p1: 'weiqi', p2: 'tide', seed: 2, skipIntro: true }), [A, B] = M.fighters;
  const state = () => look.hudLabel(M, A, B).state;
  assert.equal(state(), 'vazio');
  A.wqiStones = [{ id: 1, x: -50, life: 200, contest: 3 }];
  assert.equal(state(), 'uma');
  A.wqiStones.push({ id: 2, x: 30, life: 60, contest: 0 }); B.x = 300;
  assert.equal(state(), 'par');
  B.x = 0;
  assert.equal(state(), 'cerco');
  A.mv = 'SD~C';
  assert.equal(state(), 'pulso');
  for (const side of [0, 1]) look.hudDraw(ctx, M, A, { x: 100, y: 600, w: 300, h: 16, K: 1, side });
});

test('efeitos: todos os golpes, a mecânica e o supremo desenham sem valor inválido; usa os eventos e a cena', () => {
  const FXD = {}, FXP = { moves: {}, hitTypes: {}, events: {} }, spawned = [];
  const nop = new Proxy(function () {}, { get: (o, k) => (k === 'list' ? [] : nop), apply: () => undefined });
  const Effects = { list: [], time: 0, spawn(t, o = {}) { const e = Object.assign({ type: t, t0: Effects.time, life: (FXD[t] && FXD[t].life) || 0.5, seed: 1 }, o); spawned.push(e); Effects.list.push(e); return e; } };
  const stubs = { FXD, FXP, MVFX_SFX: {}, ELEMENT_SFX: {}, PROJ_SFX: {}, Supreme: { extra: {} }, Sound: { sfx() {} }, Music: nop, Camera: nop,
    ScreenFX: nop, Kairos: nop, PT: nop, Particles: nop, fxPos: (e, env) => (e.follow ? e.follow(env) : e.p), Effects, rng: s => { let a = s || 1; return () => ((a = (a * 16807) % 2147483647) / 2147483647); } };
  const K = viewCtx(['src/fx/weiqi.js', 'src/fx/weiqi-combo.js', 'src/fx/weiqi-cine.js', 'src/fx/weiqi-extra.js'], stubs);
  const ctx = mockCtx(), M = K.createMatch({ p1: 'weiqi', p2: 'tide', seed: 3, skipIntro: true }), [A, B] = M.fighters;
  const G = { M, views: [], frame: 0 };
  K.CHARS.weiqi.look.drawBack.constructor('G', 'globalThis.G = G')(G);
  const views = G.views = M.fighters.map((F, i) => K.makeFighterView(F, i));
  const used = { mv: new Set(), ev: new Set(), fxd: new Set(), cine: new Set() };
  // o cenário do supremo (tabuleiro, pedras grandes, onda) depende do quadro da cinemática: fica vivo e é redesenhado
  // a cada quadro na idade real, como no Effects do jogo; os outros efeitos são amostrados em três idades
  const live = [], board = { drawn: 0, maxF: -1 };
  const drawAll = () => {
    const env = { M, alpha: 0.5, time: M.frame / 60, frame: M.frame };
    for (const e of spawned.splice(0)) {
      const d = FXD[e.type];
      if (!d) continue;
      used.fxd.add(e.type);
      if (/^wqiX/.test(e.type)) { live.push(e); continue; }
      for (const age of [0, e.life * 0.4, e.life * 0.9]) { if (d.step) d.step(e, age, env); if (d.draw) d.draw(ctx, e, age, env); }
    }
    for (let i = live.length - 1; i >= 0; i--) {
      const e = live[i], age = Effects.time - (e.t0 || 0);
      if (age > e.life) { live.splice(i, 1); continue; }
      if (e.type === 'wqiXBoard' && M.cine) { board.drawn++; board.maxF = Math.max(board.maxF, M.cine.f); }
      FXD[e.type].draw(ctx, e, age, env);
    }
    K.wqiDrawArena(ctx, M);
  };
  const tick = (a = 0, b = 0) => {
    K.stepMatch(M, [a, b]); G.frame++; Effects.time += 1 / 60;
    for (let i = 0; i < 2; i++) views[i].step(M.fighters[i], M.hitstop > 0);
    for (const e of M.events) {
      const F = M.fighters[e.slot];
      if (e.type === 'mvfx' && FXP.moves[e.name]) { used.mv.add(e.name); FXP.moves[e.name](F, views[e.slot]); }
      if (e.type === 'jump' && FXP.moves['jump.weiqi'] && F.char === 'weiqi') FXP.moves['jump.weiqi'](F, views[e.slot], e);
      if (e.type === 'hit' && FXP.hitTypes[e.fx]) for (const big of [0, 1, 2]) FXP.hitTypes[e.fx](e.px || 0, e.py || -100, e.dir || 1, big, e.dmg || 40);
      if (FXP.events[e.type]) { used.ev.add(e.type); FXP.events[e.type](e, G); }
      if (e.type === 'cinefx' && stubs.Supreme.extra[e.name]) { used.cine.add(e.name); const D = M.fighters[1 - e.slot]; stubs.Supreme.extra[e.name](e, G, F, D, views[e.slot], views[1 - e.slot]); }
    }
    for (const P of M.projectiles || []) if (K.PROJ[P.type] && K.PROJ[P.type].draw) K.PROJ[P.type].draw(ctx, P, P.x, P.y, G);
    drawAll();
  };
  for (const id of Object.keys(K.CHARS.weiqi.moves)) {
    A.x = -90; B.x = 90; A.y = 0; B.y = 0; A.vx = A.vy = B.vx = B.vy = 0; A.face = 1; B.face = -1; A.hp = B.hp = 900; A.meter = 100;
    for (let i = 0; i < 30 && !(A.st === 'idle' && B.st === 'idle'); i++) tick();
    if (K.CHARS.weiqi.moves[id].air) { A.y = -200; A.st = 'air'; }
    if (id === 'X') { A.x = -45; B.x = 45; }
    K.startMove(M, A, id, 0);
    for (let i = 0; i < (id === 'X' ? 420 : 90); i++) tick();
  }
  // a mecânica completa: par, aviso, pulso, retirada e o segundo pulo
  A.x = -120; B.x = 120; A.face = 1; B.face = -1;
  tick(K.IN.SPECIAL); for (let i = 0; i < 30; i++) tick();
  tick(K.IN.SPECIAL | K.IN.RIGHT); for (let i = 0; i < 40; i++) tick();
  A.x = -120; B.x = 120;
  tick(K.IN.SPECIAL | K.IN.DOWN); for (let i = 0; i < 40; i++) tick();
  tick(K.IN.UP); for (let i = 0; i < 12; i++) tick(); tick(K.IN.UP); for (let i = 0; i < 50; i++) tick();
  for (const t of Object.keys(FXD)) if (!used.fxd.has(t)) spawned.push({ type: t, life: FXD[t].life || 0.5, t0: 0, p: [0, -100], x: 0, y: -100, min: -100, max: 100, slot: 0, pts: [[0, -100], [20, -90]], stones: [], cx: 0, side: 1, a: [0, -100], b: 200, text: 'X', view: views[0], limb: 'hF' });
  drawAll();
  assert.ok(used.mv.size >= 5, `mvfx usados: ${[...used.mv].join(', ')}`);
  assert.ok(used.cine.size >= 5, `cinemática: ${[...used.cine].join(', ')}`);
  for (const n of ['wqiPlaced', 'wqiAim', 'wqiPulse', 'wqiBoardAnchor']) assert.ok(used.ev.has(n), `evento ${n}`);
  // o tabuleiro subiu (grade pronta no quadro 29) e foi desenhado até o silêncio e a queda da última pedra
  assert.ok(board.drawn > 60, `tabuleiro desenhado em ${board.drawn} quadros`);
  assert.ok(board.maxF >= 129, `último quadro do tabuleiro: ${board.maxF}`);
});
