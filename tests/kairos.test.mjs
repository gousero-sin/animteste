// Motor 4.0 (Kairos): testes da parte sem navegador. Mistura de poses, espaçamento dos golpes e corpo solto.
import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { simFiles } from './harness.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const visual = ['src/fighters/ragdoll.js', 'src/fighters/view.js', 'src/v2/body.js', 'src/v2/chains.js', 'src/v3/body.js', 'src/v3/cloth.js', 'src/v3/view.js', 'src/v4/mixer.js', 'src/v4/phys.js', 'src/v4/body.js', 'src/v4/view.js'];
const code = [...simFiles(), ...visual].map(f => fs.readFileSync(path.join(root, f), 'utf8')).join('\n;\n');
const ctx = vm.createContext({ console, location: { search: '?motor=4' } });
const S = vm.runInContext(`${code}\n;({ buildRoster, createMatch, stepMatch, makeFighterView, FighterViewV4, KairosBody, PoseMixer, AddSpring, PhysRope, OrbitSwarm, k4SpacedFrame, moveOf, CHARS, PX, NP, IN, startMove, DT })`, ctx);
S.buildRoster();

test('espaçamento é identidade nos quadros ativos e nas pontas do golpe', () => {
  const s = 10, a = 4, end = 30;
  for (let f = s; f <= s + a; f++) assert.equal(S.k4SpacedFrame(f, s, a, end), f);
  assert.equal(S.k4SpacedFrame(0, s, a, end), 0);
  assert.equal(S.k4SpacedFrame(end, s, a, end), end);
  assert.ok(S.k4SpacedFrame(5, s, a, end) < 5, 'antecipação segura');
  assert.ok(S.k4SpacedFrame(22, s, a, end) > 22, 'recuperação sai rápido');
  for (let f = 0; f < end; f++) assert.ok(S.k4SpacedFrame(f + 1, s, a, end) >= S.k4SpacedFrame(f, s, a, end), 'o tempo não anda para trás');
});

test('emenda por inércia: não há salto no quadro da troca e chega no alvo', () => {
  const seed = S.CHARS.ronin.seed, M = new S.PoseMixer(seed), out = new Float32Array(S.NP);
  const A = Float32Array.from(seed), B = Float32Array.from(seed);
  B[S.PX['hF.0']] += 80;
  for (let i = 0; i < 20; i++) M.mix(A, S.DT, out);
  const before = out[S.PX['hF.0']];
  M.transition(B, 6);
  M.mix(B, S.DT, out);
  assert.ok(Math.abs(out[S.PX['hF.0']] - before) < 40, 'sem salto no primeiro quadro');
  for (let i = 0; i < 90; i++) M.mix(B, S.DT, out);
  assert.ok(Math.abs(out[S.PX['hF.0']] - B[S.PX['hF.0']]) < 0.05, 'assenta na pose');
});

test('emenda em movimento leva a velocidade adiante', () => {
  const seed = S.CHARS.ronin.seed, i = S.PX['hF.0'];
  const first = moving => {
    const M = new S.PoseMixer(seed), out = new Float32Array(S.NP), T = Float32Array.from(seed);
    for (let k = 0; k < 10; k++) { if (moving) T[i] += 6; else T[i] = seed[i] + 60; M.mix(T, S.DT, out); }
    if (!moving) M.mix(T, S.DT, out);
    M.transition(Float32Array.from(seed), 6);
    M.mix(seed, S.DT, out);
    return out[i];
  };
  assert.ok(first(true) > first(false), 'quem vinha embalado demora mais a voltar');
});

test('todos os lutadores rodam no motor 4 com ?motor=4, sem NaN', () => {
  for (const id of Object.keys(S.CHARS)) {
    const M = S.createMatch({ p1: id, p2: 'monk', seed: 3, skipIntro: true }), F = M.fighters[0];
    const v = S.makeFighterView(F, 0);
    assert.ok(v instanceof S.FighterViewV4, id);
    assert.ok(v.body instanceof S.KairosBody, id);
    for (let f = 0; f < 200; f++) {
      S.stepMatch(M, [f === 30 ? S.IN.LIGHT : f === 60 ? S.IN.SPECIAL : 0, 0]);
      v.step(F, M.hitstop > 0);
    }
    for (const j of ['hip', 'neck', 'head', 'hF', 'fF']) assert.ok(Number.isFinite(v.S[j][0]) && Number.isFinite(v.S[j][1]), `${id}.${j}`);
  }
});

test('golpe longe do centro de massa faz o corpo solto girar', () => {
  const M = S.createMatch({ p1: 'ronin', p2: 'monk', seed: 3, skipIntro: true }), F = M.fighters[0];
  const v = S.makeFighterView(F, 0);
  for (let f = 0; f < 10; f++) { S.stepMatch(M, [0, 0]); v.step(F, false); }
  const B = v.body, c = B.com();
  B.hit(c[0], c[1] - 110, 900, 0);
  const headV = B.v.head[0], footV = B.v.fF[0];
  assert.ok(headV > footV, 'a parte de cima recebe mais que os pés');
});

test('corda e enxame seguem a âncora e nunca atravessam o chão', () => {
  const R = new S.PhysRope(8, 120);
  for (let i = 0; i < 120; i++) R.step([i * 2, -60]);
  for (const p of R.pts) assert.ok(p[1] <= 0.001);
  assert.ok(R.pts[0][0] === 238);
  const O = new S.OrbitSwarm(5, { radius: 80 });
  for (let i = 0; i < 240; i++) O.step(100, -100, i / 60);
  for (const q of O.items) assert.ok(Math.hypot(q.x - 100, (q.y + 100)) < 120);
});
