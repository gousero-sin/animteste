// The Ocean Dawn — integração: os cinco lutadores novos (alga, koi, crab, ipu, levi), a hex refeita no motor 4.5 e os
// três cenários com regra de palco (conves, recife, quebramar) ligados ao jogo (docs/plano-ocean-dawn.md §7.6).
// Confere elenco e cenário de casa, motor 4.5, 49 golpes e perfil de movimento, nomes globais sem repetição, os três
// cenários no carrossel com música e regra, as quinze lutas cruzadas entre os seis (terminam e são determinísticas),
// uma luta de cada um em cada cenário novo com a regra ligada (o mundo do cenário reage sem exceção nem valor não
// finito), a IA dos níveis 6 a 9 lendo a regra, e a impressão digital dupla do Palco Vivo.
import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { loadSim, simFiles, playMatch } from './harness.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = f => fs.readFileSync(path.join(root, f), 'utf8');
// a levi (Tiamara) saiu daqui em 22/12/2026: refeita no 5.0 + 3DMatrix, com testes próprios (tests/levi*.test.mjs)
const NEW = ['alga', 'koi', 'crab', 'ipu'];
const SIX = [...NEW, 'hex'];
// a hex foi refeita de novo na versão final, com o prefixo fcx
const PREFIX = { alga: 'alg', koi: 'koi', crab: 'crb', ipu: 'ipu', hex: 'fcx' };
const HOME = { alga: 'recife', koi: 'quebramar', crab: 'recife', ipu: 'quebramar' };
const STAGE_RULE = { conves: 'pvvList', recife: 'pvvTide', quebramar: 'pvvBreak' };
const FULL_SET = ['L1', 'L2', 'H', 'HF', 'HU', 'K', 'KD', 'SN', 'SF', 'SD', 'SU', 'JL', 'JK', 'JH', 'X',
  'LF', 'LU', 'LD', 'LB', 'HD', 'HB', 'KF', 'KU', 'KB', 'SB', 'JLD', 'JHD', 'JKD', 'JSD', 'JS', 'LC',
  'LF2', 'LD2', 'LU2', 'LB2', 'K2', 'KF2', 'KD2', 'KU2', 'KB2', 'LCF', 'LCD', 'LCU', 'LCB', 'KC', 'KCF', 'KCD', 'KCU', 'KCB'];
const PAIRS = [];
for (let i = 0; i < SIX.length; i++) for (let j = i + 1; j < SIX.length; j++) PAIRS.push([SIX[i], SIX[j]]);

const INDEX = [...read('index.html').matchAll(/<script src="([^"]+)"><\/script>/g)].map(m => m[1]);
// dono de um arquivo: um dos seis, ou 'antigo'
const ownerOf = f => SIX.find(id => new RegExp(`^src/(fighters|moves|fx|audio)/(draw-|sfx-)?${id}(-[a-z0-9]+)?\\.js$`).test(f)) || 'antigo';

const S = loadSim();

// ---------------------------------------------------------------- elenco e seleção
test('os cinco estão juntos em ROSTER_ORDER, seguidos da Crisol e das Mergies, a hex com os arcanos, e cada um tem o cenário de casa da §4.2', () => {
  const R = vm.runInNewContext(`${read('src/ui/menus.js')}\n;${read('src/ui/select.js')}\n;({ ROSTER_ORDER, HOME_STAGE })`,
    { SCREENS: {}, Display: { W: 390, H: 844, portrait: true } });
  const CRUCIBLE = ['pirra', 'vitra', 'merc', 'kane', 'pavio'];
  // versão final: as cinco Mergies vêm logo depois da Crisol. Os lutadores seguintes entraram no fim da lista
  const o = R.ROSTER_ORDER.indexOf('alga');
  assert.deepEqual([...R.ROSTER_ORDER.slice(o, o + 15)], [...NEW, 'levi', ...CRUCIBLE, 'sanctum', 'magnus', 'dormam', 'samael', 'decker']);
  // a hex foi refeita no lugar dela, entre o Mestre do Relógio e o Mestre dos Portais (os quatro monges feiticeiros, que
  // entraram antes, só empurraram o número do cartão)
  const h = R.ROSTER_ORDER.indexOf('hex');
  assert.deepEqual([...R.ROSTER_ORDER.slice(h - 1, h + 2)], ['chrono', 'hex', 'gate'], 'a hex no lugar dela');
  assert.equal(new Set(R.ROSTER_ORDER).size, R.ROSTER_ORDER.length, 'id repetido no elenco');
  for (const id of R.ROSTER_ORDER) assert.ok(S.CHARS[id], `${id} está no elenco mas não existe`);
  for (const id of NEW) assert.equal(R.HOME_STAGE[id], HOME[id], `cenário de casa de ${id}`);
});

