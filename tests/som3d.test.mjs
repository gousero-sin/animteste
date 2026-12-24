// Som 3D (src/audio/som3d.js, sfx-foley.js, sfx-relevo.js, sound.js): posição estéreo, materiais por cenário,
// acústica, passos, coração, combo, biblioteca do cenário 3D e as cadeias espaciais do Sound, contra um
// AudioContext falso (o Node não tem Web Audio).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { simFiles } from './harness.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = f => fs.readFileSync(path.join(root, f), 'utf8');

const RELEVO_NAMES = ['bellToll', 'chime', 'lanternRattle', 'bambooKnock', 'clothFlap', 'chainRattle', 'metalClank', 'tileClatter', 'waterSplash', 'glassTink', 'stoneGrind', 'woodCreak', 'steamHiss', 'debrisClick'];
const FOLEY_NAMES = ['foleyStep', 'foleyLand', 'foleyJump', 'foleySlide', 'foleyFall', 'foleyWall'];

// ids dos cenários: os campos id de defineStage/defineStage2 em src/stages/
function stageIds() {
  const ids = new Set();
  for (const f of fs.readdirSync(path.join(root, 'src/stages'))) {
    if (!f.endsWith('.js')) continue;
    const src = read(`src/stages/${f}`);
    if (!/^defineStage2?\(\{/m.test(src)) continue;
    const m = src.match(/^defineStage2?\(\{[\s\S]*?^\s+id: '([a-z0-9]+)'/m);
    if (m) ids.add(m[1]);
  }
  return [...ids].sort();
}

// AudioContext falso: grava nós e ligações e confere que todo valor agendado é finito
function fakeAC(log) {
  const param = (v = 0) => {
    const p = { value: v, calls: [] };
    const rec = (k, val, t) => {
      assert.ok(Number.isFinite(val) && Number.isFinite(t), `parâmetro ${k} não finito: ${val} @ ${t}`);
      if (k === 'exp') assert.ok(val > 0, `rampa exponencial para ${val}`);
      p.calls.push([k, val, t]);
    };
    p.setValueAtTime = (val, t) => rec('set', val, t);
    p.linearRampToValueAtTime = (val, t) => rec('lin', val, t);
    p.exponentialRampToValueAtTime = (val, t) => rec('exp', val, t);
    p.setTargetAtTime = (val, t, tc) => { rec('target', val, t); assert.ok(tc > 0); };
    p.cancelScheduledValues = () => {};
    return p;
  };
  const node = kind => {
    const n = { kind, outs: [], ins: 0, gain: param(1), frequency: param(350), detune: param(), Q: param(1), pan: param(), playbackRate: param(1), delayTime: param(), threshold: param(), knee: param(), ratio: param(), attack: param(), release: param() };
    n.connect = d => { assert.ok(d, `${kind} ligado em nada`); n.outs.push(d); d.ins = (d.ins || 0) + 1; return d; };
    n.disconnect = d => { if (d) n.outs = n.outs.filter(o => o !== d); else n.outs = []; n.released = true; };
    n.start = (t = 0) => { assert.ok(Number.isFinite(t)); n.t0 = t; log.starts++; };
    n.stop = (t = 0) => { assert.ok(Number.isFinite(t)); n.t1 = t; log.stopMax = Math.max(log.stopMax, t); };
    log.nodes.push(n);
    return n;
  };
  const buffer = (ch, len, sr) => {
    const data = Array.from({ length: ch }, () => new Float32Array(len));
    return { numberOfChannels: ch, length: len, sampleRate: sr, duration: len / sr, getChannelData: c => data[c] };
  };
  return {
    currentTime: 0, sampleRate: 8000, state: 'running', destination: node('destination'),
    createOscillator: () => node('osc'), createBufferSource: () => node('src'), createGain: () => node('gain'),
    createBiquadFilter: () => node('biquad'), createStereoPanner: () => node('panner'), createDelay: () => node('delay'),
    createDynamicsCompressor: () => node('comp'), createConvolver: () => node('conv'),
    createWaveShaper: () => Object.assign(node('shaper'), { curve: null }),
    createBuffer: buffer, resume: () => Promise.resolve(),
  };
}

function newLog() { return { nodes: [], starts: 0, stopMax: 0 }; }

// contexto com math, síntese, SFX, som 3D, foley e relevo (sem Sound)
function loadAudio(extra = {}) {
  const ctx = vm.createContext({ console, ...extra });
  const files = ['src/engine/math.js', 'src/audio/synth.js', 'src/audio/sfx.js', 'src/audio/som3d.js', 'src/audio/sfx-foley.js', 'src/audio/sfx-relevo.js'];
  vm.runInContext(files.map(read).join('\n;\n') + `\n;globalThis.__A = { SFX, som3dPlace, som3dMat, som3dRoom, som3dIRData, som3dHeartGap, som3dComboStep, som3dSubmerge,
    SOM3D_MATS, SOM3D_STAGE_MAT, SOM3D_ROOMS, Som3D, SOM3D_PAN_EDGE, SOM3D_PAN_CAP, SOM3D_FAR_GAIN, SOM3D_FAR_LP };`, ctx);
  return ctx.__A;
}

function fakeX(log, R = Math.random) {
  const ac = fakeAC(log);
  return { ac, SR: 8000, R, nb: { duration: 4 }, bb: { duration: 4 }, sfx: ac.createGain(), mus: ac.createGain(), ks: {} };
}

const A = loadAudio();

// ---------- posição ----------
test('posição: centro sem pan, borda da tela ≈ 0,7, nunca além de 0,8, e longe abafa e baixa', () => {
  const c = A.som3dPlace(100, 100, 800);
  assert.equal(c.pan, 0); assert.equal(c.gain, 1); assert.equal(c.lp, 20000);
  const edge = A.som3dPlace(900, 100, 800);
  assert.ok(Math.abs(edge.pan - A.SOM3D_PAN_EDGE) < 1e-9, `borda ${edge.pan}`);
  assert.equal(edge.gain, 1, 'na borda ainda não afasta');
  const far = A.som3dPlace(100 + 800 * 5, 100, 800);
  assert.ok(far.pan <= A.SOM3D_PAN_CAP + 1e-9 && far.pan > 0.7);
  assert.ok(Math.abs(far.gain - A.SOM3D_FAR_GAIN) < 1e-9 && Math.abs(far.lp - A.SOM3D_FAR_LP) < 1e-6);
  const left = A.som3dPlace(-700, 100, 800);
  assert.ok(Math.abs(left.pan + A.SOM3D_PAN_EDGE) < 1e-9, 'simétrico');
  let prev = -1;
  for (let x = -6000; x <= 6000; x += 50) {
    const P = A.som3dPlace(x, 0, 700);
    assert.ok(P.pan >= prev - 1e-12, 'pan cresce com x'); prev = P.pan;
    assert.ok(Math.abs(P.pan) <= A.SOM3D_PAN_CAP && P.gain >= A.SOM3D_FAR_GAIN - 1e-9 && P.gain <= 1 && P.lp >= A.SOM3D_FAR_LP - 1e-6);
  }
  const bad = A.som3dPlace(NaN, 0, 0);
  assert.equal(bad.pan, 0); assert.equal(bad.gain, 1);
  assert.equal(A.som3dPlace(400, 0, 0).pan, A.som3dPlace(400, 0, 800).pan, 'meia largura inválida usa 800');
});

// ---------- materiais e acústica ----------
test('materiais: todos os cenários têm chão e parede, e todo material tem receita', () => {
  const ids = stageIds();
  assert.ok(ids.length >= 17, `${ids.length} cenários: ${ids}`);
  for (const id of ['temple', 'storm', 'lava', 'necropole', 'abismo', 'beco', 'acrecao', 'lunar', 'conves', 'recife', 'quebramar', 'santuario', 'lux', 'mercado', 'telhados', 'bambuzal', 'fundicao']) assert.ok(ids.includes(id), `cenário ${id}`);
  for (const id of ids) {
    const m = A.SOM3D_STAGE_MAT[id];
    assert.ok(m, `material do cenário ${id}`);
    assert.ok(A.SOM3D_MATS[m.chao] && A.SOM3D_MATS[m.parede], `${id}: ${m.chao}/${m.parede}`);
    assert.equal(A.som3dMat(id, 'chao'), m.chao); assert.equal(A.som3dMat(id, 'parede'), m.parede);
  }
  for (const id of Object.keys(A.SOM3D_STAGE_MAT)) assert.ok(ids.includes(id), `tabela com cenário inexistente: ${id}`);
  assert.equal(A.som3dMat('nao-existe', 'chao'), 'pedra');
  for (const want of ['neve', 'pedra', 'madeira', 'metal', 'agua', 'areia', 'telha', 'lama', 'vidro']) assert.ok(A.SOM3D_MATS[want], want);
  assert.equal(A.som3dMat('temple', 'chao'), 'neve'); assert.equal(A.som3dMat('fundicao', 'chao'), 'metal'); assert.equal(A.som3dMat('telhados', 'chao'), 'telha');
});

test('acústica: um preset por cenário, valores seguros e o caráter pedido (eco, chapa, submerso, vazio)', () => {
  const ids = stageIds();
  for (const id of ids) assert.equal(A.som3dRoom(id), id, `sala de ${id}`);
  assert.equal(A.som3dRoom('nao-existe'), 'padrao');
  for (const [id, P] of Object.entries(A.SOM3D_ROOMS)) {
    assert.ok(P.size >= 0.5 && P.size <= 8 && P.decay > 1 && P.bright >= 0 && P.bright <= 1 && P.pre >= 0 && P.pre < 0.15 && P.mix >= 0 && P.mix <= 0.4, id);
    if (P.echo) assert.ok(P.echo.fb < 0.5 && P.echo.t > 0.03 && P.echo.t < 1, `eco estável ${id}`);
    if (P.metal) assert.ok(P.metal.fb < 0.8 && P.metal.t < 0.05, `chapa estável ${id}`);
  }
  for (const id of ['beco', 'telhados']) assert.ok(A.SOM3D_ROOMS[id].echo, `eco curto em ${id}`);
  assert.ok(A.SOM3D_ROOMS.fundicao.metal, 'chapa na fundição');
  assert.ok(A.SOM3D_ROOMS.recife.dryLp && A.SOM3D_ROOMS.recife.bright < 0.25, 'recife abafado');
  for (const id of ['abismo', 'acrecao', 'lunar']) assert.ok(A.SOM3D_ROOMS[id].size >= 4 && A.SOM3D_ROOMS[id].bright <= 0.2, `vazio enorme e escuro em ${id}`);
});

test('resposta a impulso: dois canais diferentes, pré-atraso, finita e com a energia da sala antiga', () => {
  const SR = 8000;
  for (const id of ['padrao', 'beco', 'abismo', 'fundicao']) {
    const P = A.SOM3D_ROOMS[id];
    const [l, r] = A.som3dIRData(P, SR, Math.random);
    const pre = Math.round(P.pre * SR);
    assert.equal(l.length, pre + Math.round(P.size * SR));
    for (let i = 0; i < pre; i++) assert.equal(l[i], 0, 'silêncio no pré-atraso');
    let e = 0, diff = 0;
    for (let i = 0; i < l.length; i++) { assert.ok(Number.isFinite(l[i]) && Number.isFinite(r[i])); e += l[i] * l[i]; diff += Math.abs(l[i] - r[i]); }
    assert.ok(Math.abs(e / SR - 2.2 / 22.2) < 1e-3, `energia ${id}: ${e / SR}`);
    assert.ok(diff > 1, 'estéreo de verdade');
    // a cauda morre: o último décimo tem bem menos energia que o primeiro
    const part = (a, b) => { let s = 0; for (let i = a; i < b; i++) s += l[i] * l[i]; return s; };
    const n = l.length - pre, tenth = Math.floor(n / 10);
    assert.ok(part(l.length - tenth, l.length) < part(pre, pre + tenth) * 0.05, `cauda de ${id}`);
  }
});

// ---------- coração, combo, submerso ----------
test('coração só abaixo de 20% e acelera conforme a vida cai; tic do combo a partir do 3º; submerso pela câmera lenta', () => {
  assert.equal(A.som3dHeartGap(0.5), null); assert.equal(A.som3dHeartGap(0.2), null); assert.equal(A.som3dHeartGap(0), null);
  let prev = Infinity;
  for (let f = 0.19; f > 0.005; f -= 0.01) { const g = A.som3dHeartGap(f); assert.ok(g < prev && g >= 0.5 && g <= 1.05, `${f}: ${g}`); prev = g; }
  assert.equal(A.som3dComboStep(1), null); assert.equal(A.som3dComboStep(2), null); assert.equal(A.som3dComboStep(undefined), null);
  assert.equal(A.som3dComboStep(3), 0); assert.equal(A.som3dComboStep(7), 4); assert.equal(A.som3dComboStep(99), 14);
  assert.equal(A.som3dSubmerge(1, false), 0); assert.equal(A.som3dSubmerge(undefined, false), 0);
  assert.ok(A.som3dSubmerge(0.25, false) >= 0.99); assert.ok(A.som3dSubmerge(0.7, false) > 0.3 && A.som3dSubmerge(0.7, false) < 0.5);
  assert.ok(A.som3dSubmerge(1, true) >= 0.85);
});

// ---------- biblioteca ----------
test('os 14 sons do cenário 3D existem, tocam contra o AudioContext falso e variam a cada toque', () => {
  for (const n of RELEVO_NAMES) assert.equal(typeof A.SFX[n], 'function', `SFX.${n}`);
  const KINDS = ['rock', 'shard', 'tile', 'plank', 'drop', 'feather', 'ankh', 'forma-nova'];
  for (const n of RELEVO_NAMES) {
    const freqs = [];
    for (let k = 0; k < 6; k++) {
      const log = newLog(), X = fakeX(log);
      A.SFX[n](X, 0.1, k % 2 ? 1 : 0.4, { x: 300, kind: KINDS[k % KINDS.length], size: 4 + k * 6, pitch: 1 });
      assert.ok(log.starts > 0, `${n} tocou`);
      assert.ok(X.sfx.ins > 0, `${n} chega no barramento`);
      const f = log.nodes.filter(q => q.kind === 'osc' || q.kind === 'biquad').map(q => (q.frequency.calls[0] || [0, q.frequency.value])[1]);
      freqs.push(f.join(','));
    }
    assert.ok(new Set(freqs).size > 1, `${n} varia a cada toque`);
  }
  // o sino é longo; o clique de lasca, curto
  const bell = newLog(); A.SFX.bellToll(fakeX(bell), 0, 1, {}); assert.ok(bell.stopMax > 5, `sino ${bell.stopMax}`);
  const click = newLog(); A.SFX.debrisClick(fakeX(click), 0, 1, { kind: 'rock' }); assert.ok(click.stopMax < 0.6, `lasca ${click.stopMax}`);
});

test('foley: todo material toca em todo tipo; coração e tic do combo tocam', () => {
  for (const mat of Object.keys(A.SOM3D_MATS)) {
    for (const n of FOLEY_NAMES) {
      const log = newLog(), X = fakeX(log);
      A.SFX[n](X, 0, 0.8, { x: 0, mat, foot: 1, run: true });
      assert.ok(log.starts > 1 && X.sfx.ins > 0, `${n} em ${mat}`);
    }
  }
  const log = newLog(), X = fakeX(log);
  A.SFX.heartbeat(X, 0, 0.5, { rate: 1.6 }); A.SFX.comboTick(X, 0, 0.4, { step: 5 });
  assert.ok(log.starts >= 6);
  const lo = newLog(), hi = newLog();
  A.SFX.comboTick(fakeX(lo), 0, 1, { step: 0 }); A.SFX.comboTick(fakeX(hi), 0, 1, { step: 7 });
  const f0 = lo.nodes.find(q => q.kind === 'osc').frequency.calls[0][1], f7 = hi.nodes.find(q => q.kind === 'osc').frequency.calls[0][1];
  assert.ok(Math.abs(f7 / f0 - Math.pow(2, 7 / 12)) < 1e-9, 'sobe um semitom por acerto');
});

// ---------- passos e coração na apresentação ----------
function liveSom3D() {
  const calls = [];
  const B = loadAudio({ Sound: { ready: true, sfx: (n, g, o) => calls.push({ n, g, o }), setRoom() {}, mix() {} } });
  return { S: B.Som3D, calls };
}

test('passos: um a cada ~80 unidades andando no chão, pés alternados e o material do cenário; nada no ar ou parado', () => {
  const { S, calls } = liveSom3D();
  const F = { x: 0, y: 0, st: 'walk', hp: 100, hpMax: 100 }, E = { x: 400, y: 0, st: 'idle', hp: 100, hpMax: 100 };
  const G = { stage: { id: 'conves' }, M: { phase: 'fight', fighters: [F, E] } };
  S.matchStart(G);
  for (let i = 0; i < 200; i++) { F.x += 4; S.step(G); }
  const steps = calls.filter(c => c.n === 'foleyStep');
  assert.ok(steps.length >= 9 && steps.length <= 12, `${steps.length} passos em 800 u`);
  assert.ok(steps.every(c => c.o.mat === 'madeira' && Number.isFinite(c.o.x)));
  for (let i = 1; i < steps.length; i++) assert.notEqual(steps[i].o.foot, steps[i - 1].o.foot, 'pés alternados');
  calls.length = 0;
  F.st = 'air'; F.y = -80;
  for (let i = 0; i < 100; i++) { F.x += 6; S.step(G); }
  F.st = 'idle'; F.y = 0;
  for (let i = 0; i < 100; i++) S.step(G);
  assert.equal(calls.filter(c => c.n === 'foleyStep').length, 0, 'sem passos no ar nem parado');
  // teleporte não vira rajada
  F.st = 'run';
  S.step(G); F.x += 3000; S.step(G); S.step(G);
  assert.ok(calls.filter(c => c.n === 'foleyStep').length <= 1);
});

test('coração: só na luta, com vida baixa, e mais rápido quanto menor a vida', () => {
  const beats = frac => {
    const { S, calls } = liveSom3D();
    const F = { x: 0, y: 0, st: 'idle', hp: 100 * frac, hpMax: 100 }, E = { x: 400, y: 0, st: 'idle', hp: 100, hpMax: 100 };
    const G = { stage: { id: 'temple' }, M: { phase: 'fight', fighters: [F, E] } };
    S.matchStart(G);
    for (let i = 0; i < 600; i++) S.step(G);
    return calls.filter(c => c.n === 'heartbeat').length;
  };
  assert.equal(beats(0.5), 0);
  const slow = beats(0.18), fast = beats(0.03);
  assert.ok(slow >= 9 && slow <= 11, `quase 20%: ${slow} em 10 s`);
  assert.ok(fast > slow + 4, `quase sem vida: ${fast}`);
  const { S, calls } = liveSom3D();
  const G = { stage: { id: 'temple' }, M: { phase: 'roundEnd', fighters: [{ x: 0, y: 0, st: 'idle', hp: 5, hpMax: 100 }, { x: 9, y: 0, st: 'idle', hp: 5, hpMax: 100 }] } };
  S.matchStart(G);
  for (let i = 0; i < 300; i++) S.step(G);
  assert.equal(calls.length, 0, 'fora da fase de luta não bate');
});

// ---------- Sound: cadeias espaciais, sala, mixagem ----------
function liveSound() {
  const log = newLog();
  const ac = fakeAC(log);
  const ctx = vm.createContext({ console, addEventListener() {}, window: { AudioContext: function () { return ac; } }, Camera: { x: 0, s: 1 }, Display: { view: { w: 1600, h: 900 } } });
  const files = ['src/engine/math.js', 'src/audio/synth.js', 'src/audio/sfx.js', 'src/audio/som3d.js', 'src/audio/sfx-foley.js', 'src/audio/sfx-relevo.js', 'src/audio/sound.js'];
  vm.runInContext(files.map(read).join('\n;\n') + '\n;globalThis.__S = { Sound, SFX };', ctx);
  const { Sound } = ctx.__S;
  Sound.unlock();
  return { Sound, ac, log, ctx };
}

test('Sound.sfx com x: cadeia própria (ganho → filtro → pan) no barramento, solta depois do fim; ui e som 3D desligado ficam no centro', () => {
  const { Sound, ac, log } = liveSound();
  const panners = () => log.nodes.filter(n => n.kind === 'panner');
  Sound.sfx('K', 1, { x: 800 });
  assert.equal(panners().length, 1, 'um pan por chamada');
  const p = panners()[0];
  assert.ok(Math.abs(p.pan.value - 0.7) < 1e-9, `pan na borda ${p.pan.value}`);
  assert.ok(p.outs.includes(Sound.X.sfx), 'pan desemboca no barramento de efeitos');
  assert.equal(Sound.chains.length, 1);
  ac.currentTime = 0.5;
  Sound.sfx('L', 1, { x: -5000 });
  const far = Sound.chains[1].nodes;
  assert.ok(far.some(n => n.kind === 'biquad' && n.frequency.value < 5000), 'longe passa pelo passa-baixa');
  assert.ok(far[0].gain.value < 0.7, 'longe baixa o volume');
  ac.currentTime = 10;
  Sound.sfx('uiMove', 1, { x: 900 });
  assert.equal(panners().length, 2, 'som de interface não ganha pan');
  assert.equal(Sound.chains.length, 0, 'cadeias terminadas foram soltas');
  assert.ok(p.released, 'nós soltos');
  Sound.setSpace(false);
  ac.currentTime = 11;
  Sound.sfx('H', 1, { x: 900 });
  assert.equal(panners().length, 2, 'som 3D desligado: centro');
  Sound.setSpace(true);
  // o sino longo segura a cadeia até o fim dele
  ac.currentTime = 20;
  Sound.sfx('bellToll', 1, { x: 100 });
  assert.ok(Sound.chains[0].end > 26, `cadeia do sino até ${Sound.chains[0].end}`);
});

test('Sound: limite de vozes continua valendo com posição; a sala troca por cenário e reaproveita a resposta a impulso', () => {
  const { Sound, ac, log } = liveSound();
  let played = 0;
  const names = ['K', 'L', 'H', 'block', 'parry', 'land', 'jump', 'dash', 'skid', 'whoosh', 'ice', 'zap', 'thunder', 'shatter', 'clash', 'armor', 'boom', 'stomp', 'rock', 'chime', 'glassTink', 'metalClank', 'waterSplash', 'bambooKnock', 'tileClatter'];
  const before = log.starts;
  for (const n of names) { const s0 = log.starts; Sound.sfx(n, 1, { x: 100 }); if (log.starts > s0) played++; }
  assert.ok(played <= 19 && played >= 15, `vozes: ${played}`);
  assert.ok(log.starts > before);
  const convs = () => log.nodes.filter(n => n.kind === 'conv').length;
  const c0 = convs();
  Sound.setRoom('beco'); Sound.setRoom('beco');
  assert.equal(convs(), c0 + 1, 'mesma sala não recria');
  Sound.setRoom('fundicao'); Sound.setRoom('beco');
  assert.equal(Sound.irCache.size, 3, 'padrão, beco e fundição guardados');
  assert.ok(Sound.room.echoIn.gain.calls.at(-1)[1] > 0, 'eco do beco ligado');
  assert.equal(Sound.room.metalIn.gain.calls.at(-1)[1], 0, 'chapa da fundição desligada no beco');
  Sound.setSpace(false);
  assert.equal(Sound.room.roomIn.gain.calls.at(-1)[1], 0, 'sem som 3D a sala cala');
  assert.equal(Sound.bus.sSend.gain.calls.at(-1)[1], 0.2, 'e o reverb antigo volta');
  void ac;
});

test('mixagem: câmera lenta afunda efeitos e música e volta; pausa abafa só a música', () => {
  const { Sound } = liveSound();
  const B = Sound.bus;
  Sound.mix(1);
  assert.ok(B.fxLP.frequency.calls.at(-1)[1] < 1000 && B.musLP.frequency.calls.at(-1)[1] < 1000 && B.fxMix.gain.calls.at(-1)[1] < 0.85);
  Sound.mix(0);
  assert.equal(B.fxLP.frequency.calls.at(-1)[1], 20000); assert.equal(B.musLP.frequency.calls.at(-1)[1], 20000);
  Sound.muffle(true);
  assert.ok(B.musLP.frequency.calls.at(-1)[1] < 1000 && B.fxLP.frequency.calls.at(-1)[1] === 20000, 'pausa: música abafada, efeitos abertos');
  Sound.muffle(false);
  assert.equal(B.musLP.frequency.calls.at(-1)[1], 20000);
  Sound.setRoom('recife'); Sound.mix(0);
  assert.ok(B.fxLP.frequency.calls.at(-1)[1] <= 4300, 'recife submerso no som direto');
});

// ---------- lascas do Kairos ----------
test('lascas do Kairos: o primeiro pouso soa com o x do mundo, no máximo 2 por passo', () => {
  const calls = [];
  const ctx = vm.createContext({ console, Sound: { sfx: (n, g, o) => calls.push({ n, g, o }) } });
  vm.runInContext(`${read('src/engine/math.js')}\n;${read('src/v4/debris.js')}\n;globalThis.__D = Debris;`, ctx);
  const D = ctx.__D;
  D.sync = () => {};
  const items = Array.from({ length: 30 }, (_, i) => ({ x: i * 10 - 150, y: 3, z: 0, vx: 0, vy: -600, vz: 0, rx: 0, ry: 0, rz: 0, wx: 0, wy: 0, wz: 0, size: 12, age: 0, life: 3, grav: 1900, floats: false }));
  D.kinds = { shard: { items } };
  D.step(1 / 60);
  assert.equal(calls.length, 2, 'limite por passo');
  assert.ok(calls.every(c => c.n === 'debrisClick' && c.o.kind === 'shard' && Number.isFinite(c.o.x) && c.g > 0));
  for (let i = 0; i < 40; i++) D.step(1 / 60);
  assert.ok(calls.length <= 2 + 2 * 40);
  const n = calls.length;
  for (let i = 0; i < 60; i++) D.step(1 / 60);
  assert.equal(calls.length, n, 'só o primeiro pouso de cada peça');
});

// ---------- ligação com o resto ----------
test('ligações: index.html, opção SOM 3D depois de CENÁRIO 3D, present.js com x e a simulação sem áudio', () => {
  const html = read('index.html');
  const at = f => html.indexOf(`<script src="${f}"></script>`);
  for (const f of ['src/audio/som3d.js', 'src/audio/sfx-foley.js', 'src/audio/sfx-relevo.js']) assert.ok(at(f) > at('src/audio/sfx.js') && at(f) < at('src/audio/sound.js'), f);
  const menus = read('src/ui/menus.js');
  assert.ok(menus.indexOf("label: 'SOM 3D'") > menus.indexOf("label: 'CENÁRIO 3D'"), 'SOM 3D logo depois do CENÁRIO 3D');
  assert.match(read('src/ui/kit.js'), /som3d: true/);
  // em present.js só ficam no centro os sons do céu, da rodada e do nocaute
  const pres = read('src/fx/present.js');
  const central = [...pres.matchAll(/Sound\.sfx\('(\w+)'/g)].map(m => m[1]);
  for (const n of central) assert.ok(['thunder', 'gongRound', 'fight', 'ko', 'iceForm'].includes(n), `som sem posição em present.js: ${n}`);
  for (const f of simFiles()) {
    const src = read(f).replace(/\/\/.*$/gm, '');
    for (const bad of ['Som3D', 'som3d', 'Sound.']) assert.ok(!src.includes(bad), `${f} usa ${bad}`);
  }
});

test('sound.js funciona sem som3d.js carregado (pacotes de teste em vm): unlock, sala, sfx com x e mixagem', () => {
  const log = newLog();
  const ac = fakeAC(log);
  const ctx = vm.createContext({ console, addEventListener() {}, window: { AudioContext: function () { return ac; } } });
  vm.runInContext(['src/engine/math.js', 'src/audio/synth.js', 'src/audio/sfx.js', 'src/audio/sound.js'].map(read).join('\n;\n') + '\n;globalThis.__S = Sound;', ctx);
  const S = ctx.__S;
  S.unlock();
  S.setRoom('beco');
  assert.equal(S.roomId, 'padrao');
  S.sfx('K', 1, { x: 900 });
  S.mix(0.5); S.muffle(true); S.muffle(false); S.setSpace(false); S.setSpace(true);
  assert.ok(log.starts > 0);
});
