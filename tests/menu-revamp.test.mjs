// Menu 4.5 — Edição Crisol (The Ember Crucible): contratos da interface, layout para 44 e 49+ mestres
// em paisagem e retrato, abas de coleção, mola do Menu, atmosfera MenuFX e Grimório 4.5 Kinesis.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = f => fs.readFileSync(path.join(root, f), 'utf8');

function evalSelectIsolated(display, extraRoster = []) {
  const pushCode = extraRoster.length ? `ROSTER_ORDER.push(...${JSON.stringify(extraRoster)});` : '';
  const src = `${read('src/ui/menus.js')}\n;${pushCode}\n${read('src/ui/select.js')}\n;({ ROSTER_ORDER, HOME_STAGE, RANDOM_CARD, TITLE_UPGRADE, TITLE_DEMO_FIGHTERS, SelectScreen, StageScreen, TitleScreen, OptionsScreen, ControlsScreen, SCREENS })`;
  return vm.runInNewContext(src, { SCREENS: {}, Display: display });
}

test('menus.js + select.js carregam isolados em vm e expõem todos os contratos da UI', () => {
  const R = evalSelectIsolated({ W: 390, H: 844, portrait: true });
  assert.equal(R.TITLE_UPGRADE, 'THE EMBER CRUCIBLE');
  assert.ok(R.ROSTER_ORDER.length >= 44);
  assert.equal(R.RANDOM_CARD, R.ROSTER_ORDER.length);
  for (const id of ['pirra', 'vitra', 'merc', 'kane', 'pavio']) {
    assert.ok(R.TITLE_DEMO_FIGHTERS.includes(id), `${id} em TITLE_DEMO_FIGHTERS`);
  }
  assert.equal(R.HOME_STAGE.pirra, 'lava');
  assert.equal(R.HOME_STAGE.vitra, 'abismo');
  assert.equal(R.HOME_STAGE.merc, 'necropole');
  assert.equal(R.HOME_STAGE.kane, 'temple');
  assert.equal(R.HOME_STAGE.pavio, 'beco');
  for (const k of ['title', 'options', 'controls', 'select', 'stage']) {
    assert.ok(R.SCREENS[k], `SCREENS.${k} registrado`);
  }
  const menuSrc = read('src/ui/menus.js');
  const selSrc = read('src/ui/select.js');
  assert.match(menuSrc, /'TRAÇOS DE FÚRIA'/);
  assert.match(selSrc, /C\.engine === 4\.5 \? '#6fd3ff'/);
  assert.match(selSrc, /Number\.isInteger\(C\.engine\) \? `\$\{C\.engine\}\.0` : `\$\{C\.engine\}`/);
});

test('layout da SelectScreen preserva >= 45 px no contrato retrato e zero sobreposição com 44 e 49 mestres (50 cartões)', () => {
  const cases = [
    { name: '44 mestres · retrato 390x844', d: { W: 390, H: 844, portrait: true }, extra: [] },
    { name: '49 mestres · retrato 390x844', d: { W: 390, H: 844, portrait: true }, extra: ['pirra', 'vitra', 'merc', 'kane', 'pavio'] },
    { name: '49 mestres · retrato retina 780x1688', d: { W: 780, H: 1688, portrait: true }, extra: ['pirra', 'vitra', 'merc', 'kane', 'pavio'] },
    { name: '49 mestres · paisagem 1280x720', d: { W: 1280, H: 720, portrait: false }, extra: ['pirra', 'vitra', 'merc', 'kane', 'pavio'] },
    { name: '49 mestres · paisagem 1920x1080', d: { W: 1920, H: 1080, portrait: false }, extra: ['pirra', 'vitra', 'merc', 'kane', 'pavio'] },
  ];

  for (const c of cases) {
    const R = evalSelectIsolated(c.d, c.extra);
    const L = R.SelectScreen.layout();
    for (const key of ['preview', 'info', 'tabs', 'cards']) {
      const box = L[key];
      assert.ok(box, `${c.name}: falta ${key}`);
      assert.ok(box.x >= 0 && box.y >= 0, `${c.name}: ${key} fora da origem`);
      assert.ok(box.x + box.w <= c.d.W + 0.5, `${c.name}: ${key} estoura largura`);
      assert.ok(box.y + box.h <= c.d.H + 0.5, `${c.name}: ${key} estoura altura`);
    }
    if (c.d.portrait) {
      assert.ok(L.preview.y + L.preview.h <= L.info.y + 0.5, `${c.name}: preview sobrepõe info`);
      assert.ok(L.info.y + L.info.h <= L.tabs.y + 0.5, `${c.name}: info sobrepõe tabs`);
      assert.ok(L.tabs.y + L.tabs.h <= L.cards.y + 0.5, `${c.name}: tabs sobrepõe cards`);
      const rows = Math.ceil((R.RANDOM_CARD + 1) / L.cards.cols);
      const gap = Math.max(6, L.cards.w * 0.012);
      const height = (L.cards.h - gap * (rows - 1)) / rows;
      assert.ok(height >= 45, `${c.name}: altura contratual ${height.toFixed(1)} < 45`);
      const viewH = (L.cards.h - 6 * (L.cards.viewRows - 1)) / L.cards.viewRows;
      assert.ok(viewH >= 60, `${c.name}: altura visual na janela ${viewH.toFixed(1)} < 60`);
    } else {
      // seleção neochinesa (6/12/2026, pedido do usuário): em paisagem 'preview' é o palco do lutador em foco,
      // na coluna inteira à esquerda; dossiê, abas e a lista de nomes ficam na coluna da direita, nessa ordem
      for (const key of ['info', 'tabs', 'cards']) {
        assert.ok(L.preview.x + L.preview.w <= L[key].x + 0.5, `${c.name}: palco sobrepõe ${key} em paisagem`);
      }
      assert.ok(L.info.y + L.info.h <= L.tabs.y + 0.5, `${c.name}: info sobrepõe tabs em paisagem`);
      assert.ok(L.tabs.y + L.tabs.h <= L.cards.y + 0.5, `${c.name}: tabs sobrepõe cards em paisagem`);
    }
  }
});

