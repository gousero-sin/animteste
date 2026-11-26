// Testes da Lança da Tempestade no motor 4.0 (Kairos): o kit não mudou, a vista real é a do Kairos (corpo, pano e o
// aparelho da fita), todos os golpes rodam com corpo e lança estáveis, a lança ainda bate onde as hitboxes estão, o
// arremesso do supremo esconde e devolve a lança, e o desenho próprio (draw-storm.js) roda com a luta e com o boneco
// da tela de seleção. Rodar: node --test tests/storm-v4.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { loadSim, playMatch, simFiles } from './harness.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const S = loadSim();
const C = S.CHARS.storm;

// simulação + vistas do 2.0 ao 4.0 (sem o pós do Kairos) + o desenho genérico e o da lança
const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const all = [...html.matchAll(/<script src="([^"]+)"><\/script>/g)].map(m => m[1]);
const views = all.filter(f => /src\/(v2|v3|v4)\/(?!kairos|debris)|fighters\/(ragdoll|view)\.js/.test(f));
const draws = ['src/fighters/draw.js', 'src/fighters/draw-storm.js'];
const code = [...simFiles(), ...views, ...draws].map(f => fs.readFileSync(path.join(root, f), 'utf8')).join('\n;\n');
const K = vm.runInContext(`${code}\n;({ buildRoster, createMatch, stepMatch, startMove, makeFighterView, FighterViewV4, KairosBody, CHARS, IN, PX, sampleSkel, drawFighter, stmFreeSpear })`, vm.createContext({ console }));
K.buildRoster();

// contexto de canvas falso: conta os desenhos de verdade (preencher e traçar) e aceita o resto
function fakeCtx() {
  const n = { fill: 0, stroke: 0 };
  const grad = { addColorStop() {} };
  const ctx = new Proxy({}, {
    get(t, k) {
      if (k === 'fill' || k === 'stroke') return () => { n[k]++; };
      if (k === 'createRadialGradient' || k === 'createLinearGradient') return () => grad;
      if (k in t) return t[k];
      return () => {};
    },
    set(t, k, v) { t[k] = v; return true; },
  });
  ctx.globalAlpha = 1;
  return { ctx, n };
}
function fighter(p2 = 'monk', dist = 900) {
  const M = K.createMatch({ p1: 'storm', p2, seed: 5, skipIntro: true });
  const F = M.fighters[0]; F.x = -dist / 2; M.fighters[1].x = dist / 2;
  return { M, F, view: K.makeFighterView(F, 0) };
}
const step = (M, view, inputs = [0, 0]) => { K.stepMatch(M, inputs); view.step(M.fighters[0], M.hitstop > 0); };
function finite(view, label) {
  for (const j of ['hip', 'neck', 'head', 'sh', 'eF', 'hF', 'eB', 'hB', 'kF', 'fF', 'kB', 'fB']) {
    assert.ok(view.S[j] && view.S[j].every(v => Number.isFinite(v) && Math.abs(v) < 5000), `${label}: ${j} inválida`);
  }
  if (view.S.tip) {
    const L = Math.hypot(view.S.tip[0] - view.S.butt[0], view.S.tip[1] - view.S.butt[1]);
    assert.ok(L > view.R.spearLen * 0.9 && L < view.R.spearLen * 1.1, `${label}: lança com ${L.toFixed(1)}`);
  }
  assert.ok(view.cloths.every(cl => Number.isFinite(cl.x[0]) && Number.isFinite(cl.y[cl.y.length - 1])), `${label}: pano inválido`);
  const X = view.extra;
  if (X.ribbon.ready) assert.ok(X.ribbon.pts.every(p => Number.isFinite(p[0]) && Number.isFinite(p[1]) && p[1] <= 0), `${label}: fita inválida`);
}