test('os seis ganham o selo 4.5 na seleção (engine 4.5 e a regra do selo em select.js)', () => {
  const src = read('src/ui/select.js');
  assert.match(src, /C\.engine === 4\.5 \? '#6fd3ff'/);
  for (const id of SIX) assert.equal(S.CHARS[id].engine, 4.5, `${id}: engine`);
});

// ---------------------------------------------------------------- identidade
function motionContext() {
  const files = [...simFiles(), 'src/v4/v45-motion.js', ...SIX.map(id => `src/fighters/draw-${id}-motion.js`)];
  const code = files.map(f => `// ---- ${f}\n` + read(f)).join('\n;\n') + '\n;({ MOTION45, m45Profile })';
  const warn = [];
  const R = vm.runInContext(code, vm.createContext({ console: { ...console, warn: (...a) => warn.push(a.join(' ')) } }));
  return { ...R, warn };
}

test('os seis com engine 4.5, os 49 golpes com nome e perfil de movimento em MOTION45', () => {
  const { MOTION45, m45Profile, warn } = motionContext();
  for (const id of SIX) {
    const C = S.CHARS[id];
    for (const m of FULL_SET) {
      assert.ok(C.moves[m], `${id} sem ${m}`);
      assert.ok(C.moves[m].name, `${id}.${m} sem nome`);
    }
    for (const m of ['SN', 'SF', 'SD', 'SU', 'SB', 'HD', 'X']) assert.ok(C.moves[m].desc, `${id}.${m} sem desc`);
    assert.ok(MOTION45[id], `${id} sem perfil em MOTION45`);
    const P = m45Profile(id, 'H');
    for (const k of ['weight', 'snap', 'antic', 'over', 'follow', 'arc', 'squash', 'hold']) assert.ok(Number.isFinite(P[k]), `${id}: ${k}`);
  }
  assert.deepEqual(warn.filter(w => SIX.some(id => w.includes(id))), [], 'defineMotion avisou de chave desconhecida');
});

