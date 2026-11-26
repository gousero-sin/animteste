// Testes dos Punhos de Lava no motor 4.0 (Kairos): identidade, kit preservado (agarrões que não se bloqueiam, chão
// em brasa, armadura de super), a vista 4.0 com o desenho real (draw.js + draw-lava.js num contexto falso), as
// manoplas próprias, as placas da armadura, as chamas com física, os efeitos (rastro da manopla, Kairos) e a
// estabilidade do corpo em todos os golpes. Substitui tests/lava-v3.test.mjs sem perder cobertura.
// Rodar: node --test tests/lava-v4.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import fs from 'node:fs';
import { loadSim, playMatch, simFiles } from './harness.mjs';

const S = loadSim();
const C = S.CHARS.lava;
const I = S.IN;

// ---------- simulação ----------
function match(p2 = 'storm', dist = 110) {
  const M = S.createMatch({ p1: 'lava', p2, seed: 3, skipIntro: true });
  const [A, B] = M.fighters;
  A.x = -dist / 2; B.x = dist / 2; A.face = 1; B.face = -1;
  return M;
}
function steps(M, n, a = 0, b = 0) {
  const ev = [];
  for (let i = 0; i < n; i++) { S.stepMatch(M, [a, b]); ev.push(...M.events.map(e => Object.assign({}, e))); }
  return ev;
}

test('identidade: motor 4, pano físico, manopla própria e a arma continua sendo manopla (o ímã da Sucateira a vê)', () => {
  assert.equal(C.engine, 4);
  assert.equal(C.R.weapon, 'gauntlet');
  assert.ok(C.R.weaponCfg && C.R.weaponCfg.lvOwn, 'a manopla é desenhada por draw-lava.js');
  assert.ok(C.look.cloth.some(c => c.type === 'waist') && C.look.cloth.filter(c => c.type === 'strip').length === 2, 'tanga e as duas pontas do cinto');
  assert.ok(!C.look.acc, 'a faixa genérica saiu (virou pano físico)');
  assert.doesNotMatch(C.desc, /motor/i);
  assert.equal(C.stats.hp, 1030);
  assert.equal(C.stats.weight, 1.3);
});

test('kit preservado: golpes, dano, armadura e agarrões de antes', () => {
  const M = C.moves;
  const want = { L1: 46, L2: 54, H: 108, HF: 100, HU: 80, K: 58, KD: 66, JL: 46, JK: 54, JH: 84 };
  for (const [id, dmg] of Object.entries(want)) assert.equal(M[id].hits[0].dmg, dmg, id);
  for (const id of ['H', 'HF', 'HU', 'KD', 'SD', 'SU', 'JSD', 'LC']) assert.ok(M[id].armor, `${id} sem armadura`);
  for (const id of ['SN', 'SF', 'X']) { const h = M[id].hits[0]; assert.ok(h.grab && h.unblock && h.cine, `${id} deixou de ser agarrão`); }
  assert.equal(M.H.charge.btn, I.HEAVY, 'o soco vulcânico continua carregável');
  for (const fin of ['LC', 'LCF', 'LCD', 'LCU', 'LCB', 'KC', 'KCF', 'KCD', 'KCU', 'KCB']) assert.ok(M[fin] && M[fin].multi, fin);
});

test('chão em brasa: o pisão deixa brasa que queima quem pisa e não nocauteia', () => {
  const M = match('storm', 260);
  const [A, B] = M.fighters;
  S.startMoveForTest(M, A, 'KD');
  steps(M, 30);
  const patch = M.projectiles.find(P => P.type === 'emberPatch' && !P.dead);
  assert.ok(patch, 'a brasa nasceu');
  A.x = patch.x - 320; B.x = patch.x; B.hp = 4;
  const ev = steps(M, 40);
  assert.ok(ev.some(e => e.type === 'burn' && e.target === 1), 'queimou');
  assert.equal(B.hp, 1, 'brasa não nocauteia');
});

test('armadura de super: golpe recebido no meio do soco pesado não interrompe', () => {
  const M = match('storm', 150);
  const [A, B] = M.fighters;
  S.startMoveForTest(M, A, 'H');
  steps(M, 4);
  assert.equal(A.armorT, 1);
  S.startMoveForTest(M, B, 'L1');
  const ev = steps(M, 10);
  assert.ok(ev.some(e => e.type === 'armor' && e.slot === 0), 'absorveu');
  assert.equal(A.mv, 'H', 'continua no golpe');
});

test('agarrão vulcânico vira cinemática e o supremo passa de 250 de dano', () => {
  let M = match('storm', 90);
  S.startMoveForTest(M, M.fighters[0], 'SN');
  let k = 0; while (!M.cine && k++ < 30) steps(M, 1);
  assert.ok(M.cine, 'agarrou');
  M = match('storm', 140);
  const [A, B] = M.fighters; A.meter = 100;
  const hp = B.hp;
  S.startMoveForTest(M, A, 'X');
  steps(M, 320);
  assert.ok(hp - B.hp >= 250, `supremo ${hp - B.hp}`);
});