test('identidade: motor 4, a mesma lança de 210, pano físico e a mecânica descrita sem falar de motor', () => {
  assert.equal(C.engine, 4);
  assert.equal(C.R.weapon, 'spear');
  assert.equal(C.R.spearLen, 210);
  assert.ok(C.look.cloth.length >= 3 && C.look.cloth.every(c => c.type === 'strip'), 'as duas pontas do lenço e a faixa');
  assert.ok(C.look.cloth.some(c => c.bone[0] === 'neck'), 'o lenço sai do pescoço');
  assert.doesNotMatch(C.desc, /motor/i);
  assert.equal(C.look.acc, undefined, 'as caudas genéricas deram lugar ao pano físico');
  assert.equal(C.look.tassel, undefined, 'a borla genérica deu lugar à do desenho próprio');
  for (const id of ['SN', 'SF', 'SU', 'SD', 'SB', 'JS', 'JSD', 'X']) {
    const d = C.moves[id].desc;
    assert.ok(d && d.length > 15 && d.length <= 90, `${id}: frase da lista de golpes`);
    assert.doesNotMatch(d, /motor/i);
  }
});

// A impressão digital trava só os dados de jogo (comandos, quadros, dano, atordoamento, propriedades, deslocamento,
// eventos, projéteis, atributos e rig). As poses, as animações e o que sai delas (caixas de acerto por quadro, hurtboxes
// de golpe) ficam de fora: elas foram refeitas. O que a pose pode mudar está travado nos dois testes seguintes.
test('o kit não mudou: golpes, quadros, dano, propriedades, atributos e projéteis iguais aos do 3.0', () => {
  const POSE = new Set(['desc', 'anim', 'animId', 'hurt', 'boxes', '_reach']);
  const strip = (o) => JSON.stringify(o, (k, v) => (POSE.has(k) || typeof v === 'function' ? undefined : v));
  const kit = Object.keys(C.moves).sort().map(id => strip(C.moves[id])).join('|') + strip(C.stats) + strip(C.R);
  const proj = ['skyStrike', 'boltDown', 'stormShock', 'stormGust', 'stormLine', 'boltBeam', 'thunderSpear'].map(p => strip(Object.assign({}, S.PROJ[p], { draw: undefined }))).join('|');
  assert.equal(Object.keys(C.moves).length, 49);
  assert.equal(crypto.createHash('sha1').update(kit).digest('hex').slice(0, 16), '1678f13e37e3a536', 'golpes, atributos ou dados de jogo mudaram');
  assert.equal(crypto.createHash('sha1').update(proj).digest('hex').slice(0, 16), 'df9314d4bbe0b81d', 'projéteis mudaram');
});

// a lança é o alvo padrão de muitos testes do elenco: a caixa de quem está de pé não pode mudar
test('a hurtbox de pé é a mesma de antes das poses novas', () => {
  assert.deepEqual(Array.from(C.hurtStand, v => Math.round(v * 10) / 10), [-24, -178.8, 53.9, 178.8]);
});

// alcance de cada acerto (frente da caixa nos quadros ativos) medido antes de refazer as poses: no máximo 10% de diferença
const STM_REACH0 = {
  H: [222], HB: [199], HD: [203], HF: [300], HU: [207], JH: [139], JHD: [58], JK: [99], JKD: [62], JL: [195], JLD: [160], K: [100], K2: [124], KB: [104], KB2: [106],
  KC: [120, 120, 120, 122], KCB: [100, 58, 103, 129], KCD: [110, 114, 102, 108], KCF: [100, 124, 104, 129], KCU: [102, 98, 102, 96], KD: [208], KD2: [102], KF: [120], KF2: [126],
  KU: [96], KU2: [76], L1: [258], L2: [174], LB: [139], LB2: [252], LC: [260, 257, 248, 209, 164], LCB: [169, 204, 260, 310], LCD: [247, 222, 176, 205], LCF: [260, 256, 248, 262, 310],
  LCU: [141, 141, 141, 99], LD: [246], LD2: [217], LF: [298], LF2: [304], LU: [159], LU2: [163], SN: [148, 148, 149, 151], SU: [143],
};
test('as poses novas mantêm o alcance de cada acerto (até 10%)', () => {
  const bad = [];
  for (const [id, list] of Object.entries(STM_REACH0)) {
    const hits = C.moves[id].hits.filter(h => !h.box);
    assert.equal(hits.length, list.length, `${id}: número de acertos`);
    hits.forEach((h, i) => {
      let fwd = -Infinity;
      for (const fr of h.boxes) for (const b of fr) fwd = Math.max(fwd, b[0] + b[2]);
      if (Math.abs(fwd - list[i]) > list[i] * 0.1) bad.push(`${id}#${i}: ${list[i]} → ${Math.round(fwd)}`);
    });
  }
  assert.deepEqual(bad, []);
});

