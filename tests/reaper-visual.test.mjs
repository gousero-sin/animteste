// Apresentação do Ceifador de Sangue: o arquivo de efeitos carrega sozinho e cobre todo efeito que os golpes pedem; a
// ceifada só marca o chão quando a foice o alcança; o desenho próprio (traje, foice, corrente que voa, HUD do Cálice) roda a
// luta inteira, o boneco da seleção e a invisibilidade sem exceção nem NaN; os golpes básicos têm eco no impacto e voltam
// à guarda sem rastro.
// Rodar: node --test tests/reaper-visual.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';
import { simFiles } from './harness.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = f => fs.readFileSync(path.join(root, f), 'utf8');

// efeitos sem o desenho do lutador (o arquivo de efeitos não pode depender dele no carregamento)
function loadEffects() {
  const files = ['src/engine/math.js', 'src/engine/pose.js', 'src/fx/particles.js', 'src/fx/decals.js', 'src/fx/effects.js', 'src/fx/presets.js'];
  const env = `
    const PROJ = { cfSickle: {}, cfXChain: {}, cfThorns: {}, cfCrescent: {} };
    const PROJ_SFX = {}, MVFX_SFX = {}, ELEMENT_SFX = {}, Supreme = { extra: {} };
    const Sound = { sfx() {} }, Camera = { shake() {} }, ScreenFX = { doFlash() {}, darkTarget: 0 };
  `;
  const api = `
    Particles.init();
    Decals.ctx = new Proxy({}, { get: (target, key) => target[key] || (() => {}) });
    ({ FXP, FXD, Effects, Particles, PT, PROJ, Supreme, MVFX_SFX, PROJ_SFX, ELEMENT_SFX })
  `;
  return vm.runInNewContext(`${files.map(read).join('\n;\n')}\n${env}\n${read('src/fx/reaper.js')}\n${api}`, { console });
}

// simulação + vistas (sem o pós do Kairos) + desenho genérico e o do ceifador
const html = read('index.html');
const all = [...html.matchAll(/<script src="([^"]+)"><\/script>/g)].map(m => m[1]);
const views = all.filter(f => /src\/(v2|v3|v4)\/(?!kairos|debris)|fighters\/(ragdoll|view)\.js/.test(f));
const draws = ['src/fighters/draw.js', 'src/fighters/draw-reaper-rig.js', 'src/fighters/draw-reaper.js'];
const K = vm.runInContext(`var G = { M: null };\n${[...simFiles(), ...views, ...draws].map(read).join('\n;\n')}\n;({ G, buildRoster, createMatch, stepMatch, startMove, makeFighterView, FighterViewV4, CHARS, MOVES, PROJ, CINE, IN, PX, NP, sampleAnim, drawFighter, cfFlyingScythe })`, vm.createContext({ console }));
K.buildRoster();
const C = K.CHARS.reaper;

function fakeCtx() {
  const n = { fill: 0, stroke: 0 };
  const grad = { addColorStop() {} };
  const ctx = new Proxy({}, {
    get(t, k) {
      if (k === 'fill' || k === 'stroke') return () => { n[k]++; };
      if (k === 'createRadialGradient' || k === 'createLinearGradient') return () => grad;
      if (k === 'measureText') return () => ({ width: 10 });
      if (k in t) return t[k];
      return () => {};
    },
    set(t, k, v) { t[k] = v; return true; },
  });
  ctx.globalAlpha = 1;
  return { ctx, n };
}
const finitePt = p => p.every(v => Number.isFinite(v) && Math.abs(v) < 5000);

test('o arquivo de efeitos carrega sozinho e cobre todo impacto, evento e projétil do kit', () => {
  const fx = loadEffects();
  const hitFx = new Set(), mvfx = new Set();
  for (const d of Object.values(K.MOVES.reaper)) {
    for (const h of d.hits || []) { hitFx.add(h.fx); if (h.ch && h.ch.fx) hitFx.add(h.ch.fx); }
    for (const e of d.ev || []) mvfx.add(e[1]);
  }
  for (const p of ['cfSickle', 'cfXChain', 'cfThorns', 'cfCrescent']) hitFx.add(K.PROJ[p].hit.fx);
  const cine = K.CINE.cfBloodMoon;
  for (const e of cine.events) if (e[1] === 'dmg') hitFx.add(e[2].fx); else assert.ok(fx.Supreme.extra[e[1]], `efeito da cinemática ${e[1]}`);
  hitFx.add(cine.final.hit.fx);
  for (const f of hitFx) assert.equal(typeof fx.FXP.hitTypes[f], 'function', `impacto ${f}`);
  for (const m of mvfx) assert.equal(typeof fx.FXP.moves[m], 'function', `evento ${m}`);
  for (const ev of ['cfCut', 'cfHarvest', 'cfSpill', 'cfDrink']) assert.equal(typeof fx.FXP.events[ev], 'function', `evento da mecânica ${ev}`);
  for (const p of ['cfSickle', 'cfXChain', 'cfThorns', 'cfCrescent']) assert.equal(typeof fx.PROJ[p].draw, 'function', `desenho do projétil ${p}`);
  // impactos rodam sem quebrar
  for (const f of hitFx) fx.FXP.hitTypes[f](100, -100, 1, 2, 80);
  assert.ok(fx.Effects.list.some(e => e.type === 'cfRend'), 'o corte deixa o rasgo carmesim');
});

