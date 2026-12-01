// Testes da vista 4.5 do Mestre das Marionetes (porte dos nove clássicos): o perfil de movimento registrado e os
// esqueletos finitos (o mestre, o boneco, o fio, o pano) numa partida inteira contra a IA, desenhando; o Puppet da
// seleção (sem partida); a guarda que vira regência com o boneco no palco; e o boneco desenhado contra a caixa do golpe
// (14 u). A simulação fica em tests/puppeteer.test.mjs. Rodar: node --test tests/puppeteer-vista.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { porteFiles, PORTE_IDS } from './final-harness.mjs';

const DOLL20 = ['L1', 'L2', 'H', 'HF', 'HU', 'LF', 'LU', 'LD', 'LB', 'LF2', 'LD2', 'LU2', 'LB2', 'JL', 'JH', 'JLD', 'JHD', 'SN', 'SU', 'JS'];

// ---------- a vista 4.5 ----------
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
function viewCtx() {
  const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
  const all = [...html.matchAll(/<script src="([^"]+)"><\/script>/g)].map(m => m[1]);
  const alien = new RegExp(`fighters/draw-(${PORTE_IDS.filter(x => x !== 'puppeteer').join('|')})(-[a-z]+)?\\.js$`);
  const views = all.filter(f => (/src\/(v2|v3|v4)\/(?!kairos|debris)|fighters\/(ragdoll|view|draw[a-z-]*)\.js/.test(f)) && !alien.test(f));
  const ctx = vm.createContext({ console: { log() {}, error: console.error, warn: (...a) => { throw new Error(a.join(' ')); } }, location: { search: '' },
    Particles: { spawn() {}, burst() {} }, PT: {}, Decals: new Proxy({}, { get: () => () => {} }) });
  const code = [...porteFiles('puppeteer'), ...views].map(f => `// ---- ${f}\n${fs.readFileSync(path.join(root, f), 'utf8')}`).join('\n;\n');
  const K = vm.runInContext(`${code}\n;({ buildRoster, CHARS, createMatch, stepMatch, createAI, aiInput, makeFighterView, sampleAnim, startMove, NP, IN, mrnSpawn, mrnDollOf, mrnHitBase, MRN_HITS, drawFighter: typeof drawFighter === 'function' ? drawFighter : null,
    V45: typeof FighterViewV45 !== 'undefined' ? FighterViewV45 : null, MOTION45: typeof MOTION45 !== 'undefined' ? MOTION45 : null })`, ctx, { filename: 'puppeteer-view.js' });
  K.buildRoster();
  return K;
}
const JOINTS = ['hip', 'neck', 'head', 'eF', 'hF', 'eB', 'hB', 'kF', 'fF', 'kB', 'fB'];
function finite(view, label) {
  for (const j of JOINTS) {
    const p = view.S[j];
    assert.ok(p && Number.isFinite(p[0]) && Number.isFinite(p[1]) && Math.abs(p[0]) < 6000 && Math.abs(p[1]) < 6000, `${label}: ${j} = ${p}`);
  }
  const ex = view.extra, D = ex.doll.S;
  for (const j of JOINTS) assert.ok(D[j] && Number.isFinite(D[j][0]) && Number.isFinite(D[j][1]) && Math.abs(D[j][0]) < 6000 && Math.abs(D[j][1]) < 6000, `${label}: boneco ${j} = ${D[j]}`);
  for (const r of [ex.thread, ex.bell, ...ex.ribbons]) if (r.ready) for (const q of r.pts) assert.ok(Number.isFinite(q[0]) && Number.isFinite(q[1]), `${label}: corda`);
  for (const cl of view.cloths || []) if (cl.ready) for (let i = 0; i < cl.x.length; i++) assert.ok(Number.isFinite(cl.x[i]) && Number.isFinite(cl.y[i]) && Math.abs(cl.x[i] - cl.ax) < 700 && Math.abs(cl.y[i] - cl.ay) < 700, `${label}: pano ${cl.cfg.mrn}`);
  assert.equal(ex.clothResets, 0, `${label}: o pano disparou`);
}
// contexto de desenho de mentira: aceita qualquer chamada do canvas
function fakeCtx() {
  const grad = { addColorStop() {} };
  return new Proxy({}, { get: (t, k) => (k in t ? t[k] : k === 'createLinearGradient' || k === 'createRadialGradient' ? () => grad : () => {}), set: (t, k, v) => { t[k] = v; return true; } });
}

