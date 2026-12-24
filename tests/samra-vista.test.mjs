// Testes de Samra, a Senhora das Dunas — parte 2: a vista 5.0 (partida inteira, pano que não estica, boneco da seleção), o
// autômato de grãos ligado às alturas da simulação, o aviso da queda, os efeitos, a cena do supremo, o HUD e os sons.
// A parte 1 (kit, duna, IA) está em tests/samra.test.mjs. Rodar: node --test tests/samra-vista.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { simFiles } from './harness.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const run = (ctx, f) => new vm.Script(fs.readFileSync(path.join(ROOT, f), 'utf8'), { filename: path.join(ROOT, f) }).runInContext(ctx);
let VIEW = null;
function viewCtx() {
  if (VIEW) return VIEW;
  const all = [...fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8').matchAll(/<script src="([^"]+)"><\/script>/g)].map(m => m[1]);
  const views = all.filter(f => /src\/(v2|v3|v4|v5)\/(?!kairos|debris)|fighters\/(ragdoll|view|draw[a-z-]*)\.js/.test(f));
  const fx = ['src/fx/effects.js', 'src/fx/present.js', 'src/fx/presets.js'].filter(f => all.includes(f)).concat(all.filter(f => /src\/fx\/samra[a-z-]*\.js$/.test(f)));
  const noop = () => {};
  const ctx = vm.createContext({
    console: { log() {}, error: console.error, warn() {} }, location: { search: '' }, window: {}, navigator: { userAgent: 'node' },
    Particles: { spawn: noop, burst: noop }, PT: new Proxy({}, { get: () => 0 }), Decals: new Proxy({}, { get: () => noop }),
    Sound: { sfx: noop, play: noop, music: noop }, Music: { duck: noop }, Supreme: { extra: {} }, ScreenFX: { doFlash: noop }, Camera: { shake: noop, punch: noop, kick: noop, zoom: noop, over: null }, HUD: { ann: [], announce: noop },
  });
  for (const f of [...simFiles(), ...views, ...fx]) run(ctx, f);
  VIEW = new vm.Script(`({ buildRoster, CHARS, PROJ, createMatch, stepMatch, createAI, aiInput, makeFighterView, startMove, IN, drawFighter, drawShadow, FXP, FXD, Effects, Supreme,
    V5: FighterViewV5, MOTION45, SMR_VIEWS, SmrDuneView, smrDuneBack, smrDuneFront, smrDuneFrame, SMR_AVAL, SMR_U, SMR_TOTAL, SMR_CX, SMR_PALS, setG(g) { globalThis.G = g; } })`, { filename: 'samra-view-api.js' }).runInContext(ctx);
  VIEW.buildRoster();
  return VIEW;
}
function mockCtx(onPoint) {
  const check = (...v) => { for (const x of v) assert.ok(Number.isFinite(x), `canvas recebeu valor não finito: ${x}`); };
  const grad = () => ({ addColorStop(o) { check(o); } });
  const pt = (x, y) => { check(x, y); if (onPoint) onPoint(x, y); };
  const target = {
    canvas: { width: 1280, height: 720 }, measureText: () => ({ width: 10 }), getTransform: () => ({ a: 1, b: 0, c: 0, d: 1, e: 640, f: 520 }), createPattern: () => null,
    createLinearGradient(...a) { check(...a); return grad(); }, createRadialGradient(...a) { check(...a); return grad(); },
    moveTo: pt, lineTo: pt, quadraticCurveTo(...a) { check(...a); }, bezierCurveTo(...a) { check(...a); },
    arc(x, y, r, a0, a1) { check(x, y, r, a0, a1); assert.ok(r >= 0, `raio ${r}`); }, ellipse(x, y, rx, ry, ...o) { check(x, y, rx, ry, ...o); assert.ok(rx >= 0 && ry >= 0, `elipse ${rx} ${ry}`); },
    translate(x, y) { check(x, y); }, rotate(a) { check(a); }, scale(x, y) { check(x, y); }, fillRect(...a) { check(...a); }, rect(...a) { check(...a); },
  };
  return new Proxy(target, { get: (o, k) => (k in o ? o[k] : typeof k === 'string' ? (() => {}) : undefined), set: (o, k, v) => { o[k] = v; return true; } });
}
function finite(view, label) {
  for (const j of ['hip', 'neck', 'head', 'eF', 'hF', 'eB', 'hB', 'kF', 'fF', 'kB', 'fB']) { const p = view.S[j]; assert.ok(p && Number.isFinite(p[0]) && Number.isFinite(p[1]) && Math.abs(p[0]) < 6000 && Math.abs(p[1]) < 6000, `${label}: ${j} = ${p}`); }
}
const setDune = (F, cols) => { const S = F.smrS; S.h.fill(0); let n = 0; for (const [c, v] of cols) { S.h[c] = v; n += v; } S.sk = 240 - n; S.dirty = 1; };
const snap = S => JSON.stringify([[...S.h], S.sk, S.sing, S.sR, S.sL, S.act && [...S.act]]);

test('vista 5.0: partida inteira contra a IA com esqueleto finito; véu e manto não esticam nem se cruzam', () => {
  const K = viewCtx();
  assert.ok(K.MOTION45.samra, 'perfil registrado');
  const M = K.createMatch({ p1: 'samra', p2: 'tide', seed: 11 }), vs = M.fighters.map((F, i) => K.makeFighterView(F, i)), G = { M, views: vs };
  assert.ok(vs[0] instanceof K.V5, 'vista 5.0 (MoveGo)');
  K.setG(G); K.Effects.list.length = 0;
  const ai = [K.createAI(0, 'aggressive', 19, 'mestre'), K.createAI(1, 'chaotic', 23, 'mestre')], ctx = mockCtx(), L = K.CHARS.samra.look;
  let f = 0, maxS = 0, bed = 0, crossed = 0;
  while (M.phase !== 'matchEnd' && f < 21600) {
    K.stepMatch(M, [K.aiInput(ai[0], M), K.aiInput(ai[1], M)]);
    for (const e of M.events) { if (e.type === 'hit') vs[e.target].impulse(e, e.dmg); if (K.FXP.events[e.type] && e.type.startsWith('smr')) K.FXP.events[e.type](e, G); }
    for (let i = 0; i < 2; i++) vs[i].step(M.fighters[i], M.hitstop > 0);
    const before = snap(M.fighters[0].smrS);
    K.FXP.moves['frame.samra'](M.fighters[0], vs[0]);
    assert.equal(snap(M.fighters[0].smrS), before, 'a vista não escreve na simulação');
    maxS = Math.max(maxS, vs[0].extra.stretch()); if (vs[0].extra.crossed()) crossed++;
    bed = Math.max(bed, K.SMR_VIEWS[0].max);
    if (f % 3 === 0) finite(vs[0], `quadro ${f} (${M.fighters[0].st} ${M.fighters[0].mv})`);
    if (f % 15 === 0) {
      const env = { time: f / 60, frame: f, alpha: 1, M };
      K.drawFighter(ctx, vs[0], vs[0].S, env); K.FXD.smrDune.draw(ctx, { slot: 0 }, 0, env); K.FXD.smrDuneF.draw(ctx, { slot: 0 }, 0, env);
      for (const side of [0, 1]) L.hudDraw(ctx, M, M.fighters[0], { x: 20, y: 80, w: 300, h: 18, K: 1, side });
      assert.ok(L.hudLabel(M, M.fighters[0]).text);
      for (const P of M.projectiles) if (P.type === 'smrOnda') K.PROJ.smrOnda.draw(ctx, P, P.x, P.y);
    }
    K.Effects.time += 1 / 60; f++;
  }
  K.setG(undefined);
  assert.equal(M.phase, 'matchEnd');
  assert.ok(maxS <= 1.15, `pano esticou ${maxS.toFixed(3)}`);
  assert.equal(crossed, 0, `linhas do manto cruzadas em ${crossed} quadros`);
  assert.equal(vs[0].extra.resets, 0, 'nenhuma rede de segurança disparou');
  assert.ok(bed > 40, `a duna chegou à tela (${bed.toFixed(0)} u)`);
});

test('o autômato persegue a altura da simulação, conserva o limite de grãos e esvazia na troca de round', () => {
  const K = viewCtx(), M = K.createMatch({ p1: 'samra', p2: 'tide', seed: 3, skipIntro: true }), A = M.fighters[0];
  K.stepMatch(M, [0, 0]);
  const V = new K.SmrDuneView(0);
  setDune(A, [[38, 6], [39, 10], [40, 14], [41, 10], [42, 6]]);
  for (let i = 0; i < 90; i++) V.step(A.smrS, 'a', M.fighters[1]);
  assert.ok(Math.abs(V.max - 14 * K.SMR_U) < 3, `topo ${V.max}`);
  assert.ok(V.n > 0 && V.n <= 460, `${V.n} grãos soltos`);
  // onde a simulação desce, o leito desce e solta grãos que caem para o lado mais baixo
  setDune(A, [[40, 4]]); let peak = 0;
  for (let i = 0; i < 12; i++) { V.step(A.smrS, 'a', M.fighters[1]); peak = Math.max(peak, V.n); }
  assert.ok(peak > 20, `a queda solta grãos (${peak})`);
  for (let i = 0; i < 160; i++) V.step(A.smrS, 'a', M.fighters[1]);
  assert.ok(Math.abs(V.max - 4 * K.SMR_U) < 2);
  let occ = 0; for (const o of V.occ) occ += o; assert.equal(occ, V.n, 'cada célula ocupada tem um grão');
  setDune(A, []); V.step(A.smrS, 'b', M.fighters[1]); assert.equal(V.max, 0); assert.ok(V.n < 5);
});

test('o aviso: a encosta armada acende só do lado que cairia, e o espelho troca o lado', () => {
  const K = viewCtx(), M = K.createMatch({ p1: 'samra', p2: 'tide', seed: 3, skipIntro: true }), A = M.fighters[0];
  K.stepMatch(M, [0, 0]);
  const steep = [[36, 2], [37, 6], [38, 10], [39, 14], [40, 18], [41, 14], [42, 9], [43, 4]], arm = cols => { const V = new K.SmrDuneView(0); setDune(A, cols); for (let i = 0; i < 80; i++) V.step(A.smrS, 'a', M.fighters[1]); return [...V.arm].map(v => Math.round(v)); };
  const a = arm(steep), b = arm(steep.map(([c, v]) => [79 - c, v]));
  assert.deepEqual(a, [...b].reverse(), `${a} × ${b}`);
  assert.ok(a[0] + a[1] >= 1, 'alguma encosta armada');
  assert.deepEqual(arm([[40, 5], [41, 5]]), [0, 0], 'monte baixo não avisa');
});

test('a faixa da frente nunca passa de 28 u: os lutadores aparecem da canela para cima', () => {
  const K = viewCtx(), M = K.createMatch({ p1: 'samra', p2: 'samra', seed: 3, skipIntro: true }), A = M.fighters[0];
  K.stepMatch(M, [0, 0]);
  const V = new K.SmrDuneView(0), h = []; for (let k = -7; k <= 7; k++) h.push([40 + k, 32 - Math.abs(k) * 4]);
  setDune(A, h); for (let i = 0; i < 120; i++) V.step(A.smrS, 'a', M.fighters[1]);
  let top = 0; K.smrDuneFront(mockCtx((x, y) => { top = Math.min(top, y); }), V);
  assert.ok(top < -5 && top >= -28, `topo da faixa ${top}`);
  // no espelho, cada uma tem a sua cor de areia
  const W = new K.SmrDuneView(1); W.step(M.fighters[1].smrS, 'a', A); assert.notEqual(V.pal, W.pal);
});

test('o boneco da seleção (env.M null, sem estado de luta) desenha em todas as animações de cena', () => {
  const K = viewCtx(), F = { char: 'samra', slot: 0, x: 0, y: 0, vx: 0, vy: 0, face: 1, st: 'idle', anim: 'idle', af: 0, aseq: 0, armorT: 0 }, view = K.makeFighterView(F, 0), ctx = mockCtx();
  for (const anim of ['idle', 'intro', 'victory', ...Object.keys(K.CHARS.samra.anims).filter(a => a.startsWith('fid.smr'))]) for (const face of [1, -1]) {
    F.anim = anim; F.af = 0; F.aseq++; F.face = face;
    for (let i = 0; i < 120; i++) { F.af++; view.step(F, false); K.drawShadow(ctx, view.S); K.drawFighter(ctx, view, view.S, { time: i / 60, frame: i, alpha: 1, M: null }); }
    finite(view, anim);
  }
  K.FXD.smrDune.draw(ctx, { slot: 0 }, 0, { M: null });
});

test('cada impacto, gesto, evento e desenho de efeito roda sem erro', () => {
  const K = viewCtx(), M = K.createMatch({ p1: 'samra', p2: 'samra', seed: 3, skipIntro: true }), F = M.fighters[0];
  K.stepMatch(M, [0, 0]);
  const views = M.fighters.map((q, i) => K.makeFighterView(q, i)), G = { M, views }, ctx = mockCtx(); views.forEach((v, i) => v.step(M.fighters[i], false)); K.setG(G);
  let n = 0;
  for (const [k, fn] of Object.entries(K.FXP.hitTypes)) if (k.startsWith('smr')) { for (const d of [1, -1]) for (const b of [0, 1, 2]) fn(0, -100, d, b, 60); n++; }
  for (const [k, fn] of Object.entries(K.FXP.moves)) if (k.startsWith('smr') || k.endsWith('.samra')) { for (const mv of ['L1', 'L2', 'K2', 'KCU']) { F.mv = mv; fn(F, views[0], { v: 1200, o: { x0: 0, x1: 100, peak: 90 } }, G); } n++; }
  for (const [k, fn] of Object.entries(K.FXP.events)) if (k.startsWith('smr')) { for (const [r, l] of [[30, 30], [30, 0], [0, 30]]) fn({ type: k, slot: 0, px: 0, py: -100, dir: 1, n: 40, r, l, wide: 1, cx: 0, side: 1, ax: -200 }, G); n++; }
  for (const [k, d] of Object.entries(K.FXD)) if (k.startsWith('smr')) for (const half of ['back', 'front']) {
    const e = { x: 0, y: -100, p: [0, -100], q: [80, -10], seed: 7, dir: 1, face: 1, life: Math.min(9, d.life || 0.5), n: 8, r: 40, w: 20, h: 100, a0: -60, a1: 60, slot: 0, cx: 0, side: 1, half, text: 'X' };
    for (const u of [0, 0.3, 0.6, 0.95]) d.draw(ctx, e, e.life * u, { M, alpha: 1, skels: views.map(v => v.S) }); n++;
  }
  K.setG(undefined); K.Effects.list.length = 0;
  assert.ok(n >= 80, `${n} efeitos exercitados`);
});

test('a cena do supremo desenha quadro a quadro e some no fim', () => {
  const K = viewCtx(), M = K.createMatch({ p1: 'samra', p2: 'tide', seed: 5, skipIntro: true }), [A, B] = M.fighters, views = M.fighters.map((F, i) => K.makeFighterView(F, i)), G = { M, views }, ctx = mockCtx(), E = K.Effects;
  A.x = -100; B.x = 90; A.meter = 100; K.setG(G); E.list.length = 0; let drew = 0, n = 0;
  const frame = () => {
    K.stepMatch(M, [0, 0]); E.time += 1 / 60; for (let i = 0; i < 2; i++) views[i].step(M.fighters[i], M.hitstop > 0);
    for (const e of M.events) { if (e.type === 'smrXSetup') K.FXP.events.smrXSetup(e, G); else if (e.type === 'cinefx' && K.Supreme.extra[e.name]) K.Supreme.extra[e.name](e, G, A, B, views[0], views[1]); }
    for (const x of E.list.slice()) if (x.type.startsWith('smr') && E.time - x.t0 <= x.life) K.FXD[x.type].draw(ctx, x, Math.max(0, E.time - x.t0), { M, alpha: 0.5, skels: views.map(v => v.S) });
  };
  K.startMove(M, A, 'X'); while (!M.cine && n++ < 120) frame();
  assert.equal(M.cine && M.cine.id, 'smrDeserto');
  while (M.cine && n++ < 700) { frame(); if (E.list.some(e => e.type === 'smrXScene')) drew++; }
  assert.ok(drew > 300, `${drew} quadros de cena`);
  frame(); assert.ok(!E.list.some(e => e.type === 'smrXScene' && E.time - e.t0 < e.life), 'a cena some'); K.setG(undefined); E.list.length = 0;
});

test('os sons sintetizam sem erro e o HUD fala os três estados', () => {
  const K = viewCtx(), M = K.createMatch({ p1: 'samra', p2: 'tide', seed: 3, skipIntro: true }), A = M.fighters[0], L = K.CHARS.samra.look; K.stepMatch(M, [0, 0]);
  assert.match(L.hudLabel(M, A).text, /^ODRE 240 · DUNA 0$/); A.smrS.sk = 2; assert.match(L.hudLabel(M, A).text, /VAZIO/);
  for (const [r, l, re] of [[30, 0, /^A DUNA CANTA »$/], [0, 30, /^« A DUNA CANTA$/], [30, 30, /^« A DUNA CANTA »$/]]) { A.smrS.sing = 9; A.smrS.sR = r; A.smrS.sL = l; assert.match(L.hudLabel(M, A).text, re); L.hudDraw(mockCtx(), M, A, { x: 20, y: 80, w: 300, h: 18, K: 1, side: 0 }); }
  assert.equal(L.hudLabel(M, {}), null); L.hudDraw(mockCtx(), M, {}, {});
  const param = () => ({ value: 0, setValueAtTime(v) { assert.ok(Number.isFinite(v)); }, linearRampToValueAtTime() {}, exponentialRampToValueAtTime(v) { assert.ok(v > 0); }, setTargetAtTime() {} });
  const node = () => ({ frequency: param(), detune: param(), gain: param(), Q: param(), pan: param(), playbackRate: param(), connect() {}, start() {}, stop() {} });
  const X = { ac: { currentTime: 0, sampleRate: 44100, createOscillator: node, createBufferSource: node, createGain: node, createBiquadFilter: node, createStereoPanner: node }, sfx: node(), nb: { duration: 4 }, bb: { duration: 4 }, R: () => 0.5 };
  const ctx = vm.createContext({}); for (const f of ['src/engine/math.js', 'src/audio/synth.js', 'src/audio/sfx.js', 'src/audio/sfx-samra.js']) run(ctx, f);
  const SFX = new vm.Script('SFX').runInContext(ctx), names = Object.keys(SFX).filter(k => k.startsWith('smr'));
  assert.ok(names.length >= 20, `${names.length} sons`); for (const k of names) { SFX[k](X, 0, 1); SFX[k](X, 0, 1, { pitch: 1.3 }); }
});