test('partidas da IA são determinísticas e a simulação não lê apresentação', () => {
  for (const p2 of ['storm', 'wind', 'ronin']) {
    const a = playMatch(S, { p1: 'lava', p2, seed: 41 }), b = playMatch(S, { p1: 'lava', p2, seed: 41 });
    assert.equal(a.frames, b.frames, p2);
    assert.equal(JSON.stringify(a.M.fighters.map(F => [F.x, F.y, F.hp])), JSON.stringify(b.M.fighters.map(F => [F.x, F.y, F.hp])));
  }
  for (const f of ['src/fighters/lava.js', 'src/moves/lava.js', 'src/moves/lava-plus.js', 'src/moves/lava-combos.js']) {
    const code = fs.readFileSync(new URL('../' + f, import.meta.url), 'utf8');
    assert.doesNotMatch(code, /Kairos\.|G\.views|Math\.random|performance\.now|Date\.now|ctx\./, f);
  }
});

// ---------- apresentação: a vista 4.0 e o desenho de verdade ----------
const visual = ['src/fx/particles.js', 'src/fx/effects.js', 'src/fx/presets.js', 'src/fighters/ragdoll.js', 'src/fighters/view.js',
  'src/v2/body.js', 'src/v2/chains.js', 'src/v3/body.js', 'src/v3/cloth.js', 'src/v3/view.js',
  'src/v4/mixer.js', 'src/v4/phys.js', 'src/v4/body.js', 'src/v4/view.js', 'src/fighters/draw.js', 'src/fighters/draw-lava.js'];
const read = f => fs.readFileSync(new URL('../' + f, import.meta.url), 'utf8');
const stubs = `
const Supreme = { extra: {} }; const PROJ_SFX = {}, MVFX_SFX = {};
const KAIROS_CALLS = [];
const Kairos = new Proxy({}, { get: (_, k) => (...a) => { KAIROS_CALLS.push(k); } });
const G = { M: null, views: [] };`;
const V = vm.runInNewContext(`${[...simFiles(), ...visual].map(read).join('\n;\n')}\n;${stubs}\n${read('src/fx/lava.js')}\n;${read('src/fx/lava-kairos.js')}
;({ buildRoster, createMatch, startMove, stepMatch, makeFighterView, FighterViewV4, KairosBody, CHARS, FXP, Effects, sampleAnim, PX, NP, IN, drawFighter, drawGauntlet, PhysRope, KAIROS_CALLS, G, PROJ, Particles })`,
{ console, location: { search: '' } });
V.buildRoster();
V.Particles.init();

// contexto 2D falso: aceita tudo e conta o que foi pintado
function fakeCtx() {
  const n = { fill: 0, stroke: 0 };
  const grad = { addColorStop() {} };
  const ctx = new Proxy({}, {
    get(t, k) {
      if (k === 'fill') return () => { n.fill++; };
      if (k === 'stroke') return () => { n.stroke++; };
      if (k === 'createRadialGradient' || k === 'createLinearGradient') return () => grad;
      if (k in t) return t[k];
      return () => {};
    },
    set(t, k, v) { t[k] = v; return true; },
  });
  return { ctx, n };
}
function vfighter(id = 'lava', p2 = 'monk') {
  const M = V.createMatch({ p1: id, p2, seed: 3, skipIntro: true });
  const F = M.fighters[0], view = V.makeFighterView(F, 0);
  return { M, F, view };
}
function vstep(M, view, inputs = [0, 0]) { V.stepMatch(M, inputs); view.step(M.fighters[0], M.hitstop > 0); }
function finite(view, label) {
  for (const j of ['hip', 'neck', 'head', 'sh', 'eF', 'hF', 'eB', 'hB', 'kF', 'fF', 'kB', 'fB']) {
    for (const v of view.S[j]) assert.ok(Number.isFinite(v) && Math.abs(v) < 5000, `${label}: ${j} inválida (${v})`);
  }
}
function draw(view, M) {
  const { ctx, n } = fakeCtx();
  V.drawFighter(ctx, view, view.S, { time: view.t / 60, frame: view.t, alpha: 1, M });
  return n;
}

test('vista do motor 4.0 com corpo Kairos; o desenho completo roda sem erro', () => {
  const { M, F, view } = vfighter();
  assert.ok(view instanceof V.FighterViewV4);
  assert.ok(view.body instanceof V.KairosBody);
  assert.ok(view.extra && view.extra.flames, 'aparelho das manoplas');
  for (let i = 0; i < 30; i++) vstep(M, view);
  const n = draw(view, M);
  assert.ok(n.fill > 60, `desenhou pouco (${n.fill})`);
  void F;
});