// ---------------------------------------------------------------- nomes globais
// chaves de primeiro nível de um objeto literal que começa no índice `at` (o '{'); pula textos e comentários
function literalKeys(src, at) {
  const keys = [];
  let depth = 0, i = at, expectKey = false;
  while (i < src.length) {
    const c = src[i], n = src[i + 1];
    if (c === '/' && n === '/') { i = src.indexOf('\n', i); if (i < 0) break; continue; }
    if (c === '/' && n === '*') { i = src.indexOf('*/', i) + 2; continue; }
    if (depth === 1 && expectKey && /\s/.test(c)) { i++; continue; }
    if (depth === 1 && expectKey) {
      expectKey = false;
      const m = /^(?:async\s+|get\s+|set\s+)?(?:(['"])([^'"]+)\1|([A-Za-z_$][\w$]*))\s*(?=[:(,}])/.exec(src.slice(i, i + 200));
      if (m) { keys.push(m[2] || m[3]); i += m[0].length; continue; }
    }
    if (c === '"' || c === "'") { let j = i + 1; while (src[j] !== c) j += src[j] === '\\' ? 2 : 1; i = j + 1; continue; }
    if (c === '`') { let j = i + 1, d = 0; while (j < src.length && !(src[j] === '`' && d === 0)) { if (src[j] === '\\') j++; else if (src[j] === '$' && src[j + 1] === '{') { d++; j++; } else if (src[j] === '}' && d) d--; j++; } i = j + 1; continue; }
    if (c === '{' || c === '[' || c === '(') { depth++; i++; if (depth === 1) expectKey = true; continue; }
    if (c === '}' || c === ']' || c === ')') { depth--; i++; if (depth === 0) break; continue; }
    if (depth === 1 && c === ',') { expectKey = true; i++; continue; }
    i++;
  }
  return keys;
}

const REGISTRIES = ['GENERIC_ANIMS', 'SFX', 'PROJ_SFX', 'MVFX_SFX', 'ELEMENT_SFX', 'FXP.hitTypes', 'FXP.moves', 'FXP.events',
  'Supreme.extra', 'PROJ', 'CINE', 'AI_PLUS', 'AI_DATA', 'FXD', 'POSES', 'IMPACTS', 'SONGS', 'STAGES'];
function scanNames() {
  const names = {}; // registro -> chave -> [{ dono, arquivo }]
  const add = (reg, key, owner, f) => { ((names[reg] ||= {})[key] ||= []).push({ owner, f }); };
  for (const f of INDEX) {
    if (!f.startsWith('src/')) continue;
    const src = read(f), owner = ownerOf(f);
    for (const reg of REGISTRIES) {
      const esc = reg.replace('.', '\\.');
      for (const m of src.matchAll(new RegExp(`Object\\.assign\\(${esc}, \\{`, 'g'))) for (const k of literalKeys(src, m.index + m[0].length - 1)) add(reg, k, owner, f);
      for (const m of src.matchAll(new RegExp(`^\\s*${esc}\\.([A-Za-z_$][\\w$]*)\\s*=[^=]`, 'gm'))) add(reg, m[1], owner, f);
      for (const m of src.matchAll(new RegExp(`^\\s*${esc}\\[['"]([^'"]+)['"]\\]\\s*=[^=]`, 'gm'))) add(reg, m[1], owner, f);
    }
    for (const m of src.matchAll(/defineKind\(\s*['"]([^'"]+)['"]/g)) add('Kairos.defineKind', m[1], owner, f);
    for (const m of src.matchAll(/defineMotion\(\s*['"]([^'"]+)['"]/g)) add('defineMotion', m[1], owner, f);
    for (const m of src.matchAll(/^(?:const|let|var|function|class)\s+([A-Za-z_$][\w$]*)/gm)) add('topo', m[1], owner, f);
  }
  return names;
}

test('nenhum nome global repetido entre os seis nem com o elenco (poses, PROJ, CINE, GENERIC_ANIMS, SFX, efeitos, eventos)', () => {
  const names = scanNames();
  const clash = [];
  for (const reg in names) for (const key in names[reg]) {
    const list = names[reg][key], owners = new Set(list.map(x => x.owner));
    if (owners.size > 1 && list.some(x => x.owner !== 'antigo')) clash.push(`${reg}.${key}: ${list.map(x => x.f).join(', ')}`);
    if (reg === 'topo' && list.length > 1 && list.some(x => x.owner !== 'antigo')) clash.push(`topo ${key}: ${list.map(x => x.f).join(', ')}`);
  }
  assert.deepEqual([...new Set(clash)], []);
  for (const id of SIX) {
    for (const reg of ['FXP.events', 'SFX', 'CINE', 'Supreme.extra']) {
      const mine = Object.keys(names[reg] || {}).filter(k => names[reg][k].some(x => x.owner === id));
      assert.ok(mine.length > 0, `${id} não registrou nada em ${reg} (a varredura falhou?)`);
    }
  }
});

test('os nomes que os seis registram em PROJ, CINE, SFX e efeitos têm o prefixo de cada um', () => {
  const names = scanNames();
  const bad = [];
  for (const reg of ['GENERIC_ANIMS', 'PROJ', 'CINE', 'SFX', 'FXD', 'FXP.events', 'FXP.moves', 'FXP.hitTypes', 'Supreme.extra', 'Kairos.defineKind', 'PROJ_SFX', 'ELEMENT_SFX']) {
    for (const key in names[reg] || {}) for (const x of names[reg][key]) {
      if (x.owner === 'antigo') continue;
      const p = PREFIX[x.owner];
      if (!key.toLowerCase().startsWith(p) && !key.startsWith(x.owner) && !key.endsWith('.' + x.owner)) bad.push(`${reg}.${key} (${x.f})`);
    }
  }
  assert.deepEqual(bad, []);
});

// ---------------------------------------------------------------- cenários
const STAGE_STUB = `
  const ARENA = { half: 1000, wallPad: 34, maxSep: 960 };
  const ROUND_TIME = 99 * 60;
  const STAGE_RULES = {};
  function defineStageRule(def) { STAGE_RULES[def.id] = def; return def; }
  const SFX = {};
  const Kairos = new Proxy({}, { get: () => () => {} });
  const Sound = { sfx() {}, ready: false };
  const Debris = { kinds: { rock: { items: [] } } };`;
function stageContext() {
  const files = ['src/engine/math.js', 'src/engine/stage.js', 'src/audio/synth.js', 'src/audio/music.js', 'src/v4/phys.js',
    ...INDEX.filter(f => f.startsWith('src/scene/')), ...INDEX.filter(f => f.startsWith('src/rules/mare.js')),
    ...INDEX.filter(f => f.startsWith('src/stages/'))];
  const code = STAGE_STUB + files.map(f => `// ---- ${f}\n` + read(f)).join('\n;\n') +
    '\n;({ STAGES, STAGE_ORDER, SONGS, SFX, DT, W: { conves: ConvesWorld, recife: RecifeWorld, quebramar: QuebramarWorld } })';
  return vm.runInContext(code, vm.createContext({ console, Math }), { filename: 'ocean-stages-bundle.js' });
}
const ST = stageContext();

test('os três cenários estão no carrossel, com música própria com voz, sons e a regra de cada um', () => {
  // 13 antigos desde as Mergies (santuario e lux); os nascidos no Bastidor (F5 em diante: mercado, telhados) somam por cima
  const bastidor = ST.STAGE_ORDER.filter(id => ST.STAGES[id].bastidor);
  assert.equal(ST.STAGE_ORDER.length - bastidor.length, 13, `carrossel com ${ST.STAGE_ORDER.join(', ')}`);
  for (const id in STAGE_RULE) {
    assert.ok(ST.STAGE_ORDER.includes(id), `${id} fora do carrossel`);
    const st = ST.STAGES[id];
    for (const k of ['name', 'glyph', 'sky', 'ink', 'art', 'wall', 'floor', 'front', 'step', 'onEvent', 'reset']) assert.ok(st[k], `${id} sem ${k}`);
    assert.equal(st.rule, STAGE_RULE[id], `${id}: regra`);
    assert.equal(S.createMatch({ p1: 'monk', p2: 'tide', rule: st.rule }).ruleId, st.rule, `${id}: a regra ${st.rule} não existe na simulação`);
    const song = ST.SONGS[id];
    assert.ok(song && typeof song.voice === 'function' && song.bpm > 0, `${id} sem música própria com voz`);
  }
  assert.equal(ST.SONGS.conves.bpm, 72);
  assert.equal(ST.SONGS.recife.bpm, 96);
  assert.equal(ST.SONGS.quebramar.bpm, 132);
});

test('main.js passa a regra do cenário para createMatch (stageRuleOf), com a chave desligável', () => {
  const src = read('src/main.js');
  assert.match(src, /function stageRuleOf\(/);
  assert.match(src, /rule: stageRuleOf\(/);
});

// ---------------------------------------------------------------- lutas cruzadas
const NUM_FIELDS = ['x', 'y', 'vx', 'vy', 'hp', 'meter'];
function finiteFighters(M, tag) {
  for (const F of M.fighters) for (const k of NUM_FIELDS) if (F[k] !== undefined) assert.ok(Number.isFinite(F[k]), `${tag}: ${F.char}.${k} = ${F[k]}`);
}
function digest(r) {
  return JSON.stringify({ f: r.frames, w: r.winner, wins: r.wins, h: r.rounds, hp: r.M.fighters.map(F => Math.round(F.hp * 100)), c: r.counts });
}

test('as quinze lutas IA × IA entre os seis terminam, sem valor não finito, com determinismo', () => {
  PAIRS.forEach(([a, b], i) => {
    const opts = { p1: a, p2: b, s1: i % 2 ? 'defensive' : 'aggressive', s2: 'chaotic', l1: i % 3 ? 'normal' : 8, l2: 'normal', seed: 50 + i, onFrame: M => finiteFighters(M, `${a} x ${b}`) };
    const r1 = playMatch(S, opts), r2 = playMatch(S, opts);
    assert.equal(r1.M.phase, 'matchEnd', `${a} x ${b} não terminou em ${r1.frames} quadros`);
    assert.ok(r1.counts.hit > 20, `${a} x ${b}: quase nenhum golpe (${r1.counts.hit})`);
    assert.equal(digest(r1), digest(r2), `${a} x ${b}: a mesma semente deu outra luta`);
  });
});

// ---------------------------------------------------------------- lutas nos cenários novos, com a regra ligada
// Infinity é valor de "nunca" no relógio da onda do quebra-mar (QuebramarWorld.since/waveT): só ali é aceito
const SENTINEL_INF = /\.(since|waveT)$/;
function allFinite(v, at, seen = new Set()) {
  if (typeof v === 'number') { assert.ok(Number.isFinite(v) || (v === Infinity && SENTINEL_INF.test(at)), `valor não finito em ${at}: ${v}`); return; }
  if (!v || typeof v !== 'object' || seen.has(v)) return;
  seen.add(v);
  if (ArrayBuffer.isView(v)) { for (let i = 0; i < v.length; i++) assert.ok(Number.isFinite(v[i]), `valor não finito em ${at}[${i}]`); return; }
  for (const k of Object.keys(v)) if (typeof v[k] !== 'function') allFinite(v[k], `${at}.${k}`, seen);
}

test('cada um dos seis luta em cada cenário novo com a regra ligada: a regra age e o mundo reage sem exceção nem valor não finito', () => {
  const cam = { x: 0, y: -162, s: 2, ox: 0, oy: 0, rot: 0 };
  for (const stage in STAGE_RULE) {
    const st = ST.STAGES[stage];
    SIX.forEach((id, i) => {
      st.reset();
      const rival = ['tide', 'monk', 'storm'][i % 3];
      const M = S.createMatch({ p1: id, p2: rival, seed: 13 + i, rule: STAGE_RULE[stage] });
      assert.equal(M.ruleId, STAGE_RULE[stage]);
      const ia = [S.createAI(0, 'aggressive', 31 + i, 8), S.createAI(1, 'chaotic', 37 + i, 6)];
      const G = { M, views: [], cam, time: 0, frame: 0, acc: 0 };
      const types = new Set();
      let ruled = 0;
      for (let f = 0; f < 60 * 60 * 6 && M.phase !== 'matchEnd'; f++) {
        S.stepMatch(M, [S.aiInput(ia[0], M), S.aiInput(ia[1], M)]);
        if (M.ruleS && ((M.ruleS.t || 0) > 0 || (M.ruleS.level || 0) > 0)) ruled++;
        finiteFighters(M, `${id} em ${stage}`);
        G.time += ST.DT; G.frame++;
        st.step(ST.DT, G);
        for (const e of M.events) { types.add(e.type); st.onEvent(e, G); }
      }
      assert.equal(M.phase, 'matchEnd', `${id} em ${stage} não terminou`);
      assert.ok(types.has('hit') && types.has('koLand'), `${id} em ${stage}: a luta não passou pelos eventos de golpe e KO`);
      // a regra andou (relógio da regra ou nível da maré); a Maré só avisa a 0,25, que um round curto pode não alcançar
      assert.ok(ruled > 60 || [...types].some(t => t.startsWith('pvv')), `${id} em ${stage}: a regra não andou`);
      // o mundo do cenário guarda a partida (G.M); o estado dos lutadores já foi conferido acima (há NaN de propósito
      // como "sem valor" em campos de mecânica, como algDashPx)
      allFinite(ST.W[stage], `${stage} (${id})`, new Set([M, G]));
    });
  }
});

// ---------------------------------------------------------------- IA dos níveis 6 a 9
// Robô que cutuca de perto; a mesma CPU no nível 8 e no "nível 8 sem a leitura" (a tabela passada como objeto cai no
// nível 4 em cfg.level, e aiStageRule não roda). A leitura da Arrebentação faz a CPU defender ou pular a onda.
function waveHits(level) {
  let hit = 0, block = 0;
  ['monk', 'storm', 'tide', 'destiny'].forEach((id, i) => {
    const M = S.createMatch({ p1: id, p2: 'ronin', seed: 11 + i, rule: 'pvvBreak', skipIntro: true });
    const ai = S.createAI(0, 'aggressive', 34 + i, level);
    for (let f = 0; f < 60 * 40 && M.phase !== 'matchEnd'; f++) {
      const [A, B] = M.fighters;
      const bot = Math.abs(A.x - B.x) > 140 ? (A.x > B.x ? S.IN.RIGHT : S.IN.LEFT) : f % 50 < 2 ? S.IN.LIGHT : 0;
      S.stepMatch(M, [S.aiInput(ai, M), M.phase === 'fight' ? bot : 0]);
      for (const e of M.events) if (e.type === 'pvvBreakHit' && e.slot === 0) { if (e.block) block++; else hit++; }
    }
  });
  return { hit, block };
}

test('IA nível 8 lê o aviso da Arrebentação e defende mais ondas que sem a leitura', () => {
  const off = waveHits(Object.assign({}, S.AI_LEVELS[8])), on = waveHits(8);
  assert.ok(on.block > off.block, `defendeu ${on.block} com a leitura contra ${off.block} sem`);
  assert.ok(on.hit < off.hit, `levou ${on.hit} com a leitura contra ${off.hit} sem`);
});

test('sem regra, a IA dos níveis 1 a 5 não muda: aiStageRule e aiGrabWary só rodam do nível 6 em diante', () => {
  const src = read('src/ai/ai-brain.js');
  assert.match(src, /const AI_RULE_LEVEL = 6;/);
  assert.match(src, /function aiStageRule\(AI, M, F, O, dist, urgent\) \{\n  if \(AI\.cfg\.level < AI_RULE_LEVEL\) return undefined;/);
  assert.match(src, /function aiGrabWary\(AI, M, F, O, dist\) \{\n  if \(AI\.cfg\.level < AI_RULE_LEVEL/);
});

// ---------------------------------------------------------------- Palco Vivo
test('a impressão digital dupla do Palco Vivo continua verde (tests/palco.test.mjs, item 1)', () => {
  const out = execFileSync(process.execPath, ['--test', '--test-name-pattern=impressão digital dupla', path.join(root, 'tests/palco.test.mjs')],
    { cwd: root, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'], env: Object.fromEntries(Object.entries(process.env).filter(([k]) => k !== 'NODE_TEST_CONTEXT')) });
  assert.match(out, /# pass 2\b|ℹ pass 2\b/, out.slice(-800));
  assert.match(out, /# fail 0\b|ℹ fail 0\b/, out.slice(-800));
});

// ---------------------------------------------------------------- remendos de apresentação em tempo de execução
// O recife amansa as pedras do Kairos mexendo nos itens de Debris (rcfTameRocks) e o Espelho troca FXD.tdeSurface.draw
// pelo desenho no estilo do mar (espAdoptTide). Um gancho limpo exigiria editar src/v4/ e src/fx/tide.js, que nenhum
// agente desta atualização pode tocar (§6.2); ficam como estão, só apresentação, com guarda de typeof. Este teste é o
// contrato: se o formato de um item de Debris ou o efeito da Iara mudarem, ele avisa antes de o cenário quebrar calado.
test('contrato dos remendos: os campos de Debris que o recife ajusta e o FXD.tdeSurface que o Espelho adota existem', () => {
  const deb = read('src/v4/debris.js');
  const item = deb.slice(deb.indexOf('K.items.push({'), deb.indexOf('});', deb.indexOf('K.items.push({')));
  for (const k of ['x', 'z', 'vx', 'vy', 'vz', 'size', 'age', 'life', 'onLand']) assert.match(item, new RegExp(`\\b${k}[:,]`), `Debris sem ${k}`);
  assert.match(deb, /if \(q\.onLand\) \{ q\.onLand\(q\.x, q\);/, 'Debris não chama mais onLand(x, q)');
  assert.match(read('src/stages/recife-world.js'), /function rcfRocks\(\) \{\n  return typeof Debris !== 'undefined' && Debris\.kinds && Debris\.kinds\.rock/);
  const tide = read('src/fx/tide.js');
  assert.match(tide, /FXD\.tdeSurface = \{/);
  assert.match(tide, /\n  draw\(ctx, e, age, env\) \{|\n  draw\(ctx, e, age, env\)/, 'FXD.tdeSurface.draw mudou de assinatura');
  const esp = read('src/scene/espelho.js');
  assert.match(esp, /def\.espOrig = orig;/);
  assert.match(esp, /if \(!ok\) return orig\.call\(this, ctx, e, age, env\);/, 'sem Espelho no quadro, o desenho da Iara tem de ser o dela');
});
