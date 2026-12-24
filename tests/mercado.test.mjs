// Mercado Noturno (F5 do update de cenários): registro no Bastidor, catálogo e zonas do palco, luta determinística,
// lutas dos cenários antigos intactas e a vista viva (lanternas, bombinhas, vapor) sem NaN.
// Ficha: docs/cenarios-update/fichas/mercado.md.
import test from 'node:test';
import assert from 'node:assert/strict';
import { simFiles } from './harness.mjs';
import { simBundle, fingerprint, loadView, drawFrame, fakeGame, allFinite, arr, PALCO_F5 } from './cenarios-f5-harness.mjs';

const DT = 1 / 60;

test('a ficha de palco entra na simulação logo depois do sim.js (ARENA já existe) e nada de vista entra junto', () => {
  const f = simFiles();
  const i = f.indexOf('src/engine/sim.js');
  // depois do sim.js (ARENA), na ordem do index.html; outras fichas de palco podem vir antes (fixos-antigos.js)
  for (const p of PALCO_F5) assert.ok(f.indexOf(p) > i, `${p} depois do sim.js`);
  assert.ok(f.indexOf(PALCO_F5[0]) < f.indexOf(PALCO_F5[1]));
  assert.ok(f.indexOf('src/engine/bastidor.js') < i, 'definePalco já está carregado');
  assert.ok(!f.some(x => x.startsWith('src/stages/')), 'arquivos de cenário (vista) ficam fora');
});

test('catálogo próprio: três props com uso, um de metal (Magnus) e modo replace', () => {
  const S = simBundle();
  const P = S.palcoOf('mercado');
  assert.equal(P.propsMode, 'replace');
  assert.deepEqual(arr(S.STAGE_PROPS.mercado.map(p => p.kind)), ['mktCrate', 'mktPole', 'mktWok']);
  assert.deepEqual(arr(P.props.map(p => p.use)), ['throw', 'swing', 'shield']);
  assert.ok(P.props.some(p => p.metal && p.mat === 'metal'), 'a tampa de wok é de ferro');
});

test('zonas declaradas com os dados que a F4/F6 vão ler', () => {
  const S = simBundle();
  const z = (x, kind) => arr(S.palZonesAt('mercado', x, kind).map(q => q.name));
  assert.deepEqual(z(-680, 'fixture'), ['fogareiro', 'varal']);
  assert.deepEqual(z(500, 'hazard'), ['oleo']);
  assert.deepEqual(z(800, 'fixture'), ['varal', 'barraca']);
  assert.deepEqual(z(0, 'hazard'), []);
  const fogo = S.palZonesAt('mercado', -680, 'fixture').find(q => q.name === 'fogareiro');
  assert.equal(fogo.dmg, 6); assert.equal(fogo.cd, 300);
  assert.equal(S.palZonesAt('mercado', 500, 'hazard')[0].slide, 60);
  assert.equal(S.palZonesAt('mercado', 800, 'fixture').find(q => q.name === 'barraca').spawn, 'mktPole');
});

test('luta no Mercado: mesma semente, mesma luta; os props que nascem são do catálogo dele', () => {
  const a = fingerprint(simBundle(), { stage: 'mercado' });
  const b = fingerprint(simBundle(), { stage: 'mercado' });
  assert.equal(a.h, b.h);
  assert.ok(a.kinds.length > 0, 'nasce prop');
  for (const k of a.kinds) assert.ok(['mktCrate', 'mktPole', 'mktWok'].includes(k), k);
  const M = simBundle().createMatch({ p1: 'ronin', p2: 'magnus', seed: 3, stage: 'mercado', skipIntro: true });
  assert.ok(M.props.some(pr => pr.metal), 'nasce ao menos um metálico (Magnus)');
});

test('as fichas novas não mudam nenhuma luta antiga (impressão digital igual com e sem)', () => {
  const com = simBundle(), sem = simBundle({ without: PALCO_F5 });
  for (const stage of ['temple', 'beco', 'conves', 'necropole', undefined]) {
    assert.equal(fingerprint(com, { stage }).h, fingerprint(sem, { stage }).h, `cenário ${stage}`);
  }
});

test('vista: registrado no Bastidor com nome, glifo, parede lisa (tijolo depois) e música própria', () => {
  const V = loadView();
  const st = V.STAGES.mercado;
  assert.ok(st && st.bastidor);
  assert.equal(st.name, 'Mercado Noturno');
  assert.equal(st.glyph, '市');
  assert.ok(V.STAGE_ORDER.includes('mercado'));
  assert.equal(typeof V.WALL_ART.mercado, 'function');
  assert.equal(st.audio, undefined, 'sem bloco audio nesta fase');
  assert.equal(typeof V.SONGS.mercado.voice, 'function');
  for (const k of ['mktBombinhas', 'mktFogos', 'mktChiado', 'mktLanterna']) assert.equal(typeof V.SFX[k], 'function', k);
  for (const k of ['mktCrate', 'mktPole', 'mktWok']) assert.equal(typeof V.PRP_ART[k], 'function', k);
});

