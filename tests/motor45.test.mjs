// Motor 4.5 "Kinesis" (docs/plano-cosmos.md §2.6). Prova que a camada não mexe em quem não optou (a simulação não
// carrega o motor; os lutadores atuais recebem a mesma vista; a mesma luta dá o mesmo esqueleto com e sem os arquivos
// v45) e que, para quem optou, cada princípio liga onde deve e some onde não pode (quadros ativos, cinemática, hitstop).
// Rodar: node --test tests/motor45.test.mjs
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
const html = read('index.html');
const all = [...html.matchAll(/<script src="([^"]+)"><\/script>/g)].map(m => m[1]);
const V45 = all.filter(f => /src\/v4\/v45-/.test(f));
const views = withV45 => all.filter(f => /src\/(v2|v3|v4)\/(?!kairos|debris|v45)|fighters\/(ragdoll|view|draw[a-z-]*)\.js/.test(f) || (withV45 && V45.includes(f)));
const API = `({ buildRoster, CHARS, CHAR_DEFS, MOVES, createMatch, stepMatch, startMove, createAI, aiInput, makeFighterView,
  FighterViewV3, FighterViewV4, sampleAnim, compileAnim, PX, NP, IN, SKEL_JOINTS,
  V5: typeof FighterViewV5 !== 'undefined' ? FighterViewV5 : null,
  calls: typeof M45T !== 'undefined' ? M45T : null,
  V45: typeof FighterViewV45 !== 'undefined' ? { FighterViewV45, defineMotion, MOTION45, m45Profile, m45ArcSample, m45Overlap,
    M45_DEFAULTS, M45_SQUASH_MAX, M45_ANTIC_HIP, M45_ANTIC_LEAN } : null,
  seedRandom: s => { Math.random = rng(s); },
  countSamples: () => { const orig = sampleAnim; let n = 0; sampleAnim = (A, t, o) => { n++; return orig(A, t, o); }; return () => n; } })`;

