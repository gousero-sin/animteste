// The Cosmos Upgrade — integração: os cinco lutadores novos (holy, pulsar, nauta, astra, peri) e os dois cenários
// (acrecao, lunar) ligados ao jogo. Confere elenco, cenário de casa, motor 4.5, 49 golpes, nomes globais sem
// repetição, cenários no carrossel com música própria, as lutas cruzadas entre os cinco (terminam, são
// determinísticas e iguais com os lados trocados) e as lutas de cada novo nos dois cenários novos (sem exceção e sem
// valor não finito no mundo do cenário).
import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { loadSim, simFiles, playMatch } from './harness.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = f => fs.readFileSync(path.join(root, f), 'utf8');
// o Holy saiu daqui em 22/12/2026: refeito no 5.0 + 3DMatrix, com testes próprios (tests/holy.test.mjs, holy-vista)
const NEW = ['pulsar', 'nauta', 'astra', 'peri'];
const PREFIX = { pulsar: 'pls', nauta: 'nau', astra: 'ast', peri: 'cmt' };
const HOME = { pulsar: 'acrecao', nauta: 'lunar', astra: 'lunar', peri: 'acrecao' };
const FULL_SET = ['L1', 'L2', 'H', 'HF', 'HU', 'K', 'KD', 'SN', 'SF', 'SD', 'SU', 'JL', 'JK', 'JH', 'X',
  'LF', 'LU', 'LD', 'LB', 'HD', 'HB', 'KF', 'KU', 'KB', 'SB', 'JLD', 'JHD', 'JKD', 'JSD', 'JS', 'LC',
  'LF2', 'LD2', 'LU2', 'LB2', 'K2', 'KF2', 'KD2', 'KU2', 'KB2', 'LCF', 'LCD', 'LCU', 'LCB', 'KC', 'KCF', 'KCD', 'KCU', 'KCB'];
const PAIRS = [];
for (let i = 0; i < NEW.length; i++) for (let j = i + 1; j < NEW.length; j++) PAIRS.push([NEW[i], NEW[j]]);

const INDEX = [...read('index.html').matchAll(/<script src="([^"]+)"><\/script>/g)].map(m => m[1]);
// dono de um arquivo: um dos cinco novos, ou 'antigo'
const ownerOf = f => NEW.find(id => new RegExp(`^src/(fighters|moves|fx|audio)/(draw-|sfx-)?${id}(-[a-z]+)?\\.js$`).test(f)) || 'antigo';

const S = loadSim();

// ---------------------------------------------------------------- elenco e seleção
test('os cinco estão juntos em ROSTER_ORDER, nessa ordem, antes das levas seguintes, e têm cenário de casa', () => {
  const R = vm.runInNewContext(`${read('src/ui/menus.js')}\n;${read('src/ui/select.js')}\n;({ ROSTER_ORDER, HOME_STAGE, RANDOM_CARD })`,
    { SCREENS: {}, Display: { W: 390, H: 844, portrait: true } });
  // depois deles, nesta ordem, The Ocean Dawn, The Ember Crucible e as Mergies, cinco de cada; os lutadores de depois
  // entram no fim ou ao lado de um parente (a Sigma ficou logo depois do Peri), sem abrir nenhum dos grupos
  const MERGIES = ['sanctum', 'magnus', 'dormam', 'samael', 'decker'];
  const OCEAN = ['alga', 'koi', 'crab', 'ipu', 'levi'];
  const CRUCIBLE = ['pirra', 'vitra', 'merc', 'kane', 'pavio'];
  const groups = [['holy', ...NEW], OCEAN, CRUCIBLE, MERGIES], at = groups.map(g => R.ROSTER_ORDER.indexOf(g[0]));
  groups.forEach((g, i) => assert.deepEqual([...R.ROSTER_ORDER.slice(at[i], at[i] + g.length)], g, `grupo de ${g[0]}`));
  assert.deepEqual([...at].sort((a, b) => a - b), at, 'as levas na ordem em que saíram');
  assert.ok(R.ROSTER_ORDER.length >= 50, 'o elenco não encolhe (eram 50 na versão final)');
  assert.equal(new Set(R.ROSTER_ORDER).size, R.ROSTER_ORDER.length, 'id repetido no elenco');
  assert.equal(R.RANDOM_CARD, R.ROSTER_ORDER.length, 'o cartão aleatório vem depois do último');
  for (const id of R.ROSTER_ORDER) assert.ok(S.CHARS[id], `${id} está no elenco mas não existe`);
  for (const id of NEW) assert.equal(R.HOME_STAGE[id], HOME[id], `cenário de casa de ${id}`);
});

