// Telhados da Cidade Proibida (F5 do update de cenários): registro no Bastidor, catálogo e zonas do palco, luta
// determinística, lutas antigas intactas e a vista viva (gongo, andorinhas, telhas, crepúsculo) sem NaN.
// Ficha: docs/cenarios-update/fichas/telhados.md.
import test from 'node:test';
import assert from 'node:assert/strict';
import { simBundle, fingerprint, loadView, drawFrame, fakeGame, allFinite, arr, CAM } from './cenarios-f5-harness.mjs';

const DT = 1 / 60;

test('catálogo próprio: telha (arremesso), mastro (golpe) e escudo de bronze (metal, defesa)', () => {
  const S = simBundle();
  const P = S.palcoOf('telhados');
  assert.equal(P.propsMode, 'replace');
  assert.deepEqual(arr(S.STAGE_PROPS.telhados.map(p => p.kind)), ['telTile', 'telMast', 'telShield']);
  assert.deepEqual(arr(P.props.map(p => p.use)), ['throw', 'swing', 'shield']);
  assert.deepEqual(arr(P.props.map(p => p.mat)), ['ceramic', 'wood', 'metal']);
  assert.ok(P.props.find(p => p.kind === 'telShield').metal);
});

test('zonas: gongo, telhas soltas e mastro, com os dados que a F4/F6 vão ler', () => {
  const S = simBundle();
  const [gongo] = S.palZonesAt('telhados', -580, 'fixture');
  assert.equal(gongo.name, 'gongo');
  assert.equal(gongo.radius, 260); assert.equal(gongo.push, 8); assert.equal(gongo.cd, 240);
  const [solta] = S.palZonesAt('telhados', 300, 'hazard');
  assert.equal(solta.name, 'telhasSoltas'); assert.equal(solta.frames, 20);
  assert.equal(S.palZonesAt('telhados', 530, 'fixture')[0].spawn, 'telMast');
  assert.deepEqual(arr(S.palZonesAt('telhados', 0)), []);
});

test('luta nos Telhados: mesma semente, mesma luta; props só do catálogo dele', () => {
  const a = fingerprint(simBundle(), { stage: 'telhados' });
  const b = fingerprint(simBundle(), { stage: 'telhados' });
  assert.equal(a.h, b.h);
  assert.ok(a.kinds.length > 0);
  for (const k of a.kinds) assert.ok(['telTile', 'telMast', 'telShield'].includes(k), k);
  assert.notEqual(a.h, fingerprint(simBundle(), { stage: 'mercado' }).h, 'cenários diferentes, props diferentes, lutas diferentes');
});

test('vista: registrado com nome, glifo, parede lisa (telha depois), música e sons próprios', () => {
  const V = loadView();
  const st = V.STAGES.telhados;
  assert.ok(st && st.bastidor);
  assert.equal(st.name, 'Telhados da Cidade Proibida');
  assert.equal(st.glyph, '瓦');
  assert.ok(V.STAGE_ORDER.includes('telhados'));
  assert.equal(typeof V.WALL_ART.telhados, 'function');
  assert.equal(st.audio, undefined);
  assert.equal(typeof V.SONGS.telhados.voice, 'function');
  for (const k of ['telGongo', 'telTelha', 'telRevoada']) assert.equal(typeof V.SFX[k], 'function', k);
  for (const k of ['telTile', 'telMast', 'telShield']) assert.equal(typeof V.PRP_ART[k], 'function', k);
});

test('vista: quadro inteiro sem erro nem NaN, na seleção, no começo e no fim do entardecer', () => {
  const V = loadView(), st = V.STAGES.telhados;
  st.reset();
  assert.deepEqual(drawFrame(V, st, null).bad, []);
  const G = fakeGame();
  for (let i = 0; i < 90; i++) st.step(DT, G);
  for (const k of [0, 0.5, 1]) {
    V.Alvorada.fixed = k;
    const { bad, log } = drawFrame(V, st, G, 3);
    assert.deepEqual(bad, [], `k ${k}`);
    assert.ok(log.length > 300);
  }
  V.Alvorada.fixed = null;
});

test('crepúsculo: fora da luta é o começo da tarde; na luta anda com o round e o cronômetro', () => {
  const V = loadView(), st = V.STAGES.telhados;
  st.reset();
  assert.equal(V.Tel.dusk(CAM), 0.3, 'sem luta');
  const G = fakeGame({ round: 1, timer: 99 * 60 });
  st.step(DT, G);
  const k0 = V.Tel.dusk(CAM);
  assert.ok(k0 < 0.05, `começo da luta: ${k0}`);
  assert.equal(V.Tel.dusk({ ...CAM }), 0.3, 'outra câmera (miniatura do carrossel) não lê a luta');
  const late = fakeGame({ round: 3, timer: 10 });
  st.step(DT, late);
  for (let i = 0; i < 600; i++) { late.frame++; V.Tel.dusk(CAM); }
  assert.ok(V.Tel.dusk(CAM) > 0.6, 'round 3 no fim: o sol já se pôs');
});

test('gongo: golpe forte perto toca, golpe longe não; corpo arremessado passando também toca', () => {
  const V = loadView(), st = V.STAGES.telhados, G = fakeGame();
  st.reset();
  st.onEvent({ type: 'hit', big: 2, px: 200, py: -150, dir: 1 }, G);
  assert.equal(V.Tel.gong.ring, 0, 'longe do gongo');
  st.onEvent({ type: 'hit', big: 1, px: V.TEL_GONG.x + 40, py: -160, dir: 1 }, G);
  assert.ok(V.Tel.gong.ring > 0.5);
  assert.ok(V.sons.includes('telGongo'));
  for (let i = 0; i < 10; i++) st.step(DT, G);
  assert.ok(Math.abs(V.Tel.gong.th) > 0.01, 'o disco balança nas cordas');
  assert.ok(V.Tel.birds.some(b => b.free > 0), 'as andorinhas levantam voo');
  for (let i = 0; i < 60 * 6; i++) st.step(DT, G);
  assert.ok(V.Tel.gong.ring < 0.05, 'o som morre');
  const F = G.M.fighters[1];
  Object.assign(F, { x: -580, y: -150, vx: -900, st: 'juggle' });
  st.step(DT, G);
  assert.ok(V.Tel.gong.ring > 0.5, 'atravessou e tocou');
  assert.ok(allFinite(V.Tel.gong) && allFinite(V.Tel.birds));
});

test('KO: gongo no tom grave de onde for o golpe, bando inteiro voa, telhas pulam e escorregam pela água do telhado', () => {
  const V = loadView(), st = V.STAGES.telhados, G = fakeGame();
  st.reset();
  st.onEvent({ type: 'hit', big: 2, ko: true, px: 300, py: -120, x: 200, y: 0, dir: 1 }, G);
  assert.ok(V.Tel.gong.ring > 1 && V.Tel.gong.deep === 1);
  assert.ok(V.Tel.birds.every(b => b.free > 0));
  assert.ok(V.Tel.chips.length >= 10);
  for (let i = 0; i < 40; i++) st.step(DT, G);
  assert.ok(V.Tel.chips.some(c => c.slide && c.y > 20), 'escorregando para a câmera');
  for (let i = 0; i < 60 * 9; i++) st.step(DT, G);
  assert.equal(V.Tel.chips.length, 0, 'somem no fim da água do telhado');
  assert.ok(V.Tel.birds.every(b => b.free <= 0), 'o bando volta a circular');
  assert.ok(allFinite(V.Tel.motes) && allFinite(V.Tel.birds));
});
