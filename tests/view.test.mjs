// Testa as vistas reais em Node, sem navegador e sem forçar ?motor=3.
import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { simFiles } from './harness.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const visualFiles = [
  'src/fighters/ragdoll.js', 'src/fighters/view.js',
  'src/v2/body.js', 'src/v2/chains.js',
  'src/v3/body.js', 'src/v3/cloth.js', 'src/v3/view.js',
];
const code = [...simFiles(), ...visualFiles]
  .map(file => `// ---- ${file}\n${fs.readFileSync(path.join(root, file), 'utf8')}`)
  .join('\n;\n');
const ctx = vm.createContext({ console, location: { search: '' } });
const S = vm.runInContext(`${code}\n;({ buildRoster, createMatch, stepMatch, startMove, makeFighterView, FighterViewV3, ChainBody, CHARS, IN })`, ctx);
S.buildRoster();

function fighter(id) {
  const match = S.createMatch({ p1: id, p2: 'monk', seed: 3, skipIntro: true });
  const F = match.fighters[0];
  return { match, F, view: S.makeFighterView(F, 0) };
}

// Gelo, Tempestade, Lava e Sombra passaram para o motor 4.0 (tests/<id>-v4.test.mjs)
for (const id of ['reaper', 'monk']) {
  test(`${id} usa a vista e o corpo do motor 3.0 por padrão`, () => {
    const { view } = fighter(id);
    assert.ok(view instanceof S.FighterViewV3, `${id} ainda não usa a vista do motor 3.0`);
    assert.ok(view.body instanceof S.ChainBody, `${id} não possui corpo em cadeia`);
  });
}

// queda num quadro só que nenhuma velocidade dá (a mais rápida anda uns 40): é o golpe que pôs o corpo no chão
const SCRIPT_DROP = 500;

function step(match, view, inputs = [0, 0]) {
  S.stepMatch(match, inputs);
  view.step(match.fighters[0], match.hitstop > 0);
}

function assertFiniteSkeleton(view, label) {
  for (const joint of ['hip', 'neck', 'head', 'eF', 'hF', 'eB', 'hB', 'kF', 'fF', 'kB', 'fB']) {
    assert.ok(view.S[joint], `${label}: ${joint} ausente`);
    for (const value of view.S[joint]) {
      assert.ok(Number.isFinite(value) && Math.abs(value) < 5000, `${label}: ${joint} inválida (${value})`);
    }
  }
  if (view.S.tip) {
    for (const point of [view.S.tip, view.S.butt]) for (const value of point) {
      assert.ok(Number.isFinite(value) && Math.abs(value) < 5000, `${label}: arma inválida (${value})`);
    }
    const length = Math.hypot(view.S.tip[0] - view.S.butt[0], view.S.tip[1] - view.S.butt[1]);
    assert.ok(length > view.R.spearLen * 0.9 && length < view.R.spearLen * 1.1,
      `${label}: comprimento da arma incorreto (${length})`);
  }
}

for (const id of ['reaper', 'storm', 'ice', 'ninja', 'monk']) {
  test(`${id} mantém corpo e arma estáveis ao mover, virar e receber um golpe`, () => {
    const { match, F, view } = fighter(id);
    for (let i = 0; i < 90; i++) {
      const input = i < 28 ? S.IN.RIGHT : i === 30 ? S.IN.UP : i === 48 ? S.IN.KICK : 0;
      step(match, view, [input, 0]);
      assertFiniteSkeleton(view, `${id} movimento ${i}`);
    }
    // Atravessar o adversário força a troca de direção sem alterar a animação por teste.
    F.x = 300; match.fighters[1].x = -300;
    for (let i = 0; i < 30; i++) {
      step(match, view);
      assertFiniteSkeleton(view, `${id} virada ${i}`);
    }
    assert.equal(F.face, -1, `${id} deveria virar para o oponente`);
    const [px, py] = view.S.hF;
    view.impulse({ px, py, dir: -1, h: 'mid' }, 80);
    assert.ok(view.body.jt.hF < 1, `${id}: o impacto deveria amolecer a junta atingida`);
    for (let i = 0; i < 30; i++) {
      step(match, view);
      assertFiniteSkeleton(view, `${id} impacto ${i}`);
    }
  });
}

