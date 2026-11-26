// Motor 4.5 — regressões da revisão independente (out/cosmos/revisao/, out/cosmos/motor45/correcoes-revisao.md).
// 1) A contra-pose do preparo não pode tirar do chão o pé que a pose mantém plantado: mede o esqueleto DESENHADO, em
//    coordenadas do mundo (view.S), quadro a quadro ao longo do golpe inteiro, na vista 4.0 e na 4.5 sobre a mesma luta.
// 2) Os ganchos `post`/`skel` dos perfis não mexem no giro do corpo (nem no quadril) nos quadros ativos, e no hitstop
//    o que eles somam fica congelado.
// Rodar: node --test tests/motor45-regressoes.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { simFiles } from './harness.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = f => fs.readFileSync(path.join(root, f), 'utf8');
const all = [...read('index.html').matchAll(/<script src="([^"]+)"><\/script>/g)].map(m => m[1]);
const views = all.filter(f => /src\/(v2|v3|v4)\/(?!kairos|debris)|fighters\/(ragdoll|view|draw[a-z-]*)\.js/.test(f));
const ctx = vm.createContext({ console: { log() {}, error() {}, warn() {} }, location: { search: '' },
  Particles: { spawn() {}, burst() {} }, PT: {}, Decals: new Proxy({}, { get: () => () => {} }) });
const code = [...simFiles(), ...views].map(f => `// ---- ${f}\n${read(f)}`).join('\n;\n');
const K = vm.runInContext(`${code}\n;({ buildRoster, CHARS, createMatch, stepMatch, startMove, sampleAnim, sampleSkel, jointAt, moveOf, PX, NP, IN,
  V4: FighterViewV4, V45: FighterViewV45, MOTION45, m45Squash, SKEL_JOINTS,
  hot: { m45Squash, m45KeepFeet, m45PlantFeet, m45FeetToward, m45TipToward, anticEnvelope: AnticLayer.prototype.envelope, bhLensSkel, IdleLayer, m45SettleStep: M45_SETTLE.prototype.m45Settle },
  bhCoreAt: typeof bhCoreAt !== 'undefined' ? bhCoreAt : null, bhFrame: typeof bhFrame !== 'undefined' ? bhFrame : null, clearCache: () => { M45_CACHE.clear(); if (typeof NAU_DRIFT_CACHE !== 'undefined') NAU_DRIFT_CACHE.clear(); } })`,
ctx, { filename: 'motor45-regressoes.js' });
K.buildRoster();

const NEW5 = ['holy', 'pulsar', 'nauta', 'astra', 'peri'];
const FEET = [['fF', 'fF.1'], ['fB', 'fB.1']];

// um golpe de chão do começo ao fim, longe do oponente; mede o pé que a POSE mantém no chão (canal y >= -2)
function footRun(Cls, id, mvId) {
  const M = K.createMatch({ p1: id, p2: 'storm', seed: 3, skipIntro: true });
  const [F, B] = M.fighters; F.x = -600; B.x = 600;
  const view = new Cls(F, 0); view.foe = B;
  for (let i = 0; i < 40; i++) { K.stepMatch(M, [0, 0]); view.step(F, false); }
  const mv = K.CHARS[id].moves[mvId];
  try { K.startMove(M, F, mvId, 0); } catch { return null; }
  const r = { lift: 0, liftAt: -1, overHip: 0, lean: [] };
  for (let i = 0; i < Math.min(120, (mv.total || 60) + 4); i++) {
    K.stepMatch(M, [0, 0]); view.step(F, M.hitstop > 0);
    if (F.st !== 'attack' || F.mv !== mvId || F.y < -1) continue;
    const S = view.S, face = F.face || 1;
    for (const [j, ch] of FEET) {
      if (view.disp[K.PX[ch]] < -2) continue;
      const h = F.y - S[j][1];
      if (h > r.lift) { r.lift = h; r.liftAt = F.mf; }
      r.overHip = Math.max(r.overHip, S.hip[1] - S[j][1]);   // > 0: pé acima do quadril
    }
    if (F.mf < mv.s) {
      r.lean.push(Math.atan2((S.neck[0] - S.hip[0]) * face, S.hip[1] - S.neck[1]) * 180 / Math.PI);
    }
  }
  return r;
}