test('o boneco da tela de seleção (sem entrada, sem luta) desenha a lava', () => {
  const F = { char: 'lava', slot: 0, x: 0, y: 0, vx: 0, vy: 0, face: 1, st: 'idle', anim: 'idle', af: 0, aseq: 0, armorT: 0 };
  const view = V.makeFighterView(F, 0);
  for (let i = 0; i < 20; i++) view.step(F, false);
  F.anim = 'victory'; F.aseq++;
  for (let i = 0; i < 40; i++) { F.af++; view.step(F, false); }
  const n = draw(view, null);
  assert.ok(n.fill > 40);
});

test('a manopla genérica não é desenhada para a lava (a própria sim) e continua valendo para outra manopla', () => {
  const { ctx, n } = fakeCtx();
  V.drawGauntlet(ctx, [0, 0], [30, 0], V.CHARS.lava.R, 1, 0, false);
  assert.equal(n.fill + n.stroke, 0);
  V.drawGauntlet(ctx, [0, 0], [30, 0], Object.assign({}, V.CHARS.lava.R, { weaponCfg: null }), 1, 0, false);
  assert.ok(n.fill + n.stroke > 0);
});

test('armadura de super: crosta no peito e no braço nos golpes pesados; o corpo inteiro vira pedra só no supremo', () => {
  // golpe pesado com armadura: o contorno genérico sai e nasce só a crosta (peito e braço da frente)
  const { M, F, view } = vfighter('lava', 'storm');
  M.fighters[1].x = 900;
  for (let i = 0; i < 10; i++) vstep(M, view);
  const before = draw(view, M).fill;
  V.startMove(M, F, 'H', 0);
  for (let i = 0; i < 8; i++) vstep(M, view, [I.HEAVY, 0]);
  assert.equal(F.armorT, 1);
  assert.ok(view.extra.armorK > 0.9, `crosta ${view.extra.armorK}`);
  assert.ok(view.extra.fullK < 0.05, 'golpe pesado não cobre o corpo inteiro');
  assert.equal(view.outline, null, 'o contorno laranja genérico sai');
  const crust = draw(view, M).fill;
  assert.ok(crust >= before + 4, `a crosta aparece (${before} → ${crust})`);
  for (let i = 0; i < 60; i++) vstep(M, view);
  assert.ok(view.extra.armorK < 0.05, 'e some depois');
  // supremo: as placas cobrem braços, pernas e tronco
  const W = vfighter('lava', 'storm');
  W.M.fighters[1].x = 900; W.F.meter = 100;
  for (let i = 0; i < 10; i++) vstep(W.M, W.view);
  const b2 = draw(W.view, W.M).fill;
  V.startMove(W.M, W.F, 'X', 0);
  for (let i = 0; i < 20; i++) vstep(W.M, W.view);
  assert.ok(W.view.extra.fullK > 0.9, `placas do supremo ${W.view.extra.fullK}`);
  const full = draw(W.view, W.M).fill;
  assert.ok(full >= b2 + 12 && full - b2 > crust - before, `o supremo cobre mais que a crosta (${b2} → ${full})`);
});

test('carregar o soco esquenta a manopla, acende a órbita de pedras e as chamas crescem', () => {
  const { M, F, view } = vfighter('lava', 'storm');
  M.fighters[1].x = 900;
  for (let i = 0; i < 20; i++) vstep(M, view);
  const X = view.extra, k0 = X.heat.B;
  const len = r => Math.hypot(r.pts[r.n - 1][0] - r.pts[0][0], r.pts[r.n - 1][1] - r.pts[0][1]);
  const l0 = len(X.flames.B[0]);
  V.startMove(M, F, 'H', 0);
  for (let i = 0; i < 26; i++) vstep(M, view, [I.HEAVY, 0]);
  assert.ok(F.chargeT > 0, 'carregando');
  assert.ok(X.heat.B > 0.95 && X.heat.B > k0);
  assert.ok(X.orbK.B > 0.5, 'pedras em órbita');
  assert.ok(len(X.flames.B[0]) > l0 * 1.3, 'chama maior');
});

test('as chamas sobem em repouso e ficam para trás no soco', () => {
  const { M, F, view } = vfighter('lava', 'storm');
  M.fighters[1].x = 900;
  for (let i = 0; i < 40; i++) vstep(M, view);
  const r = view.extra.flames.F[0];
  assert.ok(r.pts[r.n - 1][1] < r.pts[0][1] - 10, 'em repouso a chama sobe');
  V.startMove(M, F, 'L1', 0);
  let trailed = false;
  for (let i = 0; i < 8; i++) { vstep(M, view); if (r.pts[r.n - 1][0] < r.pts[0][0] - 4) trailed = true; }
  assert.ok(trailed, 'no jab a ponta da chama fica atrás do punho');
});

