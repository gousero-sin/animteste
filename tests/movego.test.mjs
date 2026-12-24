// MoveGo (motor 5.0): núcleo do solver e corpo articulado (src/movego/). Prova a matemática determinística, que nenhuma
// junta se separa, que limites e repouso funcionam, que o estado serve para rollback (snapshot, restaurar, repetir dá o
// mesmo hash), simetria espelhada e o custo por quadro. Os hashes "de ouro" pegam qualquer divergência entre plataformas:
// se a física mudar de propósito, rode com MOVEGO_GOLDEN=1 para ver os valores novos e atualize GOLDEN.
// Rodar: node --test tests/movego.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import vm from 'node:vm';
import { simFiles } from './harness.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
// pacote da simulação (que já inclui o núcleo do MoveGo) e os nomes do motor
const NAMES = ['mgLimitErr', 'MG_HEAD', 'buildRoster', 'CHARS', 'solvePose', 'MoveGoRig', 'MoveGoWorld', 'mgSin', 'mgCos', 'mgAtan2', 'mgWrap', 'mgHash', 'MG_PI',
  'MG_B_M', 'MG_B_I', 'MG_B_VX', 'MG_B_VY', 'MG_B_W', 'MG_J_LO', 'MG_J_HI', 'MG_J_ELBOWF', 'MG_J_ELBOWB', 'MG_J_KNEEF', 'MG_J_KNEEB',
  'MG_DEV_MAX', 'MG_FAF', 'MG_RS_TONE'];
const code = simFiles().map(f => `// ---- ${f}\n` + fs.readFileSync(path.join(root, f), 'utf8')).join('\n;\n');
const K = vm.runInContext(`${code}\n;({ ${NAMES.join(', ')} })`, vm.createContext({ console }), { filename: 'movego-bundle.js' });
K.buildRoster();

const GOLDEN = {
  sin1: '3feaed548f090cee',
  atan2: '40003ca5c50750fe',
  trigSum: '408139bc1735949c',
  scenario: '1e5718f1',
};

const hex = x => { const b = Buffer.alloc(8); b.writeDoubleBE(x); return b.toString('hex'); };
const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
const pose = (id, x = 0, face = 1) => {
  const C = K.CHARS[id];
  return K.solvePose(Float32Array.from(C.seed), C.R, x, 0, face);
};
const kinetic = W => {
  let e = 0;
  for (let b = 0; b < W.nb; b++) {
    e += 0.5 * W.bget(b, K.MG_B_M) * (W.bget(b, K.MG_B_VX) ** 2 + W.bget(b, K.MG_B_VY) ** 2) + 0.5 * W.bget(b, K.MG_B_I) * W.bget(b, K.MG_B_W) ** 2;
  }
  return e;
};

// cena fixa e violenta: guarda, golpes, atordoado, nocaute, chão, levantar
function scenario(rig, T, frames = 420, onFrame) {
  for (let f = 0; f < frames; f++) {
    let mode = 'stand';
    if (f >= 60 && f < 70) mode = 'active';
    else if (f >= 70 && f < 120) mode = 'stun';
    else if (f >= 120 && f < 300) mode = 'ko';
    else if (f >= 300 && f < 360) mode = 'getup';
    if (f === 70) rig.hit(T.head[0] + 3, T.head[1], 1400, -500);
    if (f === 90) rig.hit(T.hip[0], T.hip[1] - 20, -900, -200);
    if (f === 125) rig.hit(T.neck[0], T.neck[1], 1800, -1200);
    rig.step(T, mode, { airborne: false });
    if (onFrame) onFrame(f, mode);
  }
}

test('pacote: o núcleo entra na simulação, a vista do 5.0 não', () => {
  const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
  for (const f of ['src/movego/mg-math.js', 'src/movego/mg-world.js', 'src/movego/mg-rig.js', 'src/v5/view.js']) assert.ok(html.includes(`<script src="${f}">`), f);
  assert.ok(html.indexOf('src/movego/mg-rig.js') < html.indexOf('src/engine/fighter.js'));
  // a vista do 5.0 herda a do 4.5 e vem logo depois do draw.js (o motor45.test exige o draw.js colado nos arquivos do 4.5)
  assert.ok(html.indexOf('src/fighters/draw.js"></script>\n<script src="src/v5/view.js') > 0);
});

