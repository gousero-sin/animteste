// Motor de cenários 2.0 "Bastidor": ficha de simulação (definePalco), ficha de desenho (defineStage2, extendStage)
// e áudio gravado (StageAudio + Music). Prova que carregar o Bastidor não muda nenhuma luta existente
// (impressão digital igual com e sem o arquivo) e que cenário novo e extensão de cenário antigo funcionam.
import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { simFiles } from './harness.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = f => fs.readFileSync(path.join(root, f), 'utf8');
// listas que vêm do vm são de outro realm: copiar antes de comparar
const arr = a => Array.from(a, v => v);

// ---------- simulação ----------
const SIM_API = `\n;({ buildRoster, createMatch, stepMatch, createAI, aiInput, STAGE_PROPS,
  definePalco: typeof definePalco === 'function' ? definePalco : null,
  palcoOf: typeof palcoOf === 'function' ? palcoOf : null,
  palZonesAt: typeof palZonesAt === 'function' ? palZonesAt : null })`;

function simBundle({ withBastidor = true, extra = '' } = {}) {
  // sem o Bastidor saem também as fichas de cenário (src/palco/), que chamam definePalco
  const files = simFiles().filter(f => withBastidor || (f !== 'src/engine/bastidor.js' && !f.startsWith('src/palco/')));
  const code = files.map(f => read(f)).join('\n;\n') + '\n;\n' + extra + SIM_API;
  const S = vm.runInContext(code, vm.createContext({ console }), { filename: 'bastidor-sim.js' });
  S.buildRoster();
  return S;
}

function fingerprint(S, { stage, p1 = 'ronin', p2 = 'magnus', seed = 7, frames = 1500 } = {}) {
  const M = S.createMatch({ p1, p2, seed, stage, skipIntro: true });
  const a = S.createAI(0, 'aggressive', 11, 6), b = S.createAI(1, 'defensive', 23, 6);
  let h = 2166136261;
  const mix = v => { h = Math.imul(h ^ (Math.round(v * 100) | 0), 16777619) >>> 0; };
  for (let f = 0; f < frames && M.phase !== 'matchEnd'; f++) {
    S.stepMatch(M, [S.aiInput(a, M), S.aiInput(b, M)]);
    for (const F of M.fighters) { mix(F.x); mix(F.y); mix(F.hp); }
    for (const pr of M.props) { mix(pr.x); mix(pr.y); mix(pr.hp); mix(pr.id); }
    mix(M.events.length);
  }
  return { h, M };
}

const MERCADO = `definePalco({ id: 'mercadoTeste',
  props: [
    { kind: 'mktLantern', name: 'Lanterna de Papel', w: 30, h: 44, mat: 'wood', mass: 0.6, dmg: 14, hp: 1, use: 'throw' },
    { kind: 'mktPole', name: 'Vara de Bambu', w: 18, h: 120, mat: 'wood', mass: 0.7, dmg: 16, hp: 3, use: 'swing' },
    { kind: 'mktWok', name: 'Panela de Ferro', w: 44, h: 30, metal: true, mat: 'metal', mass: 1.1, dmg: 20, hp: 2, use: 'shield' },
  ],
  zones: [ { kind: 'hazard', x0: -200, x1: -80, name: 'brasa', dmg: 4 }, { kind: 'fixture', x0: 300, x1: 420, name: 'lustre' } ],
});
definePalco({ id: 'storm', props: [ { kind: 'stormBell', name: 'Sino Caído', w: 44, h: 50, metal: true, mat: 'metal', mass: 1.3, dmg: 24, hp: 2, use: 'trap' } ] });`;

test('o Bastidor carrega na simulação logo depois dos props', () => {
  const f = simFiles();
  const i = f.indexOf('src/engine/bastidor.js');
  assert.ok(i > 0, 'bastidor.js está no pacote da simulação');
  assert.equal(f[i - 1], 'src/engine/props.js');
  assert.ok(!f.includes('src/scene/bastidor-view.js') && !f.includes('src/audio/stage-audio.js'), 'a vista e o áudio ficam fora da simulação');
});

