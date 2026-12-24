// Verifica a posição das armas físicas em relação às poses que geram as hitboxes.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';
import { simFiles } from './harness.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const viewFiles = [
  'src/fighters/ragdoll.js', 'src/fighters/view.js', 'src/v2/body.js',
  'src/v2/chains.js', 'src/v3/body.js', 'src/v3/cloth.js', 'src/v3/view.js',
];
const code = [...simFiles(), ...viewFiles].map(f => fs.readFileSync(path.join(root, f), 'utf8')).join('\n;\n');
const api = vm.runInNewContext(`${code}\n;({ buildRoster, CHARS, createMatch, stepMatch, startMove, FighterViewV3, sampleSkel, IN, PX })`, { console });
api.buildRoster();

function setup(id, face, airborne = false, distance = 800) {
  const M = api.createMatch({ p1: id, p2: 'monk', seed: 7, skipIntro: true });
  const [F, O] = M.fighters;
  F.x = -face * distance / 2; O.x = face * distance / 2; F.face = face; O.face = -face;
  const view = new api.FighterViewV3(F, 0);
  const run = (n, input = 0) => {
    for (let i = 0; i < n; i++) {
      api.stepMatch(M, [input, 0]);
      view.step(F, M.hitstop > 0);
    }
  };
  run(30);
  if (airborne) { run(2, api.IN.UP); run(9); }
  return { M, F, view, run };
}

function segmentDistance(p, a, b) {
  const dx = b[0] - a[0], dy = b[1] - a[1];
  const u = Math.max(0, Math.min(1, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / (dx * dx + dy * dy)));
  return Math.hypot(p[0] - a[0] - u * dx, p[1] - a[1] - u * dy);
}

for (const [id, move, frame, airborne] of [
  ['reaper', 'JL', 6, true],
  ['reaper', 'LF2', 6, false],
  ['reaper', 'HD', 16, false],
  ['storm', 'HD', 14, false],
]) {
  for (const face of [1, -1]) {
    test(`${id}.${move}: arma acompanha a pose de colisão virada para ${face}`, () => {
      const { M, F, view, run } = setup(id, face, airborne);
      assert.equal(api.startMove(M, F, move, 0), true);
      run(frame);
      assert.equal(F.mf, frame);
      const C = api.CHARS[id], mv = C.moves[move];
      const target = api.sampleSkel(C, C.anims[mv.animId], F.mf);
      const expected = [F.x + F.face * target.tip[0], Math.min(-3, F.y + target.tip[1])];
      const S = view.S;
      assert.ok(S.tip && S.butt, 'a arma deve estar visível');
      assert.ok(Math.hypot(S.tip[0] - expected[0], S.tip[1] - expected[1]) < 26,
        `ponta visível ${S.tip} distante da pose de colisão ${expected}`);
      assert.ok(segmentDistance(S.hF, S.butt, S.tip) < 9, 'a mão deve segurar o cabo');
      if (target.P[api.PX.sbw] > 0.5 && id === 'storm') {
        assert.ok(segmentDistance(S.hB, S.butt, S.tip) < 9, 'a segunda mão deve segurar o cabo');
      }
    });
  }
}

test('em um chute a arma continua seguindo a física, sem ser presa à pose de colisão', () => {
  const { M, F, view, run } = setup('reaper', 1);
  // o coice girando: a foice vem atrás do corpo que gira (no meio do giro ela fica bem longe da pose)
  assert.equal(api.startMove(M, F, 'KB', 0), true);
  run(6);
  const C = api.CHARS.reaper, target = api.sampleSkel(C, C.anims[C.moves.KB.animId], F.mf);
  const dx = view.S.tip[0] - F.x - target.tip[0], dy = view.S.tip[1] - F.y - target.tip[1];
  assert.ok(Math.hypot(dx, dy) > 10, 'a foice deve manter a própria inércia no chute');
});

// a foice não é mais atirada como projétil (porte 4.5): na Carreira de Cova ele a larga, e ela cai de ponta à frente. A
// arma que voa como projétil é a Chave-Mestra do Mestre dos Portais
for (const [id, move, proj] of [['reaper', 'KCF', null], ['gate', 'SN', 'prtKey']]) {
  test(`${id}.${move}: a arma que sai da mão permanece oculta e volta à mão depois`, () => {
    const { M, F, view, run } = setup(id, 1);
    assert.equal(api.startMove(M, F, move, 0), true);
    run(16);
    for (let i = 0; i < 8; i++) { run(1); assert.equal(view.S.tip, undefined, `quadro ${F.mf}: a arma continua fora da mão`); }
    if (proj) assert.ok(M.projectiles.some(p => p.type === proj), 'a arma voa como projétil');
    run(28);
    assert.ok(view.S.tip && view.S.butt, 'a arma voltou');
    assert.ok(segmentDistance(view.S.hF, view.S.butt, view.S.tip) < 9, 'a mão segura o cabo');
  });
}

for (const id of ['reaper', 'storm']) {
  for (const face of [1, -1]) {
    test(`${id}: acerto real alinha a arma no primeiro quadro de hitstop e a congela (${face})`, () => {
      const { M, F, view, run } = setup(id, face, false, 110);
      assert.equal(api.startMove(M, F, 'L1', 0), true);
      for (let i = 0; i < 20 && M.hitstop === 0; i++) run(1);
      assert.ok(M.hitstop > 2, 'o golpe deve acertar e produzir hitstop');
      const C = api.CHARS[id], target = api.sampleSkel(C, C.anims[C.moves.L1.animId], F.mf);
      const expected = [F.x + F.face * target.tip[0], Math.min(-3, F.y + target.tip[1])];
      assert.ok(Math.hypot(view.S.tip[0] - expected[0], view.S.tip[1] - expected[1]) < 26,
        `ponta no início do hitstop ${view.S.tip} distante da pose de colisão ${expected}`);
      const before = { tip: [...view.S.tip], butt: [...view.S.butt], hand: [...view.S.hF] };
      run(1);
      // Mesmo uma mudança externa do quadro não deve dar outro passo durante a pausa.
      F.mf++; F.af++;
      run(1);
      assert.deepEqual([...view.S.tip], before.tip);
      assert.deepEqual([...view.S.butt], before.butt);
      assert.deepEqual([...view.S.hF], before.hand);
    });
  }
}