test('matemática: seno, cosseno e atan2 batem com Math em precisão de máquina', () => {
  let worst = 0;
  for (let i = -4000; i <= 4000; i++) {
    const x = i * 0.0137 + (i % 7) * 1e-3;
    worst = Math.max(worst, Math.abs(K.mgSin(x) - Math.sin(x)), Math.abs(K.mgCos(x) - Math.cos(x)));
    const y = Math.sin(i * 0.37) * (1 + (i % 5)), z = Math.cos(i * 0.21) * (1 + (i % 3));
    if (y === 0 && z === 0) continue;   // atan2(±0, ±0): o MoveGo dá sempre 0
    // a única diferença proposital: atan2(-0, x < 0) dá +π (zero canonicalizado), então a comparação é módulo 2π
    worst = Math.max(worst, Math.abs(K.mgWrap(K.mgAtan2(y, z) - Math.atan2(y, z))));
  }
  assert.ok(worst < 4e-15, `erro máximo ${worst}`);
  assert.equal(K.mgAtan2(0, 0), 0);
  assert.ok(Object.is(K.mgAtan2(-0, 5), 0), 'zero negativo vira +0');
  assert.equal(K.mgAtan2(0, -1), K.MG_PI);
  assert.ok(Math.abs(K.mgWrap(3 * K.MG_PI) - K.MG_PI) < 1e-12);
  assert.throws(() => K.mgSin(1e7), /fora do alcance/);
});

test('matemática: valores de ouro bit a bit (mesmo resultado em Safari, Chrome e Node)', () => {
  let sum = 0;
  for (let i = 0; i < 1000; i++) sum += K.mgSin(i * 0.731) * K.mgCos(i * 1.37) + K.mgAtan2(i - 500, 333 - i);
  const got = { sin1: hex(K.mgSin(1)), atan2: hex(K.mgAtan2(0.83, -0.41)), trigSum: hex(sum) };
  if (process.env.MOVEGO_GOLDEN) console.log('GOLDEN', got);
  assert.equal(got.sin1, GOLDEN.sin1);
  assert.equal(got.atan2, GOLDEN.atan2);
  assert.equal(got.trigSum, GOLDEN.trigSum);
});

test('limites pelo círculo: uma junta que atravessou ±π volta para a borda mais perto, não para a do outro lado', () => {
  const lo = -2.9, hi = 0.1;
  assert.equal(K.mgLimitErr(-1, lo, hi), 0);
  // joelho em -3,18 rad (lido como +3,107): a borda certa é -2,9, a 0,28 rad, e não 0,1
  const C = K.mgLimitErr(K.mgWrap(-3.18), lo, hi);
  assert.ok(C < 0 && Math.abs(C + 0.28) < 1e-9, `erro ${C}`);
  assert.ok(Math.abs(K.mgLimitErr(0.3, lo, hi) - 0.2) < 1e-12);
  assert.ok(Math.abs(K.mgLimitErr(-3.0, lo, hi) + 0.1) < 1e-12);
});

test('golpe com o ponto longe do membro: o impulso entra no ponto mais perto da cápsula e o giro fica limitado', () => {
  const T = pose('reaper'), rig = new K.MoveGoRig(K.CHARS.reaper.R);
  rig.reset(T);
  const hand = rig.W.endPoint(K.MG_FAF + 1, 1, new Float64Array(2));
  // ponto a ~50 u da mão (como o evento de golpe de uma foice), empurrão forte
  rig.hit(hand[0] + 6, hand[1] - 50, 2500, -900);
  for (let f = 0; f < 5; f++) {
    rig.step(T, 'stun');
    for (let b = 0; b < rig.W.nb; b++) assert.ok(Math.abs(rig.W.bget(b, K.MG_B_W)) <= 90, `corpo ${b} girando a ${rig.W.bget(b, K.MG_B_W)} rad/s`);
  }
});