function groundMoves(id) {
  const C = K.CHARS[id];
  return Object.keys(C.moves).filter(m => !C.moves[m].air && !C.moves[m].super && !/^(X|J)/.test(m));
}

// antes da correção (out/cosmos/revisao/pe-solto.txt): holy H 187u, HF 159u; astra H 177u, HF 126u, HB 138u, K2 104u;
// nauta HD 164u, HF 136u; peri H 78u, K2 83u; pulsar K2 87u — com o 4.0 entre 5u e 49u nos mesmos golpes
const WORST = [['holy', 'H'], ['holy', 'HF'], ['astra', 'H'], ['astra', 'HF'], ['astra', 'HB'], ['nauta', 'HD'], ['nauta', 'HF'],
  ['nauta', 'SF'], ['peri', 'H'], ['peri', 'K2'], ['pulsar', 'K2'], ['pulsar', 'KF'], ['pulsar', 'KF2'],
  ['nauta', 'LD']];   // rasteira: o snap derrubava o quadril 56u num quadro e a perna de trás virava (61u na recuperação)

test('pés plantados: nos golpes da revisão o pé desenhado (mundo) fica no nível do 4.0', () => {
  const bad = [];
  for (const [id, mvId] of WORST) {
    const a = footRun(K.V4, id, mvId), b = footRun(K.V45, id, mvId);
    if (b.lift > Math.max(a.lift + 25, 30)) bad.push(`${id} ${mvId}: pé ${b.lift.toFixed(0)}u no 4.5 (4.0 ${a.lift.toFixed(0)}u) @mf${b.liftAt}`);
    if (b.overHip > Math.max(a.overHip, 0) + 5) bad.push(`${id} ${mvId}: pé plantado ${b.overHip.toFixed(0)}u acima do quadril (4.0 ${a.overHip.toFixed(0)}u)`);
  }
  assert.deepEqual(bad, []);
});

test('pés plantados: nenhum golpe de chão dos cinco solta o pé muito além do 4.0', () => {
  const bad = [];
  for (const id of NEW5) {
    for (const mvId of groundMoves(id)) {
      const b = footRun(K.V45, id, mvId);
      if (!b || b.lift <= 40) continue;   // o 4.0 só roda quando precisa (o teste é longo)
      const a = footRun(K.V4, id, mvId);
      if (b.lift > a.lift + 45) bad.push(`${id} ${mvId}: pé ${b.lift.toFixed(0)}u no 4.5 (4.0 ${a.lift.toFixed(0)}u) @mf${b.liftAt}`);
    }
  }
  assert.deepEqual(bad, []);
});

test('pés plantados: a contra-pose continua viva nos quatro casos da revisão (tronco recua, quadril senta)', () => {
  for (const [id, mvId] of [['holy', 'H'], ['astra', 'H'], ['nauta', 'HD'], ['peri', 'H']]) {
    const a = footRun(K.V4, id, mvId), b = footRun(K.V45, id, mvId);
    assert.ok(b.lift <= a.lift + 15, `${id} ${mvId}: pé a ${b.lift.toFixed(0)}u no 4.5, 4.0 a ${a.lift.toFixed(0)}u`);
    // o tronco recua mais que no 4.0 em algum quadro do preparo
    const dl = Math.max(...a.lean.map((v, i) => v - (b.lean[i] ?? v)));
    assert.ok(dl >= 6, `${id} ${mvId}: contra-pose do tronco sumiu (${dl.toFixed(1)}°)`);
  }
});

