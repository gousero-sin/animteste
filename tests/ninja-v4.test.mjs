// Testes do Ninja da Sombra no motor 4.0 (Kairos): o kit é o mesmo de antes (regras dos 51 golpes intactas; as poses
// novas não mudam o alcance nem a caixa do corpo em pé), a vista é
// a do Kairos com pano e aparelho, a kunai fica presa na mão e acompanha a hitbox, a corda da atadura não estica no
// teleporte, o desenho inteiro roda (inclusive no boneco da seleção, sem luta) e os efeitos não leem a simulação errada.
// Reúne a cobertura dos antigos ninja-v3 (corpo e rastro da adaga). Rodar: node --test tests/ninja-v4.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { simFiles, loadSim, playMatch } from './harness.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = f => fs.readFileSync(path.join(root, f), 'utf8');
const html = read('index.html');
const all = [...html.matchAll(/<script src="([^"]+)"><\/script>/g)].map(m => m[1]);

// simulação + vistas (v2, v3, v4 sem o pós) + desenho genérico e o do ninja
const views = all.filter(f => /src\/(v2|v3|v4)\/(?!kairos|debris)|fighters\/(ragdoll|view)\.js/.test(f));
const code = [...simFiles(), ...views, 'src/fighters/draw.js', 'src/fighters/draw-ninja.js'].map(read).join('\n;\n');
const V = vm.runInContext(`${code}\n;({ buildRoster, createMatch, stepMatch, startMove, makeFighterView, FighterViewV4, KairosBody, PhysRope, CHARS, IN, PX, NP, sampleSkel, drawFighter, drawShadow, solvePose, poseOverlay, njDrawKunai, njDrawShuriken, njDrawShadowFigure })`, vm.createContext({ console }));
V.buildRoster();
const C = V.CHARS.ninja;

// contexto 2D falso: aceita tudo e conta os desenhos (e falha se algum número for NaN)
function fakeCtx() {
  const calls = { n: 0, nan: 0 };
  const grad = { addColorStop() {} };
  const target = { calls, canvas: { width: 1280, height: 720 } };
  return new Proxy(target, {
    get(t, k) {
      if (k in t) return t[k];
      if (k === 'createRadialGradient' || k === 'createLinearGradient') return () => grad;
      return (...args) => { calls.n++; if (args.some(a => typeof a === 'number' && !Number.isFinite(a))) calls.nan++; };
    },
    set(t, k, v) { t[k] = v; return true; },
  });
}

function fight(dist = 110, p2 = 'storm') {
  const M = V.createMatch({ p1: 'ninja', p2, seed: 5, skipIntro: true });
  const [F, O] = M.fighters;
  F.x = -dist / 2; O.x = dist / 2; F.face = 1; O.face = -1;
  const view = V.makeFighterView(F, 0);
  const step = (a = 0, b = 0) => { V.stepMatch(M, [a, b]); view.step(F, M.hitstop > 0); };
  return { M, F, O, view, step };
}

test('identidade: motor 4, pano físico nos detalhes (faixa da testa, cachecol, cintura) e sem acessório genérico', () => {
  assert.equal(C.engine, 4);
  assert.equal(C.look.acc, undefined, 'a máscara e as pontas agora são do draw-ninja.js');
  const strips = C.look.cloth.filter(c => c.type === 'strip');
  assert.equal(strips.filter(c => c.bone[0] === 'neck' && c.bone[1] === 'head').length, 2, 'duas pontas da faixa da testa');
  assert.ok(strips.some(c => c.bone[1] === 'neck' && c.at > 0.8), 'cachecol no pescoço');
  assert.ok(strips.some(c => c.bone[1] === 'neck' && c.at < 0.3), 'pontas da faixa da cintura');
  for (const k of ['attach', 'drawBack', 'drawBody', 'drawFront']) assert.equal(typeof C.look[k], 'function', k);
  assert.equal(C.R.weapon, 'dagger', 'a kunai continua sendo a lâmina curta do rig');
  assert.doesNotMatch(C.desc, /motor/i);
});