test('abas de coleção: CRISOL oculta se vazia na fase 1 e ativa automaticamente com os 5 novos na fase 2', () => {
  const ctxBase = extra => {
    const code = [
      read('src/engine/math.js'),
      'const Sound = { sfx() {} }, Settings = { data: { p1: "ice", p2: "storm" }, save() {} };',
      read('src/ui/menus.js'),
      extra.length ? `for (const id of ${JSON.stringify(extra)}) if (!ROSTER_ORDER.includes(id)) ROSTER_ORDER.push(id);` : '',
      read('src/ui/select.js'),
      ';({ ROSTER_ORDER, SelectScreen })',
    ].join('\n;\n');
    return vm.runInNewContext(code, { SCREENS: {}, Display: { W: 1280, H: 720, portrait: false } });
  };

  // Caso 44 mestres (sem pirra..pavio em ROSTER_ORDER)
  const S44 = ctxBase([]);
  if (!S44.ROSTER_ORDER.includes('pirra')) {
    const ch44 = S44.SelectScreen.chapters();
    assert.ok(!ch44.some(c => c.id === 'crisol'), 'aba CRISOL vazia deve ficar oculta');
    assert.deepEqual([...ch44.map(c => c.id)], ['all', 'monges', 'marciais', 'arcanos', 'sombras', 'lendas', 'ocean', 'cosmos']);
  }

  // Caso 49 mestres (com pirra..pavio em ROSTER_ORDER)
  const S49 = ctxBase(['pirra', 'vitra', 'merc', 'kane', 'pavio']);
  S49.SelectScreen.cursor = [0, 1];
  S49.SelectScreen.step = 'p1';
  S49.SelectScreen.tab = 'all';
  S49.SelectScreen.scrollRow = 0;
  S49.SelectScreen.targetRow = 0;
  S49.SelectScreen.lastCur = -1;

  const ch49 = S49.SelectScreen.chapters();
  assert.deepEqual([...ch49.map(c => c.id)], ['all', 'monges', 'marciais', 'arcanos', 'sombras', 'mergies', 'lendas', 'crisol', 'ocean', 'cosmos', 'multigods', 'fenomenos']);
  const crisol = ch49.find(c => c.id === 'crisol');
  assert.equal(crisol.indices.length, 5);
  assert.equal(S49.ROSTER_ORDER[crisol.indices[0]], 'pirra');
  assert.equal(S49.ROSTER_ORDER[crisol.indices[4]], 'pavio');

  // Trocar para a aba CRISOL põe o cursor no índice real de pirra e navega dentro dos 5
  S49.SelectScreen.setTab('crisol');
  assert.equal(S49.SelectScreen.curIndex(), S49.ROSTER_ORDER.indexOf('pirra'));
  const cards = S49.SelectScreen.layout().cards;
  S49.SelectScreen.moveGrid(1, 0, cards);
  assert.equal(S49.SelectScreen.curIndex(), S49.ROSTER_ORDER.indexOf('vitra'));

  // Se um script externo aponta cursor[0] para fora da aba, gridState volta para 'all' sem perder o índice!
  S49.SelectScreen.cursor[0] = 0; // 'ice'
  const st = S49.SelectScreen.gridState(cards);
  assert.equal(st.active.id, 'all');
  assert.equal(S49.SelectScreen.curIndex(), 0);
});

test('MenuFX, Menu com mola suave e Grimório 4.5 Kinesis funcionam sem DOM', () => {
  const code = [
    read('src/engine/math.js'),
    'const AI_LEVEL_DEFAULT = 5, aiLevelKey = x => x, Sound = { sfx() {}, vol: {} }, Music = { update() {} }, Input = { labels: () => ({ L: "J", H: "K", K: "L", S: "I", X: "O" }) }, G = {}, SCREENS = {}, Display = { W: 1280, H: 720, portrait: false, view: { x: 0, y: 0, w: 1280, h: 720 } }, FONT_DISPLAY = "Impact", FONT_UI = "sans-serif", GLYPH_FONT = "serif", INK = "#141418", CHARS = {}, MOVES = {}, ROSTER_ORDER = [];',
    read('src/ui/kit.js'),
    read('src/ui/menu-fx.js'),
    read('src/ui/movelist.js'),
    ';({ UI, Menu, MenuFX, ENGINE_VERSION, ENGINE_NAME })',
  ].join('\n;\n');
  const R = vm.runInNewContext(code, { console });

  assert.equal(R.ENGINE_VERSION, '4.5');
  assert.equal(R.ENGINE_NAME, 'Kinesis');

  R.MenuFX.initSparks();
  assert.equal(R.MenuFX.sparks.length, 40);
  R.MenuFX.step(1 / 60);
  assert.ok(R.MenuFX.t > 0);

  let acted = 0;
  const m = new R.Menu([{ label: 'A', action: () => acted++ }, { label: 'B' }, { label: 'C' }]);
  m.update({ down: true }, 1 / 60);
  assert.equal(m.sel, 1);
  assert.ok(m.selY > 0 && m.selY < 1, 'selY desliza com mola suave');
  for (let i = 0; i < 30; i++) m.update({}, 1 / 60);
  assert.equal(m.selY, 1, 'selY converge exatamente para o item focado');
  m.update({ up: true }, 1 / 60);
  m.update({ ok: true }, 1 / 60);
  assert.equal(acted, 1);
});