// mede o que o gancho `post` soma no giro de verdade (o que chega ao desenho depois do addLayers inteiro)
// (o perfil resolvido copia os ganchos: o espião entra antes de limpar o cache e de criar a vista)
function watchPost(id) {
  const hooks = K.MOTION45[id].hooks, orig = hooks.post;
  const w = { view: null, snap: new Float32Array(K.NP), restore() { hooks.post = orig; K.clearCache(); } };
  hooks.post = (v, FF, P) => { if (v === w.view) w.snap.set(P); if (orig) orig(v, FF, P); };
  K.clearCache();
  w.delta = ch => w.view.raw[K.PX[ch]] - w.snap[K.PX[ch]];  // raw: a pose depois do addLayers inteiro
  return w;
}
const isActive = (F, mvId) => {
  if (F.st !== 'attack' || F.mv !== mvId) return false;
  const mv = K.moveOf(F);
  return !!mv && F.mf >= mv.s && F.mf < mv.s + mv.a;
};

function nautaDrift(mvId, near) {
  const w = watchPost('nauta');
  const M = K.createMatch({ p1: 'nauta', p2: 'storm', seed: 3, skipIntro: true });
  const [F, B] = M.fighters; F.x = -60; B.x = 60;
  const view = w.view = new K.V45(F, 0); view.foe = B;
  const st = (inp = 0) => { K.stepMatch(M, [inp, 0]); view.step(F, M.hitstop > 0); };
  const out = { active: [], stop: [] };
  try {
    for (let i = 0; i < 20; i++) st();
    F.x = -300; B.x = 300;
    st(K.IN.DOWN | K.IN.SPECIAL);
    for (let i = 0; i < 40; i++) st();
    K.startMove(M, F, 'L1', 0);           // braço que vai e volta: carrega o giro de ação e reação
    for (let i = 0; i < 14; i++) st();
    if (near) { F.x = B.x - 70 * (F.face || 1); B.vx = 0; }
    K.startMove(M, F, mvId, 0);
    for (let i = 0; i < 60; i++) {
      st();
      const act = isActive(F, mvId);
      if (act) out.active.push([F.mf, w.delta('rot'), w.delta('hip.0'), w.delta('hip.1')]);
      if (M.hitstop > 0) out.stop.push([w.delta('rot'), w.delta('ln'), w.delta('hd'), act]);
    }
    out.drift = !!F.nauDrift;
  } finally { w.restore(); }
  return out;
}

test('Nauta à deriva: o gancho post não gira o corpo nos quadros ativos', () => {
  for (const mvId of ['L1', 'K', 'L2', 'H']) {
    const r = nautaDrift(mvId, false);
    assert.ok(r.drift, 'o cenário precisa estar à deriva');
    assert.ok(r.active.length > 0, `${mvId}: nenhum quadro ativo`);
    for (const [mf, rot, hx, hy] of r.active) {
      assert.ok(Math.abs(rot) < 1e-3, `${mvId} mf${mf}: giro somado pelo post ${rot.toFixed(2)}°`);
      assert.ok(Math.abs(hx) < 1e-3 && Math.abs(hy) < 1e-3, `${mvId} mf${mf}: quadril mexido pelo post`);
    }
  }
});

test('Nauta à deriva: no hitstop o que o post soma fica congelado (e zero no ativo)', () => {
  let stops = 0;
  for (const mvId of ['L1', 'K', 'H']) {
    const r = nautaDrift(mvId, true);
    stops += r.stop.length;
    for (let i = 1; i < r.stop.length; i++) {
      for (let c = 0; c < 3; c++) assert.ok(Math.abs(r.stop[i][c] - r.stop[i - 1][c]) < 1e-4, `${mvId}: post mudou no hitstop (${r.stop[i - 1][c]} → ${r.stop[i][c]})`);
      if (r.stop[i][3]) assert.ok(Math.abs(r.stop[i][0]) < 1e-3, `${mvId}: giro no hitstop ativo`);
    }
  }
  assert.ok(stops > 0, 'nenhum hitstop no cenário');
});

