// Exercita o feedback visual da lança com a simulação, a vista e os efeitos reais.
import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { simFiles } from './harness.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const files = [...simFiles(),
  'src/fx/particles.js', 'src/fx/decals.js', 'src/fx/effects.js', 'src/fx/presets.js',
  'src/fighters/ragdoll.js', 'src/fighters/view.js', 'src/v2/body.js',
  'src/v2/chains.js', 'src/v3/body.js', 'src/v3/cloth.js', 'src/v3/view.js',
  'src/v4/mixer.js', 'src/v4/phys.js', 'src/v4/body.js', 'src/v4/view.js',
];
const source = files.map(file => fs.readFileSync(path.join(root, file), 'utf8')).join('\n;\n');
const stormFx = fs.readFileSync(path.join(root, 'src/fx/storm.js'), 'utf8');
const reaperFx = fs.readFileSync(path.join(root, 'src/fx/reaper.js'), 'utf8');
const sound = fs.readFileSync(path.join(root, 'src/audio/sound.js'), 'utf8');
const present = fs.readFileSync(path.join(root, 'src/fx/present.js'), 'utf8');
const main = fs.readFileSync(path.join(root, 'src/main.js'), 'utf8').replace(/\nboot\(\);\s*$/, '\n');
// O sintetizador representa a saída de áudio externa; Sound e Present são reais.
const env = `const soundOutput = []; const SFX = { stomp() { soundOutput.push('stomp'); }, whoosh() { soundOutput.push('whoosh'); } }; const Supreme = { extra: {} };`;
const api = `\n;({ buildRoster, createMatch, stepMatch, startMove, makeFighterView, FighterViewV3, FighterViewV4, CHARS, sampleAnim, PX, NP, FXP, Effects, Particles, Decals, Sound, Present, soundOutput, G, stepPresented })`;
const platform = {
  console, addEventListener() {}, location: { search: '' }, STAGES: { temple: {} }, Display: { view: {} },
  HUD: { onEvent() {} }, Camera: { shake() {}, kick() {}, update() {} },
  ScreenFX: { doFlash() {}, doInvert() {} }, ProjView: { step() {} }, Weather: { update() {} },
};
const S = vm.runInNewContext(`${source}\n;${env}\n${sound}\n${present}\n${stormFx}\n${reaperFx}\n${main}${api}`, platform);
S.buildRoster();
S.Particles.init();
S.Sound.ready = true;
S.Sound.ac = { state: 'running', currentTime: 1 };
S.Sound.X = {};
// O canvas é a fronteira gráfica do navegador; a lógica de efeitos e marcas é real.
S.Decals.ctx = new Proxy({}, { get(target, prop) { return target[prop] || (() => {}); } });

function setup(id = 'storm') {
  const match = S.createMatch({ p1: id, p2: 'monk', seed: 3, skipIntro: true });
  const F = match.fighters[0];
  F.x = -500;
  match.fighters[1].x = 700;
  // a vista real de cada lutador (a lança, o ceifador e o monge no motor 4.0; o Rōnin no 3.0)
  return { match, F, view: S.makeFighterView(F, 0) };
}

test('os efeitos rodam sobre a vista do motor 4.0 e os raios têm forma própria', () => {
  const { view } = setup();
  assert.ok(view instanceof S.FighterViewV4, 'a lança usa a vista do Kairos');
  const { view: reaper } = setup('reaper');
  assert.ok(reaper instanceof S.FighterViewV4, 'o ceifador também passou para o Kairos');
  const { view: monk } = setup('monk');
  assert.ok(monk instanceof S.FighterViewV4, 'o monge também passou para o Kairos');
  // versão final: o Rōnin foi refeito no 4.5; o Mestre das Horas segue no 3.0
  const { view: other } = setup('chrono');
  assert.ok(!(other instanceof S.FighterViewV4), 'o Mestre das Horas continua no 3.0');
  assert.ok(S.FXP && typeof S.Effects.spawn('stmBolt', { a: [0, 0], b: [10, 10] }) === 'object', 'raio curto próprio');
  assert.ok(typeof S.Effects.spawn('stmSky', { p: [0, 0] }) === 'object', 'raio do céu próprio');
});

test('a estocada tem descarga e rastro na fase ativa e retorna à guarda', () => {
  const anim = S.CHARS.storm.anims['mv.L1'];
  const active = S.sampleAnim(anim, 7, new Float32Array(S.NP));
  const recovered = S.sampleAnim(anim, 22, new Float32Array(S.NP));
  assert.ok(active[S.PX.zap] > 0.4, 'a lança deve brilhar na estocada');
  assert.ok(active[S.PX.gh] > 0.3, 'a estocada deve deixar rastro');
  assert.ok(recovered[S.PX.zap] <= 0.2 && recovered[S.PX.gh] === 0, 'o efeito termina na guarda');
});

test('a lança elétrica deixa rastro breve acompanhando o movimento real', () => {
  const { match, F, view } = setup();
  S.Effects.clear();
  S.startMove(match, F, 'HF', 0);
  for (let i = 0; i < 22; i++) {
    S.stepMatch(match, [0, 0]);
    view.step(F, false);
    S.FXP.charFx('frame', F, view, null);
  }
  const bolts = S.Effects.list.filter(effect => effect.type === 'stmBolt');
  assert.ok(bolts.length > 0, 'a investida deve produzir faíscas na trajetória da ponta');
  assert.ok(bolts.length <= 11, 'o rastro deve ser limitado para não poluir a tela');
  for (const effect of bolts) assert.ok(Math.hypot(effect.b[0] - effect.a[0], effect.b[1] - effect.a[1]) < 150);
});