// contexto com a simulação, as vistas até o 4.0 e todos os desenhos de lutador (aparelhos reais), com ou sem o 4.5
function makeCtx({ withV45 = true, withV5 = false, search = '', extra = '' } = {}) {
  const warns = [];
  const quiet = { log: console.log, error: console.error, warn: (...a) => warns.push(a.join(' ')) };
  const ctx = vm.createContext({ console: quiet, location: { search }, Particles: { spawn() {}, burst() {} }, PT: {},
    Decals: new Proxy({}, { get: () => () => {} }) });  // os aparelhos de pano sujam o chão no jogo
  const v5 = withV5 ? all.filter(f => /^src\/v5\//.test(f)) : [];
  const code = [...simFiles(), ...views(withV45), ...v5].map(f => `// ---- ${f}\n${read(f)}`).join('\n;\n');
  const K = vm.runInContext(`${code}\n;${extra}\n;${API}`, ctx, { filename: 'motor45-bundle.js' });
  K.buildRoster();
  K.warns = warns;
  return K;
}

function hashSkel(h, S, joints) {
  for (const j of joints) { const p = S[j]; if (p) h.update(`${j}:${p[0].toFixed(3)},${p[1].toFixed(3)};`); }
}

// luta roteirizada: mesma semente, mesmas IAs, vistas dos dois lados recebendo os mesmos eventos
function fight(K, p1, p2, frames = 600, seed = 11) {
  K.seedRandom(seed * 31 + 7);
  const M = K.createMatch({ p1, p2, seed, skipIntro: true });
  const vs = M.fighters.map((F, i) => K.makeFighterView(F, i));
  const ai = [K.createAI(0, 'aggressive', seed * 3 + 1), K.createAI(1, 'chaotic', seed * 5 + 2)];
  const h = crypto.createHash('sha1');
  for (let f = 0; f < frames; f++) {
    K.stepMatch(M, [K.aiInput(ai[0], M), K.aiInput(ai[1], M)]);
    for (const e of M.events) {
      if (e.type === 'hit') vs[e.target].impulse(e, e.dmg);
      if (e.type === 'block' && vs[e.slot].onBlock) vs[e.slot].onBlock(e);
      if (e.type === 'groundBounce' && vs[e.slot].onBounce) vs[e.slot].onBounce(e);
      if (e.type === 'wallBounce' && vs[e.slot].onSplat) vs[e.slot].onSplat(e);
    }
    for (let i = 0; i < 2; i++) { vs[i].step(M.fighters[i], M.hitstop > 0); hashSkel(h, vs[i].S, K.SKEL_JOINTS); }
  }
  return { hash: h.digest('hex'), M, vs };
}

const OLD = makeCtx({ withV45: false });
const NEW = makeCtx({ withV45: true });
// lutadores que não optaram pelo 4.5 (nem pelo 5.0, que é feito em cima dele)
const CLASSICS = Object.keys(OLD.CHARS).filter(id => OLD.CHARS[id].engine < 4.5);

test('a simulação não carrega o motor 4.5, e o index.html o carrega logo depois do kairos.js', () => {
  assert.ok(!simFiles().some(f => /v45-/.test(f)), 'arquivo v45 dentro da simulação');
  assert.deepEqual(V45, ['src/v4/v45-motion.js', 'src/v4/v45-layers.js', 'src/v4/v45-view.js']);
  const k = all.indexOf('src/v4/kairos.js');
  assert.deepEqual(all.slice(k + 1, k + 4), V45);
  // o desenho dos lutadores vem logo a seguir; entre os dois só cabe apresentação do próprio v4 (o aquece.js)
  const d = all.indexOf('src/fighters/draw.js');
  assert.ok(d > k + 3, 'o 4.5 carrega antes do desenho dos lutadores');
  assert.deepEqual(all.slice(k + 4, d).filter(f => !/^src\/v4\//.test(f)), []);
});

test('cada lutador atual recebe a mesma vista de antes, nunca a do 4.5', () => {
  // quem não optou são os de motor 4.0 para baixo. Os 4.5 recebem a vista 4.5 de propósito, e os 5.0 a vista 5.0, que
  // estende a 4.5 e por isso não existe sem os arquivos dela (o aparelho da Vésper usa a VecSpring): teste seguinte
  const ids = CLASSICS;
  assert.ok(ids.length >= 12, `só ${ids.length} fora do 4.5 e do 5.0`);
  for (const id of ids) {
    const a = OLD.makeFighterView(OLD.createMatch({ p1: id, p2: 'storm', seed: 2, skipIntro: true }).fighters[0], 0);
    const b = NEW.makeFighterView(NEW.createMatch({ p1: id, p2: 'storm', seed: 2, skipIntro: true }).fighters[0], 0);
    assert.equal(b.constructor.name, a.constructor.name, `${id}: vista mudou`);
    assert.ok(!(b instanceof NEW.V45.FighterViewV45), `${id}: caiu no 4.5`);
    if (NEW.CHARS[id].engine === 4) assert.ok(b instanceof NEW.FighterViewV4, `${id}: deveria ser 4.0`);
  }
});

test('os 5.0 recebem a vista 5.0 (que estende a 4.5) e os 4.5 a 4.5, com os arquivos do jogo carregados', () => {
  const K = makeCtx({ withV5: true });
  assert.ok(K.V5 && K.V5.prototype instanceof K.V45.FighterViewV45, 'a 5.0 estende a 4.5');
  let n5 = 0, n45 = 0;
  for (const id of Object.keys(K.CHARS)) {
    const eng = K.CHARS[id].engine;
    if (eng < 4.5) continue;
    const v = K.makeFighterView(K.createMatch({ p1: id, p2: 'tide', seed: 2, skipIntro: true }).fighters[0], 0);
    if (eng === 5) { n5++; assert.ok(v instanceof K.V5, `${id}: deveria ser 5.0`); }
    else { n45++; assert.ok(v instanceof K.V45.FighterViewV45 && !(v instanceof K.V5), `${id}: deveria ser 4.5`); }
  }
  assert.ok(n5 >= 24 && n45 >= 40, `${n5} no 5.0 e ${n45} no 4.5`);
});

// a Lava e a Tempestade, que estavam aqui, passaram para o 4.5 no porte (a vista delas muda com o 4.5 carregado, de
// propósito). Agora entram todos os que ainda são 4.0, cada um contra o seguinte da lista: os dois lados sem o 4.5
CLASSICS.forEach((id, k) => {
  test(`impressão digital dupla: ${id} dá o mesmo esqueleto com e sem os arquivos do 4.5`, () => {
    const foe = CLASSICS[(k + 1) % CLASSICS.length];
    const a = fight(OLD, id, foe), b = fight(NEW, id, foe);
    assert.equal(b.hash, a.hash, `${id}: esqueletos diferentes com o 4.5 carregado`);
    assert.ok(a.vs.every(v => v.S && Number.isFinite(v.S.hip[0])));
  });
});

// ---------- lutador de teste: o monge com engine 4.5 e um perfil cheio ----------
const POSES45 = `{
  m45tRise: { hip: [0, -94], ln: -6, hd: -8, hF: [24, -50], hB: [-30, -40], fF: [18, -40], fB: [-10, -16] },
  m45tApex: { hip: [0, -90], ln: 10, hd: 4, hF: [50, -10], hB: [-50, -6], fF: [30, -46], fB: [-20, -40] },
  m45tFall: { hip: [0, -92], ln: -2, hd: 6, hF: [40, -60], hB: [-44, -56], fF: [24, -6], fB: [-20, 0] },
  m45tBrake: { hip: [-16, -70], ln: -20, hd: 6, hF: [40, -10], hB: [-40, 10], fF: [50, 0], fB: [-30, 0] },
  m45tAlert: { hip: [-8, -76], ln: -8, hd: 2, hF: [44, -20], hB: [20, -10], fF: [40, 0], fB: [-40, 0] },
}`;
const TEST_FIGHTER = `
  const M45T_CALLS = { pre: 0, post: 0, skel: 0, react: 0 };
  CHAR_DEFS.m45t = Object.assign({}, CHAR_DEFS.monk, { id: 'm45t', engine: 4.5,
    poses: Object.assign({}, CHAR_DEFS.monk.poses, ${POSES45}),
    anims: Object.assign({}, CHAR_DEFS.monk.anims, { 'fid.m45tWave': { k: [[0, 'ready'], [12, { p: 'ready', hF: [30, -70] }, 'o'], [30, 'ready', 'sine']] } }),
    look: Object.assign({}, CHAR_DEFS.monk.look) });
  MOVES.m45t = MOVES.monk;
  CHAR_DEFS.m45n = Object.assign({}, CHAR_DEFS.monk, { id: 'm45n', engine: 4.5, look: Object.assign({}, CHAR_DEFS.monk.look) });
  MOVES.m45n = MOVES.monk;
  defineMotion('m45t', {
    weight: 1.4, snap: 1.3, antic: 1, over: 0.5, follow: 1, lead: 'hip', arc: 1, squash: 1, hold: 1,
    blend: { 'idle>walk': 7, 'attack>idle': 10, '*>hitstun': 2, 'air>land': 4 },
    air: { rise: 'm45tRise', apex: 'm45tApex', fall: 'm45tFall', apexV: 260 },
    loco: { sway: 5, bob: 3, brake: 'm45tBrake', lean: 1.2 },
    idle: { breath: { amp: 1.2, period: 3.4 }, shift: { amp: 6, period: 7 }, alert: { dist: 240, lean: -4, pose: 'm45tAlert' },
      fidgets: [{ anim: 'fid.m45tWave', every: [30, 40] }] },
    react: { pop: 1.2, arms: 0.8, guard: 1, splat: 1 },
    moves: { H: { antic: 1, over: 0.6, lead: 'chest', hold: 0.6 }, L1: { antic: 0.2, snap: 1.6 } },
    hooks: { pre() { M45T_CALLS.pre++; }, post() { M45T_CALLS.post++; }, skel() { M45T_CALLS.skel++; }, react() { M45T_CALLS.react++; } },
  });
  var M45T = M45T_CALLS;`;
const T = makeCtx({ extra: TEST_FIGHTER });

function setup(K, p1 = 'm45t', dist = 700, p2 = 'storm') {
  const M = K.createMatch({ p1, p2, seed: 3, skipIntro: true });
  const [F, B] = M.fighters; F.x = -dist / 2; B.x = dist / 2;
  const view = K.makeFighterView(F, 0);
  return { M, F, B, view };
}
const tick = (K, s, inputs = [0, 0]) => { K.stepMatch(s.M, inputs); s.view.step(s.F, s.M.hitstop > 0); };
function finite(view, label) {
  for (const j of ['hip', 'neck', 'head', 'eF', 'hF', 'eB', 'hB', 'kF', 'fF', 'kB', 'fB']) {
    const p = view.S[j];
    assert.ok(p && Number.isFinite(p[0]) && Number.isFinite(p[1]) && Math.abs(p[0]) < 6000 && Math.abs(p[1]) < 6000, `${label}: ${j} = ${p}`);
  }
}

test('lutador 4.5 usa a vista do 4.5 e o perfil cheio sai mesclado com o padrão', () => {
  const s = setup(T);
  assert.ok(s.view instanceof T.V45.FighterViewV45);
  assert.ok(s.view instanceof T.FighterViewV4, 'o 4.5 estende o 4.0');
  const P = T.V45.m45Profile('m45t'), PH = T.V45.m45Profile('m45t', 'H');
  assert.equal(P.weight, 1.4); assert.equal(P.loco.sway, 5); assert.equal(P.react.splat, 1);
  assert.equal(PH.lead, 'chest'); assert.equal(PH.over, 0.6); assert.equal(PH.arc, 1);
  assert.ok(Object.isFrozen(PH));
  assert.equal(T.V45.m45Profile('m45t', 'H'), PH, 'perfil em cache');
  assert.equal(T.warns.length, 0, T.warns.join('\n'));
});

for (const id of ['H', 'K', 'L1', 'HF']) {
  test(`golpe ${id}: alvo exato nos ativos, contra-pose no preparo, passagem do ponto que decai`, () => {
    const s = setup(T), mv = T.CHARS.m45t.moves[id], A = T.CHARS.m45t.anims[mv.animId], ref = new Float32Array(T.NP);
    for (let i = 0; i < 20; i++) tick(T, s);
    T.startMove(s.M, s.F, id, 0);
    let anticMax = 0, overMax = 0, actives = 0;
    for (let i = 0; i < mv.total + 40; i++) {
      tick(T, s);
      const F = s.F, v = s.view;
      if (F.st !== 'attack' || F.mv !== id) {
        if (i > mv.total) { /* depois do golpe */ }
      } else if (F.mf < mv.s) anticMax = Math.max(anticMax, v.m45Antic.size());
      else if (F.mf < mv.s + mv.a) {
        actives++;
        T.sampleAnim(A, F.af, ref);
        for (let k = 0; k < T.NP; k++) assert.equal(v.tgt[k], ref[k], `${id} f${F.mf}: alvo diferente no canal ${k}`);
        assert.equal(v.m45Antic.size(), 0, 'contra-pose nos ativos');
        assert.equal(v.m45Over.size(), 0, 'passagem do ponto nos ativos');
        assert.equal(v.m45SqK, 0, 'amassar nos ativos');
        if (F.mf === mv.s) assert.equal(v.m45Antic.x, 0);
      } else overMax = Math.max(overMax, v.m45Over.size());
      finite(s.view, `${id} ${i}`);
    }
    assert.ok(actives >= mv.a, `${id}: ativos não vistos`);
    if (mv.s >= 5) assert.ok(anticMax > 1, `${id}: sem contra-pose (${anticMax})`);
    assert.ok(anticMax <= T.V45.M45_ANTIC_HIP);
    assert.ok(overMax > 1, `${id}: sem passagem do ponto (${overMax})`);
    assert.ok(s.view.m45Over.size() < 0.5, `${id}: passagem do ponto não assentou (${s.view.m45Over.size()})`);
  });
}

test('arcos: no meio de duas chaves a mão fica mais longe do ombro (e o pé do quadril) que na reta', () => {
  const C = T.CHARS.m45t, a = new Float32Array(T.NP), b = new Float32Array(T.NP);
  const hx = T.PX['hF.0'], hy = T.PX['hF.1'];
  let farther = 0, closer = 0;
  for (const id in C.moves) {
    const mv = C.moves[id], A = C.anims[mv.animId];
    for (let t = 0.5; t < mv.total; t += 1) {
      T.sampleAnim(A, t, a); b.set(a);
      T.V45.m45ArcSample(A, t, b, 1);
      const ra = Math.hypot(a[hx], a[hy]), rb = Math.hypot(b[hx], b[hy]);
      if (rb > ra + 0.5) farther++;
      if (rb < ra - 1e-3) closer++;
    }
  }
  assert.ok(farther > 20, `poucos quadros em arco (${farther})`);
  assert.equal(closer, 0, 'o arco nunca puxa a mão para dentro');
});

test('arrasto: com o quadril puxando, a cabeça e a mão de trás chegam depois; com a cabeça puxando, inverte', () => {
  const C = T.CHARS.m45t, A = C.anims[C.moves.H.animId], t = 24, now = new Float32Array(T.NP), late = new Float32Array(T.NP);
  const out = new Float32Array(T.NP), tmp = new Float32Array(T.NP), hip = T.PX['hip.0'], hd = T.PX.hd, hB = T.PX['hB.0'];
  T.sampleAnim(A, t, now); T.sampleAnim(A, t - 3, late);
  out.set(now); T.V45.m45Overlap(A, t, out, 1, 'hip', tmp);
  assert.equal(out[hip], now[hip]); assert.equal(out[hd], late[hd]); assert.equal(out[hB], late[hB]);
  out.set(now); T.V45.m45Overlap(A, t, out, 1, 'head', tmp);
  assert.equal(out[hd], now[hd]); assert.equal(out[hip], late[hip]);
  assert.notEqual(now[hd], late[hd], 'escolha um quadro em que a cabeça se move');
});

test('gesto solto começa parado, aparece e some ao andar', () => {
  const s = setup(T), I = s.view.m45Idle;
  let started = false, peak = 0;
  for (let i = 0; i < 160 && peak < 0.9; i++) {
    tick(T, s);
    if (I.fid && I.fidT === 0) { started = true; assert.equal(I.fidW, 0, 'o gesto começa com peso zero'); }
    if (I.fid) peak = Math.max(peak, I.fidW);
  }
  assert.ok(started && peak > 0.9, `gesto não tocou (${started}, ${peak})`);
  for (let i = 0; i < 6; i++) tick(T, s, [T.IN.RIGHT, 0]);
  assert.notEqual(s.F.anim, 'idle');
  assert.equal(I.fid, null, 'o gesto continua andando');
  assert.equal(I.fidW, 0);
});

test('alerta liga com o oponente atacando perto e desliga longe', () => {
  const s = setup(T), I = s.view.m45Idle;
  s.view.foe = { st: 'attack', x: s.F.x + 150 };
  for (let i = 0; i < 20; i++) tick(T, s);
  assert.ok(I.alert > 0.9, `alerta ${I.alert}`);
  s.view.foe = { st: 'attack', x: s.F.x + 900 };
  for (let i = 0; i < 20; i++) tick(T, s);
  assert.equal(I.alert, 0);
});

test('pose de ar muda com a velocidade vertical (subida, ápice, queda)', () => {
  const s = setup(T), v = s.view, base = Object.assign({}, s.F, { st: 'air', anim: 'fall', af: 12, y: -200 });
  const at = vy => { const t = new Float32Array(T.NP); v.animTarget(Object.assign({}, base, { vy }), t); return t; };
  const up = at(-900), top = at(0), down = at(900), hFy = T.PX['hF.1'];
  assert.ok(Math.abs(up[hFy] - down[hFy]) > 5, 'subida e queda iguais');
  assert.ok(Math.abs(top[hFy] - up[hFy]) > 3, 'ápice igual à subida');
  // sem pose própria (?motor=45 no elenco), o retoque procedural também depende de vy
  const n = setup(T, 'm45n'), plain = Object.assign({}, n.F, { st: 'air', anim: 'fall', af: 12, y: -200 });
  const a = new Float32Array(T.NP), b = new Float32Array(T.NP);
  n.view.animTarget(Object.assign({}, plain, { vy: -900 }), a); n.view.animTarget(Object.assign({}, plain, { vy: 900 }), b);
  assert.ok(Math.abs(a[hFy] - b[hFy]) > 3);
});

test('amassar e esticar: liga no pulo e no pouso, nunca passa de 14%', () => {
  const s = setup(T);
  let max = 0;
  for (let i = 0; i < 90; i++) {
    tick(T, s, [i === 5 ? T.IN.UP : 0, 0]);
    max = Math.max(max, Math.abs(s.view.m45SqK));
    assert.ok(Math.abs(s.view.m45SqK) <= T.V45.M45_SQUASH_MAX + 1e-9);
    finite(s.view, `pulo ${i}`);
  }
  assert.ok(max > 0.03, `quase nada de amassar (${max})`);
});

test('hitstop congela todas as camadas', () => {
  const s = setup(T, 'm45t', 140), v = s.view;
  for (let i = 0; i < 10; i++) tick(T, s);
  v.impulse({ px: v.S.hip[0], py: v.S.hip[1] - 60, dir: -1, h: 'mid' }, 60);
  v.onBlock({ dir: -1, dmg: 30 });
  for (let i = 0; i < 3; i++) tick(T, s);
  const snap = () => [v.m45Sq.k, v.m45Sq.v, v.m45React.size(), v.m45React.pop, v.m45Over.size(), v.m45Idle.t, v.m45Turn.x[0],
    v.aLean.x, v.aHead.x, v.aHipY.x, v.aHipX.x, ...v.m45Hold].join();
  const before = snap();
  for (let i = 0; i < 6; i++) v.step(s.F, true);
  assert.equal(snap(), before, 'alguma camada andou no hitstop');
  tick(T, s);
  assert.notEqual(snap(), before);
});

test('reações: estalo de 2 quadros, braços soltos e ganchos do perfil chamados', () => {
  const s = setup(T, 'm45t', 140), v = s.view, calls = T.calls;
  for (let i = 0; i < 10; i++) tick(T, s);
  const r0 = calls.react;
  v.impulse({ px: v.S.head[0], py: v.S.head[1], dir: -1, h: 'high' }, 70);
  assert.equal(v.m45React.pop, 2);
  tick(T, s); tick(T, s);
  assert.equal(v.m45React.pop, 0);
  tick(T, s);
  assert.ok(v.m45React.arms.size() > 0.5, 'braços parados');
  assert.equal(calls.react, r0 + 1);
  assert.ok(calls.pre > 0 && calls.post > 0 && calls.skel > 0);
  v.onBounce({ v: 1400 }); v.onSplat({ side: 1 });
  for (let i = 0; i < 4; i++) { tick(T, s); finite(v, `quique ${i}`); }
  const k = v.m45Sq.k; v.onSplat({ side: 1, ptype: 'x' }); assert.equal(v.m45Sq.k, k, 'parede de projétil não amassa o corpo');
});

test('custo: no máximo 3 sampleAnim a mais por quadro que o 4.0, com a mesma luta', () => {
  const s = setup(T, 'm45t', 160);
  const v4 = new T.FighterViewV4(s.F, 0), n = T.countSamples();
  const ai = T.createAI(0, 'aggressive', 5), bi = T.createAI(1, 'aggressive', 6);
  let worst = 0;
  for (let i = 0; i < 900; i++) {
    T.stepMatch(s.M, [T.aiInput(ai, s.M), T.aiInput(bi, s.M)]);
    const frozen = s.M.hitstop > 0;
    const a = n(); v4.step(s.F, frozen); const b = n(); s.view.step(s.F, frozen); const c = n();
    worst = Math.max(worst, (c - b) - (b - a));
  }
  assert.ok(worst <= 3, `${worst} amostras a mais num quadro`);
});

test('partida IA x IA inteira: esqueleto finito e limites respeitados', () => {
  const M = T.createMatch({ p1: 'm45t', p2: 'storm', seed: 9 });
  const vs = M.fighters.map((F, i) => T.makeFighterView(F, i));
  const ai = [T.createAI(0, 'aggressive', 19), T.createAI(1, 'chaotic', 23)];
  let f = 0, maxSq = 0, maxHip = 0, maxLean = 0;
  while (M.phase !== 'matchEnd' && f < 60 * 60 * 6) {
    T.stepMatch(M, [T.aiInput(ai[0], M), T.aiInput(ai[1], M)]);
    for (const e of M.events) {
      if (e.type === 'hit') vs[e.target].impulse(e, e.dmg);
      if (e.type === 'block' && vs[e.slot].onBlock) vs[e.slot].onBlock(e);
      if (e.type === 'groundBounce' && vs[e.slot].onBounce) vs[e.slot].onBounce(e);
      if (e.type === 'wallBounce' && vs[e.slot].onSplat) vs[e.slot].onSplat(e);
    }
    for (let i = 0; i < 2; i++) vs[i].step(M.fighters[i], M.hitstop > 0);
    const v = vs[0];
    maxSq = Math.max(maxSq, Math.abs(v.m45SqK)); maxHip = Math.max(maxHip, Math.abs(v.m45Antic.x)); maxLean = Math.max(maxLean, Math.abs(v.m45Antic.l));
    if (f % 3 === 0) finite(v, `quadro ${f} (${M.fighters[0].st})`);
    f++;
  }
  assert.equal(M.phase, 'matchEnd', 'a partida não terminou');
  assert.ok(maxSq <= T.V45.M45_SQUASH_MAX + 1e-9 && maxHip <= T.V45.M45_ANTIC_HIP && maxLean <= T.V45.M45_ANTIC_LEAN, `${maxSq} ${maxHip} ${maxLean}`);
  assert.ok(maxSq > 0 && maxHip > 0, 'as camadas não ligaram na luta');
});

test('?motor=45 põe o elenco inteiro no 4.5 (sem perfil, com o padrão) e ?motor=4 devolve o 4.0', () => {
  const K45 = makeCtx({ search: '?motor=45', extra: TEST_FIGHTER });
  for (const id of Object.keys(K45.CHARS)) {
    const s = setup(K45, id, 300, 'monk');
    assert.ok(s.view instanceof K45.V45.FighterViewV45, `${id} fora do 4.5`);
    for (let i = 0; i < 40; i++) { tick(K45, s, [i === 10 ? K45.IN.UP : i === 30 ? K45.IN.LIGHT : 0, 0]); finite(s.view, `${id} ${i}`); }
  }
  const K4 = makeCtx({ search: '?motor=4', extra: TEST_FIGHTER });
  const v = setup(K4, 'm45t').view;
  assert.ok(v instanceof K4.FighterViewV4 && !(v instanceof K4.V45.FighterViewV45), 'm45t com ?motor=4 deveria ser 4.0');
  // sem os arquivos do 4.5, um lutador 4.5 cai no 4.0
  const K0 = makeCtx({ withV45: false, extra: TEST_FIGHTER.replace(/defineMotion\(/, '(() => {})(') });
  assert.equal(setup(K0, 'm45t').view.constructor.name, 'FighterViewV4');
});

test('defineMotion com chave errada avisa e não quebra; 4.5 sem perfil usa M45_DEFAULTS', () => {
  const n = T.warns.length;
  T.V45.defineMotion('m45x', { wieght: 1, loco: { swey: 2 }, idle: { breath: { ampl: 1 } }, moves: { H: { antik: 1 } }, hooks: { psot() {} }, lead: 'pé' });
  assert.equal(T.warns.length - n, 6, T.warns.slice(n).join('\n'));
  const P = T.V45.m45Profile('m45x');
  assert.equal(P.lead, 'hip'); assert.equal(P.loco.sway, T.V45.M45_DEFAULTS.loco.sway);
  const D = T.V45.m45Profile('m45n');
  for (const k of ['weight', 'snap', 'antic', 'over', 'follow', 'lead', 'arc', 'squash', 'hold']) assert.equal(D[k], T.V45.M45_DEFAULTS[k], k);
  const s = setup(T, 'm45n', 200);
  for (let i = 0; i < 120; i++) { tick(T, s, [i === 20 ? T.IN.HEAVY : i === 70 ? T.IN.UP : 0, 0]); finite(s.view, `m45n ${i}`); }
});