test('código do núcleo: nenhuma função Math aproximada, nada de Map/Set nem aleatório', () => {
  for (const f of ['mg-math.js', 'mg-world.js', 'mg-rig.js']) {
    const src = fs.readFileSync(path.join(root, 'src/movego', f), 'utf8').replace(/\/\/.*$/gm, '');
    assert.doesNotMatch(src, /Math\.(sin|cos|tan|atan|atan2|asin|acos|exp|log|pow|tanh|sinh|cosh|hypot|cbrt|random)\b/, f);
    assert.doesNotMatch(src, /new (Map|Set)\b|Date\.now|performance\.now/, f);
    assert.doesNotMatch(src, /\*\*/, `${f}: ** é aproximado pela especificação, como Math.pow`);
  }
});

test('juntas: folga física pequena mesmo nos impactos mais fortes (15 corpos, 14 juntas)', () => {
  for (const id of ['monk', 'tide', 'destiny']) {
    const T = pose(id), rig = new K.MoveGoRig(K.CHARS[id].R);
    assert.equal(rig.W.nb, 15); assert.equal(rig.W.nj, 14);
    rig.reset(T);
    const seps = [];
    scenario(rig, T, 420, () => seps.push(rig.maxSeparation()));
    seps.sort((a, b) => a - b);
    const med = seps[seps.length >> 1], max = seps[seps.length - 1];
    assert.ok(med < 0.2, `${id}: folga mediana ${med}`);
    assert.ok(max < 4, `${id}: folga máxima ${max}`);
    for (const v of rig.W.st) assert.ok(Number.isFinite(v), `${id}: estado com NaN`);
  }
});

test('juntas: o desenho sai sempre conectado e com as medidas do rig (nenhuma parte se separa nem estica)', () => {
  const id = 'monk', R = K.CHARS[id].R, T = pose(id), rig = new K.MoveGoRig(R);
  rig.reset(T);
  scenario(rig, T, 200, () => {
    const Sk = rig.skel({}, 0, null);
    assert.ok(Math.abs(dist(Sk.sh, Sk.eF) - R.ua) < 1e-9);
    assert.ok(Math.abs(dist(Sk.eF, Sk.hF) - R.fa) < 1e-9);
    assert.ok(Math.abs(dist(Sk.hip, Sk.kB) - R.th) < 1e-9);
    assert.ok(Math.abs(dist(Sk.kB, Sk.fB) - R.sh) < 1e-9);
    assert.ok(Math.abs(dist(Sk.hip, Sk.spine) + dist(Sk.spine, Sk.neck) - R.torso) < 1e-9);
  });
});

test('limites: cotovelos e joelhos nunca dobram para o lado errado', () => {
  const T = pose('monk'), rig = new K.MoveGoRig(K.CHARS.monk.R), W = rig.W;
  rig.reset(T);
  let worst = 0;
  scenario(rig, T, 420, () => {
    for (const j of [K.MG_J_ELBOWF, K.MG_J_ELBOWB, K.MG_J_KNEEF, K.MG_J_KNEEB]) {
      const rel = W.relAngle(j), lo = W.jget(j, K.MG_J_LO), hi = W.jget(j, K.MG_J_HI);
      worst = Math.max(worst, lo - rel, rel - hi);
    }
  });
  assert.ok(worst < 1e-9, `passou do limite em ${worst} rad`);
});

