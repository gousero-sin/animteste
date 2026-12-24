// O áudio volta sozinho quando o navegador o para. O Safari marca o contexto como 'interrupted' (Mac que dormiu, troca de
// saída) e só aceita mousedown, touchend, click e teclas como gesto: sem isso o jogo inteiro ficava mudo até recarregar.
// A saída de áudio é a fronteira do navegador; o Sound é o real.
// Rodar: node --test tests/sound-wake.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const source = fs.readFileSync(path.join(root, 'src/audio/sound.js'), 'utf8');

// parâmetros com agenda (filtros, atrasos e envios do som 3D usam setTargetAtTime/setValueAtTime)
const makeParam = () => ({ value: 0, setValueAtTime() {}, setTargetAtTime() {}, linearRampToValueAtTime() {}, exponentialRampToValueAtTime() {} });
const makeNode = () => ({ gain: makeParam(), frequency: makeParam(), Q: makeParam(), delayTime: makeParam(), pan: makeParam(), threshold: {}, knee: {}, ratio: {}, attack: {}, release: {}, connect() {}, disconnect() {} });

class FakeContext {
  constructor() {
    this.state = 'suspended';
    this.sampleRate = 48000;
    this.currentTime = 1;
    this.destination = {};
    this.resumes = 0;
    this.allowResume = true;
    FakeContext.last = this;
  }
  resume() {
    this.resumes++;
    if (!this.allowResume) return Promise.reject(new Error('sem gesto'));
    this.browserSets('running');
    return Promise.resolve();
  }
  // o navegador muda o estado e avisa, como um AudioContext de verdade
  browserSets(state) {
    this.state = state;
    if (this.onstatechange) this.onstatechange();
  }
  createBuffer() { return { getChannelData: () => new Float32Array(8) }; }
  createGain() { return makeNode(); }
  createDynamicsCompressor() { return makeNode(); }
  createConvolver() { return makeNode(); }
  createBiquadFilter() { return makeNode(); }
  createDelay() { return makeNode(); }
  createStereoPanner() { return makeNode(); }
}

function load() {
  const handlers = {};
  const played = [];
  const platform = {
    console,
    window: { AudioContext: FakeContext },
    addEventListener: (type, fn) => { (handlers[type] ||= []).push(fn); },
    makeIR: () => ({}),
    SFX: { hit: () => played.push('hit') },
  };
  const Sound = vm.runInNewContext(`${source}\n;Sound`, platform);
  const fire = type => {
    assert.ok(handlers[type], `ninguém escuta ${type}`);
    for (const fn of handlers[type]) fn();
  };
  return { Sound, fire, played };
}

function started() {
  const ctx = load();
  ctx.fire('keydown');
  ctx.ac = FakeContext.last;
  assert.equal(ctx.ac.state, 'running');
  ctx.ac.resumes = 0;
  return ctx;
}

test('o primeiro gesto cria o contexto e liga o som', () => {
  const { Sound, fire, played } = load();
  fire('keydown');
  assert.equal(Sound.ready, true);
  assert.equal(FakeContext.last.state, 'running');
  Sound.sfx('hit');
  assert.deepEqual(played, ['hit']);
});

for (const gesto of ['mousedown', 'click', 'touchend', 'keyup', 'pointerdown', 'touchstart', 'keydown']) {
  test(`${gesto} liga o som, inclusive no Safari`, () => {
    const { fire } = load();
    fire(gesto);
    assert.equal(FakeContext.last.state, 'running');
  });
}

test('contexto interrompido pelo navegador pede para voltar na hora e o som continua', () => {
  const { Sound, ac, played } = started();
  ac.browserSets('interrupted');
  assert.equal(ac.resumes, 1, 'o contexto interrompido não pediu para voltar');
  assert.equal(ac.state, 'running');
  Sound.sfx('hit');
  assert.deepEqual(played, ['hit']);
});

test('interrompido e sem permissão para voltar: o próximo gesto traz o som de volta', async () => {
  const { Sound, fire, ac, played } = started();
  ac.allowResume = false;
  ac.browserSets('interrupted');
  Sound.sfx('hit');
  assert.deepEqual(played, [], 'parado, o efeito não toca');
  await new Promise(resolve => setImmediate(resolve)); // a recusa do navegador não vira erro sem tratamento
  ac.allowResume = true;
  fire('keydown');
  assert.equal(ac.state, 'running');
  Sound.sfx('hit');
  assert.deepEqual(played, ['hit']);
});

for (const volta of ['focus', 'pageshow', 'visibilitychange']) {
  test(`${volta}: voltar para o jogo acorda o áudio sem precisar de tecla`, () => {
    const { fire, ac } = started();
    ac.allowResume = false;
    ac.browserSets('suspended');
    ac.allowResume = true;
    fire(volta);
    assert.equal(ac.state, 'running');
  });
}

test('com o som tocando, gestos e trocas de aba não incomodam o contexto', () => {
  const { fire, ac } = started();
  for (const ev of ['keydown', 'mousedown', 'focus', 'pageshow', 'visibilitychange']) fire(ev);
  assert.equal(ac.resumes, 0);
});

test('contexto fechado não recebe pedido de voltar', () => {
  const { fire, ac } = started();
  ac.browserSets('closed');
  fire('keydown');
  fire('focus');
  assert.equal(ac.resumes, 0);
});
