import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import { simFiles } from './harness.mjs';

const files = [...simFiles(), 'src/fighters/ragdoll.js', 'src/fighters/view.js', 'src/v2/body.js', 'src/v2/chains.js', 'src/v3/body.js', 'src/v3/cloth.js', 'src/v3/view.js'];
const code = files.map(f => fs.readFileSync(new URL('../' + f, import.meta.url), 'utf8')).join('\n;\n');
const api = vm.runInNewContext(code + ';({buildRoster,CHARS,createMatch,stepMatch,startMove,FighterViewV3,sampleSkel})', { console });
api.buildRoster();

// versão final: o Monge do Gelo refeito não tem mais a espada de gelo (a pá é arma longa); fica a ninja
for (const [id, move] of [['ninja','HF'], ['ninja','SF']]) for (const face of [1,-1]) {
  test(`${id}.${move} acompanha a hitbox no acerto e mantém a arma congelada (${face})`, () => {
    const M = api.createMatch({ p1: id, p2: 'monk', skipIntro: true, seed: 5 });
    const [F,O] = M.fighters; F.x = -55 * face; O.x = 55 * face; F.face = face; O.face = -face;
    const view = new api.FighterViewV3(F, 0);
    const step = () => { api.stepMatch(M,[0,0]); view.step(F,M.hitstop > 0); };
    for (let i = 0; i < 20; i++) step();
    api.startMove(M,F,move,0);
    for (let i = 0; i < 50 && !M.hitstop; i++) step();
    assert.ok(M.hitstop > 0, 'precisa ocorrer acerto real');
    const C = api.CHARS[id], target = api.sampleSkel(C,C.anims[C.moves[move].animId],F.mf);
    assert.ok(view.S.swTip && target.swTip, 'arma deve estar visível');
    const expected = [F.x + F.face * target.swTip[0], F.y + target.swTip[1]];
    const distance = Math.hypot(view.S.swTip[0] - expected[0], view.S.swTip[1] - expected[1]);
    assert.ok(distance < 30, `ponta distante ${distance.toFixed(1)}`);
    assert.ok(Math.hypot(view.S.swBase[0] - view.S.hF[0], view.S.swBase[1] - view.S.hF[1]) < 1, 'arma presa à mão');
    assert.ok(Math.abs(Math.hypot(view.S.eF[0] - view.S.neck[0], view.S.eF[1] - view.S.neck[1]) - view.R.ua) < 1, 'braço permanece ligado ao tronco');
    assert.ok(Math.abs(Math.hypot(view.S.hF[0] - view.S.eF[0], view.S.hF[1] - view.S.eF[1]) - view.R.fa) < 1, 'antebraço mantém seu comprimento');
    const tip = [...view.S.swTip]; step();
    assert.deepEqual([...view.S.swTip], tip, 'arma congelada durante hitstop');
  });
}

test('a lâmina mantém a inércia em chutes sem hitbox na arma', () => {
  const M = api.createMatch({ p1: 'ninja', p2: 'monk', skipIntro: true, seed: 5 });
  const [F,O] = M.fighters; F.x = -400; O.x = 400;
  const view = new api.FighterViewV3(F, 0);
  const step = () => { api.stepMatch(M, [0,0]); view.step(F, M.hitstop > 0); };
  for (let i = 0; i < 20; i++) step();
  api.startMove(M, F, 'K', 0);
  for (let i = 0; i < 10; i++) step();
  assert.equal(view.body.shortImpact, null);
  assert.ok(view.S.swTip, 'a adaga continua visível');
});