test('repouso: nocauteado, o corpo assenta no chão e para', () => {
  for (const id of ['monk', 'tide', 'destiny']) {
    const T = pose(id), rig = new K.MoveGoRig(K.CHARS[id].R), W = rig.W;
    rig.reset(T);
    rig.hit(T.neck[0], T.neck[1], 1600, -900);
    for (let f = 0; f < 300; f++) rig.step(T, 'ko', { airborne: false });
    assert.ok(kinetic(W) < 0.5, `${id}: energia ${kinetic(W)}`);
    const Sk = rig.skel({}, 0, null);
    for (const j of ['hip', 'neck', 'head', 'hF', 'hB', 'fF', 'fB']) assert.ok(Sk[j][1] > -40 && Sk[j][1] < 0.5, `${id}: ${j} em y=${Sk[j][1]}`);
  }
});

test('em pé: o corpo acompanha a pose de guarda e se levanta depois do nocaute', () => {
  for (const id of ['monk', 'tide', 'destiny']) {
    const T = pose(id), rig = new K.MoveGoRig(K.CHARS[id].R);
    rig.reset(T);
    for (let f = 0; f < 120; f++) rig.step(T, 'stand');
    const dev = () => { const Sk = rig.skel({}, 0, null); return Math.max(...['hip', 'neck', 'head', 'hF', 'hB', 'fF', 'fB'].map(j => dist(Sk[j], T[j]))); };
    assert.ok(dev() < 8, `${id}: desvio em pé ${dev()}`);
    for (let f = 0; f < 240; f++) rig.step(T, 'ko');
    for (let f = 0; f < 90; f++) rig.step(T, 'getup');
    for (let f = 0; f < 150; f++) rig.step(T, 'stand');
    // os pés podem ter caído longe da pose: no jogo o plantador dá o passo; aqui conta a bacia no alvo e o tronco em pé
    const Sk = rig.skel({}, 0, null), R = K.CHARS[id].R;
    assert.ok(dist(Sk.hip, T.hip) < 8, `${id}: quadril a ${dist(Sk.hip, T.hip)} depois de levantar`);
    assert.ok(Sk.hip[1] - Sk.head[1] > R.torso * 0.8, `${id}: não ficou em pé`);
  }
});

test('golpe ativo: o desenho fica a no máximo MG_DEV_MAX da pose das hitboxes', () => {
  const R = K.CHARS.monk.R, T = pose('monk'), rig = new K.MoveGoRig(R);
  rig.reset(T);
  const lim = K.MG_DEV_MAX * R.s + 1e-6;
  let pre = 0;
  for (let f = 0; f < 40; f++) {
    if (f % 8 === 0) rig.hit(T.hF[0], T.hF[1], 2200, -800);
    rig.step(T, 'active');
    pre = Math.max(pre, rig.dev);
    const Sk = rig.skel({}, 0, null);
    for (const j of ['hF', 'hB', 'fF', 'fB', 'head', 'neck']) assert.ok(dist(Sk[j], T[j]) <= lim, `${j} a ${dist(Sk[j], T[j])}`);
  }
  assert.ok(pre > lim, 'o teste precisa de golpes que tirem o corpo da pose');
});

test('golpe recebido: a força cai no membro atingido e volta em rampa', () => {
  const T = pose('monk'), rig = new K.MoveGoRig(K.CHARS.monk.R);
  rig.reset(T);
  for (let f = 0; f < 30; f++) rig.step(T, 'stand');
  const hand = rig.W.endPoint(K.MG_FAF, 1, new Float64Array(2));
  const part = rig.hit(hand[0], hand[1], 1200, 0);
  assert.equal(part, K.MG_FAF);
  const tone = j => rig.rs[K.MG_RS_TONE + j];
  assert.ok(tone(K.MG_J_ELBOWF) <= 0.3, 'cotovelo atingido amolece');
  assert.ok(tone(K.MG_J_KNEEF) === 1, 'joelho longe não');
  const t0 = tone(K.MG_J_ELBOWF);
  rig.step(T, 'stand');
  assert.ok(tone(K.MG_J_ELBOWF) > t0, 'volta em rampa');
  for (let f = 0; f < 40; f++) rig.step(T, 'stand');
  assert.equal(tone(K.MG_J_ELBOWF), 1);
});