// quem larga a arma hoje: a Carreira de Cova do Ceifador (a foice cai de ponta à frente dele) e a Chave Lançada do Mestre
// dos Portais. No porte 4.5 a foice deixou de ser atirada no especial e a lança da Tempestade não sai mais da mão
for (const [id, move] of [['reaper', 'KCF'], ['gate', 'SN'], ['gate', 'SU']]) {
  test(`${id} esconde a arma ao lançar e a recupera depois`, () => {
    const { match, F, view } = fighter(id);
    match.fighters[1].x = 900;
    assert.ok(view.S.tip, `${id}: arma deve estar visível em repouso`);
    S.startMove(match, F, move, 0);
    let hidden = false, restored = false;
    for (let i = 0; i < 210; i++) {
      step(match, view);
      if (!view.S.tip) hidden = true;
      else if (hidden) restored = true;
      assertFiniteSkeleton(view, `${id}.${move} quadro ${i}`);
    }
    assert.ok(hidden, `${id}: arma deveria desaparecer durante o lançamento`);
    assert.ok(restored, `${id}: arma deveria reaparecer após o lançamento`);
  });
}

test('reaper e storm: fora da Carreira de Cova, a arma nunca some da mão num golpe', () => {
  for (const [id, except] of [['reaper', ['KCF']], ['storm', []]]) {
    for (const [slot, move] of Object.entries(S.CHARS[id].moves)) {
      if (except.includes(slot)) continue;
      const { match, F, view } = fighter(id);
      match.fighters[1].x = 900;
      if (move.air) { F.y = -300; F.st = 'air'; F.anim = 'fall'; F.aseq++; }
      S.startMove(match, F, slot, 0);
      for (let i = 0; i < move.total + 20; i++) {
        step(match, view);
        assert.ok(view.S.tip && view.S.butt, `${id}.${slot} quadro ${i}: a arma sumiu`);
      }
    }
  }
});

for (const id of ['reaper', 'storm', 'ice', 'ninja', 'monk']) {
  test(`${id} executa todos os golpes no motor 3.0 com corpo e arma estáveis`, () => {
    const failures = [];
    for (const [slot, move] of Object.entries(S.CHARS[id].moves)) {
      try {
        const { match, F, view } = fighter(id);
        assert.ok(view instanceof S.FighterViewV3, `${id}: vista padrão não é a 3.0`);
        match.fighters[1].x = 900;
        match.fighters[1].inv = 9999; // mantém a simulação sem interrupção por acerto ou cinemática
        if (move.air) {
          // Altura suficiente para percorrer todo o golpe, inclusive mergulhos, antes do pouso.
          F.y = -2000; F.vy = 0; F.jumps = 1; F.st = 'air'; F.anim = 'fall'; F.aseq++;
          view.step(F, false);
          assert.ok(F.y < 0 && F.st === 'air', `${slot}: deveria começar no ar`);
        }
        S.startMove(match, F, slot, 0);
        assert.equal(F.mv, slot, `${slot}: golpe não iniciou`);
        view.step(F, false);
        assertFiniteSkeleton(view, `${id}.${slot} quadro 0`);
        const seenFrames = new Set([0]);
        let lastFrame = 0, landed = false, dropped = false;
        for (let i = 0; i < move.total + 10; i++) {
          const y0 = F.y;
          step(match, view);
          if (F.y - y0 > SCRIPT_DROP) dropped = true;
          assertFiniteSkeleton(view, `${id}.${slot} quadro ${i}`);
          if (F.mv !== slot) { landed = match.events.some(e => e.type === 'land' && e.slot === 0); break; }
          lastFrame = Math.max(lastFrame, F.mf);
          seenFrames.add(F.mf);
          if (move.air) assert.ok(F.y < 0, `${slot}: pousou antes de terminar`);
        }
        for (let f = 0; f <= lastFrame; f++) {
          assert.ok(seenFrames.has(f), `${slot}: quadro ${f} não foi apresentado`);
        }
        // Alguns golpes de chão saltam e terminam no pouso por definição (landEnds). No ar, daquela altura, só pousa
        // quem o próprio golpe leva ao chão de uma vez (o Cair na Sombra do ninja), e só depois do preparo.
        const endedOnLanding = move.landEnds && landed && (!move.air || (dropped && lastFrame >= move.s - 1));
        assert.ok(lastFrame >= move.total - 2 || endedOnLanding,
          `${slot}: terminou cedo no quadro ${lastFrame} de ${move.total}`);
      } catch (error) {
        failures.push(`${slot}: ${error.message}`);
      }
    }
    assert.deepEqual(failures, [], `golpes com falhas:\n${failures.join('\n')}`);
  });
}