// As poses foram refeitas (k8): a impressão trava só os dados de jogo. O que sai da pose (`boxes`, as caixas de acerto
// por quadro, e `hurt`, as caixas do corpo por quadro de golpe) fica de fora; o alcance das caixas de acerto e a caixa
// do corpo em pé estão travados nos dois testes seguintes. A impressão é a mesma do motor 3.0 (k7-base) e do k8-base.
test('o kit não mudou: as regras dos 51 golpes, os atributos e os projéteis são os mesmos do motor 3', () => {
  const S = loadSim();
  const K = S.CHARS.ninja;
  const KEYS = ['s', 'a', 'r', 'hits', 'vel', 'impulse', 'proj', 'inv', 'counter', 'counterMove', 'cancel', 'cw', 'air', 'special', 'super', 'multi', 'freeze', 'landLag', 'landEnds', 'charge', 'noPush', 'jc', 'cd'];
  const POSE = new Set(['boxes', 'hurt', '_reach']);
  const rules = {};
  for (const id of Object.keys(K.moves).sort()) { const m = K.moves[id]; rules[id] = KEYS.map(k => [k, m[k] === undefined ? null : m[k]]); }
  const rep = (k, v) => (POSE.has(k) ? undefined : typeof v === 'function' ? v.toString() : v);
  const kit = JSON.stringify({ rules, stats: K.stats, rig: K.rig, kunai: S.PROJ.kunai.hit, clone: S.PROJ.shadowClone.hit }, rep);
  assert.equal(Object.keys(K.moves).length, 51);
  assert.equal(crypto.createHash('sha1').update(kit).digest('hex'), '220962129fb45b194f8ef032394a802781b0533a');
});

// a caixa do corpo em pé sai da pose de guarda e é o alvo de todos os golpes do elenco: não pode mudar
test('a caixa do corpo em pé é a mesma de antes das poses novas', () => {
  assert.deepEqual(Array.from(loadSim().CHARS.ninja.hurtStand, v => Math.round(v * 10) / 10), [-26.3, -153.7, 62.6, 153.7]);
});

// alcance de cada acerto antes das poses novas (k8-base): [frente, topo] da união das caixas nos quadros ativos
// (null = caixa fixa, não sai da pose). Frente de 60 ou mais: no máximo 10% de diferença. Golpes curtos (mortal por cima,
// subida vertical, pisão): a frente não passa de 10 unidades de diferença e o topo, de 10%.
const NJ_REACH0 = {
  H: [[128, -137]], HB: [[147, -138]], HD: [[104, -62]], HF: [[187, -120]], HU: [[100, -172]], JH: [[66, -57]],
  JHD: [[37, -125]], JK: [[82, -70]], JKD: [[28, -64]], JL: [[131, -141]], JLD: [[104, -119]], K: [[96, -92]],
  K2: [[99, -90]], KB: [[98, -89]], KB2: [[105, -105]],
  KC: [[96, -92], [94, -122], [89, -64], [99, -127], [118, -115]], KCB: [[91, -110], [101, -120], [103, -107]],
  KCD: [[48, -73], [47, -114], [89, -69]], KCF: [[96, -92], [99, -90], [91, -89], [107, -100]],
  KCU: [[84, -101], [88, -74], [75, -178], [89, -70]], KD: [[82, -32]], KD2: [[79, -114]], KF: [[109, -97]],
  KF2: [[93, -91]], KU: [[90, -168]], KU2: [[38, -175]], L1: [[150, -130]], L2: [[111, -109]], L3: [[98, -97]],
  LB2: [null], LC: [[150, -193], [111, -191], [150, -195], [111, -191], [98, -97], [185, -118]],
  LCB: [[-4, -43], [113, -183], [175, -149], [102, -93]], LCD: [[154, -109], [119, -79], [82, -32], [110, -135]],
  LCF: [[150, -195], [111, -166], [173, -192], [132, -120], [187, -120]],
  LCU: [[131, -141], [117, -172], [82, -70], [112, -137]], LD: [[153, -72]], LD2: [[120, -79]], LF: [[179, -112]],
  LF2: [[133, -108]], LU: [[133, -232]], LU2: [[133, -219]], SD2: [[117, -115]], SF: [[154, -133]],
  SU: [[55, -255], [-5, -249]], X: [null],
};
test('as poses novas mantêm o alcance de cada acerto (até 10%)', () => {
  const K = loadSim().CHARS.ninja, bad = [];
  const withHits = Object.keys(K.moves).filter(id => K.moves[id].hits.length).sort();
  assert.deepEqual(withHits, Object.keys(NJ_REACH0).sort(), 'golpes com acerto');
  for (const [id, list] of Object.entries(NJ_REACH0)) {
    const hits = K.moves[id].hits;
    assert.equal(hits.length, list.length, `${id}: número de acertos`);
    hits.forEach((h, i) => {
      if (!list[i]) return;
      let front = -Infinity, top = Infinity;
      for (const fr of h.boxes) for (const [x, y, w] of fr) { front = Math.max(front, x + w); top = Math.min(top, y); }
      const [f0, t0] = list[i];
      if (f0 >= 60) { if (Math.abs(front - f0) > f0 * 0.1) bad.push(`${id}#${i + 1} frente ${f0} → ${Math.round(front)}`); return; }
      if (Math.abs(front - f0) > 10) bad.push(`${id}#${i + 1} frente ${f0} → ${Math.round(front)}`);
      if (Math.abs(top - t0) > Math.abs(t0) * 0.1) bad.push(`${id}#${i + 1} topo ${t0} → ${Math.round(top)}`);
    });
  }
  assert.deepEqual(bad, []);
});