test('todos os golpes no 4.0 com corpo estável e desenho sem erro (antes: view.test do motor 3.0)', () => {
  const fails = [];
  for (const [id, mv] of Object.entries(V.CHARS.lava.moves)) {
    try {
      const { M, F, view } = vfighter('lava', 'monk');
      M.fighters[1].x = 900; M.fighters[1].inv = 9999;
      if (mv.air) { F.y = -2000; F.vy = 0; F.jumps = 1; F.st = 'air'; F.anim = 'fall'; F.aseq++; view.step(F, false); }
      V.startMove(M, F, id, 0);
      for (let i = 0; i < mv.total + 10; i++) {
        vstep(M, view);
        finite(view, `${id} ${i}`);
        if (i % 7 === 0) draw(view, M);
        if (F.mv !== id) break;
      }
    } catch (err) { fails.push(`${id}: ${err.message}`); }
  }
  assert.deepEqual(fails, []);
});

test('mover, virar e apanhar mantém o corpo estável (antes: view.test do motor 3.0)', () => {
  const { M, F, view } = vfighter();
  for (let i = 0; i < 90; i++) { vstep(M, view, [i < 28 ? I.RIGHT : i === 30 ? I.UP : i === 48 ? I.KICK : 0, 0]); finite(view, `mov ${i}`); }
  F.x = 300; M.fighters[1].x = -300;
  for (let i = 0; i < 30; i++) { vstep(M, view); finite(view, `virada ${i}`); }
  assert.equal(F.face, -1);
  const [px, py] = view.S.hF;
  view.impulse({ px, py, dir: -1, h: 'mid' }, 80);
  assert.ok(view.body.jt.hF < 1, 'o impacto amolece a junta');
  for (let i = 0; i < 30; i++) { vstep(M, view); finite(view, `impacto ${i}`); draw(view, M); }
});

// ---------- efeitos (antes: lava-v3) ----------
test('socos com rastro que termina na guarda e peso para trás antes de avançar', () => {
  for (const [id, frame, end] of [['L1', 6, 21], ['H', 16, 42], ['HU', 11, 40]]) {
    const a = V.CHARS.lava.anims['mv.' + id];
    assert.ok(V.sampleAnim(a, frame, new Float32Array(V.NP))[V.PX.gh] > 0.3, `${id} sem rastro`);
    assert.equal(V.sampleAnim(a, end, new Float32Array(V.NP))[V.PX.gh], 0, `${id} mantém rastro na guarda`);
  }
  for (const [id, frame, maxHip] of [['L1', 3, -10], ['H', 8, -20], ['HU', 6, -10]]) {
    const pose = V.sampleAnim(V.CHARS.lava.anims['mv.' + id], frame, new Float32Array(V.NP));
    assert.ok(pose[V.PX['hip.0']] <= maxHip, `${id} precisa carregar o peso antes do impacto`);
  }
});

test('golpe rápido deixa o traço incandescente da manopla, sem repetir quadro congelado', () => {
  const fn = V.FXP.moves['frame.lava'];
  assert.equal(typeof fn, 'function');
  V.Effects.clear();
  const F = { st: 'attack', mv: 'L1', mf: 6, aseq: 1, anim: 'mv.L1', face: 1, slot: 0, hitMask: 0 };
  const view = { Sprev: { hip: [0, -70], hF: [10, -90], hB: [-20, -80] }, S: { hip: [1, -70], hF: [60, -90], hB: [-20, -80] } };
  fn(F, view); fn(F, view);
  const trails = V.Effects.list.filter(e => e.type === 'lavaFistTrail');
  assert.equal(trails.length, 1);
  assert.deepEqual([...trails[0].a], [10, -90]);
  assert.deepEqual([...trails[0].b], [60, -90]);
});

test('Kairos: o fecho do combo fluido dispara uma vez por combo; o chão em brasa desenha', () => {
  V.KAIROS_CALLS.length = 0;
  const fn = V.FXP.moves['frame.lava'];
  const last = V.CHARS.lava.moves.LC.hits.at(-1);
  const F = { st: 'attack', mv: 'LC', mf: last.f, aseq: 7, anim: 'mv.LC', face: 1, slot: 0, hitMask: 1 << last.idx };
  const S0 = { hip: [0, -70], hF: [40, -90], hB: [-20, -80] };
  const view = { S: S0, Sprev: S0 };
  fn(F, view); fn(F, view);
  assert.equal(V.KAIROS_CALLS.filter(k => k === 'impactFrame').length, 1);
  const { ctx, n } = fakeCtx();
  V.PROJ.emberPatch.draw(ctx, { id: 3, x: 0, w: 150, t: 40, life: 210 }, 0, 0, { frame: 40 });
  assert.ok(n.fill > 6 && n.stroke > 10);
});