test('carregar o Bastidor não muda nenhuma luta (impressão digital igual com e sem)', () => {
  const sem = simBundle({ withBastidor: false }), com = simBundle();
  for (const stage of ['temple', 'conves', 'beco', undefined]) {
    assert.equal(fingerprint(com, { stage }).h, fingerprint(sem, { stage }).h, `cenário ${stage}`);
  }
});

test('definePalco: cenário novo ganha catálogo próprio e a luta usa os props dele, de forma determinística', () => {
  const S = simBundle({ extra: MERCADO });
  const P = S.palcoOf('mercadoTeste');
  assert.equal(P.props.length, 3);
  assert.deepEqual(arr(P.props.map(p => p.use)), ['throw', 'swing', 'shield']);
  assert.equal(P.propsMode, 'replace');
  assert.deepEqual(arr(S.STAGE_PROPS.mercadoTeste.map(p => p.kind)), ['mktLantern', 'mktPole', 'mktWok']);
  const a = fingerprint(S, { stage: 'mercadoTeste' }), b = fingerprint(simBundle({ extra: MERCADO }), { stage: 'mercadoTeste' });
  assert.equal(a.h, b.h, 'mesma semente, mesma luta');
  const M = S.createMatch({ p1: 'ronin', p2: 'magnus', seed: 3, stage: 'mercadoTeste', skipIntro: true });
  assert.equal(M.props.length, 2);
  for (const pr of M.props) assert.ok(['mktLantern', 'mktPole', 'mktWok'].includes(pr.kind), pr.kind);
  assert.ok(M.props.some(pr => pr.metal), 'nasce ao menos um metálico (Magnus)');
});

test('definePalco em cenário antigo soma ao catálogo (append) sem tirar os itens de antes', () => {
  const base = arr(simBundle().STAGE_PROPS.storm.map(p => p.kind));
  const S = simBundle({ extra: MERCADO });
  assert.equal(S.palcoOf('storm').propsMode, 'append');
  assert.deepEqual(arr(S.STAGE_PROPS.storm.map(p => p.kind)), [...base, 'stormBell']);
  assert.deepEqual(arr(S.STAGE_PROPS.conves.map(p => p.kind)), arr(simBundle().STAGE_PROPS.conves.map(p => p.kind)), 'os outros cenários não mudam');
});

test('zonas: palZonesAt acha a zona por x e por tipo', () => {
  const S = simBundle({ extra: MERCADO });
  assert.equal(S.palZonesAt('mercadoTeste', -100).length, 1);
  assert.equal(S.palZonesAt('mercadoTeste', -100)[0].name, 'brasa');
  assert.equal(S.palZonesAt('mercadoTeste', -100, 'fixture').length, 0);
  assert.equal(S.palZonesAt('mercadoTeste', 350, 'fixture')[0].name, 'lustre');
  assert.equal(S.palZonesAt('mercadoTeste', 0).length, 0);
  assert.deepEqual(arr(S.palZonesAt('naoExiste', 0)), []);
});