test('a vista real é a do Kairos, com a kunai presa na mão e a atadura solta como corda', () => {
  const { view, step } = fight(400);
  assert.ok(view instanceof V.FighterViewV4 && view.body instanceof V.KairosBody, 'vista e corpo do motor 4');
  for (let i = 0; i < 20; i++) step();
  assert.ok(view.S.swTip && view.S.swBase, 'kunai visível');
  assert.ok(Math.hypot(view.S.swBase[0] - view.S.hF[0], view.S.swBase[1] - view.S.hF[1]) < 0.01, 'kunai na mão');
  assert.ok(view.extra && view.extra.wrap instanceof V.PhysRope, 'corda da atadura');
  assert.equal(view.cloths.length, C.look.cloth.length);
});

test('teleporte: a corda e o pano recomeçam no lugar novo (nada estica pela tela)', () => {
  const { M, F, view, step } = fight(300);
  for (let i = 0; i < 30; i++) step();
  V.startMove(M, F, 'SF', 0);
  let jumped = false;
  for (let i = 0; i < 30; i++) {
    const x0 = F.x;
    step();
    if (Math.abs(F.x - x0) > 100) jumped = true;
    const w = view.extra.wrap.pts;
    for (let j = 1; j < w.length; j++) assert.ok(Math.hypot(w[j][0] - w[j - 1][0], w[j][1] - w[j - 1][1]) < 40, `corda esticada no quadro ${i}`);
  }
  assert.ok(jumped, 'o teleporte aconteceu');
  const a = view.extra.wrap.pts[0], hand = view.S.hF;
  assert.ok(Math.hypot(a[0] - hand[0], a[1] - hand[1]) < 40, 'a corda está no antebraço');
});

for (const [move, face] of [['HF', 1], ['HF', -1], ['SF', 1], ['L1', 1]]) {
  test(`${move} (${face}): no acerto a kunai acompanha a hitbox e congela no impacto`, () => {
    const M = V.createMatch({ p1: 'ninja', p2: 'monk', skipIntro: true, seed: 5 });
    const [F, O] = M.fighters; F.x = -55 * face; O.x = 55 * face; F.face = face; O.face = -face;
    const view = V.makeFighterView(F, 0);
    const step = () => { V.stepMatch(M, [0, 0]); view.step(F, M.hitstop > 0); };
    for (let i = 0; i < 20; i++) step();
    V.startMove(M, F, move, 0);
    for (let i = 0; i < 50 && !M.hitstop; i++) step();
    assert.ok(M.hitstop > 0, 'precisa ocorrer acerto real');
    const target = V.sampleSkel(C, C.anims[C.moves[move].animId], F.mf);
    const expected = [F.x + F.face * target.swTip[0], F.y + target.swTip[1]];
    assert.ok(Math.hypot(view.S.swTip[0] - expected[0], view.S.swTip[1] - expected[1]) < 30, 'ponta longe da hitbox');
    assert.ok(Math.hypot(view.S.swBase[0] - view.S.hF[0], view.S.swBase[1] - view.S.hF[1]) < 1, 'arma presa à mão');
    const tip = [...view.S.swTip]; step();
    assert.deepEqual([...view.S.swTip], tip, 'arma congelada durante a pausa do impacto');
  });
}

test('o desenho inteiro roda sem erro e sem NaN: luta, golpes, nocaute e invisível', () => {
  const { M, F, view, step } = fight(140);
  const ctx = fakeCtx();
  const draw = () => { V.drawShadow(ctx, view.S); V.drawFighter(ctx, view, view.S, { time: 1, frame: view.t, alpha: 1, M }); };
  for (let i = 0; i < 30; i++) { step(); draw(); }
  for (const id of ['L1', 'H', 'HF', 'KD', 'SN', 'SF', 'SB', 'SU', 'LC', 'KCU', 'X']) {
    V.startMove(M, F, id, 0);
    for (let i = 0; i < 40; i++) { step(); draw(); }
  }
  F.hp = 1;
  M.fighters[1].meter = 100;
  for (let i = 0; i < 200; i++) { step(0, i % 9 ? V.IN.HEAVY : 0); draw(); }
  assert.ok(ctx.calls.n > 10000, 'desenhou');
  assert.equal(ctx.calls.nan, 0, 'nenhuma coordenada NaN');
});