function periOrbit(hold, btn) {
  const w = watchPost('peri');
  const M = K.createMatch({ p1: 'peri', p2: 'storm', seed: 3, skipIntro: true });
  const [F, B] = M.fighters; F.x = -100; B.x = 100; F.face = 1; B.face = -1;
  const view = w.view = new K.V45(F, 0); view.foe = B;
  const st = (inp) => { K.stepMatch(M, [inp, 0]); view.step(F, M.hitstop > 0); };
  const out = { active: [], orbit: false, mv: null, frozen: [] };
  try {
    for (let i = 0; i < 5; i++) st(0);
    for (let i = 0; i < 20 && !F.cmtOrb; i++) st(K.IN.SPECIAL | (i < 2 ? K.IN.DOWN : 0));
    out.orbit = !!F.cmtOrb;
    for (let i = 0; i < hold; i++) st(K.IN.SPECIAL);
    // hitstop forçado no meio da órbita: o giro de deitar na tangente não pode andar
    for (let i = 0; i < 4; i++) { view.step(F, true); out.frozen.push(w.delta('rot')); }
    st(K.IN.SPECIAL | btn);
    for (let i = 0; i < 40; i++) {
      st(K.IN.SPECIAL);
      if (F.st === 'attack' && F.mv && isActive(F, F.mv)) { out.mv = F.mv; out.active.push([F.mf, w.delta('rot')]); }
    }
  } finally { w.restore(); }
  return out;
}

test('Peri saindo da órbita: nenhum resíduo do giro de órbita nos quadros ativos; hitstop congela o giro', () => {
  for (const hold of [6, 12, 20]) for (const btn of [K.IN.KICK, K.IN.LIGHT]) {
    const r = periOrbit(hold, btn);
    assert.ok(r.orbit, 'a Peri precisa entrar em órbita');
    assert.ok(r.active.length > 0, `hold ${hold}: nenhum quadro ativo`);
    for (const [mf, rot] of r.active) assert.ok(Math.abs(rot) < 1e-3, `${r.mv} hold ${hold} mf${mf}: resíduo de giro ${rot.toFixed(2)}°`);
    for (let i = 1; i < r.frozen.length; i++) assert.ok(Math.abs(r.frozen[i] - r.frozen[0]) < 1e-4, `hold ${hold}: giro andou no hitstop (${r.frozen.map(v => v.toFixed(2))})`);
  }
});

test('os cinco perfis: hooks post/skel não mexem na junta que bate nos quadros ativos dos golpes básicos', () => {
  const bad = [];
  for (const id of NEW5) {
    const hooks = K.MOTION45[id].hooks || {};
    for (const mvId of ['L1', 'H', 'K', 'KD', 'HU', 'LF', 'KU']) {
      const C = K.CHARS[id], mv = C.moves[mvId];
      if (!mv) continue;
      const oSkel = hooks.skel;
      let skelMax = 0;
      const tips = ['hF', 'hB', 'fF', 'fB', 'tip', 'swTip'];
      if (oSkel) hooks.skel = (v, FF, S, live) => {
        const before = tips.map(j => S[j] && [S[j][0], S[j][1]]);
        oSkel(v, FF, S, live);
        if (v === w.view && isActive(FF, mvId)) tips.forEach((j, i) => { if (before[i] && S[j]) skelMax = Math.max(skelMax, Math.hypot(S[j][0] - before[i][0], S[j][1] - before[i][1])); });
      };
      const w = watchPost(id);
      const M = K.createMatch({ p1: id, p2: 'storm', seed: 3, skipIntro: true });
      const [F, B] = M.fighters; F.x = -300; B.x = 300;
      const view = w.view = new K.V45(F, 0); view.foe = B;
      let rotMax = 0;
      try {
        for (let i = 0; i < 20; i++) { K.stepMatch(M, [0, 0]); view.step(F, false); }
        K.startMove(M, F, mvId, 0);
        for (let i = 0; i < mv.total + 6; i++) {
          K.stepMatch(M, [0, 0]); view.step(F, M.hitstop > 0);
          if (isActive(F, mvId)) rotMax = Math.max(rotMax, Math.abs(w.delta('rot')), Math.abs(w.delta('hip.0')), Math.abs(w.delta('hip.1')));
        }
      } finally { if (oSkel) hooks.skel = oSkel; w.restore(); }
      if (rotMax > 1e-3) bad.push(`${id} ${mvId}: post soma ${rotMax.toFixed(2)} no giro/quadril`);
      if (skelMax > 0.5) bad.push(`${id} ${mvId}: skel move a ponta ${skelMax.toFixed(2)}u`);
    }
  }
  assert.deepEqual(bad, []);
});

