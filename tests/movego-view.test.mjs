// MoveGo (motor 5.0) na vista do jogo (src/v5/view.js): prova que ninguém muda de vista sem optar, que ?motor=5 dá a vista
// nova ao elenco inteiro, que numa luta de verdade (IA contra IA, todos os desenhos carregados) o esqueleto sai finito e
// conectado, que nos quadros ativos o desenho fica perto da pose das hitboxes, que a mesma luta dá o mesmo esqueleto e que
// a arma longa vai presa à mão sem mudar de tamanho.
// Rodar: node --test tests/movego-view.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { simFiles } from './harness.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = f => fs.readFileSync(path.join(root, f), 'utf8');
const all = [...read('index.html').matchAll(/<script src="([^"]+)"><\/script>/g)].map(m => m[1]);
const views = withV5 => all.filter(f => /src\/(v2|v3|v4)\/(?!kairos|debris)|fighters\/(ragdoll|view|draw[a-z0-9-]*)\.js/.test(f) || (withV5 && /src\/v5\//.test(f)));
const ONES = new Float64Array(15).fill(1);
const JUNTAS = ['hip', 'neck', 'sh', 'head', 'eF', 'hF', 'eB', 'hB', 'kF', 'fF', 'kB', 'fB'];

function makeCtx({ withV5 = true, search = '?motor=5' } = {}) {
  const ctx = vm.createContext({ console: { log() {}, error: console.error, warn() {} }, location: { search }, Particles: { spawn() {}, burst() {} }, PT: {},
    Decals: new Proxy({}, { get: () => () => {} }) });
  const code = [...simFiles(), ...views(withV5)].map(f => `// ---- ${f}\n${read(f)}`).join('\n;\n');
  const K = vm.runInContext(`${code}\n;({ buildRoster, CHARS, createMatch, stepMatch, createAI, aiInput, makeFighterView, MG_DEV_MAX,
    V5: typeof FighterViewV5 !== 'undefined' ? FighterViewV5 : null, MoveGoBody: typeof MoveGoBody !== 'undefined' ? MoveGoBody : null,
    seedRandom: s => { Math.random = rng(s); } })`, ctx, { filename: 'movego-view-bundle.js' });
  K.buildRoster();
  return K;
}

const V5 = makeCtx();

function finite(S, label) {
  for (const j of JUNTAS) {
    const p = S[j];
    assert.ok(p && Number.isFinite(p[0]) && Number.isFinite(p[1]) && Math.abs(p[0]) < 6000 && Math.abs(p[1]) < 6000, `${label}: ${j} = ${p}`);
  }
}

// luta roteirizada: mesmas sementes, eventos de golpe repassados às vistas como no jogo
function fight(K, p1, p2, frames, onFrame) {
  K.seedRandom(77);
  const M = K.createMatch({ p1, p2, seed: 5, skipIntro: true });
  const vs = M.fighters.map((F, i) => K.makeFighterView(F, i));
  const ai = [K.createAI(0, 'aggressive', 13, 6), K.createAI(1, 'chaotic', 29, 6)];
  const h = crypto.createHash('sha1');
  for (let f = 0; f < frames && M.phase !== 'matchEnd'; f++) {
    K.stepMatch(M, [K.aiInput(ai[0], M), K.aiInput(ai[1], M)]);
    for (const e of M.events) {
      if (e.type === 'hit') vs[e.target].impulse(e, e.dmg);
      if (e.type === 'block' && vs[e.slot].onBlock) vs[e.slot].onBlock(e);
      if (e.type === 'groundBounce' && vs[e.slot].onBounce) vs[e.slot].onBounce(e);
      if (e.type === 'wallBounce' && vs[e.slot].onSplat) vs[e.slot].onSplat(e);
    }
    for (let i = 0; i < 2; i++) {
      vs[i].step(M.fighters[i], M.hitstop > 0);
      for (const j of JUNTAS) h.update(`${vs[i].S[j][0].toFixed(4)},${vs[i].S[j][1].toFixed(4)};`);
    }
    if (onFrame) onFrame(M, vs, f);
  }
  return { hash: h.digest('hex'), M, vs };
}

test('sem optar, ninguém muda de vista: o 5.0 só entra com engine: 5 ou ?motor=5', () => {
  const OLD = makeCtx({ withV5: false, search: '' }), NOW = makeCtx({ withV5: true, search: '' });
  for (const id of Object.keys(NOW.CHARS)) {
    const a = OLD.makeFighterView(OLD.createMatch({ p1: id, p2: 'tide', seed: 2, skipIntro: true }).fighters[0], 0);
    const b = NOW.makeFighterView(NOW.createMatch({ p1: id, p2: 'tide', seed: 2, skipIntro: true }).fighters[0], 0);
    // quem optou (engine: 5, como o Yǒng) ganha a vista nova; os outros ficam como estavam
    if (NOW.CHARS[id].engine === 5) { assert.equal(b.constructor.name, 'FighterViewV5', `${id}: optou pelo 5.0`); continue; }
    assert.equal(b.constructor.name, a.constructor.name, `${id}: vista mudou sem optar`);
  }
});

test('?motor=5 dá a vista do MoveGo ao elenco inteiro, com o corpo articulado', () => {
  for (const id of Object.keys(V5.CHARS)) {
    const v = V5.makeFighterView(V5.createMatch({ p1: id, p2: 'tide', seed: 2, skipIntro: true }).fighters[0], 0);
    assert.ok(v instanceof V5.V5, `${id}: ${v.constructor.name}`);
    assert.ok(v.body instanceof V5.MoveGoBody, `${id}: corpo ${v.body.constructor.name}`);
  }
});

test('luta de verdade (monge contra Iara): esqueleto finito, conectado, perto da pose no golpe e com reações', () => {
  const modes = {};
  let worstActive = 0;
  const { vs } = fight(V5, 'monk', 'tide', 60 * 20, (M, vs, f) => {
    for (let i = 0; i < 2; i++) {
      const v = vs[i], B = v.body, F = M.fighters[i];
      finite(v.S, `quadro ${f} lado ${i} (${F.st} ${F.mv || ''})`);
      modes[B.mode] = (modes[B.mode] || 0) + 1;
      // a folga do desenho é zero: cada osso sai do anterior com a medida do rig (vezes a escala da pose)
      const S = v.body.rig.skel({}, 0, ONES), R = v.body.R;
      assert.ok(Math.abs(Math.hypot(S.eF[0] - S.sh[0], S.eF[1] - S.sh[1]) - R.ua) < 1e-9);
      assert.ok(Math.abs(Math.hypot(S.fB[0] - S.kB[0], S.fB[1] - S.kB[1]) - R.sh) < 1e-9);
      // inclusive no hitstop que começa num quadro ativo (o quadro congelado é o do impacto)
      if (B.mode === 'active' && B.lastT) worstActive = Math.max(worstActive, B.rig.deviation(B.lastT) / R.s);
    }
  });
  assert.ok(vs.every(v => v.S && Number.isFinite(v.S.hip[0])));
  assert.ok(modes.active > 30 && modes.stand > 100, `modos ${JSON.stringify(modes)}`);
  assert.ok((modes.stun || 0) + (modes.juggle || 0) + (modes.ko || 0) > 20, `sem reações: ${JSON.stringify(modes)}`);
  assert.ok(worstActive <= V5.MG_DEV_MAX + 1e-6, `golpe ativo a ${worstActive} da pose`);
});

test('determinismo: a mesma luta dá o mesmo esqueleto quadro a quadro', () => {
  const a = fight(V5, 'destiny', 'monk', 600), b = fight(makeCtx(), 'destiny', 'monk', 600);
  assert.equal(a.hash, b.hash);
});

test('arma longa: vai presa à mão da frente e não muda de tamanho', () => {
  for (const id of ['reaper', 'exorcist', 'kane', 'edict']) {
    let seen = 0, worstTip = 0;
    fight(V5, id, 'tide', 900, (M, vs) => {
      const B = vs[0].body, T = B.lastT;
      if (!T || !T.tip || !T.butt) return;
      // nos quadros ativos a ponta da arma (a hitbox) fica dentro do desvio máximo, com ou sem hitstop
      if (B.mode === 'active') { const S2 = B.skel(T, 0); worstTip = Math.max(worstTip, Math.hypot(S2.tip[0] - T.tip[0], S2.tip[1] - T.tip[1]) / B.R.s); }
      // a saída do corpo (antes dos retoques de desenho do próprio lutador)
      const S = B.skel(T, 0);
      seen++;
      const lt = Math.hypot(T.tip[0] - T.butt[0], T.tip[1] - T.butt[1]), ls = Math.hypot(S.tip[0] - S.butt[0], S.tip[1] - S.butt[1]);
      assert.ok(Math.abs(lt - ls) < 1e-6 * lt, `${id}: haste ${ls} vs ${lt}`);
      const grip = Math.hypot(S.hF[0] - S.butt[0], S.hF[1] - S.butt[1]), tgrip = Math.hypot(T.hF[0] - T.butt[0], T.hF[1] - T.butt[1]);
      assert.ok(Math.abs(grip - tgrip) < 1e-6 * Math.max(1, tgrip), `${id}: a mão saiu da pega`);
    });
    assert.ok(seen > 30, `${id}: a arma quase não apareceu (${seen})`);
    assert.ok(worstTip <= V5.MG_DEV_MAX + 1e-6, `${id}: ponta da arma a ${worstTip} da pose num quadro ativo`);
  }
});

test('elenco inteiro no 5.0: 90 quadros de luta sem NaN para cada lutador', () => {
  for (const id of Object.keys(V5.CHARS)) {
    fight(V5, id, id === 'tide' ? 'monk' : 'tide', 90, (M, vs, f) => { for (let i = 0; i < 2; i++) finite(vs[i].S, `${id} quadro ${f} lado ${i}`); });
  }
});