test('definePalco recusa ficha errada com mensagem clara', () => {
  const S = simBundle();
  const ok = { kind: 'okProp', name: 'Ok', w: 30, h: 30, metal: true, mat: 'metal', mass: 1, dmg: 10, hp: 1 };
  const bad = [
    [{ id: 'Mau', props: [ok] }, /id inválido/],
    [{ id: 'semMetal', props: [{ ...ok, metal: false }] }, /metálico/],
    [{ id: 'matRuim', props: [{ ...ok, mat: 'papel' }] }, /mat "papel"/],
    [{ id: 'usoRuim', props: [{ ...ok, use: 'voar' }] }, /use "voar"/],
    [{ id: 'danoRuim', props: [{ ...ok, dmg: 400 }] }, /dmg = 400/],
    [{ id: 'kindRep', props: [ok, ok] }, /kind repetido/],
    [{ id: 'zonaRuim', zones: [{ kind: 'hazard', x0: 10, x1: 5 }] }, /x1 \(5\) precisa ser maior/],
    [{ id: 'zonaTipo', zones: [{ kind: 'buraco', x0: 0, x1: 5 }] }, /kind "buraco"/],
    [{ id: 'zonaDado', zones: [{ kind: 'hazard', x0: 0, x1: 5, f: () => 1 }] }, /só número, texto ou booleano/],
    [{ id: 'modoRuim', propsMode: 'misturar', props: [ok] }, /propsMode/],
  ];
  for (const [spec, re] of bad) assert.throws(() => S.definePalco(spec), re, JSON.stringify(spec.id));
  S.definePalco({ id: 'duasVezes', props: [ok] });
  assert.throws(() => S.definePalco({ id: 'duasVezes', props: [ok] }), /já registrado/);
});

// ---------- vista e áudio ----------
const VIEW_FILES = ['src/engine/math.js', 'src/engine/stage.js', 'src/scene/biombo.js', 'src/audio/synth.js', 'src/audio/music.js', 'src/scene/bastidor-view.js', 'src/audio/stage-audio.js', 'src/stages/templo.js', 'src/stages/palco-audio.js'];
const VIEW_STUBS = `
  const ARENA = { half: 1000, wallPad: 34, maxSep: 960 };
  const SFX = {};
  const Kairos = new Proxy({}, { get: () => () => {} });
  const Sound = { ready: true, muted: false, sfxMuted: false, vol: { master: 1, music: 0.5, sfx: 1 }, ac: { state: 'running', currentTime: 0 }, X: null, sfx() {} };
`;
const VIEW_API = `\n;({ STAGES, STAGE_ORDER, WALL_ART, WALL_LIB, defineStage2, extendStage, defineWallMat, drawWalls, drawStageBack, StageAudio, Music, Sound, Biombo })`;

