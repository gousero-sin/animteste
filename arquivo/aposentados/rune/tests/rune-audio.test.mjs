import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';

const synth = fs.readFileSync(new URL('../src/audio/synth.js', import.meta.url), 'utf8');
const runePath = new URL('../src/audio/sfx-rune.js', import.meta.url);
// O arquivo só é opcional enquanto os sons ainda não foram implementados.
const rune = fs.existsSync(runePath) ? fs.readFileSync(runePath, 'utf8') : '';
const { SFX } = vm.runInNewContext(`${synth}\n;const SFX = {};\n${rune}\n;({ SFX })`);

function makeAudio() {
  const nodes = [];
  const param = () => ({
    events: [],
    setValueAtTime(value, time) { this.events.push({ value, time }); },
    linearRampToValueAtTime(value, time) { this.events.push({ value, time }); },
    exponentialRampToValueAtTime(value, time) { this.events.push({ value, time }); },
  });
  const node = kind => {
    const n = {
      kind, connections: [],
      frequency: param(), detune: {}, gain: param(), Q: {}, pan: {},
      connect(dest) { this.connections.push(dest); },
      start(time) { this.startTime = time; },
      stop(time) { this.stopTime = time; },
    };
    nodes.push(n);
    return n;
  };
  const ac = {
    createOscillator: () => node('oscillator'),
    createBufferSource: () => node('noise'),
    createGain: () => node('gain'),
    createBiquadFilter: () => node('filter'),
  };
  const X = { ac, sfx: {}, nb: { duration: 4 }, bb: { duration: 4 }, R: () => 0.5 };
  return { X, nodes };
}

function play(name, gain = 1) {
  assert.equal(typeof SFX[name], 'function', `${name} precisa estar registrado`);
  const audio = makeAudio();
  SFX[name](audio.X, 5, gain);
  return audio;
}

test('cada som rúnico agenda fontes e envelopes Web Audio válidos', () => {
  for (const name of ['runeCast', 'runeHit', 'runeInscribe', 'runeDetonate', 'runeBurst']) {
    const { nodes } = play(name);
    const sources = nodes.filter(n => n.kind === 'oscillator' || n.kind === 'noise');
    assert.ok(sources.some(n => n.kind === 'oscillator'), `${name}: falta tom`);
    assert.ok(sources.some(n => n.kind === 'noise'), `${name}: falta textura`);
    for (const source of sources) {
      assert.ok(source.startTime >= 5, `${name}: fonte antes do evento`);
      assert.ok(source.stopTime > source.startTime, `${name}: duração inválida`);
      assert.ok(source.stopTime - 5 <= 1.8, `${name}: duração excessiva`);
      assert.ok(source.connections.length, `${name}: fonte não conectada`);
    }
    for (const n of nodes) for (const p of [n.frequency, n.gain]) {
      let last = 0;
      for (const e of p.events) {
        assert.ok(Number.isFinite(e.value) && e.value > 0, `${name}: valor inválido`);
        assert.ok(Number.isFinite(e.time) && e.time >= last, `${name}: agenda inválida`);
        last = e.time;
      }
    }
  }
});

test('a conjuração sobe em notas e o impacto combina grave físico e brilho mágico', () => {
  const cast = play('runeCast').nodes.filter(n => n.kind === 'oscillator');
  const notes = cast.map(n => ({ time: n.startTime, f: n.frequency.events[0].value }));
  assert.ok(notes.some(a => notes.some(b => b.time > a.time && b.f > a.f)), 'a conjuração deve formar um arpejo ascendente');
  const hit = play('runeHit').nodes.filter(n => n.kind === 'oscillator');
  assert.ok(hit.some(n => n.frequency.events[0].value < 200), 'o impacto precisa de corpo grave');
  assert.ok(hit.some(n => n.frequency.events[0].value > 600), 'o impacto precisa de brilho rúnico');
});

test('o volume recebido controla proporcionalmente os envelopes sonoros', () => {
  for (const name of ['runeCast', 'runeHit', 'runeInscribe', 'runeDetonate', 'runeBurst']) {
    const peaks = gain => play(name, gain).nodes.filter(n => n.kind === 'gain').map(n => n.gain.events[1].value);
    const full = peaks(1), half = peaks(0.5);
    assert.equal(full.length, half.length);
    assert.ok(full.length > 0);
    full.forEach((peak, i) => {
      assert.ok(peak <= 1, `${name}: pico excessivo`);
      assert.ok(Math.abs(half[i] * 2 - peak) < 1e-10, `${name}: ganho não aplicado`);
    });
  }
});


test('marcar e detonar têm assinaturas sonoras distintas', () => {
  const inscribe = play('runeInscribe').nodes.filter(n => n.kind === 'oscillator');
  assert.ok(inscribe.length >= 2, 'a inscrição precisa de mais de uma ressonância');
  assert.ok(inscribe.some(n => n.frequency.events[0].value > 900), 'a marca deve ter uma ressonância aguda');
  const detonate = play('runeDetonate').nodes.filter(n => n.kind === 'oscillator');
  assert.ok(detonate.some(n => n.frequency.events[0].value < 120), 'a detonação deve ter corpo grave');
  assert.ok(detonate.some(n => n.frequency.events[0].value > 900), 'a detonação deve ter fragmentos agudos');
});

test('o clímax do supremo combina impacto grave e acorde simultâneo', () => {
  const tones = play('runeBurst').nodes.filter(n => n.kind === 'oscillator');
  assert.ok(tones.some(n => n.frequency.events[0].value < 120), 'falta o impacto grave');
  assert.ok(tones.some(note => tones.filter(other =>
    other.startTime === note.startTime && other.frequency.events[0].value >= 200
  ).length >= 3), 'o supremo precisa de um acorde com pelo menos três notas simultâneas');
});