test('a tela de título mostra o rótulo da atualização e mantém o título', () => {
  const src = read('src/ui/menus.js');
  assert.match(src, /'THE EMBER CRUCIBLE'/);   // The Ember Crucible atualizou o rótulo
  assert.match(src, /'TRAÇOS DE FÚRIA'/);
});

test('o cartão da seleção pinta o selo 4.5 com cor própria', () => {
  const src = read('src/ui/select.js');
  assert.match(src, /C\.engine === 4\.5 \? '#6fd3ff'/);
  assert.match(src, /Number\.isInteger\(C\.engine\) \? `\$\{C\.engine\}\.0` : `\$\{C\.engine\}`/);
});

// O painel da seleção mostra só 3 linhas do desc. Medido no navegador com as fontes do jogo (paisagem 1280×720 e retrato
// 390×844), o menor desc do elenco que passou de 3 linhas tinha 153 caracteres (scrap, em paisagem). O teto fica abaixo
// disso; a medida real, com a fonte, é a captura cosmosDesc (legenda com as linhas de cada um).
const DESC_MAX = 150;
test('a descrição de cada um cabe inteira no painel da seleção (3 linhas)', () => {
  for (const id of NEW) assert.ok(S.CHARS[id].desc.length <= DESC_MAX, `${id}: desc com ${S.CHARS[id].desc.length} caracteres (máximo ${DESC_MAX})`);
});

// ---------------------------------------------------------------- identidade
function motionContext() {
  const files = [...simFiles(), 'src/v4/v45-motion.js', ...NEW.map(id => `src/fighters/draw-${id}-motion.js`)];
  const code = files.map(f => `// ---- ${f}\n` + read(f)).join('\n;\n') + '\n;({ MOTION45, m45Profile })';
  const warn = [];
  const R = vm.runInContext(code, vm.createContext({ console: { ...console, warn: (...a) => warn.push(a.join(' ')) } }));
  return { ...R, warn };
}

test('todos com engine 4.5, os 49 golpes com nome e perfil de movimento em MOTION45', () => {
  const { MOTION45, m45Profile, warn } = motionContext();
  for (const id of NEW) {
    const C = S.CHARS[id];
    assert.equal(C.engine, 4.5, `${id}: engine`);
    for (const m of FULL_SET) {
      assert.ok(C.moves[m], `${id} sem ${m}`);
      assert.ok(C.moves[m].name, `${id}.${m} sem nome`);
    }
    assert.ok(C.desc && !/motor/i.test(C.desc), `${id}: desc da mecânica sem a palavra motor`);
    for (const m of ['SN', 'SF', 'SD', 'SU', 'SB', 'HD', 'X']) assert.ok(C.moves[m].desc, `${id}.${m} sem desc`);
    assert.ok(MOTION45[id], `${id} sem perfil em MOTION45`);
    const P = m45Profile(id, 'H');
    for (const k of ['weight', 'snap', 'antic', 'over', 'follow', 'arc', 'squash', 'hold']) assert.ok(Number.isFinite(P[k]), `${id}: ${k}`);
  }
  assert.deepEqual(warn.filter(w => NEW.some(id => w.includes(id))), [], 'defineMotion avisou de chave desconhecida');
});

test('os arquivos de movimento só chamam a API do 4.5 com guarda (os testes comparam motores sem o 4.5)', () => {
  for (const id of NEW) {
    // o pacote da simulação (como em tests/motor45.test.mjs, contexto até o 4.0) mais o arquivo de movimento, sem v45-*.js
    const f = `src/fighters/draw-${id}-motion.js`;
    const ctx = vm.createContext({ console });
    vm.runInContext(simFiles().map(read).join('\n;\n'), ctx, { filename: 'sim.js' });
    assert.equal(vm.runInContext('typeof defineMotion', ctx), 'undefined');
    assert.doesNotThrow(() => vm.runInContext(read(f), ctx, { filename: f }), `${f} quebra sem o motor 4.5`);
  }
});