// junta que bate, desenhada (view.S), contra a mesma junta da simulação no quadro real (out/cosmos/revisao/alinhamento.mjs)
function alignRun(Cls, id, mvId) {
  const C = K.CHARS[id], mv = C.moves[mvId];
  const M = K.createMatch({ p1: id, p2: 'storm', seed: 3, skipIntro: true });
  const [F, B] = M.fighters; F.x = -500; B.x = 500; F.face = 1; B.face = -1;
  const view = new Cls(F, 0); view.foe = B;
  for (let i = 0; i < 30; i++) { K.stepMatch(M, [0, 0]); view.step(F, false); }
  K.startMove(M, F, mvId, 0);
  let mx = 0;
  for (let i = 0; i < (mv.total || 60) + 2; i++) {
    K.stepMatch(M, [0, 0]); view.step(F, M.hitstop > 0);
    if (!isActive(F, mvId)) continue;
    const h = mv.hits.find(x => x.seg && F.mf >= (x.f ?? mv.s)) || mv.hits.find(x => x.seg);
    if (!h) continue;
    const line = typeof h.seg[0] === 'string' ? h.seg : h.seg[0], j = line[line.length - 1];
    const ps = K.jointAt(K.sampleSkel(C, C.anims[mv.animId], F.af), j), pv = K.jointAt(view.S, j);
    if (ps && pv) mx = Math.max(mx, Math.hypot(pv[0] - (F.x + ps[0] * F.face), pv[1] - (F.y + ps[1])));
  }
  return mx;
}

test('alinhamento: em todos os ativos a junta que bate fica perto da hitbox (régua do 4.0 + 12u)', () => {
  const bad = [];
  for (const id of NEW5) {
    for (const mvId of ['L1', 'L2', 'H', 'HF', 'HU', 'K', 'KD', 'LF', 'LU', 'LD', 'LB', 'KF', 'KU', 'KB']) {
      const mv = K.CHARS[id].moves[mvId];
      if (!mv || mv.air || !mv.hits || !mv.hits.some(h => h.seg)) continue;
      const a = alignRun(K.V4, id, mvId), b = alignRun(K.V45, id, mvId);
      // máximo em todos os ativos: depois de assentar no impacto, a velocidade que sobra não pode carregar a ponta para
      // longe da hitbox nos quadros seguintes (Nauta LD, Holy KF derivavam 16-24u); 12u = meia mão/pé acima do 4.0
      if (b > Math.max(a + 12, 20)) bad.push(`${id} ${mvId}: ${b.toFixed(0)}u no 4.5 (4.0 ${a.toFixed(0)}u)`);
    }
  }
  assert.deepEqual(bad, []);
});

