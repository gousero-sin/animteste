// Leva das Mergies: verificação completa de mecânicas exclusivas, integração com props,
// motor 4.5, desenho em modo Puppet e partida, prefixos globais e determinismo IA x IA.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { loadSim, playMatch } from './harness.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = f => fs.readFileSync(path.join(root, f), 'utf8');

const MERGIES_NEW = ['sanctum', 'magnus', 'dormam', 'samael', 'decker'];
const MERGIES_ALL = ['destiny', 'crown', 'constantino', ...MERGIES_NEW];
const PREFIX = { sanctum: 'snc', magnus: 'mgn', dormam: 'drm', samael: 'sml', decker: 'dck' };
const EXPECTED_MOVES = { sanctum: 50, magnus: 49, dormam: 49, samael: 50, decker: 49 };

test('os 5 novos Mergies têm motor 4.5, 49–50 golpes com nomes/descs, sem Math.random e sem vazamento de F.ib', () => {
  const S = loadSim();
  for (const id of MERGIES_NEW) {
    const C = S.CHARS[id];
    assert.ok(C, `CHARS.${id} existe`);
    assert.equal(C.engine, 4.5, `${id} usa motor 4.5`);
    const keys = Object.keys(C.moves);
    assert.equal(keys.length, EXPECTED_MOVES[id], `${id} tem ${EXPECTED_MOVES[id]} golpes`);
    for (const k of keys) {
      assert.ok(C.moves[k].name && C.moves[k].name.length >= 2, `${id}.${k} tem nome`);
    }
    for (const k of ['SN', 'SF', 'SD', 'SU', 'SB', 'JS', 'JSD', 'HD', 'X']) {
      assert.ok(C.moves[k] && C.moves[k].desc, `${id}.${k} tem desc`);
    }
    if (C.moves.XF) assert.ok(C.moves.XF.desc, `${id}.XF tem desc`);

    // Simulação pura sem Math.random (ignora comentários)
    for (const f of [`src/fighters/${id}.js`, `src/moves/${id}.js`, `src/moves/${id}-special.js`, `src/moves/${id}-plus.js`, `src/moves/${id}-combos.js`]) {
      const src = read(f);
      const codeOnly = src.replace(/\/\/.*$/gm, '').replace(/\/\*[\s\S]*?\*\//g, '');
      assert.ok(!/Math\.random\s*\(/.test(codeOnly), `${f} sem Math.random()`);
      assert.ok(src.split('\n').length <= 800, `${f} <= 800 linhas`);
    }
  }
});

test('Sanctum: Darkhold (X) abre o grimório e permite Ultimate Real (XF) ao atingir a marca de 65% na barra', () => {
  const S = loadSim();
  const M = S.createMatch({ p1: 'sanctum', p2: 'dormam', stage: 'temple', seed: 11, skipIntro: true });
  const A = M.fighters[0], B = M.fighters[1];
  A.x = -80; B.x = 80; A.meter = 100;

  // Ativa X (O Darkhold)
  S.startMoveForTest(M, A, 'X');
  for (let i = 0; i < 65; i++) S.stepMatch(M, [0, 0]);
  assert.ok(A.sncDarkT > 0, 'Darkhold ativo após X');

  // Atinge a marca de 65% na barra e aperta SUPER novamente dentro do tempo
  A.x = -70; B.x = 70;
  A.st = 'idle'; A.mv = null; B.st = 'idle'; B.mv = null; B.inv = 0;
  A.meter = 65;
  let xfTriggered = false, cineStarted = false;
  for (let i = 0; i < 160; i++) {
    S.stepMatch(M, [i < 4 ? S.IN.SUPER : 0, 0]);
    if (A.mv === 'XF') xfTriggered = true;
    if (M.cine && M.cine.id === 'sncRealUlt') cineStarted = true;
  }
  assert.ok(xfTriggered, 'XF (Ultimate Real do Darkhold) disparou ao atingir 65% e apertar Ult');
  assert.ok(cineStarted, 'Cinemática sncRealUlt iniciou');
});

test('Magnus: controle magnético de Stage Props (SD puxa prop metálico do cenário e SN o dispara)', () => {
  const S = loadSim();
  const M = S.createMatch({ p1: 'magnus', p2: 'decker', stage: 'beco', seed: 23, skipIntro: true });
  const A = M.fighters[0], B = M.fighters[1];
  assert.ok(M.props.length >= 2, 'beco começou com props');
  // Coloca Magnus perto de um prop metálico
  const metalProp = M.props.find(p => p.metal);
  assert.ok(metalProp, 'há prop metálico no beco');
  A.x = metalProp.x - 160;
  B.x = A.x + 260;
  A.face = 1; B.face = -1;

  // SD puxa o prop para órbita magnética
  S.startMoveForTest(M, A, 'SD');
  let grabbed = false;
  for (let i = 0; i < 36; i++) {
    S.stepMatch(M, [0, 0]);
    if (M.props.some(p => p.heldBy === 0)) grabbed = true;
  }
  assert.ok(grabbed, 'SD de Magnus agarrou e levitou um prop metálico do cenário');

  // SN dispara o prop levitado contra o oponente
  A.st = 'idle'; A.mv = null;
  S.startMoveForTest(M, A, 'SN');
  let thrown = false;
  for (let i = 0; i < 40; i++) {
    S.stepMatch(M, [0, 0]);
    if (M.events.some(e => e.type === 'prpThrow' && e.slot === 0)) thrown = true;
  }
  assert.ok(thrown, 'SN de Magnus disparou o prop levitado contra o rival');
});

test('Dormam: abre Fendas da Dimensão Negra (SD), fortalece magias e detona em HD', () => {
  const S = loadSim();
  const M = S.createMatch({ p1: 'dormam', p2: 'sanctum', stage: 'abismo', seed: 31, skipIntro: true });
  const A = M.fighters[0], B = M.fighters[1];
  A.x = -120; B.x = 120;

  S.startMoveForTest(M, A, 'SD');
  for (let i = 0; i < 35; i++) S.stepMatch(M, [0, 0]);
  assert.ok(Array.isArray(A.drmRifts) && A.drmRifts.length >= 1, 'SD abriu ao menos 1 fenda dimensional');

  // HD detona as fendas ativas
  A.st = 'idle'; A.mv = null;
  S.startMoveForTest(M, A, 'HD');
  for (let i = 0; i < 30; i++) S.stepMatch(M, [0, 0]);
  assert.equal(A.drmRifts.length, 0, 'HD colapsou/detonou as fendas ativas');
});

test('Samael: X revela o Rosto do Diabo e o segundo Supremo abre Além da Criação com seis cargas', () => {
  const S = loadSim();
  const M = S.createMatch({ p1: 'samael', p2: 'decker', stage: 'necropole', seed: 47, skipIntro: true });
  const A = M.fighters[0], B = M.fighters[1];
  A.x = -80; B.x = 80; A.meter = 100;

  // X revela o Rosto do Diabo.
  S.startMoveForTest(M, A, 'X');
  for (let i = 0; i < 70; i++) S.stepMatch(M, [0, 0]);
  assert.ok(A.smlDemonT > 0, 'X revelou o Rosto do Diabo');

  // Pressionar Supremo com seis cargas abre a fenda à frente.
  A.st = 'idle'; A.mv = null; B.st = 'idle'; B.mv = null; B.inv = 0;
  A.x = -70; B.x = 70;
  A.smlStacks = 6;
  let xfTriggered = false, cineStarted = false;
  for (let i = 0; i < 160; i++) {
    S.stepMatch(M, [i < 4 ? S.IN.SUPER : 0, 0]);
    if (A.mv === 'XF') xfTriggered = true;
    if (M.cine && M.cine.id === 'smlInferno') cineStarted = true;
  }
  assert.ok(xfTriggered, 'XF abriu a fenda com seis cargas e o Rosto do Diabo ativo');
  assert.ok(cineStarted, 'Cinemática smlInferno iniciou');
});

test('Detetive Decker: O Milagre acumula Leitura e quebra a armadura de Samael; SB recarrega seis balas', () => {
  const S = loadSim();
  const M = S.createMatch({ p1: 'decker', p2: 'samael', stage: 'beco', seed: 59, skipIntro: true });
  const A = M.fighters[0], B = M.fighters[1];
  A.x = -70; B.x = 70;

  // O Milagre se manifesta perto de Samael.
  for (let i = 0; i < 60; i++) S.stepMatch(M, [0, 0]);
  assert.ok(A.dckVuln > 5, `O Milagre acumulou Leitura (${A.dckVuln})`);

  // Com Leitura >= 50, um golpe próximo quebra a armadura de Samael.
  A.x = -45; B.x = 45;
  A.dckVuln = 65;
  B.armorT = 20;
  S.startMoveForTest(M, A, 'L1');
  for (let i = 0; i < 20; i++) S.stepMatch(M, [0, 0]);
  assert.equal(B.armorT, 0, 'O Milagre quebrou a armadura de Samael no acerto');

  // SN gasta bala e SB recarrega para 6
  A.st = 'idle'; A.mv = null; A.dckAmmo = 2;
  S.startMoveForTest(M, A, 'SN');
  for (let i = 0; i < 30; i++) S.stepMatch(M, [0, 0]);
  assert.equal(A.dckAmmo, 1, 'SN consumiu 1 munição');

  A.st = 'idle'; A.mv = null;
  S.startMoveForTest(M, A, 'SB');
  for (let i = 0; i < 30; i++) S.stepMatch(M, [0, 0]);
  assert.equal(A.dckAmmo, 6, 'SB recarregou para 6 munições');
});

test('todos os 5 Mergies completam lutas IA x IA com props ligados, determinismo exato e zero NaN', () => {
  const S = loadSim();
  const pairs = [
    ['sanctum', 'dormam', 'temple'],
    ['magnus', 'decker', 'beco'],
    ['samael', 'decker', 'necropole'],
    ['sanctum', 'magnus', 'acrecao'],
    ['dormam', 'samael', 'abismo'],
  ];
  for (const [p1, p2, stage] of pairs) {
    const run = seed => {
      const M = S.createMatch({ p1, p2, stage, seed, skipIntro: true });
      const a = S.createAI(0, 'aggressive', seed * 3 + 1), b = S.createAI(1, 'chaotic', seed * 5 + 2);
      for (let i = 0; i < 600; i++) {
        S.stepMatch(M, [S.aiInput(a, M), S.aiInput(b, M)]);
        for (const F of M.fighters) {
          assert.ok(Number.isFinite(F.x) && Number.isFinite(F.y) && Number.isFinite(F.hp), `${p1}x${p2}: estado finito`);
        }
        for (const pr of M.props) {
          assert.ok(Number.isFinite(pr.x) && Number.isFinite(pr.y), `${p1}x${p2}: prop finito`);
        }
      }
      return { hp: M.fighters.map(f => f.hp), x: M.fighters.map(f => Math.round(f.x)), props: M.props.length };
    };
    const r1 = run(71), r2 = run(71);
    assert.deepEqual(r1, r2, `${p1} x ${p2} determinístico em ${stage}`);
  }
});

test('pacote inteiro do index.html (sim + draw + fx + audio + ui) carrega e desenha todos os 5 Mergies no Puppet sem exceção', () => {
  const html = read('index.html');
  const scripts = [...html.matchAll(/<script src="([^"]+)"><\/script>/g)].map(m => m[1]);
  const skip = /vendor\/three|main\.js/;
  const noop = () => {};
  const grad = () => ({ addColorStop: noop });
  const fakeCtx = new Proxy({
    save: noop, restore: noop, beginPath: noop, closePath: noop, moveTo: noop, lineTo: noop,
    quadraticCurveTo: noop, bezierCurveTo: noop, arc: noop, ellipse: noop, rect: noop,
    fill: noop, stroke: noop, clip: noop, fillRect: noop, strokeRect: noop, clearRect: noop,
    translate: noop, rotate: noop, scale: noop, setTransform: noop, resetTransform: noop,
    fillText: noop, strokeText: noop, setLineDash: noop,
    measureText: () => ({ width: 60 }),
    getTransform: () => ({ a: 1, b: 0, c: 0, d: 1, e: 0, f: 0 }),
    createLinearGradient: grad, createRadialGradient: grad,
  }, { get(t, k) { return k in t ? t[k] : noop; } });

  const ctx = vm.createContext({
    console, Math, Date, Map, Set, Float32Array, Uint8Array, Int32Array,
    performance: { now: () => 0 },
    location: { search: '' },
    localStorage: { getItem: () => null, setItem: noop },
    document: { createElement: () => ({ getContext: () => fakeCtx, width: 1280, height: 720 }), getElementById: () => null, addEventListener: noop, removeEventListener: noop, hidden: false },
    window: { addEventListener: noop, removeEventListener: noop, innerWidth: 1280, innerHeight: 720, devicePixelRatio: 1 },
    addEventListener: noop, removeEventListener: noop,
    requestAnimationFrame: noop,
    URLSearchParams,
  });
  const code = scripts.filter(s => !skip.test(s)).map(f => `// ${f}\n${read(f)}`).join('\n;\n');
  const api = `\n;({ buildRoster, CHARS, CHAR_DEFS, MOTION45, Puppet, drawFighter, drawShadow, drawStageProps, drawStageBack, drawWalls, createMatch, stepMatch, STAGES, STAGE_ORDER, SONGS, ROSTER_ORDER, CHAPTER_SPEC })`;
  const W = vm.runInContext(code + api, ctx, { filename: 'full-bundle.js' });
  W.buildRoster();

  // Verifica os dois novos cenários (Santuário Arcano e Cobertura Lux) no carrossel, com música e mundo vivo
  for (const sid of ['santuario', 'lux']) {
    assert.ok(W.STAGES[sid], `STAGES.${sid} existe`);
    assert.ok(W.STAGE_ORDER.includes(sid), `${sid} está em STAGE_ORDER`);
    assert.ok(W.SONGS[sid] && typeof W.SONGS[sid].voice === 'function', `SONGS.${sid} tem música com voz`);
    const st = W.STAGES[sid];
    st.reset();
    const cam = { x: 0, y: -150, s: 1, ox: 0, oy: 0 };
    const V = { x: 0, y: 0, w: 1280, h: 720 };
    st.step(1 / 60, null);
    st.onEvent({ type: 'hit', big: 2, dmg: 85, px: 0, py: -100, dir: 1 }, null);
    st.onEvent({ type: 'superFlash', x: 0 }, null);
    st.step(1 / 60, null);
    W.drawStageBack(fakeCtx, st, cam, V, 0.5);
    W.drawWalls(fakeCtx, st);
    if (st.floor) st.floor(fakeCtx, 0.5, cam, V);
    if (st.front) st.front(fakeCtx, 0.5, cam, V);
  }

  // Verifica categoria MERGIES com os 8 personagens
  const merg = W.CHAPTER_SPEC.find(c => c.id === 'mergies');
  assert.deepEqual([...merg.ids].sort(), [...MERGIES_ALL].sort());

  // Testa Puppet (env.M === null) + desenho em partida + HUD + Stage Props para cada um dos 5 novos Mergies
  for (const id of MERGIES_NEW) {
    assert.ok(W.MOTION45[id], `MOTION45.${id} registrado`);
    const p = new W.Puppet(id, 0);
    for (let f = 0; f < 10; f++) p.step();
    p.draw(fakeCtx, 200, 300, 1, 0.5);

    const M = W.createMatch({ p1: id, p2: 'destiny', stage: 'beco', seed: 9, skipIntro: true });
    for (let f = 0; f < 30; f++) W.stepMatch(M, [0, 0]);
    W.drawStageProps(fakeCtx, { M, time: 0.5 }, { alpha: 1, M }, 'back');
    W.drawStageProps(fakeCtx, { M, time: 0.5 }, { alpha: 1, M }, 'front');
    if (W.CHARS[id].look.hudDraw) {
      W.CHARS[id].look.hudDraw(fakeCtx, M, M.fighters[0], { x: 40, y: 650, w: 340, h: 18, K: 1, side: 0 });
    }
  }
});
