// Relevo 3D dos elementos fixos novos (src/fx/relevo-fixos.js): em cada cenário com zona nova, a ficha embrulhada
// monta os modelos do Blender, segue o estado da simulação (G.M.fixS de uma luta de verdade, IA contra IA com as
// Regras de palco) sem cair, cabe no orçamento do Relevo e não acumula objetos ao reiniciar. Cenário sem zona nova
// fica com a ficha original.
import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { simFiles } from './harness.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = f => fs.readFileSync(path.join(root, f), 'utf8');
const html = read('index.html');
const relevoFiles = [...html.matchAll(/src="(src\/relevo\/[a-z0-9-]+\.js)"/g)].map(m => m[1]);
const DRAW_BUDGET = 220, TRI_BUDGET = 160000, LIGHT_BUDGET = 3;
const STAGES = ['storm', 'conves', 'abismo', 'acrecao', 'lunar', 'lux', 'santuario', 'necropole', 'temple', 'fundicao', 'quebramar'];
const MODELS = ['para-raios', 'biruta-mastro', 'biruta-manga', 'canhao-carreta', 'canhao-cano', 'portal-arco', 'cristal-refletor',
  'gravidade-pilar', 'espelho-moldura', 'areia-borda', 'gelo-placa', 'esteira-corpo', 'esteira-motor', 'alavanca-base', 'alavanca-braco', 'comporta'];

const SIM_API = '\n;({ buildRoster, createMatch, stepMatch, createAI, aiInput, fxnExtraZones })';
const S = vm.runInContext(simFiles().map(read).join('\n;\n') + SIM_API, vm.createContext({ console }), { filename: 'relevo-fixos-sim.js' });
S.buildRoster();

function load() {
  const ctx = vm.createContext({
    console: { warn: (...a) => { if (/^Relevo/.test(String(a[0]))) throw new Error(a.map(x => (x && x.stack) || String(x)).join(' ')); }, log() {}, error() {} },
    Math, TAU: Math.PI * 2, DEG: Math.PI / 180, WALL_FACE: 900,
    Sound: { sfx() {} },
    G: { stage: null, M: null },
    fxnExtraZones: S.fxnExtraZones,
    FXN_CANHAO: { y: -70 },
  });
  vm.runInContext(read('src/vendor/three.min.js'), ctx);
  vm.runInContext(read('src/v4/relevo.js') + '\n;this.Relevo = Relevo; this.RelevoModels = RelevoModels;', ctx);
  vm.runInContext(read('assets/relevo/modelos.js'), ctx);
  for (const f of relevoFiles) vm.runInContext(read(f), ctx, { filename: f });
  vm.runInContext(read('src/fx/relevo-fixos.js'), ctx, { filename: 'src/fx/relevo-fixos.js' });
  ctx.Relevo.buildScene(ctx.THREE);
  return { ctx, R: ctx.Relevo };
}

function cost(R) {
  let draws = 0, tris = 0, lights = 0;
  R.cur.root.traverse(o => {
    if (!o.visible) return;
    if (o.isLight) { lights++; return; }
    if (o.isMesh || o.isSprite || o.isLine) {
      draws++;
      const g = o.geometry, n = o.isInstancedMesh ? o.count : 1;
      const t = g ? (g.index ? g.index.count : g.attributes.position.count) / 3 : 2;
      tris += t * n;
    }
  });
  return { draws, tris, lights };
}

test('os 16 modelos dos elementos novos estão no bundle', () => {
  const { ctx } = load();
  for (const m of MODELS) assert.ok(ctx.RelevoModels.get(ctx.THREE, m), `modelo ${m} faltando (rode tools/relevo/exportar.py --so ${m})`);
});

test('o embrulho só pega cenário com zona nova e mantém a ficha original por baixo', () => {
  const { R } = load();
  for (const id of Object.keys(R.defs)) {
    const has = S.fxnExtraZones(id).length > 0;
    assert.equal(!!R.defs[id].fxnWrapped, has, id);
  }
});

for (const id of STAGES) {
  test(`${id}: monta os elementos novos, segue a luta e cabe no orçamento`, () => {
    const { ctx, R } = load();
    const M = S.createMatch({ p1: 'tide', p2: 'monk', seed: 9, stage: id, skipIntro: true, fixtures: true });
    const a = S.createAI(0, 'aggressive', 3, 8), b = S.createAI(1, 'defensive', 4, 8);
    ctx.G.stage = { id, sky: [[150, 170, 205], [228, 230, 236]], wind: -40 };
    ctx.G.M = M;
    R.reset();
    assert.equal(R.cur && R.cur.id, id, 'o cenário não montou');
    const pieces = R.cur.st.fxnPieces.pieces;
    assert.equal(pieces.length, S.fxnExtraZones(id).length, 'uma peça por zona nova');
    R.lastCam = { x: 0, y: 450, d: 1700, halfW: 1500, half: 840 };
    const seen = new Set();
    for (let i = 0; i < 3600 && M.phase !== 'over'; i++) {
      S.stepMatch(M, [S.aiInput(a, M), S.aiInput(b, M)]);
      for (const e of M.events) { if (e.type.startsWith('fix')) seen.add(e.type); R.onEvent(e, ctx.G); }
      R.step(1 / 60);
      assert.equal(R.cur && R.cur.id, id, `o cenário caiu no quadro ${i}`);
    }
    // eventos de mentira também passam (posições quaisquer, campos faltando)
    for (const type of ['fixBolt', 'fixShock', 'fixPortal', 'fixCannonFire', 'fixCannonHit', 'fixBeltFlip', 'fixFloat', 'fixGateBlast', 'fixMirror', 'fixMirrorBreak']) {
      R.onEvent({ type, x: 0, y: 0, tx: 0 }, ctx.G);
      R.step(1 / 60);
    }
    assert.equal(R.cur && R.cur.id, id, 'o cenário caiu com evento incompleto');
    const c = cost(R);
    assert.ok(c.draws <= DRAW_BUDGET, `${c.draws} chamadas de desenho (limite ${DRAW_BUDGET})`);
    assert.ok(c.tris <= TRI_BUDGET, `${Math.round(c.tris)} triângulos (limite ${TRI_BUDGET})`);
    assert.ok(c.lights <= LIGHT_BUDGET, `${c.lights} luzes fixas (limite ${LIGHT_BUDGET})`);
    const before = cost(R).draws;
    R.reset();
    assert.equal(cost(R).draws, before, 'reiniciar a partida acumulou objetos');
    // sem luta (menu, prévia): G.M nulo não derruba
    ctx.G.M = null;
    for (let i = 0; i < 30; i++) R.step(1 / 60);
    assert.equal(R.cur && R.cur.id, id, 'caiu sem G.M');
  });
}
