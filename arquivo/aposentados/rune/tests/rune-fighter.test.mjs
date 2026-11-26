import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import { simFiles } from './harness.mjs';

// Carrega a definição explicitamente para que estes testes também funcionem antes
// de ela ser registrada no HTML. Os golpes são cobertos por testes próprios.
const files = simFiles().filter(file => !/^src\/(fighters|moves)\/rune(?:-.*)?\.js$/.test(file));
const rune = new URL('../src/fighters/rune.js', import.meta.url);
const source = files.map(file => {
  const code = fs.readFileSync(new URL('../' + file, import.meta.url), 'utf8');
  return file === 'src/fighters/base.js' && fs.existsSync(rune) ? code + '\n;\n' + fs.readFileSync(rune, 'utf8') : code;
}).concat(['src/fighters/ragdoll.js', 'src/fighters/view.js', 'src/v2/body.js', 'src/v2/chains.js', 'src/v3/body.js', 'src/v3/cloth.js', 'src/v3/view.js'].map(file => fs.readFileSync(new URL('../' + file, import.meta.url), 'utf8'))).join('\n;\n');
const S = vm.runInNewContext(`${source}\n;({buildRoster, CHARS, createMatch, makeFighterView, FighterViewV3, sampleAnim, NP, PX})`, { console });
S.buildRoster();

function fighterView() {
  assert.ok(S.CHARS.rune, 'o Lutador Rúnico deve estar registrado');
  const match = S.createMatch({ p1: 'rune', p2: 'storm', skipIntro: true });
  return [match.fighters[0], S.makeFighterView(match.fighters[0], 0)];
}

function drawingCalls(draw, skeleton, view) {
  const calls = [];
  const ctx = new Proxy({}, {
    get(target, key) {
      if (key === 'moveTo' || key === 'lineTo' || key === 'arc' || key === 'ellipse') return (...args) => calls.push([key, ...args]);
      if (key === 'fill' || key === 'stroke') return () => calls.push([key]);
      return target[key] || (() => {});
    },
    set(target, key, value) { target[key] = value; return true; },
  });
  draw(ctx, skeleton, view);
  return calls;
}

test('Lutador Rúnico é um artista marcial sem arma e usa o motor 3.0', () => {
  const [F, view] = fighterView();
  assert.equal(F.char, 'rune');
  assert.equal(S.CHARS.rune.engine, 3);
  assert.equal(S.CHARS.rune.R.weapon, null);
  assert.ok(view instanceof S.FighterViewV3);
});

test('vestes rúnicas usam tecido físico e permanecem estáveis ao correr', () => {
  const [F, view] = fighterView();
  assert.ok(view.cloths.length >= 2, 'ao menos duas peças de tecido físicas');
  F.st = 'run'; F.anim = 'run'; F.vx = 600;
  for (let i = 0; i < 20; i++) { F.x += 10; view.step(F, false); }
  for (const cloth of view.cloths) {
    assert.ok(cloth.ready);
    assert.ok([...cloth.x, ...cloth.y].every(Number.isFinite));
  }
});

test('símbolos e roupa acompanham o esqueleto físico do lutador', () => {
  const [, view] = fighterView();
  const look = S.CHARS.rune.look;
  assert.equal(typeof look.drawFront, 'function');
  assert.equal(typeof look.drawBack, 'function');
  const skel = view.S;
  const moved = Object.fromEntries(Object.entries(skel).map(([key, value]) => [key, Array.isArray(value) && value.length === 2 ? [value[0] + 120, value[1] - 75] : value]));
  for (const draw of [look.drawFront, look.drawBack]) {
    const a = drawingCalls(draw, skel, view);
    const b = drawingCalls(draw, moved, view);
    assert.ok(a.filter(call => call[0] === 'stroke' || call[0] === 'fill').length >= 3);
    assert.equal(a.length, b.length);
    for (let i = 0; i < a.length; i++) {
      if (!['moveTo', 'lineTo', 'arc', 'ellipse'].includes(a[i][0])) continue;
      assert.ok(Math.abs((b[i][1] - a[i][1]) - 120) < 1e-6, `${a[i][0]} deve seguir x`);
      assert.ok(Math.abs((b[i][2] - a[i][2]) + 75) < 1e-6, `${a[i][0]} deve seguir y`);
    }
  }
});