test('hitstop: com o relógio parado, o que os ganchos e as camadas do 4.5 somam não anda (preparo e ativo)', () => {
  const CH = ['rot', 'ln', 'hd', 'hip.0', 'hip.1'];
  for (const id of NEW5) {
    for (const at of ['prep', 'ativo']) {
      const w = watchPost(id);
      try {
        const M = K.createMatch({ p1: id, p2: 'storm', seed: 3, skipIntro: true });
        const [F, B] = M.fighters; F.x = -300; B.x = 300;
        const view = w.view = new K.V45(F, 0); view.foe = B;
        for (let i = 0; i < 30; i++) { K.stepMatch(M, [0, 0]); view.step(F, false); }
        if (view.extra && view.extra.spin !== undefined && typeof view.extra.spin === 'number') view.extra.spin = 1; // farol da Pulsara girando
        const mv = K.CHARS[id].moves.H;
        K.startMove(M, F, 'H', 0);
        const stop = at === 'prep' ? Math.max(1, mv.s - 4) : mv.s;
        while (F.mf < stop) { K.stepMatch(M, [0, 0]); view.step(F, false); }
        const seen = [];
        B.y = -250;   // oponente no alto: o farol da Pulsara e a cabeça querem virar para ele
        for (let i = 0; i < 5; i++) { view.step(F, true); seen.push(CH.map(c => +view.raw[K.PX[c]].toFixed(4))); }
        // o primeiro quadro parado repete a soma do último vivo; daí em diante nada anda (só a inércia de troca de
        // animação do misturador 4.0 assenta, em milésimos)
        for (let i = 2; i < seen.length; i++) for (let c = 0; c < CH.length; c++) {
          assert.ok(Math.abs(seen[i][c] - seen[1][c]) < 0.02, `${id} ${at}: ${CH[c]} andou no hitstop ${seen.map(r => r[c])}`);
        }
      } finally { w.restore(); }
    }
  }
});

// I-4 (revisão consolidada): o misturador do 4.0 conta a mistura simples em quadros inteiros; a vista 4.5 passava uma
// duração fracionária (blend × peso) e o fim da mistura caía em Ease.sine(>1): canais não inerciais (giro vertical,
// visibilidade, comprimento de arma) ficavam escalados (~0,7) até a próxima troca de animação
test('misturador: terminada a mistura simples, os canais não inerciais são exatamente o alvo (cinco perfis)', () => {
  const bad = [];
  for (const id of NEW5) {
    for (const mvId of ['L1', 'H', 'K', 'KB', 'LF', 'HU', 'KD']) {
      const mv = K.CHARS[id].moves[mvId];
      if (!mv) continue;
      const M = K.createMatch({ p1: id, p2: 'storm', seed: 3, skipIntro: true });
      const [F, B] = M.fighters; F.x = -500; B.x = 500;
      const view = new K.V45(F, 0); view.foe = B;
      for (let i = 0; i < 30; i++) { K.stepMatch(M, [0, 0]); view.step(F, false); }
      K.startMove(M, F, mvId, 0);
      let worst = 0, ch = '';
      for (let i = 0; i < mv.total; i++) {
        K.stepMatch(M, [0, 0]); view.step(F, false);
        const mx = view.mixer;
        if (F.st !== 'attack' || mx.simpleT < mx.simpleN) continue;
        for (let c = 0; c < K.NP; c++) {
          if (mx.inertial[c]) continue;
          const d = Math.abs(view.raw[c] - view.tgt[c]);
          if (d > worst) { worst = d; ch = Object.keys(K.PX).find(n => K.PX[n] === c); }
        }
      }
      if (worst > 1e-3) bad.push(`${id} ${mvId}: ${ch} ${worst.toFixed(3)} fora do alvo`);
    }
  }
  assert.deepEqual(bad, []);
});

// I-4: a junta/ponta que bate, no esqueleto DESENHADO (view.S, mundo), contra o sampleSkel no 1º quadro ativo. Sem contato
// (as duas faces) e com contato (o hitstop começa nesse quadro e congela o desenho dele). Régua relativa ao 4.0: o corpo
// em cadeia herdado já chega 10-55u atrasado sem contato; tolerância de 12u (meia mão/pé) acima disso.
const CRIT = [['astra', 'H'], ['astra', 'LB'], ['astra', 'LU'], ['nauta', 'LF'], ['nauta', 'LU'], ['nauta', 'LD'], ['nauta', 'KB'],
  ['nauta', 'H'], ['pulsar', 'HU'], ['holy', 'LU'], ['holy', 'KF'], ['holy', 'KB'], ['holy', 'H'], ['peri', 'H'], ['peri', 'HF']];
