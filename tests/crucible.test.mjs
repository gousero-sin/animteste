// The Ember Crucible — integração completa: os cinco mestres novos (pirra, vitra, merc, kane, pavio) no motor 4.5 e o
// Menu 4.5 (Edição Crisol) com elenco de 49 lutadores (50 cartões).
// Confere elenco, aba CRISOL, cenário de casa, motor 4.5, 49 golpes e perfil MOTION45 sem avisos, varredura de nomes
// globais sem colisão e com prefixo próprio, as dez lutas IA × IA cruzadas entre os cinco (terminam, sem NaN e com
// determinismo), cada um dos cinco nos três cenários com regra do Palco Vivo, e a lista de golpes 4.5.
import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { loadSim, simFiles, playMatch } from './harness.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = f => fs.readFileSync(path.join(root, f), 'utf8');
const NEW = ['pirra', 'vitra', 'merc', 'kane', 'pavio'];
const PREFIX = { pirra: 'pir', vitra: 'vtr', merc: 'mrc', kane: 'knb', pavio: 'pav' };
const HOME = { pirra: 'lava', vitra: 'abismo', merc: 'necropole', kane: 'temple', pavio: 'beco' };
const STAGE_RULE = { conves: 'pvvList', recife: 'pvvTide', quebramar: 'pvvBreak' };
const FULL_SET = ['L1', 'L2', 'H', 'HF', 'HU', 'K', 'KD', 'SN', 'SF', 'SD', 'SU', 'JL', 'JK', 'JH', 'X',
  'LF', 'LU', 'LD', 'LB', 'HD', 'HB', 'KF', 'KU', 'KB', 'SB', 'JLD', 'JHD', 'JKD', 'JSD', 'JS', 'LC',
  'LF2', 'LD2', 'LU2', 'LB2', 'K2', 'KF2', 'KD2', 'KU2', 'KB2', 'LCF', 'LCD', 'LCU', 'LCB', 'KC', 'KCF', 'KCD', 'KCU', 'KCB'];
const PAIRS = [];
for (let i = 0; i < NEW.length; i++) for (let j = i + 1; j < NEW.length; j++) PAIRS.push([NEW[i], NEW[j]]);

const INDEX = [...read('index.html').matchAll(/<script src="([^"]+)"><\/script>/g)].map(m => m[1]);
const ownerOf = f => NEW.find(id => new RegExp(`^src/(fighters|moves|fx|audio)/(draw-|sfx-)?${id}(-[a-z0-9]+)?\\.js$`).test(f)) || 'antigo';

const S = loadSim();

// ---------------------------------------------------------------- elenco e Menu 4.5
test('os cinco estão juntos em ROSTER_ORDER, seguidos das Mergies, têm cenário de casa e ativam a aba CRISOL no Menu 4.5', () => {
  const R = vm.runInNewContext(`${read('src/ui/menus.js')}\n;${read('src/ui/select.js')}\n;({ ROSTER_ORDER, HOME_STAGE, RANDOM_CARD, SelectScreen, TITLE_UPGRADE })`,
    { SCREENS: {}, CHARS: S.CHARS, Display: { W: 1280, H: 720, portrait: false } });
  assert.equal(R.TITLE_UPGRADE, 'THE EMBER CRUCIBLE');
  // os cinco e, logo depois, as cinco Mergies; os lutadores seguintes entraram no fim da lista. O cartão aleatório vem
  // depois do último, e o elenco não encolhe (eram 50 na versão final)
  assert.ok(R.ROSTER_ORDER.length >= 50);
  assert.equal(R.RANDOM_CARD, R.ROSTER_ORDER.length);
  const o = R.ROSTER_ORDER.indexOf(NEW[0]);
  assert.deepEqual([...R.ROSTER_ORDER.slice(o, o + 10)], [...NEW, 'sanctum', 'magnus', 'dormam', 'samael', 'decker']);
  assert.equal(new Set(R.ROSTER_ORDER).size, R.ROSTER_ORDER.length, 'id repetido no elenco');
  for (const id of R.ROSTER_ORDER) assert.ok(S.CHARS[id], `${id} está no elenco mas não existe`);
  for (const id of NEW) assert.equal(R.HOME_STAGE[id], HOME[id], `cenário de casa de ${id}`);
  if (typeof R.SelectScreen.chapters === 'function') {
    const ch = R.SelectScreen.chapters();
    const crisol = ch.find(c => c.id === 'crisol' || c.label.includes('CRISOL'));
    assert.ok(crisol, 'aba CRISOL deve existir com os 5 mestres ativos');
    assert.deepEqual([...crisol.ids], NEW);
  }
  for (const id of NEW) assert.ok(S.CHARS[id].desc.length <= 150, `${id}: desc com ${S.CHARS[id].desc.length} > 150 chars`);
});