test('o boneco da seleção (sem luta, sem entrada) desenha o ninja', () => {
  const F = { char: 'ninja', slot: 0, x: 0, y: 0, vx: 0, vy: 0, face: 1, st: 'idle', anim: 'idle', af: 0, aseq: 0, armorT: 0 };
  const view = V.makeFighterView(F, 0);
  const ctx = fakeCtx();
  for (const anim of ['idle', 'victory', 'intro']) {
    F.anim = anim; F.af = 0; F.aseq++;
    for (let i = 0; i < 90; i++) { F.af++; view.step(F, false); V.drawFighter(ctx, view, view.S, { time: i / 60, frame: view.t, alpha: 1, M: null }); }
  }
  assert.equal(ctx.calls.nan, 0);
});

test('peças avulsas: kunai, shuriken e a silhueta de sombra dos clones', () => {
  const ctx = fakeCtx();
  V.njDrawKunai(ctx, 0, -100, 1, 0, 44, 1, { ribbon: true, t: 3 });
  V.njDrawKunai(ctx, 0, -100, 0, 1, 20, 0.6, { sheathed: true });
  V.njDrawShuriken(ctx, 10, -80, 6, 0.4);
  const S = V.solvePose(V.poseOverlay(C.seed, C.lib.nLunge), C.R, 100, 0, -1);
  V.njDrawShadowFigure(ctx, S, 0.8, 1.5);
  assert.ok(ctx.calls.n > 50);
  assert.equal(ctx.calls.nan, 0);
});

// ---- efeitos (fx/ninja.js) num contexto mínimo, sem Kairos nem Present (como antes do porte)
function fxContext(extra = []) {
  const files = ['src/engine/math.js', 'src/engine/pose.js', 'src/fx/particles.js', 'src/fx/effects.js', 'src/fx/presets.js', ...extra];
  const env = 'const PROJ={kunai:{},shadowBurst:{},shadowClone:{},shadowSpikes:{}}; const PROJ_SFX={},MVFX_SFX={},SFX={},Supreme={extra:{}};';
  const src = files.map(read).join('\n;\n') + '\n' + env + '\n' + read('src/fx/ninja.js');
  return vm.runInNewContext(`${src}\n;({FXP,Effects,FXD,PROJ,Supreme,PX,NP})`, { console });
}

test('rastro da adaga acompanha movimento sem traçar teleporte ou personagem invisível', () => {
  const S = fxContext();
  const P = new Float32Array(S.NP); P[S.PX.vis] = 1;
  const F = { char: 'ninja', st: 'attack', mv: 'L1', mf: 4, aseq: 1, anim: 'mv.L1', slot: 0 };
  const view = { Sprev: { hip: [0, -70], swTip: [40, -90], P }, S: { hip: [0, -70], swTip: [70, -90], P } };
  S.FXP.charFx('frame', F, view);
  assert.equal(S.Effects.list.length, 1);
  S.FXP.charFx('frame', F, view);
  assert.equal(S.Effects.list.length, 1);
  S.Effects.clear(); F.mf = 6; view.S.swTip = [500, -90];
  S.FXP.charFx('frame', F, view);
  assert.equal(S.Effects.list.length, 0);
  view.S.swTip = [70, -90]; P[S.PX.vis] = 0;
  S.FXP.charFx('frame', F, view);
  assert.equal(S.Effects.list.length, 0);
  P[S.PX.vis] = 1; view.Sprev.P = new Float32Array(S.NP);
  S.FXP.charFx('frame', F, view);
  assert.equal(S.Effects.list.length, 0, 'não conecta a aparição após invisibilidade');
});

test('efeitos novos existem e desenham sem a peça de desenho do ninja carregada (sem quebrar)', () => {
  const S = fxContext(['src/fighters/draw.js']);
  const ctx = fakeCtx();
  for (const id of ['njInk', 'njLog', 'njStuck']) {
    assert.ok(S.FXD[id], id);
    S.FXD[id].draw(ctx, { x: 10, out: true, face: 1, seed: 7, life: S.FXD[id].life }, 0.2, {});
  }
  S.PROJ.kunai.draw(ctx, { vx: 1500, vy: 200, t: 5 }, 0, -100);
  assert.equal(ctx.calls.nan, 0);
  for (const k of ['shadowSlash', 'shadowAppear', 'sheath']) assert.equal(typeof S.Supreme.extra[k], 'function', k);
});

test('a simulação do ninja não lê apresentação e as partidas continuam determinísticas', () => {
  for (const f of ['src/fighters/ninja.js', 'src/moves/ninja.js', 'src/moves/ninja-plus.js', 'src/moves/ninja-combos.js']) {
    assert.doesNotMatch(read(f), /Kairos\.|G\.views|Math\.random|performance\.now|Date\.now/, f);
  }
  const S = loadSim();
  for (const p2 of ['storm', 'wind']) {
    const a = playMatch(S, { p1: 'ninja', p2, seed: 41 }), b = playMatch(S, { p1: 'ninja', p2, seed: 41 });
    assert.equal(a.frames, b.frames);
    assert.deepEqual(a.wins, b.wins);
  }
});