function firstActive(Cls, id, mvId, face, near) {
  const C = K.CHARS[id], mv = C.moves[mvId];
  const M = K.createMatch({ p1: id, p2: 'storm', seed: 3, skipIntro: true });
  const [F, B] = M.fighters, d = near ? Math.max(70, (mv.reach || 120) * 0.6) : 1000;
  const place = () => { F.x = -face * d / 2; B.x = face * d / 2; };
  place();
  const view = new Cls(F, 0); view.foe = B;
  for (let i = 0; i < 30; i++) { K.stepMatch(M, [0, 0]); place(); view.step(F, false); }
  F.face = face; B.face = -face;
  K.startMove(M, F, mvId, 0);
  for (let i = 0; i < mv.total; i++) {
    K.stepMatch(M, [0, 0]); const frozen = M.hitstop > 0; view.step(F, frozen);
    if (!isActive(F, mvId)) continue;
    const h = mv.hits.find(x => x.seg && F.mf >= (x.f ?? mv.s)) || mv.hits.find(x => x.seg);
    const line = typeof h.seg[0] === 'string' ? h.seg : h.seg[0], j = line[line.length - 1];
    const ps = K.jointAt(K.sampleSkel(C, C.anims[mv.animId], F.af), j), pv = K.jointAt(view.S, j);
    return { e: Math.hypot(pv[0] - (F.x + ps[0] * F.face), pv[1] - (F.y + ps[1])), frozen, len: view.S.tip && view.S.butt ? Math.hypot(view.S.tip[0] - view.S.butt[0], view.S.tip[1] - view.S.butt[1]) : 0 };
  }
  return null;
}

test('alinhamento no impacto: 1º quadro ativo desenhado perto da hitbox, nas duas faces e com hitstop (régua do 4.0)', () => {
  const bad = [];
  for (const [id, mvId] of CRIT) {
    for (const [face, near] of [[1, false], [-1, false], [1, true]]) {
      const a = firstActive(K.V4, id, mvId, face, near), b = firstActive(K.V45, id, mvId, face, near);
      if (near) assert.ok(b.frozen, `${id} ${mvId}: o cenário com contato precisa começar o hitstop no 1º ativo`);
      if (b.e > a.e + 12) bad.push(`${id} ${mvId} ${near ? 'contato' : face > 0 ? 'dir' : 'esq'}: ${b.e.toFixed(0)}u (4.0 ${a.e.toFixed(0)}u)`);
    }
  }
  assert.deepEqual(bad, []);
});

test('alinhamento no impacto: Astra H (a ponta da luneta ficava 100u fora) fica no nível do 4.0, com a luneta inteira', () => {
  const a = firstActive(K.V4, 'astra', 'H', 1, false), b = firstActive(K.V45, 'astra', 'H', 1, false);
  assert.ok(Math.abs(b.len - K.CHARS.astra.R.spearLen) < 3, `assentar encurtou a haste: ${b.len.toFixed(1)}`);
  assert.ok(b.e <= a.e + 5, `sem contato: ${b.e.toFixed(0)}u (4.0 ${a.e.toFixed(0)}u)`);
  const c = firstActive(K.V45, 'astra', 'H', 1, true);
  assert.ok(c.e <= 45, `com contato (desenho congelado pelo hitstop): ${c.e.toFixed(0)}u`);
});

// M-7: o alerta da camada de parado só anda com o relógio vivo
test('parado vivo: no hitstop a postura de alerta não muda (oponente atacando perto)', () => {
  for (const id of NEW5) {
    const M = K.createMatch({ p1: id, p2: 'storm', seed: 3, skipIntro: true });
    const [F, B] = M.fighters; F.x = -60; B.x = 60;
    const view = new K.V45(F, 0); view.foe = B;
    for (let i = 0; i < 20; i++) { K.stepMatch(M, [0, 0]); view.step(F, false); }
    B.st = 'attack';                       // o oponente ataca de perto: o alerta começa a ligar
    view.step(F, false); view.step(F, false);
    const a0 = view.m45Idle.alert;
    assert.ok(a0 > 0 && a0 < 1, `${id}: o alerta deveria estar ligando (${a0})`);
    for (let i = 0; i < 6; i++) view.step(F, true);
    assert.equal(view.m45Idle.alert, a0, `${id}: alerta andou no hitstop`);
    view.step(F, false);
    assert.ok(view.m45Idle.alert > a0, `${id}: com o relógio vivo o alerta volta a andar`);
  }
});