// ---------------------------------------------------------------- identidade 4.5
function motionContext() {
  const files = [...simFiles(), 'src/v4/v45-motion.js', ...NEW.map(id => `src/fighters/draw-${id}-motion.js`)];
  const code = files.map(f => `// ---- ${f}\n` + read(f)).join('\n;\n') + '\n;({ MOTION45, m45Profile })';
  const warn = [];
  const R = vm.runInContext(code, vm.createContext({ console: { ...console, warn: (...a) => warn.push(a.join(' ')) } }));
  return { ...R, warn };
}

test('os cinco têm engine 4.5, os 49 golpes com nome, desc nos especiais/HD/X e perfil MOTION45 sem avisos', () => {
  const { MOTION45, m45Profile, warn } = motionContext();
  for (const id of NEW) {
    const C = S.CHARS[id];
    assert.equal(C.engine, 4.5, `${id}: engine`);
    assert.ok(C.desc && !/motor/i.test(C.desc), `${id}: desc da mecânica`);
    for (const m of FULL_SET) {
      assert.ok(C.moves[m], `${id} sem ${m}`);
      assert.ok(C.moves[m].name, `${id}.${m} sem nome`);
    }
    for (const m of ['SN', 'SF', 'SD', 'SU', 'SB', 'HD', 'X']) assert.ok(C.moves[m].desc, `${id}.${m} sem desc`);
    assert.ok(MOTION45[id], `${id} sem perfil em MOTION45`);
    const P = m45Profile(id, 'H');
    for (const k of ['weight', 'snap', 'antic', 'over', 'follow', 'arc', 'squash', 'hold']) assert.ok(Number.isFinite(P[k]), `${id}: ${k}`);
  }
  assert.deepEqual(warn.filter(w => NEW.some(id => w.includes(id))), [], 'defineMotion avisou de chave desconhecida');
});

// ---------------------------------------------------------------- varredura de nomes globais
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
  'Supreme.extra', 'PROJ', 'CINE', 'AI_PLUS', 'AI_DATA', 'FXD', 'POSES', 'IMPACTS'];