test('o efeito da arma não aparece quando ela está oculta', () => {
  const { match, F, view } = setup();
  S.startMove(match, F, 'HF', 0);
  for (let i = 0; i < 12; i++) { S.stepMatch(match, [0, 0]); view.step(F, false); }
  view.t = 12;
  S.Effects.clear();
  S.FXP.charFx('frame', F, view, null);
  assert.ok(S.Effects.list.length > 0, 'o quadro precisa produzir descarga com a lança visível');
  view.S.tip = null;
  S.Effects.clear();
  S.FXP.charFx('frame', F, view, null);
  assert.equal(S.Effects.list.length, 0);
});

test('o golpe da lança marca o chão apenas quando a ponta física o alcança', () => {
  const { F, view } = setup();
  view.S.tip = [25, -120];
  S.Effects.clear();
  S.FXP.move('spearSlam', F, view);
  assert.ok(S.Effects.list.some(effect => effect.type === 'stmBolt'), 'a descarga deve partir da ponta');
  assert.ok(!S.Effects.list.some(effect => effect.type === 'ring'), 'não deve haver impacto no chão com a ponta no ar');

  view.S.tip = [85, -4];
  S.Effects.clear();
  S.FXP.move('spearSlam', F, view);
  const impact = S.Effects.list.find(effect => effect.type === 'ring');
  assert.ok(impact, 'a ponta junto ao chão deve criar impacto');
  assert.equal(impact.p[0], 85, 'o impacto acompanha a ponta da lança');
});

test('o pouso do mergulho ainda produz impacto mesmo se a lança estiver no ar', () => {
  const { F, view } = setup();
  F.st = 'land';
  F.y = 0;
  view.S.tip = [25, -120];
  S.Effects.clear();
  S.FXP.move('spearSlam', F, view);
  const impact = S.Effects.list.find(effect => effect.type === 'ring');
  assert.ok(impact, 'o pouso deve gerar impacto no chão');
  assert.equal(impact.p[0], F.x, 'o impacto fica junto ao lutador que pousou');
});

for (const [id, name] of [['storm', 'spearSlam'], ['reaper', 'scytheChop']]) {
  test(`${id}: som de contato acompanha o chão, sem bater no ar`, () => {
    const { match, F, view } = setup(id);
    const game = { M: match, views: [view], replaying: true };
    const event = { type: 'mvfx', slot: 0, name };
    S.soundOutput.length = 0;
    S.Sound.last.clear();
    S.Sound.recent.length = 0;
    S.Sound.ac.currentTime += 1;
    F.st = 'attack';
    view.S.tip = [25, -120];
    S.Present.handle(event, game);
    assert.equal(S.soundOutput.length, 0, 'a arma no ar não deve tocar som de impacto');

    S.Sound.ac.currentTime += 1;
    view.S.tip = [85, -4];
    S.Present.handle(event, game);
    assert.equal(S.soundOutput.length, 1, 'contato da arma deve tocar o impacto');
    assert.equal(S.soundOutput[0], 'stomp');
  });
}

test('eventos não relacionados continuam tocando o som associado', () => {
  const { match, view } = setup();
  const game = { M: match, views: [view], replaying: true };
  S.soundOutput.length = 0;
  S.Sound.ac.currentTime += 1;
  S.Present.handle({ type: 'mvfx', slot: 0, name: 'twirlWind' }, game);
  assert.equal(S.soundOutput[0], 'whoosh');
});

test('pouso da lança continua tocando o som de impacto mesmo com a ponta no ar', () => {
  const { match, F, view } = setup();
  const game = { M: match, views: [view], replaying: true };
  S.soundOutput.length = 0;
  S.Sound.ac.currentTime += 1;
  F.st = 'land';
  F.y = 0;
  view.S.tip = [25, -120];
  S.Present.handle({ type: 'mvfx', slot: 0, name: 'spearSlam' }, game);
  assert.equal(S.soundOutput[0], 'stomp');
});

for (const [id, move, name, color] of [['reaper', 'H', 'scytheChop', '255,120,130'], ['storm', 'HD', 'spearSlam', '255,240,160']]) {
  for (const hit of [false, true]) {
    test(`${id}: contato usa a arma do quadro atual${hit ? ' durante hitstop' : ''}`, () => {
      const M = S.createMatch({ p1: id, p2: 'monk', seed: 3, skipIntro: true });
      const [F, O] = M.fighters;
      F.x = -70; O.x = hit ? 70 : 700;
      F.face = 1; O.face = -1;
      const views = M.fighters.map((fighter, i) => S.makeFighterView(fighter, i));
      Object.assign(S.G, { M, views, record: false, replaying: true, time: 0, frame: 0 });
      S.Effects.clear();
      S.soundOutput.length = 0;
      S.Sound.last.clear();
      S.Sound.recent.length = 0;
      S.Sound.ac.currentTime += 1;
      S.startMove(M, F, move, 0);
      let found = false;
      for (let i = 0; i < 30 && !found; i++) {
        S.Effects.clear();
        S.stepPresented([0, 0]);
        found = M.events.some(event => event.type === 'mvfx' && event.name === name);
      }
      assert.ok(found, 'o golpe deve emitir seu evento de contato');
      if (hit) assert.ok(M.hitstop > 0, 'o cenário precisa iniciar pausa de impacto');
      assert.ok(views[0].S.tip[1] >= -28, `a arma deve estar junto ao chão no quadro atual (${views[0].S.tip[1]})`);
      const ring = S.Effects.list.find(effect => effect.type === 'ring' && effect.color === color);
      assert.ok(ring, 'o impacto deve acompanhar a arma atual');
      assert.ok(Math.abs(ring.p[0] - views[0].S.tip[0]) < 0.01, 'o impacto deve partir da ponta atual');
      assert.ok(S.soundOutput.includes('stomp'), 'o som deve acompanhar o impacto');
    });
  }
}
