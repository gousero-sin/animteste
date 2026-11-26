// Testes dos props de cenário (Leva das Mergies): todos os 11 cenários têm catálogo próprio,
// spawn discreto (máx. 2), física determinística, impacto/quebra e API magnética.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { loadSim } from './harness.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = f => fs.readFileSync(path.join(root, f), 'utf8');
const ALL_STAGES = ['temple', 'storm', 'lava', 'abismo', 'beco', 'necropole', 'acrecao', 'lunar', 'recife', 'quebramar', 'conves', 'santuario', 'lux'];

test('todos os 11 cenários têm props próprios com ao menos um metálico e arte cadastrada', () => {
  const ctx = vm.createContext({
    ARENA: { half: 1000, wallPad: 34 }, DT: 1 / 60, TAU: Math.PI * 2,
    clamp: (v, a, b) => Math.max(a, Math.min(b, v)),
    lerp: (a, b, t) => a + (b - a) * t,
    sgn: v => (v > 0 ? 1 : v < 0 ? -1 : 0),
    approach: (v, t, d) => (v < t ? Math.min(t, v + d) : Math.max(t, v - d)),
    FXP: { events: {} }, Particles: { burst() {} }, PT: { SPARK: 1, SHARD: 2, DUST: 3 },
    Sound: { sfx() {} }, Camera: { shake() {} },
  });
  const R = vm.runInContext(read('src/engine/props.js') + '\n;\n' + read('src/fx/props.js') + '\n;({ STAGE_PROPS, PRP_ART })', ctx);
  for (const st of ALL_STAGES) {
    const list = R.STAGE_PROPS[st];
    assert.ok(Array.isArray(list) && list.length >= 3, `${st} tem >= 3 props`);
    assert.ok(list.some(p => p.metal), `${st} tem ao menos 1 prop metálico`);
    for (const p of list) {
      assert.equal(typeof R.PRP_ART[p.kind], 'function', `arte de ${p.kind} existe`);
    }
  }
});

test('props spawnam discretamente (2 por vez) em todos os cenários e ficam fora sem opts.stage', () => {
  const S = loadSim();
  const M0 = S.createMatch({ p1: 'destiny', p2: 'crown', seed: 42, skipIntro: true });
  assert.equal(M0.props.length, 0, 'sem stage não spawna props (preserva testes legados)');

  for (const st of ALL_STAGES) {
    const M = S.createMatch({ p1: 'destiny', p2: 'crown', stage: st, seed: 101, skipIntro: true });
    assert.equal(M.props.length, 2, `${st} começa com 2 props`);
    assert.ok(M.props.every(p => p.stage === st), `${st} só spawna props do próprio cenário`);
    assert.ok(M.props.some(p => p.metal), `${st} começa com ao menos um prop metálico`);
    for (let i = 0; i < 60; i++) S.stepMatch(M, [0, 0]);
    for (const p of M.props) {
      assert.ok(Number.isFinite(p.x) && Number.isFinite(p.y), `${st}: posição finita`);
    }
  }
});

test('simulação com props é 100% determinística e structuredClone-safe', () => {
  const S = loadSim();
  const run = () => {
    const M = S.createMatch({ p1: 'destiny', p2: 'constantino', stage: 'beco', seed: 777, skipIntro: true });
    const a = S.createAI(0, 'aggressive', 11), b = S.createAI(1, 'chaotic', 22);
    for (let i = 0; i < 360; i++) S.stepMatch(M, [S.aiInput(a, M), S.aiInput(b, M)]);
    const snap = structuredClone(M.props);
    return { props: snap, hp: M.fighters.map(f => f.hp), x: M.fighters.map(f => Math.round(f.x)) };
  };
  assert.deepEqual(run(), run());
});