// os cenários que o palco-audio.js estende e que o teste não carrega entram como cenário mínimo (só o id)
function stageStubs() {
  const ids = [...read('src/stages/palco-audio.js').matchAll(/extendStage\('(\w+)'/g)].map(m => m[1]).filter(id => id !== 'temple');
  return `;for (const id of ${JSON.stringify(ids)}) if (!STAGES[id]) defineStage({ id, name: id, glyph: '?', sky: [[0, 0, 0], [0, 0, 0]], ink: [0, 0, 0], art() {} });\n`;
}

function loadView() {
  const code = VIEW_STUBS + VIEW_FILES.map(f => (f === 'src/stages/palco-audio.js' ? stageStubs() : '') + read(f)).join('\n;\n') + VIEW_API;
  return vm.runInContext(code, vm.createContext({ console, Math }), { filename: 'bastidor-view.js' });
}

function fakeCtx(log = []) {
  const grad = { addColorStop() {} };
  return new Proxy({ log }, {
    get(t, k) {
      if (k in t) return t[k];
      return (...a) => { log.push(String(k)); return String(k).startsWith('create') ? grad : undefined; };
    },
    set(t, k, v) { t[k] = v; return true; },
  });
}

const CAM = { x: 0, y: -162, s: 2, ox: 0, oy: 0, rot: 0 };
const VIEWPORT = { x: 0, y: 0, w: 1920, h: 1080 };

function stageSpec(extra = {}) {
  const order = [];
  return {
    order,
    spec: {
      id: 'bambuTeste', name: 'Bambuzal de Teste', glyph: '竹', sky: [[200, 210, 200], [150, 170, 150]], ink: [40, 60, 40],
      weather: 'rain', wind: 0.3,
      layers: [
        { p: 0.6, key: 'perto', box: [-1200, -600, 2400, 700], paint: () => order.push('perto') },
        { p: 0.1, key: 'longe', box: [-2000, -900, 4000, 900], paint: () => order.push('longe'), soft: 1, haze: [200, 210, 200, 0.4] },
      ],
      art: () => order.push('vivo'),
      walls: { mat: 'plain', shade: 0.6, edge: false },
      ...extra,
    },
  };
}

test('defineStage2 registra um cenário comum: camadas de longe para perto, arte viva por cima, parede por material', () => {
  const V = loadView();
  const { spec, order } = stageSpec();
  const def = V.defineStage2(spec);
  assert.equal(V.STAGES.bambuTeste, def);
  assert.ok(V.STAGE_ORDER.includes('bambuTeste'));
  assert.equal(def.bastidor, true);
  assert.equal(def.weather, 'rain');
  assert.deepEqual(arr(def.layers), ['bambuTeste:longe', 'bambuTeste:perto']);
  V.drawStageBack(fakeCtx(), def, CAM, VIEWPORT, 1.5);
  assert.deepEqual(order, ['longe', 'perto', 'vivo']);
  assert.equal(typeof V.WALL_ART.bambuTeste, 'function');
  assert.equal(def.wallEdge, false);
  const log = [];
  V.drawWalls(fakeCtx(log), def);
  assert.equal(log.filter(k => k === 'fillRect').length, 2, 'uma placa de cada lado');
  assert.ok(!log.includes('stroke'), 'edge: false tira o traço da face');
});

test('defineStage2 aceita camada de imagem e não desenha nada antes de a imagem existir', () => {
  const V = loadView();
  const def = V.defineStage2({ id: 'imagemTeste', name: 'Img', glyph: '图', sky: [[1, 2, 3], [4, 5, 6]], ink: [7, 8, 9], layers: [{ p: 0.3, key: 'fundo', box: [0, 0, 10, 10], img: 'assets/cenarios/x.png' }] });
  const log = [];
  assert.doesNotThrow(() => V.drawStageBack(fakeCtx(log), def, CAM, VIEWPORT, 0));
  assert.ok(!log.includes('drawImage'));
});

test('defineStage2 recusa ficha errada com mensagem clara', () => {
  const V = loadView();
  const base = () => stageSpec().spec;
  const bad = [
    [{ ...base(), glyph: undefined }, /falta o campo obrigatório "glyph"/],
    [{ ...base(), props: [] }, /src\/palco/],
    [{ ...base(), zones: [] }, /src\/palco/],
    [{ ...base(), cor: 1 }, /campo desconhecido "cor"/],
    [{ ...base(), ink: [1, 2] }, /ink precisa ser/],
    [{ ...base(), sky: [[1, 2, 3]] }, /sky precisa ser/],
    [{ ...base(), layers: [{ p: 2, key: 'a', box: [0, 0, 1, 1], paint() {} }] }, /layers\[0\]\.p/],
    [{ ...base(), layers: [{ p: 0.2, key: 'a', box: [0, 0, 1, 1], paint() {}, img: 'x.png' }] }, /um dos dois/],
    [{ ...base(), layers: [{ p: 0.2, key: 'a', box: [0, 0, 1, 1], paint() {} }, { p: 0.4, key: 'a', box: [0, 0, 1, 1], paint() {} }] }, /repetida/],
    [{ ...base(), layers: [], art: undefined }, /fundo ficaria vazio/],
    [{ ...base(), walls: { mat: 'marmore' } }, /walls\.mat "marmore" não existe/],
    [{ ...base(), step: 3 }, /step precisa ser função/],
    [{ ...base(), id: 'temple' }, /já existe/],
  ];
  for (const [spec, re] of bad) assert.throws(() => V.defineStage2(spec), re);
});

test('extendStage leva parede e áudio novos a um cenário antigo sem mexer na arte', () => {
  const V = loadView();
  const st = V.STAGES.temple, art = st.art, oldWall = V.WALL_ART.temple;
  V.defineWallMat('teste', (ctx, s, x0, time, ink, o) => ctx.fillRect(x0, -o.alto, s * 10, o.alto));
  V.extendStage('temple', { walls: { mat: 'teste', alto: 300 }, audio: { music: 'assets/audio/teste/tema.ogg', ambience: [{ src: 'assets/audio/teste/vento.ogg', gain: 0.6 }] } });
  assert.equal(st.art, art, 'a arte de fundo continua a mesma');
  assert.notEqual(V.WALL_ART.temple, oldWall);
  assert.equal(st.extended, true);
  assert.ok(V.StageAudio.hasMusic('temple'));
  const log = [];
  V.drawWalls(fakeCtx(log), st);
  assert.equal(log.filter(k => k === 'fillRect').length, 2);
  assert.throws(() => V.extendStage('naoExiste', { walls: { mat: 'plain' } }), /não existe/);
  assert.throws(() => V.extendStage('temple', { props: [] }), /bloco "props" não suportado/);
});

// Web Audio de mentira: fontes e ganhos que guardam o que receberam; relógio manual; arquivos que existem ou faltam
function fakeAudioIo(V, { missing = [] } = {}) {
  let now = 0, r = 0.5;
  const sources = [];
  const mkParam = () => {
    const p = { value: 0, setTargetAtTime(v) { p.value = v; }, setValueAtTime(v) { p.value = v; }, linearRampToValueAtTime(v) { p.value = v; }, cancelScheduledValues() {} };
    return p;
  };
  const ac = {
    get currentTime() { return now; },
    createGain: () => ({ gain: mkParam(), connect() {}, disconnect() {} }),
    createBufferSource: () => {
      const s = { buffer: null, loop: false, loopStart: 0, loopEnd: 0, started: null, stopped: false, connect() {}, start(t) { s.started = t; }, stop() { s.stopped = true; } };
      sources.push(s);
      return s;
    },
  };
  const out = { connect() {} };
  const fetched = [];
  V.StageAudio.io = {
    ac: () => ac,
    out: () => out,
    fetch: src => { fetched.push(src); return missing.includes(src) ? Promise.reject(new Error('404')) : Promise.resolve({ meta: { frames: 48000 * 4, sr: 48000 }, b64: '' }); },
    decode: () => Promise.resolve({ duration: 4.016, sampleRate: 48000, numberOfChannels: 2 }),
    rand: () => r,
  };
  V.Sound.ac = ac;
  const flush = () => new Promise(res => setImmediate(res));
  const byBuf = () => sources;
  return { sources: byBuf, fetched, flush, tick: (secs, intensity = 1) => { now += secs; V.StageAudio.update(intensity); }, setRand: v => { r = v; } };
}

const AUDIO = { music: 'a/tema.ogg', intense: 'a/tenso.ogg', musicGain: 1, ambience: [{ src: 'a/chuva.ogg', gain: 0.5 }], events: [{ src: ['a/trovao1.ogg', 'a/trovao2.ogg'], every: [4, 8], gain: 0.8 }] };
const vol = n => n.g.gain.value;

test('StageAudio: tema gravado assume, entra em fade, fecha o loop no fim gravado e troca para o tenso com a vida baixa', async () => {
  const V = loadView();
  const io = fakeAudioIo(V);
  V.StageAudio.register('chuvaTeste', AUDIO);
  assert.equal(V.StageAudio.start('chuvaTeste', 'auto'), true);
  await io.flush();
  const c = V.StageAudio.cur;
  assert.ok(c.ready, 'buffers chegaram');
  assert.deepEqual(arr(io.fetched).sort(), ['a/chuva.ogg', 'a/tema.ogg', 'a/tenso.ogg', 'a/trovao1.ogg', 'a/trovao2.ogg']);
  const [tema, tenso] = [c.music, c.intense];
  assert.ok(tema.src.loop && tenso.src.loop && c.amb[0].src.loop);
  assert.equal(tema.src.started, tenso.src.started, 'tema e tenso começam juntos');
  assert.equal(tema.src.loopEnd, 4, 'loop fecha em frames/sr, não no fim do buffer decodificado');
  assert.equal(vol(tema), 0, 'começa no silêncio');
  io.tick(0.15); io.tick(0.15); io.tick(0.15);
  assert.ok(Math.abs(vol(tema) - 0.25) < 1e-9, `meio do fade: ${vol(tema)}`);
  io.tick(0.25); io.tick(0.25);
  assert.equal(vol(tema), 0.5, 'volume cheio = volume da música');
  assert.equal(vol(tenso), 0);
  assert.equal(vol(c.amb[0]), 0.5, 'ambiência = volume dos efeitos × ganho');
  for (let i = 0; i < 20; i++) io.tick(0.1, 2);
  assert.equal(vol(tenso), 0.5);
  assert.equal(vol(tema), 0);
  V.StageAudio.duck(0.5);
  io.tick(0.01, 2);
  assert.equal(vol(tenso), 0.25, 'duck abaixa a música');
  assert.equal(vol(c.amb[0]), 0.5, 'e não a ambiência');
});

test('StageAudio: trilha sintetizada mantém a ambiência; sem ficha nada toca; parada suave e brusca', async () => {
  const V = loadView();
  const io = fakeAudioIo(V);
  V.StageAudio.register('chuvaTeste', AUDIO);
  assert.equal(V.StageAudio.start('chuvaTeste', 'synth'), false);
  await io.flush();
  assert.equal(V.StageAudio.cur.music, null);
  assert.equal(V.StageAudio.cur.amb.length, 1);
  const amb = V.StageAudio.cur.amb[0];
  assert.equal(V.StageAudio.start('semFicha', 'auto'), false);
  assert.equal(V.StageAudio.cur, null);
  assert.ok(amb.src.stopped, 'trocar de cenário para o anterior');
  V.StageAudio.start('chuvaTeste', 'auto');
  await io.flush();
  io.tick(0.25); io.tick(0.25); io.tick(0.25); io.tick(0.25);
  const tema = V.StageAudio.cur.music;
  V.StageAudio.stop(false);
  io.tick(0.25); io.tick(0.25);
  assert.ok(V.StageAudio.cur, 'ainda saindo');
  io.tick(0.25); io.tick(0.25); io.tick(0.25);
  assert.equal(V.StageAudio.cur, null);
  assert.ok(tema.src.stopped);
  V.StageAudio.start('chuvaTeste', 'auto');
  V.StageAudio.stop(true);
  assert.equal(V.StageAudio.cur, null);
  await io.flush();
  assert.equal(V.StageAudio.cur, null, 'buffer que chega depois do stop não liga nada');
});

test('StageAudio: sons esparsos saem na janela pedida e no máximo 3 ao mesmo tempo', async () => {
  const V = loadView();
  const io = fakeAudioIo(V);
  V.StageAudio.register('trovaoTeste', { ambience: [], events: [{ src: ['a/t1.ogg', 'a/t2.ogg'], every: [4, 8], gain: 1 }] });
  io.setRand(0); // espera mínima (4 s) e sempre o primeiro arquivo
  V.StageAudio.start('trovaoTeste', 'auto');
  await io.flush();
  const n0 = io.sources().length;
  io.tick(0.25);
  for (let i = 0; i < 14; i++) io.tick(0.25);
  await io.flush();
  assert.equal(io.sources().length, n0, 'antes de 4 s nada');
  io.tick(0.25);
  await io.flush();
  assert.equal(io.sources().length, n0 + 1);
  assert.equal(io.sources().at(-1).loop, false);
  for (let k = 0; k < 6; k++) { for (let i = 0; i < 17; i++) io.tick(0.25); await io.flush(); }
  assert.equal(V.StageAudio.live.length, 3, 'teto de 3 tocando');
  V.Sound.sfxMuted = true;
  V.StageAudio.live.forEach(n => { n.ended = true; });
  const n1 = io.sources().length;
  for (let i = 0; i < 17; i++) io.tick(0.25);
  await io.flush();
  assert.equal(io.sources().length, n1, 'efeitos calados: sem trovão');
});

test('StageAudio: arquivo de tema ausente devolve a música para a síntese', async () => {
  const V = loadView();
  const io = fakeAudioIo(V, { missing: ['a/tema.ogg'] });
  const started = [];
  V.Music.start = id => started.push(id);
  V.Music.stop = () => {};
  V.StageAudio.register('quebradoTeste', AUDIO);
  assert.equal(V.StageAudio.start('quebradoTeste', 'auto'), true);
  await io.flush();
  assert.deepEqual(started, ['quebradoTeste']);
  assert.equal(V.StageAudio.hasMusic('quebradoTeste'), false);
  assert.equal(V.StageAudio.start('quebradoTeste', 'auto'), false, 'na volta, sem tema gravado');
});

test('StageAudioData e a ficha do Templo: cada arquivo citado existe embrulhado em assets/audio', () => {
  const V = loadView();
  const t = V.StageAudio.tracks.temple;
  assert.ok(t && t.music, 'o Templo tem tema gravado');
  for (const src of [t.music, t.intense, ...t.ambience.map(a => a.src), ...t.events.flatMap(e => e.src)].filter(Boolean)) {
    const f = path.join(root, src + '.js');
    assert.ok(fs.existsSync(f), `${src}.js existe`);
    const head = fs.readFileSync(f, 'utf8').slice(0, 400);
    assert.match(head, new RegExp(`StageAudioData\\.add\\(${JSON.stringify(src).replace(/[.*+?^${}()|[\]\\/]/g, '\\$&')}`));
  }
});

test('StageAudio.register recusa ficha errada', () => {
  const V = loadView();
  const bad = [
    [{ music: 'tema.exe' }, /caminho de áudio/],
    [{ intense: 'a.m4a' }, /intense sem music/],
    [{ musicGain: 9, music: 'a.m4a' }, /musicGain/],
    [{ events: [{ src: ['a.m4a'], every: [5, 2] }] }, /every/],
    [{ events: [{ src: [], every: [1, 2] }] }, /src vazio/],
  ];
  for (const [A, re] of bad) assert.throws(() => V.StageAudio.register('x', A), re);
});

test('Music: com tema gravado a síntese não toca; com "synth" e sem gravação, toca', () => {
  const V = loadView();
  const io = fakeAudioIo(V);
  const param = { value: 1, setValueAtTime() {}, linearRampToValueAtTime() {}, cancelScheduledValues() {} };
  const node = () => ({ connect() {}, start() {}, stop() {}, gain: param, frequency: param, Q: param });
  const ac = V.StageAudio.io.ac();
  ac.createOscillator = node; ac.createBiquadFilter = node; ac.createBuffer = (c, len) => ({ getChannelData: () => new Float32Array(len) });
  V.Sound.X = { ac, SR: 44100, R: () => 0.5, nb: {}, bb: {}, mus: node(), sfx: node(), ks: {} };
  V.StageAudio.register('gravadoTeste', { music: 'a/tema.ogg' });
  V.Music.style = 'auto';
  V.Music.start('gravadoTeste');
  assert.equal(V.Music.playing, false);
  assert.equal(V.StageAudio.cur.recorded, true);
  V.Music.style = 'synth';
  V.Music.start('gravadoTeste');
  assert.equal(V.Music.playing, true, 'sintetizada');
  assert.equal(V.StageAudio.cur.recorded, false);
  V.Music.style = 'auto';
  V.Music.start('semGravacaoTeste');
  assert.equal(V.Music.playing, true, 'cenário sem gravação continua sintetizado');
  V.Music.start('temple');
  assert.equal(V.Music.playing, false, 'o Templo tem tema gravado');
  V.Music.stop(true);
  assert.equal(V.StageAudio.cur, null);
  void io;
});