test('a vista real é a do Kairos, com o aparelho da fita; corpo, pano e fita estáveis ao andar, virar e apanhar', () => {
  const { M, F, view } = fighter();
  assert.ok(view instanceof K.FighterViewV4 && view.body instanceof K.KairosBody, 'vista do motor 4');
  assert.ok(view.extra && view.extra.stm && view.extra.ribbon, 'aparelho da lança');
  for (let i = 0; i < 90; i++) {
    step(M, view, [i < 28 ? K.IN.RIGHT : i === 30 ? K.IN.UP : i === 48 ? K.IN.KICK : 0, 0]);
    finite(view, `movimento ${i}`);
  }
  assert.ok(view.extra.ribbon.ready && view.extra.fringe.ready, 'a fita e a borla nasceram presas à lança');
  F.x = 300; M.fighters[1].x = -300;
  for (let i = 0; i < 30; i++) { step(M, view); finite(view, `virada ${i}`); }
  const [px, py] = view.S.hF;
  view.impulse({ px, py, dir: -1, h: 'mid' }, 80);
  for (let i = 0; i < 30; i++) { step(M, view); finite(view, `impacto ${i}`); }
});

test('todos os 49 golpes rodam no motor 4.0 com corpo, lança, pano e fita estáveis, quadro a quadro', () => {
  const fails = [];
  for (const [id, mv] of Object.entries(C.moves)) {
    try {
      const { M, F, view } = fighter();
      M.fighters[1].inv = 9999;
      if (mv.air) { F.y = -2000; F.vy = 0; F.jumps = 1; F.st = 'air'; F.anim = 'fall'; F.aseq++; view.step(F, false); }
      K.startMove(M, F, id, 0);
      assert.equal(F.mv, id);
      for (let i = 0; i < mv.total + 10 && F.mv === id; i++) { step(M, view); finite(view, `${id} q${i}`); }
    } catch (e) { fails.push(`${id}: ${e.message}`); }
  }
  assert.deepEqual(fails, []);
});

test('o supremo esconde a lança no arremesso (a fita some junto) e a devolve presa à mão', () => {
  const { M, F, view } = fighter();
  K.startMove(M, F, 'X', 0);
  let hidden = false, back = false;
  for (let i = 0; i < 210; i++) {
    step(M, view);
    if (!view.S.tip) hidden = true;
    else if (hidden && view.extra.ribbon.ready) back = true;
    finite(view, `X q${i}`);
  }
  assert.ok(hidden && back);
  const tie = view.extra.ribbon.pts[0];
  const d = Math.hypot(view.S.tip[0] - view.S.butt[0], view.S.tip[1] - view.S.butt[1]);
  const u = ((tie[0] - view.S.butt[0]) * (view.S.tip[0] - view.S.butt[0]) + (tie[1] - view.S.butt[1]) * (view.S.tip[1] - view.S.butt[1])) / (d * d);
  assert.ok(u > 0.6 && u < 0.8, `a fita está amarrada abaixo da guarda (fração ${u.toFixed(2)})`);
});

// a lança do desenho continua onde as hitboxes estão (o mesmo critério do teste de alinhamento do 3.0)
for (const face of [1, -1]) {
  test(`a lança acompanha a pose de colisão na Lança Fincada e congela no acerto (virada para ${face})`, () => {
    const M = K.createMatch({ p1: 'storm', p2: 'monk', seed: 7, skipIntro: true });
    const [F, O] = M.fighters;
    F.x = -face * 400; O.x = face * 400; F.face = face; O.face = -face;
    const view = K.makeFighterView(F, 0);
    const run = n => { for (let i = 0; i < n; i++) step(M, view); };
    run(30);
    K.startMove(M, F, 'HD', 0); run(14);
    const target = K.sampleSkel(C, C.anims[C.moves.HD.animId], F.mf);
    const want = [F.x + F.face * target.tip[0], Math.min(-3, F.y + target.tip[1])];
    assert.ok(Math.hypot(view.S.tip[0] - want[0], view.S.tip[1] - want[1]) < 26, `ponta ${view.S.tip} longe de ${want}`);
    // acerto real do L1: a ponta está na pose no primeiro quadro da pausa e fica parada nela
    const N = K.createMatch({ p1: 'storm', p2: 'monk', seed: 7, skipIntro: true });
    const [A, B] = N.fighters;
    A.x = -face * 55; B.x = face * 55; A.face = face; B.face = -face;
    const v = K.makeFighterView(A, 0);
    const go = n => { for (let i = 0; i < n; i++) { K.stepMatch(N, [0, 0]); v.step(A, N.hitstop > 0); } };
    go(30);
    K.startMove(N, A, 'L1', 0);
    for (let i = 0; i < 20 && N.hitstop === 0; i++) go(1);
    assert.ok(N.hitstop > 2, 'a estocada deveria acertar');
    const t2 = K.sampleSkel(C, C.anims[C.moves.L1.animId], A.mf);
    const w2 = [A.x + A.face * t2.tip[0], Math.min(-3, A.y + t2.tip[1])];
    assert.ok(Math.hypot(v.S.tip[0] - w2[0], v.S.tip[1] - w2[1]) < 26, 'ponta no acerto');
    const before = [...v.S.tip];
    go(1);
    assert.deepEqual([...v.S.tip], before, 'a lança congela na pausa do impacto');
  });
}