test('vista 4.5: perfil registrado e esqueletos finitos (o mestre, o boneco, o fio, o pano) numa partida inteira contra a IA, desenhando', () => {
  const K = viewCtx();
  assert.ok(K.MOTION45 && K.MOTION45.puppeteer, 'perfil em MOTION45');
  const M = K.createMatch({ p1: 'puppeteer', p2: 'tide', seed: 9 });
  const vs = M.fighters.map((F, i) => K.makeFighterView(F, i));
  assert.ok(vs[0] instanceof K.V45, 'vista 4.5');
  vs[0].mrnM = M;
  const ai = [K.createAI(0, 'aggressive', 19, 6), K.createAI(1, 'chaotic', 23, 6)], ctx = fakeCtx(), modes = new Set();
  let f = 0;
  while (M.phase !== 'matchEnd' && f < 60 * 60 * 6) {
    K.stepMatch(M, [K.aiInput(ai[0], M), K.aiInput(ai[1], M)]);
    for (const e of M.events) {
      const v = vs[e.slot];
      if (e.type === 'hit') vs[e.target].impulse(e, e.dmg); else if (e.type === 'block' && v.onBlock) v.onBlock(e);
      else if (e.type === 'groundBounce' && v.onBounce) v.onBounce(e); else if (e.type === 'wallBounce' && v.onSplat) v.onSplat(e);
      else if (e.type === 'land' && e.slot === 0) vs[0].extra.land(e.v || 600);
    }
    for (let i = 0; i < 2; i++) vs[i].step(M.fighters[i], M.hitstop > 0);
    modes.add(vs[0].extra.mode);
    if (f % 2 === 0) finite(vs[0], `quadro ${f} (${M.fighters[0].st} ${M.fighters[0].mv})`);
    if (f % 7 === 0 && K.drawFighter) K.drawFighter(ctx, vs[0], vs[0].S, { time: f / 60, frame: f, alpha: 1, M });
    f++;
  }
  assert.equal(M.phase, 'matchEnd');
  assert.ok(modes.has('hand') && modes.has('stage'), `o boneco passou pela mão e pelo palco (${[...modes]})`);
});
test('vista 4.5: o Puppet da seleção (sem partida, lutador de mentira) anda, toca entrada e vitória e desenha sem erro', () => {
  const K = viewCtx();
  const F = { char: 'puppeteer', slot: 0, x: 0, y: 0, vx: 0, vy: 0, face: 1, st: 'idle', anim: 'idle', af: 0, aseq: 0, armorT: 0 };
  const view = K.makeFighterView(F, 0), ctx = fakeCtx();
  const play = (anim, n) => { F.anim = anim; F.af = 0; F.aseq++; for (let i = 0; i < n; i++) { F.af++; view.step(F, false); K.drawFighter(ctx, view, view.S, { time: i / 60, frame: i, alpha: 1, M: null }); finite(view, `${anim} ${i}`); } };
  play('idle', 200); play('intro', 150); play('victory', 130); play('fid.mrnCartola', 40); play('idle', 60);
  assert.equal(view.extra.mode, 'hand', 'sem partida, o boneco pende da mão');
  assert.equal(K.CHARS.puppeteer.look.hudLabel({ projectiles: [] }, F), null, 'sem estado de luta, sem rótulo');
});
test('vista 4.5: com o boneco no palco a guarda vira regência (o braço aponta para o boneco, mesmo atrás); em Agudo e cortado a postura muda', () => {
  const K = viewCtx();
  const pose = (setup, n = 50) => {
    const M = K.createMatch({ p1: 'puppeteer', p2: 'tide', seed: 3, skipIntro: true }), [F, B] = M.fighters;
    F.x = -200; B.x = 300; K.stepMatch(M, [0, 0]); setup(M, F, B);
    const view = K.makeFighterView(F, 0); view.mrnM = M;
    for (let i = 0; i < n; i++) { K.stepMatch(M, [0, 0]); view.step(F, M.hitstop > 0); }
    return Array.from(view.tgt);
  };
  const diff = (a, b) => a.reduce((s, v, i) => s + Math.abs(v - b[i]), 0);
  const PXhF = 6;   // índice de hF.0 no vetor de pose
  const hand = pose(() => {}), front = pose((M, F, B) => K.mrnSpawn(M, F, B, 50, 0, 'stand')), back = pose((M, F, B) => K.mrnSpawn(M, F, B, -420, 0, 'stand'));
  const agudo = pose((M, F, B) => K.mrnSpawn(M, F, B, 220, 0, 'stand')), cut = pose((M, F, B) => { const P = K.mrnSpawn(M, F, B, 50, 0, 'stand'); P.mode = 'heap'; F.mrnCut = 1; });
  assert.ok(diff(hand, front) > 15, `regência ${diff(hand, front)}`);
  assert.ok(front[PXhF] > 20 && back[PXhF] < -20, `o braço aponta para o boneco: ${front[PXhF]} à frente, ${back[PXhF]} atrás`);
  assert.ok(diff(front, agudo) > 15, `Agudo ${diff(front, agudo)}`);
  assert.ok(diff(hand, cut) > 15, `órfão ${diff(hand, cut)}`);
});
test('vista 4.5: nos quadros de acerto, a junta do boneco que bate fica a até 14 u do centro da caixa do golpe', () => {
  const K = viewCtx(), fails = [];
  for (const id of DOLL20) {
    const mv = K.CHARS.puppeteer.moves[id];
    if (!mv.hits.some(h => h.dbox)) continue;
    const M = K.createMatch({ p1: 'puppeteer', p2: 'tide', seed: 3, skipIntro: true }), [F, B] = M.fighters;
    F.x = -150; B.x = 150; B.hp = B.hpMax = 5000; K.stepMatch(M, [0, 0]);
    const far = id === 'HF' || id === 'SN' ? -150 : id === 'SU' ? -30 : -46;
    const P = K.mrnSpawn(M, F, B, B.x + far, 0, 'stand');
    const view = K.makeFighterView(F, 0); view.mrnM = M;
    for (let i = 0; i < 20; i++) { K.stepMatch(M, [0, 0]); view.step(F, M.hitstop > 0); }
    if (mv.air) { F.y = -260; F.vy = -200; F.st = 'air'; F.jumps = 1; }
    K.startMove(M, F, id, 0);
    let seen = 0;
    for (let i = 0; i < 60; i++) {
      K.stepMatch(M, [0, 0]);
      const hit = M.events.find(e => e.type === 'mrnBate');
      view.step(F, M.hitstop > 0);
      if (!hit) continue; seen++;
      const h = mv.hits.find(x => x.dp === hit.dp && x.dbox), b = h.dbox, D = view.extra.doll.S;
      const cx = P.x + P.face * (b[0] + b[2] / 2), cy = P.y + b[1] + b[3] / 2;
      let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
      for (const j of h.dj) { x0 = Math.min(x0, D[j][0]); x1 = Math.max(x1, D[j][0]); y0 = Math.min(y0, D[j][1]); y1 = Math.max(y1, D[j][1]); }
      const err = Math.hypot((x0 + x1) / 2 - cx, (y0 + y1) / 2 - cy);
      if (err > 14) fails.push(`${id} (${hit.dp}): ${err.toFixed(1)} u`);
    }
    if (!seen) fails.push(`${id}: não acertou`);
  }
  assert.deepEqual(fails, []);
});