test('rollback: snapshot, restaurar e repetir dá o mesmo estado bit a bit (também noutra instância)', () => {
  const T = pose('tide'), R = K.CHARS.tide.R;
  const a = new K.MoveGoRig(R);
  a.reset(T);
  scenario(a, T, 100);
  const snap = a.snapshot();
  const run = rig => { for (let f = 0; f < 120; f++) { if (f === 10) rig.hit(T.head[0], T.head[1], 900, -300); rig.step(T, f < 60 ? 'stun' : 'ko'); } return rig.hash(); };
  const h1 = run(a);
  a.restore(snap);
  assert.equal(run(a), h1);
  const b = new K.MoveGoRig(R);
  b.restore(snap);
  assert.equal(run(b), h1);
});

test('determinismo: duas instâncias com as mesmas entradas ficam iguais, e o hash de ouro da cena não muda', () => {
  const T = pose('monk'), R = K.CHARS.monk.R;
  const a = new K.MoveGoRig(R), b = new K.MoveGoRig(R);
  a.reset(T); b.reset(T);
  scenario(a, T); scenario(b, T);
  assert.deepEqual(Array.from(a.snapshot()), Array.from(b.snapshot()));
  const h = a.hash().toString(16);
  if (process.env.MOVEGO_GOLDEN) console.log('GOLDEN scenario', h);
  assert.equal(h, GOLDEN.scenario);
});

test('espelho: a mesma cena espelhada dá o corpo espelhado', () => {
  const id = 'monk', R = K.CHARS[id].R;
  const T1 = pose(id, 0, 1), T2 = pose(id, 0, -1);
  const a = new K.MoveGoRig(R), b = new K.MoveGoRig(R);
  a.reset(T1); b.reset(T2);
  const err = () => {
    const A = a.skel({}, 0, null), B = b.skel({}, 0, null);
    let e = 0;
    for (const j of ['hip', 'neck', 'head', 'eF', 'hF', 'eB', 'hB', 'kF', 'fF', 'kB', 'fB']) e = Math.max(e, Math.abs(A[j][0] + B[j][0]), Math.abs(A[j][1] - B[j][1]));
    return e;
  };
  let calm = 0, loose = 0;
  for (let f = 0; f < 300; f++) {
    if (f === 40) { a.hit(T1.head[0], T1.head[1], 1300, -400); b.hit(T2.head[0], T2.head[1], -1300, -400); }
    const mode = f < 40 ? 'stand' : f < 90 ? 'stun' : 'ko';
    a.step(T1, mode); b.step(T2, mode);
    if (f < 90) calm = Math.max(calm, err()); else loose = Math.max(loose, err());
  }
  // em pé e atordoado o espelho é exato até o arredondamento; no corpo solto o contato com o chão é caótico e a diferença
  // de arredondamento cresce, mas o desfecho é o mesmo (mesmo lugar, mesma postura no chão)
  assert.ok(calm < 1e-6, `espelho diverge ${calm} em pé`);
  assert.ok(loose < 15, `espelho diverge ${loose} no nocaute`);
});

test('custo: dois corpos com 8 substeps cabem com folga no quadro', () => {
  const rigs = ['monk', 'tide'].map(id => { const r = new K.MoveGoRig(K.CHARS[id].R); r.reset(pose(id)); return [r, pose(id)]; });
  for (let f = 0; f < 120; f++) for (const [r, T] of rigs) r.step(T, 'stand');
  const t0 = process.hrtime.bigint();
  const N = 300;
  for (let f = 0; f < N; f++) for (const [r, T] of rigs) r.step(T, f % 100 < 50 ? 'stand' : 'stun');
  const ms = Number(process.hrtime.bigint() - t0) / 1e6 / N;
  // limite folgado: no vm do Node cada Math passa por um interceptador (cerca de 10x o navegador) e a suíte inteira roda em
  // paralelo; o que se quer pegar é regressão grosseira (a primeira versão gastava 13 ms por corpo)
  assert.ok(ms < 8, `${ms.toFixed(3)} ms por quadro (no vm do Node, que é bem mais lento que o navegador)`);
});