// o dano total de cada supremo é o que o docs/COMBOS.md diz (§39 a §43), com o lutador no slot 0 e no slot 1
// Pulsara: 270 da cena + 24 da abertura;
// Nauta: 280; Astra: 270 da cena + 30 da abertura; Peri: 270
const SUPER_TOTAL = { pulsar: 294, nauta: 280, astra: 300, peri: 270 };
function superDamage(id, slot, prep) {
  const M = S.createMatch(slot ? { p1: 'storm', p2: id, seed: 3, skipIntro: true } : { p1: id, p2: 'storm', seed: 3, skipIntro: true });
  const A = M.fighters[slot], B = M.fighters[1 - slot];
  A.x = -60; B.x = 60; A.face = 1; B.face = -1; A.super = 100; A.meter = 100;
  S.stepMatch(M, [0, 0]);
  if (prep) prep(A);
  S.stepMatch(M, [0, 0]);
  const hp0 = B.hp;
  let cine = false, after = 0;
  for (let f = 0; f < 700 && after < 30; f++) {
    S.stepMatch(M, slot ? [0, f === 0 ? S.IN.SUPER : 0] : [f === 0 ? S.IN.SUPER : 0, 0]);
    if (M.cine) cine = true; else if (cine) after++;
  }
  assert.ok(cine, `${id} (slot ${slot}): o supremo não abriu a cinemática`);
  return hp0 - B.hp;
}
test('o dano de cada supremo é o documentado, nos dois slots', () => {
  for (const id of NEW) for (const slot of [0, 1]) assert.equal(superDamage(id, slot), SUPER_TOTAL[id], `${id} no slot ${slot}`);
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
  const names = {}; // registro -> chave -> Set(dono)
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

test('nenhum nome global repetido entre os cinco nem com o elenco (poses, PROJ, CINE, GENERIC_ANIMS, SFX, efeitos, eventos)', () => {
  const names = scanNames();
  const clash = [];
  for (const reg in names) for (const key in names[reg]) {
    const list = names[reg][key], owners = new Set(list.map(x => x.owner));
    if (owners.size > 1 && list.some(x => x.owner !== 'antigo')) clash.push(`${reg}.${key}: ${list.map(x => x.f).join(', ')}`);
    // o mesmo nome declarado duas vezes no topo (mesmo dono, arquivos diferentes) quebra a página
    if (reg === 'topo' && list.length > 1 && list.some(x => x.owner !== 'antigo')) clash.push(`topo ${key}: ${list.map(x => x.f).join(', ')}`);
  }
  assert.deepEqual([...new Set(clash)], []);
  // conferência de que a varredura enxerga o que deve
  for (const id of NEW) {
    for (const reg of ['GENERIC_ANIMS', 'FXP.events', 'FXP.moves', 'FXD', 'SFX', 'PROJ', 'CINE', 'Supreme.extra']) {
      const mine = Object.keys(names[reg] || {}).filter(k => names[reg][k].some(x => x.owner === id));
      if (reg === 'GENERIC_ANIMS' && id === 'peri') continue; // o Peri usa as reações padrão (não cria nenhuma)
      assert.ok(mine.length > 0, `${id} não registrou nada em ${reg} (a varredura falhou?)`);
    }
  }
});

test('os nomes que os cinco registram têm o prefixo de cada um', () => {
  const names = scanNames();
  const bad = [];
  for (const reg of ['GENERIC_ANIMS', 'PROJ', 'CINE', 'SFX', 'FXD', 'FXP.events', 'FXP.moves', 'FXP.hitTypes', 'Supreme.extra', 'Kairos.defineKind', 'PROJ_SFX', 'ELEMENT_SFX']) {
    for (const key in names[reg] || {}) for (const x of names[reg][key]) {
      if (x.owner === 'antigo') continue;
      const p = PREFIX[x.owner];
      // FXP.moves também aceita os eventos de movimento do próprio lutador ('land.holy', 'dash.holy'...)
      if (!key.toLowerCase().startsWith(p) && !key.startsWith(x.owner) && !key.endsWith('.' + x.owner)) bad.push(`${reg}.${key} (${x.f})`);
    }
  }
  assert.deepEqual(bad, []);
});

test('a simulação: o que os cinco acrescentam em PROJ, CINE e GENERIC_ANIMS não sobrescreve nada do elenco', () => {
  const base = simFiles().filter(f => ownerOf(f) === 'antigo');
  const ctx = vm.createContext({ console });
  vm.runInContext(base.map(f => read(f)).join('\n;\n'), ctx, { filename: 'base.js' });
  const snap = () => vm.runInContext('({ PROJ: Object.assign({}, PROJ), CINE: Object.assign({}, CINE), GA: Object.assign({}, GENERIC_ANIMS), POSES: Object.assign({}, POSES) })', ctx);
  let before = snap();
  for (const id of NEW) {
    for (const f of simFiles().filter(f => ownerOf(f) === id)) vm.runInContext(read(f), ctx, { filename: f });
    const after = snap();
    for (const reg of ['PROJ', 'CINE', 'GA', 'POSES']) {
      for (const k in before[reg]) assert.equal(after[reg][k], before[reg][k], `${id} sobrescreveu ${reg}.${k}`);
      for (const k in after[reg]) if (!(k in before[reg])) assert.ok(k.startsWith(PREFIX[id]), `${id} criou ${reg}.${k} sem o prefixo ${PREFIX[id]}`);
    }
    before = after;
  }
  // o pacote ainda compila com os cinco
  vm.runInContext('buildRoster()', ctx);
});

// ---------------------------------------------------------------- cenários
function stageContext() {
  const stub = `
    const ARENA = { half: 1000, wallPad: 34, maxSep: 960 };
    const SFX = {};
    const Kairos = new Proxy({}, { get: () => () => {} });
    const Sound = { sfx() {}, ready: false };`;
  const files = ['src/engine/math.js', 'src/engine/stage.js', 'src/audio/synth.js', 'src/audio/music.js', 'src/v4/phys.js',
    ...INDEX.filter(f => f.startsWith('src/scene/')), ...INDEX.filter(f => f.startsWith('src/stages/'))];
  const code = stub + files.map(f => `// ---- ${f}\n` + read(f)).join('\n;\n') +
    '\n;({ STAGES, STAGE_ORDER, SONGS, SFX, DT, AW: AcrecaoWorld, LW: LunarWorld, acrReset: acrWorldReset, lunReset: lunWorldReset })';
  return vm.runInContext(code, vm.createContext({ console, Math }), { filename: 'stages-bundle.js' });
}
const ST = stageContext();

test('os dois cenários estão no carrossel (11 cenários com os três da Ocean Dawn), com música própria e voz', () => {
  // 13 antigos desde as Mergies (santuario e lux); os nascidos no Bastidor (F5 em diante: mercado, telhados) somam por cima
  const bastidor = ST.STAGE_ORDER.filter(id => ST.STAGES[id].bastidor);
  assert.equal(ST.STAGE_ORDER.length - bastidor.length, 13, `carrossel com ${ST.STAGE_ORDER.join(', ')}`);
  for (const id of ['acrecao', 'lunar']) {
    assert.ok(ST.STAGE_ORDER.includes(id), `${id} fora do carrossel`);
    const st = ST.STAGES[id];
    for (const k of ['name', 'glyph', 'sky', 'ink', 'art', 'wall', 'floor', 'front', 'step', 'onEvent', 'reset']) assert.ok(st[k], `${id} sem ${k}`);
    const song = ST.SONGS[id];
    assert.ok(song && typeof song.voice === 'function' && song.bpm > 0, `${id} sem música própria com voz`);
  }
  assert.equal(ST.SONGS.acrecao.bpm, 64);
  assert.equal(ST.SONGS.lunar.bpm, 80);
});

// ---------------------------------------------------------------- lutas cruzadas
const NUM_FIELDS = ['x', 'y', 'vx', 'vy', 'hp', 'meter'];
function finiteFighters(M, tag) {
  for (const F of M.fighters) for (const k of NUM_FIELDS) if (F[k] !== undefined) assert.ok(Number.isFinite(F[k]), `${tag}: ${F.char}.${k} = ${F[k]}`);
}
function digest(r) {
  return JSON.stringify({ f: r.frames, w: r.winner, wins: r.wins, h: r.rounds, hp: r.M.fighters.map(F => Math.round(F.hp * 100)), c: r.counts });
}

test('as dez lutas IA × IA entre os cinco terminam, sem valor não finito, com determinismo', () => {
  PAIRS.forEach(([a, b], i) => {
    const seed = 40 + i;
    const opts = { p1: a, p2: b, s1: 'aggressive', s2: 'chaotic', seed, onFrame: M => finiteFighters(M, `${a} x ${b}`) };
    const r1 = playMatch(S, opts), r2 = playMatch(S, opts);
    assert.equal(r1.M.phase, 'matchEnd', `${a} x ${b} não terminou em ${r1.frames} quadros`);
    assert.ok(r1.counts.hit > 20, `${a} x ${b}: quase nenhum golpe (${r1.counts.hit})`);
    assert.equal(digest(r1), digest(r2), `${a} x ${b}: a mesma semente deu outra luta`);
  });
});

// Trocar os slots não dá a mesma luta nem entre lutadores antigos (a ordem de resolução e a IA dependem do slot;
// medido em monk × tide): por isso aqui se exige que, com os lados trocados, a luta termine, fique finita e seja
// determinística. A igualdade de cada mecânica nos dois slots é testada no arquivo de cada lutador.
test('as dez lutas com os lados trocados também terminam, finitas e determinísticas', () => {
  PAIRS.forEach(([a, b], i) => {
    const opts = { p1: b, p2: a, s1: 'defensive', s2: 'aggressive', l1: 8, l2: 8, seed: 70 + i, onFrame: M => finiteFighters(M, `${b} x ${a}`) };
    const r1 = playMatch(S, opts), r2 = playMatch(S, opts);
    assert.equal(r1.M.phase, 'matchEnd', `${b} x ${a} não terminou`);
    assert.equal(digest(r1), digest(r2), `${b} x ${a}: a mesma semente deu outra luta`);
  });
});

test('espelho: cada novo contra ele mesmo termina sem valor não finito', () => {
  for (const id of NEW) {
    const r = playMatch(S, { p1: id, p2: id, s1: 'aggressive', s2: 'defensive', seed: 5, onFrame: M => finiteFighters(M, `${id} espelho`) });
    assert.equal(r.M.phase, 'matchEnd', `${id} espelho não terminou`);
  }
});

// ---------------------------------------------------------------- lutas nos cenários novos
function allFinite(v, at, seen = new Set()) {
  if (typeof v === 'number') { assert.ok(Number.isFinite(v), `valor não finito em ${at}: ${v}`); return; }
  if (!v || typeof v !== 'object' || seen.has(v)) return;
  seen.add(v);
  if (ArrayBuffer.isView(v)) { for (let i = 0; i < v.length; i++) assert.ok(Number.isFinite(v[i]), `valor não finito em ${at}[${i}]`); return; }
  for (const k of Object.keys(v)) if (typeof v[k] !== 'function') allFinite(v[k], `${at}.${k}`, seen);
}

test('cada novo luta nos dois cenários novos: o mundo do cenário reage à luta inteira sem exceção nem valor não finito', () => {
  const cam = { x: 0, y: -162, s: 2, ox: 0, oy: 0, rot: 0 };
  const cloth = () => ({ ready: true, cols: 1, rows: 2, px: [0, 0], py: [0, 0], vx: [0, 0], vy: [0, 0] });
  for (const id of NEW) {
    for (const stage of ['acrecao', 'lunar']) {
      const st = ST.STAGES[stage];
      st.reset();
      const M = S.createMatch({ p1: id, p2: 'tide', seed: 13 });
      const ia = [S.createAI(0, 'aggressive', 31, 6), S.createAI(1, 'chaotic', 37, 6)];
      const views = [{ cloths: [cloth()], S: null }, { cloths: [cloth()], S: null }];
      const G = { M, views, cam, time: 0 };
      const types = new Set();
      for (let f = 0; f < 60 * 60 * 6 && M.phase !== 'matchEnd'; f++) {
        S.stepMatch(M, [S.aiInput(ia[0], M), S.aiInput(ia[1], M)]);
        M.fighters.forEach((F, i) => { views[i].S = { hip: [F.x, F.y - 90], fF: [F.x + 12, F.y], fB: [F.x - 12, F.y - (f % 20 < 10 ? 0 : 20)] }; });
        G.time += ST.DT;
        st.step(ST.DT, G);
        for (const e of M.events) { types.add(e.type); st.onEvent(e, G); }
      }
      assert.equal(M.phase, 'matchEnd', `${id} em ${stage} não terminou`);
      assert.ok(types.has('hit') && types.has('koLand'), `${id} em ${stage}: a luta não passou pelos eventos de golpe e KO`);
      // o cineFinal do supremo e o KO com o corpo caindo, como no jogo
      st.onEvent({ type: 'cineFinal', target: 1, ko: false, px: M.fighters[1].x, py: -100, dir: 1, slot: 0 }, G);
      for (let k = 0; k < 240; k++) st.step(ST.DT, G);
      allFinite(stage === 'acrecao' ? ST.AW : ST.LW, `${stage} (${id})`);
    }
  }
});