test('ceifada no ar não marca o chão; junto ao chão marca exatamente na ponta da foice', () => {
  let fx = loadEffects();
  assert.equal(fx.FXP.moves.scytheChop({ face: 1 }, { S: { tip: [120, -120], hF: [20, -100] } }), false);
  assert.ok(!fx.Effects.list.some(e => e.type === 'ring'));
  assert.ok([...fx.Particles.type.slice(0, fx.Particles.n)].every(t => t !== fx.PT.SPARK));
  fx = loadEffects();
  fx.FXP.moves.scytheChop({ face: -1 }, { S: { tip: [95, -6], hF: [20, -90] } });
  assert.ok(fx.Effects.list.some(e => e.type === 'ring' && e.p[0] === 95 && e.p[1] === 0));
  assert.ok([...fx.Particles.type.slice(0, fx.Particles.n)].some(t => t === fx.PT.SPARK));
});

test('o desenho roda a luta inteira (todos os golpes, a corrente voando, o Cálice cheio) sem exceção nem NaN', () => {
  const M = K.createMatch({ p1: 'reaper', p2: 'storm', seed: 5, skipIntro: true });
  K.G.M = M;
  const F = M.fighters[0];
  F.x = -120; M.fighters[1].x = 120;
  const view = K.makeFighterView(F, 0);
  assert.ok(view instanceof K.FighterViewV4, 'vista do Kairos');
  assert.ok(view.extra && view.extra.chain && view.extra.thrown, 'aparelho da foice e da corrente');
  const { ctx, n } = fakeCtx();
  const env = { M, time: 0, frame: 0, alpha: 1 };
  let thrown = 0, frames = 0;
  for (const id of Object.keys(C.moves)) {
    M.fighters[1].x = F.x + (id === 'SN' || id === 'JS' ? 360 : 140);
    F.cfBlood = (frames % 3) * 50;
    if (id.startsWith('J')) { F.y = -200; F.st = 'air'; }
    if (id === 'X') F.meter = 100;
    K.startMove(M, F, id, 0);
    for (let i = 0; i < 60; i++) {
      K.stepMatch(M, [0, 0]);
      view.step(F, M.hitstop > 0);
      env.frame = frames++; env.time = frames / 60;
      K.drawFighter(ctx, view, view.S, env);
      for (const j of ['hip', 'neck', 'head', 'hF', 'hB', 'fF', 'fB']) assert.ok(finitePt(view.S[j]), `${id} quadro ${i}: ${j}`);
      if (view.extra.thrownOn) {
        thrown++;
        assert.ok(view.extra.thrown.pts.every(p => finitePt(p) && p[1] <= 0), `${id} quadro ${i}: corrente fora do chão ou inválida`);
      }
    }
    if (M.cine) for (let i = 0; i < 200 && M.cine; i++) { K.stepMatch(M, [0, 0]); view.step(F, false); K.drawFighter(ctx, view, view.S, env); }
    M.projectiles.length = 0; F.hp = F.hpMax; M.fighters[1].hp = M.fighters[1].hpMax;
  }
  assert.ok(thrown > 20, 'a corrente voou com a foice');
  assert.ok(n.fill > frames * 20, `desenhou pouco (${n.fill})`);
  // HUD do Cálice e da sangria
  const label = C.look.hudLabel(M, F, M.fighters[1]);
  assert.ok(label && /CÁLICE|SACIADA/.test(label.text));
  C.look.hudDraw(ctx, M, F, { x: 10, y: 10, w: 300, h: 20, K: 1, side: 0 });
  // foice solta (projétil) e boneco da seleção
  K.cfFlyingScythe(ctx, 0, -100, 1.2, 1, C.R, 80, 10);
  const P = { char: 'reaper', slot: 0, x: 0, y: 0, vx: 0, vy: 0, face: 1, st: 'idle', anim: 'idle', af: 0, aseq: 0, armorT: 0 };
  const pv = K.makeFighterView(P, 0);
  P.anim = 'mv.SN'; P.aseq++;
  for (let i = 0; i < 60; i++) { P.af++; pv.step(P, false); K.drawFighter(ctx, pv, pv.S, { time: i / 60, frame: pv.t, alpha: 1, M: null }); }
  // invisível: nada do traje nem da foice
  const S2 = Object.assign({}, view.S, { P: Float32Array.from(view.S.P) });
  S2.P[K.PX.vis] = 0;
  const z = fakeCtx();
  C.look.drawBody(z.ctx, S2, view); C.look.drawFront(z.ctx, S2, view);
  assert.equal(z.n.fill + z.n.stroke, 0, 'o traje some com o lutador');
});

test('ataques básicos deixam eco no impacto e voltam à guarda sem rastro', () => {
  for (const [move, windup, impact, end] of [['L1', 3, 6, 20], ['H', 8, 14, 39], ['HU', 5, 9, 36]]) {
    const pose = new Float32Array(K.NP);
    const anim = C.anims[`mv.${move}`];
    K.sampleAnim(anim, windup, pose);
    const before = pose[K.PX.gh];
    K.sampleAnim(anim, impact, pose);
    assert.ok(pose[K.PX.gh] > 0.5 && pose[K.PX.gh] > before, `${move}: impacto sem eco visual`);
    K.sampleAnim(anim, end, pose);
    assert.ok(Math.abs(pose[K.PX.gh]) < 0.01, `${move}: rastro persistiu depois da recuperação`);
  }
});