test('carregando o Golpe do Trovão a carga sobe (os raios saltam para o chão) e cai quando solta', () => {
  const { M, F, view } = fighter('monk', 400);
  for (let i = 0; i < 20; i++) step(M, view);
  step(M, view, [K.IN.HEAVY, 0]);
  for (let i = 0; i < 30; i++) step(M, view, [K.IN.HEAVY, 0]);
  assert.ok(F.chargeT > 0, 'segurou a carga');
  assert.ok(view.extra.charge > 0.6, `carga acesa (${view.extra.charge.toFixed(2)})`);
  for (let i = 0; i < 80; i++) step(M, view);
  assert.ok(view.extra.charge < 0.1, 'a carga apaga');
});

test('desenho próprio: luta inteira, boneco da seleção, lança solta e invisibilidade, sem exceção', () => {
  // numa luta: a lança é do gancho próprio (look.drawSpear) e o traje desenha
  const { M, view } = fighter('ice', 160);
  const { ctx, n } = fakeCtx();
  const env = { M, time: 0, frame: 0, alpha: 1 };
  for (let i = 0; i < 400; i++) {
    const inp = [K.IN.LIGHT, K.IN.HEAVY, K.IN.SPECIAL, K.IN.KICK | K.IN.RIGHT, K.IN.SPECIAL | K.IN.DOWN][Math.floor(i / 40) % 5];
    step(M, view, [i % 40 === 0 ? inp : 0, 0]);
    env.frame = i; env.time = i / 60;
    K.drawFighter(ctx, view, view.S, env);
  }
  assert.ok(n.fill > 400 * 20, `desenhou pouco (${n.fill})`);
  // o boneco da tela de seleção: sem estado de luta, sem histórico de entrada, M nulo
  const P = { char: 'storm', slot: 0, x: 0, y: 0, vx: 0, vy: 0, face: 1, st: 'idle', anim: 'idle', af: 0, aseq: 0, armorT: 0 };
  const pv = K.makeFighterView(P, 0);
  P.anim = 'mv.SN'; P.aseq++;
  for (let i = 0; i < 60; i++) { P.af++; pv.step(P, false); K.drawFighter(ctx, pv, pv.S, { time: i / 60, frame: pv.t, alpha: 1, M: null }); }
  // a lança solta do supremo
  K.stmFreeSpear(ctx, [0, -100], [210, -100], 1, 12);
  // invisível: nada do traje nem da lança
  const S2 = Object.assign({}, view.S, { P: Float32Array.from(view.S.P) });
  S2.P[K.PX.vis] = 0;
  const z = fakeCtx();
  const look = K.CHARS.storm.look;
  look.drawBody(z.ctx, S2, view); look.drawFront(z.ctx, S2, view);
  assert.equal(z.n.fill + z.n.stroke, 0, 'o traje some com o lutador');
});

test('a simulação continua determinística e a IA ainda fecha combos com a lança', () => {
  const a = playMatch(S, { p1: 'storm', p2: 'ronin', seed: 9 });
  const b = playMatch(S, { p1: 'storm', p2: 'ronin', seed: 9 });
  assert.equal(a.frames, b.frames);
  assert.deepEqual(a.wins, b.wins);
  assert.ok(Object.keys(a.counts.moves).some(k => k.startsWith('storm.')), 'a lança lutou');
});
