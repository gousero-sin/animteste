import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import { simFiles } from './harness.mjs';

const read = file => fs.readFileSync(new URL('../' + file, import.meta.url), 'utf8');
const files = [...simFiles(),
  'src/fx/particles.js', 'src/fx/decals.js', 'src/fx/effects.js', 'src/fx/presets.js',
  'src/fighters/ragdoll.js', 'src/fighters/view.js', 'src/v2/body.js',
  'src/v2/chains.js', 'src/v3/body.js', 'src/v3/cloth.js', 'src/v3/view.js'];
const main = read('src/main.js').replace(/\nboot\(\);\s*$/, '\n');
const deps = `const SFX = {}, Sound = { sfx() {} }, Supreme = { extra: {} };`;
const api = `;({buildRoster, createMatch, startMove, makeFighterView, Particles, Effects, Decals, G, stepPresented})`;
const platform = {
  console, location: { search: '' }, STAGES: { temple: {} }, Display: { view: {} },
  HUD: { onEvent() {} }, Camera: { shake() {}, kick() {}, update() {} },
  ScreenFX: { doFlash() {}, doInvert() {} }, ProjView: { step() {} }, Weather: { update() {} },
};
const S = vm.runInNewContext(`${files.map(read).join('\n;\n')}\n;${deps}\n${read('src/fx/present.js')}\n${read('src/fx/rune.js')}\n${read('src/fx/hex.js')}\n${main}\n${api}`, platform);
S.buildRoster();
S.Particles.init();
S.Decals.ctx = new Proxy({}, { get(target, key) { return target[key] || (() => {}); } });

for (const hit of [false, true]) {
  test(`o selo do punho usa a posição do quadro atual${hit ? ' durante o hitstop' : ''}`, () => {
    const M = S.createMatch({ p1: 'rune', p2: 'monk', seed: 3, skipIntro: true });
    const [F, O] = M.fighters;
    F.x = -70; O.x = hit ? 60 : 700;
    F.face = 1; O.face = -1;
    const views = M.fighters.map((fighter, i) => S.makeFighterView(fighter, i));
    Object.assign(S.G, { M, views, record: false, replaying: true, time: 0, frame: 0 });
    S.Particles.clear();
    S.startMove(M, F, 'H', 0);
    let found = false;
    for (let i = 0; i < 40 && !found; i++) {
      S.Effects.clear();
      S.stepPresented([0, 0]);
      found = M.events.some(event => event.type === 'mvfx' && event.name === 'runeFinish');
    }
    assert.ok(found, 'o golpe deve emitir o efeito de impacto');
    if (hit) assert.ok(M.hitstop > 0, 'o cenário precisa ter hitstop');
    const mark = S.Effects.list.find(effect => effect.type === 'runeSigil' && effect.r === 78);
    assert.ok(mark, 'o golpe deve criar um selo');
    assert.ok(Math.hypot(mark.p[0] - views[0].S.hF[0], mark.p[1] - views[0].S.hF[1]) < 0.01,
      `o selo deve estar na mão atual; selo ${mark.p}, mão ${views[0].S.hF}`);
  });
}

for (const hit of [false, true]) {
  test(`a magia da feiticeira acompanha a mão no quadro atual${hit ? ' durante o hitstop' : ''}`, () => {
    const M = S.createMatch({ p1: 'hex', p2: 'monk', seed: 3, skipIntro: true });
    const [F, O] = M.fighters;
    F.x = -70; O.x = hit ? 30 : 700; F.face = 1; O.face = -1;
    const views = M.fighters.map((fighter, i) => S.makeFighterView(fighter, i));
    Object.assign(S.G, { M, views, record: false, replaying: true, time: 0, frame: 0 });
    S.Particles.clear();
    S.startMove(M, F, 'H', 0);
    let found = false;
    for (let i = 0; i < 40 && !found; i++) {
      S.Effects.clear();
      S.stepPresented([0, 0]);
      found = M.events.some(e => e.type === 'mvfx' && e.name === 'hexFinish');
    }
    assert.ok(found, 'o golpe deve emitir a descarga');
    if (hit) assert.ok(M.hitstop > 0);
    const magic = S.Effects.list.find(e => e.type === 'hexShatter' && e.r === 100);
    assert.ok(magic, 'o golpe deve criar uma descarga');
    assert.ok(Math.hypot(magic.p[0] - views[0].S.hF[0], magic.p[1] - views[0].S.hF[1]) < 0.01,
      `a descarga deve partir da mão atual; efeito ${magic.p}, mão ${views[0].S.hF}`);
  });
}