test('entrada e vitória têm gestos próprios, e a corrida retorna à guarda', () => {
  fighterView();
  const C = S.CHARS.rune;
  const sample = (anim, frame) => S.sampleAnim(C.anims[anim], frame, new Float32Array(S.NP));
  const introStart = sample('intro', 0), introEnd = sample('intro', 140);
  assert.notEqual(introStart[S.PX['hF.0']], introEnd[S.PX['hF.0']]);
  const winStart = sample('victory', 0), winEnd = sample('victory', 80);
  assert.notEqual(winStart[S.PX['hF.1']], winEnd[S.PX['hF.1']]);
  assert.equal(sample('dash', 18)[S.PX.gh], 0);
});

function mapSkeleton(skel, scale, face) {
  const result = Object.fromEntries(Object.entries(skel).map(([key, value]) => [key,
    Array.isArray(value) && value.length === 2 ? [value[0] * scale * face, value[1] * scale] : value]));
  result.face = (Math.sign(skel.face) || 1) * face;
  result.R = { ...skel.R, s: skel.R.s * scale, tw: skel.R.tw * scale, lw: skel.R.lw * scale, hr: skel.R.hr * scale };
  return result;
}

test('detalhes rúnicos espelham junto com o lutador e respeitam a escala', () => {
  const [, view] = fighterView();
  const skel = view.S;
  for (const draw of [S.CHARS.rune.look.drawFront, S.CHARS.rune.look.drawBack]) {
    const original = drawingCalls(draw, skel, view);
    for (const [scale, face] of [[1, -1], [1.7, 1], [1.7, -1]]) {
      const transformed = drawingCalls(draw, mapSkeleton(skel, scale, face), view);
      assert.equal(original.length, transformed.length);
      for (let i = 0; i < original.length; i++) {
        if (!['moveTo', 'lineTo', 'arc', 'ellipse'].includes(original[i][0])) continue;
        assert.ok(Math.abs(transformed[i][1] - original[i][1] * scale * face) < 1e-5, `${original[i][0]} deve espelhar/escalar x`);
        assert.ok(Math.abs(transformed[i][2] - original[i][2] * scale) < 1e-5, `${original[i][0]} deve escalar y`);
        if (['arc', 'ellipse'].includes(original[i][0])) assert.ok(Math.abs(transformed[i][3] - original[i][3] * scale) < 1e-5, 'raio deve escalar');
      }
    }
  }
});

test('as runas não aparecem quando o personagem está invisível', () => {
  const [, view] = fighterView();
  const hidden = { ...view.S, P: Float32Array.from(view.S.P) };
  hidden.P[S.PX.vis] = 0;
  for (const draw of [S.CHARS.rune.look.drawFront, S.CHARS.rune.look.drawBack]) {
    const alphas = [];
    const ctx = new Proxy({ globalAlpha: 1 }, {
      get(target, key) {
        if (key === 'fill' || key === 'stroke') return () => alphas.push(target.globalAlpha);
        return target[key] ?? (() => {});
      },
      set(target, key, value) { target[key] = value; return true; },
    });
    draw(ctx, hidden, view);
    assert.ok(alphas.length > 0);
    assert.ok(alphas.every(alpha => alpha === 0));
  }
});

test('energia respira em repouso e a esquiva tem continuação própria', () => {
  const [F, view] = fighterView();
  const glows = [];
  for (let i = 0; i < 90; i++) { view.step(F, false); glows.push(view.disp[S.PX.glow]); }
  assert.ok(Math.max(...glows) - Math.min(...glows) > 0.06, 'as runas pulsam em repouso');
  const C = S.CHARS.rune, at = frame => S.sampleAnim(C.anims.dash, frame, new Float32Array(S.NP));
  assert.notEqual(at(4)[S.PX['hF.0']], at(10)[S.PX['hF.0']], 'a mão continua seu movimento durante o avanço');
  assert.equal(at(18)[S.PX.gh], 0);
});