test('vista: quadro inteiro desenha sem erro e sem número inválido, também na seleção (sem luta)', () => {
  const V = loadView(), st = V.STAGES.mercado;
  st.reset();
  const menu = drawFrame(V, st, null);
  assert.deepEqual(menu.bad, []);
  assert.ok(menu.log.includes('fillText'), 'placas com ideogramas');
  const G = fakeGame();
  for (let i = 0; i < 120; i++) st.step(DT, G);
  const { bad, log } = drawFrame(V, st, G, 2);
  assert.deepEqual(bad, []);
  assert.ok(log.length > 500, 'cenário cheio de coisa');
});

test('lanternas: golpe forte faz o varal balançar e a lanterna perto acender mais; volta a parar sozinha', () => {
  const V = loadView(), st = V.STAGES.mercado, G = fakeGame();
  st.reset();
  for (let i = 0; i < 30; i++) st.step(DT, G);
  const calm = Math.max(...V.Mercado.lamps.map(L => Math.abs(L.th)));
  st.onEvent({ type: 'hit', big: 2, px: 0, py: -120, x: -60, y: 0, dir: 1 }, G);
  for (let i = 0; i < 20; i++) st.step(DT, G);
  const swing = Math.max(...V.Mercado.lamps.map(L => Math.abs(L.th)));
  assert.ok(swing > calm + 0.08, `balança (${calm.toFixed(3)} → ${swing.toFixed(3)})`);
  assert.ok(V.Mercado.lamps.some(L => L.flare > 0), 'a lanterna perto do golpe brilha');
  for (let i = 0; i < 60 * 12; i++) st.step(DT, G);
  assert.ok(Math.max(...V.Mercado.lamps.map(L => Math.abs(L.th))) < swing * 0.5, 'o amortecimento devolve o varal');
  assert.ok(allFinite(V.Mercado.lamps));
});

test('KO: bombinhas estouram em cadeia, a lanterna mais perto arrebenta e cai queimando, fogos no céu', () => {
  const V = loadView(), st = V.STAGES.mercado, G = fakeGame();
  st.reset();
  st.onEvent({ type: 'hit', big: 2, ko: true, px: 250, py: -120, x: 150, y: 0, dir: 1 }, G);
  assert.ok(V.Mercado.cracker.lit);
  const fallen = V.Mercado.lamps.filter(L => L.fall);
  assert.equal(fallen.length, 1);
  assert.equal(fallen[0].ax, 260, 'a do lado do golpe');
  for (let i = 0; i < 60 * 3; i++) st.step(DT, G);
  assert.equal(V.Mercado.cracker.idx, V.MKT_CRACKER.n, 'a fieira inteira estourou');
  assert.ok(fallen[0].fall.lit && fallen[0].fall.burn > 0.5, 'caiu e pegou fogo');
  assert.ok(V.Mercado.shells.length > 0 || V.sons.includes('mktFogos'), 'salva de fogos');
  assert.ok(V.sons.includes('mktBombinhas') && V.sons.includes('mktLanterna'));
  assert.ok(allFinite({ p: V.Mercado.papers, s: V.Mercado.shells, l: V.Mercado.lamps }));
  // round novo: varal arrumado
  st.onEvent({ type: 'roundStart' }, G);
  assert.equal(V.Mercado.lamps.filter(L => L.fall).length, 0);
  assert.equal(V.Mercado.cracker.lit, false);
});

test('fogareiro: queda dentro da zona levanta labareda; o vapor abre em volta de quem está perto', () => {
  const V = loadView(), st = V.STAGES.mercado, G = fakeGame();
  st.reset();
  st.onEvent({ type: 'knockdown', x: -680, y: 0, v: 1400 }, G);
  assert.ok(V.Mercado.fire > 0.5);
  assert.ok(V.sons.includes('mktChiado'));
  const q = V.Mercado.steam[0];
  G.M.fighters[0].x = q.hx; G.M.fighters[0].y = q.y + 80;
  for (let i = 0; i < 40; i++) st.step(DT, G);
  assert.ok(Math.abs(q.x - G.M.fighters[0].x) > 40, 'a nuvem saiu de cima do lutador');
});
