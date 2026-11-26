import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { loadFinal } from './final-harness.mjs';

const scripts = ['src/v4/phys.js', 'src/fighters/draw-samael-rig.js'];
const viewCode = scripts.map(file => readFileSync(new URL('../' + file, import.meta.url), 'utf8')).join('\n;\n');
const S = loadFinal('samael', viewCode + `
  globalThis.samaelView = (F, pose) => {
    const rig = CHAR_DEFS.samael.rig;
    const P = resolvePose(pose, CHAR_DEFS.samael.poses);
    return solvePose(P, makeRig(rig), F.x, F.y, F.face);
  };
  CHARS.samaelView = {
    attach: smlAttach,
    pose: globalThis.samaelView,
  };
`);

test('Samael recolhe as asas em solo e volta a revelá-las durante o voo', () => {
  const M = S.createMatch({ p1: 'samael', p2: 'decker', skipIntro: true });
  const F = M.fighters[0], view = S.CHARS.samaelView;
  const extra = view.attach({ cloths: [] });
  const step = pose => {
    const skeleton = view.pose(F, pose);
    for (let i = 0; i < 24; i++) extra.step(F, skeleton, skeleton, true, 0);
  };
  step('ready');
  assert.ok(extra.wingVisible < 0.05, 'asa fora da silhueta na guarda');
  F.y = -120;
  F.anim = 'glide';
  step('smlSpread');
  assert.ok(extra.wingVisible > 0.95, 'duas asas visíveis em voo');
  F.st = 'cineVictim';
  F.anim = 'cineHit';
  step('smlSpread');
  assert.ok(extra.wingVisible < 0.05, 'recolhe quando é a vítima do supremo');
  F.y = 0;
  F.st = 'idle';
  F.anim = 'idle';
  step('ready');
  assert.ok(extra.wingVisible < 0.05, 'recolhe após pousar');
});