// M-8: nada de alocação por quadro nos pontos quentes do 4.5 e dos ganchos (sem closure, vetor ou objeto novo) e sem
// estado escondido compartilhado entre vistas
test('sem alocação por quadro: m45Squash, pés, assentar, lente do Holy e parado vivo', () => {
  const ALLOC = /=>|\bnew\s|=\s*\[|return\s*\[|\(\s*\[|\bfor\s*\(\s*const\s*\[|\{\s*[a-zA-Z_]+\s*:/;
  for (const [n, fn] of Object.entries(K.hot)) {
    const src = n === 'IdleLayer' ? fn.prototype.apply.toString() + fn.prototype.step.toString() : fn.toString();
    const body = src.replace(/\/\/.*$/gm, '');
    assert.ok(!ALLOC.test(body), `${n} aloca por chamada: ${(body.match(ALLOC) || [])[0]}`);
  }
});

test('m45Squash sem closure dá o mesmo esqueleto (área conservada, pontos repetidos uma vez só)', () => {
  const S = {}; let i = 0;
  for (const j of K.SKEL_JOINTS) S[j] = [10 + 7 * i, -20 - 5 * (i++ % 4)];
  S.staffPts = [S.butt, [3, -40], S.tip];      // ponto repetido entre junta e curva
  const ref = JSON.parse(JSON.stringify(S)), k = 0.1, a = 1 + k, p = 1 / a, px = 5, py = 0, ax = 0, ay = -1;
  const mv = P => { const dx = P[0] - px, dy = P[1] - py, al = dx * ax + dy * ay; return [px + al * a * ax + (dx - al * ax) * p, py + al * a * ay + (dy - al * ay) * p]; };
  K.m45Squash(S, k, ax, ay, px, py, []);
  for (const j of K.SKEL_JOINTS) { const e = mv(ref[j]); assert.ok(Math.abs(S[j][0] - e[0]) < 1e-9 && Math.abs(S[j][1] - e[1]) < 1e-9, j); }
  const e1 = mv(ref.staffPts[1]);
  assert.ok(Math.abs(S.staffPts[1][0] - e1[0]) < 1e-9 && Math.abs(S.staffPts[1][1] - e1[1]) < 1e-9);
  assert.equal(S.staffPts[0], S.butt);
});

test('lente do Holy sem vetores novos: mesmo núcleo do bhCoreAt, juntas mexidas no lugar, pontas paradas nos ativos', () => {
  const M = K.createMatch({ p1: 'holy', p2: 'storm', seed: 3, skipIntro: true });
  const [F, B] = M.fighters; F.x = -300; B.x = 300; F.bhMass = 90;
  const view = new K.V45(F, 0); view.foe = B;
  for (let i = 0; i < 20; i++) { K.stepMatch(M, [0, 0]); view.step(F, false); }
  const S = view.S, c = K.bhCoreAt(S, K.bhFrame(S)), R = 80 * S.R.s;
  // junta perto do núcleo: é puxada para ele, no mesmo vetor
  const keep = S.eF; S.eF[0] = c[0] + 20; S.eF[1] = c[1];
  K.hot.bhLensSkel(view, F, S);
  assert.equal(S.eF, keep, 'a lente trocou o vetor da junta');
  assert.ok(S.eF[0] < c[0] + 20 && S.eF[0] > c[0], `a junta não foi puxada para o núcleo (${S.eF[0] - c[0]})`);
  assert.ok(R > 20);
});