function scanNames() {
  const names = {};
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

test('nenhum nome global repetido entre os cinco nem com os 44 antigos, e todos usam o prefixo próprio', () => {
  const names = scanNames();
  const clash = [];
  for (const reg in names) for (const key in names[reg]) {
    const list = names[reg][key], owners = new Set(list.map(x => x.owner));
    if (owners.size > 1 && list.some(x => x.owner !== 'antigo')) clash.push(`${reg}.${key}: ${list.map(x => x.f).join(', ')}`);
    if (reg === 'topo' && list.length > 1 && list.some(x => x.owner !== 'antigo')) clash.push(`topo ${key}: ${list.map(x => x.f).join(', ')}`);
  }
  assert.deepEqual([...new Set(clash)], []);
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

// ---------------------------------------------------------------- lutas cruzadas e determinismo
const NUM_FIELDS = ['x', 'y', 'vx', 'vy', 'hp', 'meter'];
function finiteFighters(M, tag) {
  for (const F of M.fighters) for (const k of NUM_FIELDS) if (F[k] !== undefined) assert.ok(Number.isFinite(F[k]), `${tag}: ${F.char}.${k} = ${F[k]}`);
}
function digest(r) {
  return JSON.stringify({ f: r.frames, w: r.winner, wins: r.wins, h: r.rounds, hp: r.M.fighters.map(F => Math.round(F.hp * 100)), c: r.counts });
}

test('as dez lutas IA × IA entre os cinco terminam, sem valor não finito e com determinismo exato', () => {
  PAIRS.forEach(([a, b], i) => {
    const opts = { p1: a, p2: b, s1: i % 2 ? 'defensive' : 'aggressive', s2: 'chaotic', l1: i % 3 ? 'normal' : 8, l2: 'normal', seed: 91 + i, onFrame: M => finiteFighters(M, `${a} x ${b}`) };
    const r1 = playMatch(S, opts), r2 = playMatch(S, opts);
    assert.equal(r1.M.phase, 'matchEnd', `${a} x ${b} não terminou em ${r1.frames} quadros`);
    assert.ok(r1.counts.hit > 18, `${a} x ${b}: quase nenhum golpe (${r1.counts.hit})`);
    assert.equal(digest(r1), digest(r2), `${a} x ${b}: a mesma semente deu outra luta`);
  });
});

test('cada um dos cinco luta completo nas três regras do Palco Vivo sem valor não finito', () => {
  for (const stage in STAGE_RULE) {
    NEW.forEach((id, i) => {
      const rival = ['tide', 'monk', 'destiny'][i % 3];
      const M = S.createMatch({ p1: id, p2: rival, seed: 41 + i, rule: STAGE_RULE[stage] });
      const ia = [S.createAI(0, 'aggressive', 71 + i, 7), S.createAI(1, 'chaotic', 83 + i, 6)];
      for (let f = 0; f < 60 * 60 * 6 && M.phase !== 'matchEnd'; f++) {
        S.stepMatch(M, [S.aiInput(ia[0], M), S.aiInput(ia[1], M)]);
        finiteFighters(M, `${id} em ${stage}`);
      }
      assert.equal(M.phase, 'matchEnd', `${id} em ${stage} não terminou`);
    });
  }
});

// ---------------------------------------------------------------- padrão obra-prima v2 (cargas, 10 FXD de combos, 3 atos full-viewport, <= 800 linhas)
test('upgrade v2: todos os cinco têm golpes carregados (H, HF, HD, SN), 10+ FXD de combos, 3 atos full-viewport e arquivos <= 800 linhas', () => {
  const names = scanNames();
  for (const id of NEW) {
    const C = S.CHARS[id];
    for (const m of ['H', 'HF', 'HD']) {
      const mv = C.moves[m];
      assert.ok(mv.charge && mv.charge.btn === S.IN.HEAVY, `${id}.${m} deve ter charge em IN.HEAVY`);
      assert.ok(mv.hits?.[0]?.ch, `${id}.${m} deve ter hits[0].ch para chargeLv === 2`);
      assert.ok(mv.hits[0].ch.wb || mv.hits[0].ch.gb, `${id}.${m}.ch deve ter wb ou gb`);
    }
    assert.ok(C.moves.SN.charge && C.moves.SN.charge.btn === S.IN.SPECIAL, `${id}.SN deve ter charge em IN.SPECIAL`);
    const comboFile = `src/fx/${id}-combo.js`;
    const comboFxd = Object.keys(names.FXD || {}).filter(k => names.FXD[k].some(x => x.f === comboFile));
    assert.ok(comboFxd.length >= 10, `${id}: ${comboFile} deve registrar >= 10 FXD únicos (achou ${comboFxd.length})`);
    const cineSrc = read(`src/fx/${id}-cine.js`);
    assert.ok(cineSrc.includes('getTransform'), `${id}: ${id}-cine.js deve cobrir 100% da câmera via getTransform()`);
    const spellsFile = `src/fx/${id}-spells.js`;
    assert.ok(INDEX.includes(spellsFile), `${spellsFile} deve estar registrado em index.html`);
  }
  for (const f of INDEX) {
    if (ownerOf(f) === 'antigo' && !f.startsWith('src/ui/')) continue;
    const lines = read(f).split('\n').length;
    assert.ok(lines <= 800, `${f} excedeu 800 linhas (${lines})`);
  }
});
