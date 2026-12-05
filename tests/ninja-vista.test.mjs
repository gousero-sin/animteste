// Testes do Ninja da Sombra (porte 4.5), segunda parte: a vista 4.5 e o desenho (canvas de mentira; Puppet sem
// partida) — perfil registrado, esqueleto, cordas e pano finitos numa partida inteira, a cabeça da sombra exatamente no
// S da simulação (até 2 u), o cachecol que não estica (até 1,15× o natural), o HUD e o rótulo, e dentro da sombra.
// A mecânica está em tests/ninja.test.mjs.
// Rodar: node --test tests/ninja-vista.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { porteFiles, PORTE_IDS } from './final-harness.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = f => fs.readFileSync(path.join(root, f), 'utf8');

function viewCtx() {
  const html = read('index.html');
  const all = [...html.matchAll(/<script src="([^"]+)"><\/script>/g)].map(m => m[1]);
  const alien = new RegExp(`fighters/draw-(${PORTE_IDS.filter(x => x !== 'ninja').join('|')})(-[a-z]+)?\\.js$`);
  const views = all.filter(f => (/src\/(v2|v3|v4)\/(?!kairos|debris)|fighters\/(ragdoll|view|draw[a-z-]*)\.js/.test(f)) && !alien.test(f));
  const ctx = vm.createContext({ console: { log() {}, error: console.error, warn: (...a) => { throw new Error('aviso: ' + a.join(' ')); } }, location: { search: '' },
    Particles: { spawn() {}, burst() {} }, PT: {}, Decals: new Proxy({}, { get: () => () => {} }) });
  const code = [...porteFiles('ninja'), ...views].map(f => `// ---- ${f}\n${read(f)}`).join('\n;\n');
  const K = vm.runInContext(`${code}\n;({ buildRoster, CHARS, createMatch, stepMatch, createAI, aiInput, makeFighterView, startMove, NP, PX, IN, drawFighter, drawShadow, kgePoint, kgeCordaLen, kgeSombraDraw,
    V45: typeof FighterViewV45 !== 'undefined' ? FighterViewV45 : null, MOTION45: typeof MOTION45 !== 'undefined' ? MOTION45 : null })`, ctx, { filename: 'ninja-view.js' });
  K.buildRoster();
  return K;
}
function mockCanvas2D() {
  const check = (...nums) => { for (const v of nums) assert.ok(Number.isFinite(v), `canvas recebeu valor não finito: ${v}`); };
  const grad = () => ({ addColorStop(o) { check(o); } });
  return {
    fillStyle: '#000', strokeStyle: '#000', lineWidth: 1, globalAlpha: 1, lineCap: 'butt', lineJoin: 'miter', globalCompositeOperation: 'source-over', font: '12px sans-serif', textAlign: 'left', textBaseline: 'alphabetic',
    save() {}, restore() {}, beginPath() {}, closePath() {}, clip() {}, fill() {}, stroke() {}, setLineDash() {},
    moveTo(x, y) { check(x, y); }, lineTo(x, y) { check(x, y); },
    quadraticCurveTo(a, b, c, d) { check(a, b, c, d); }, bezierCurveTo(a, b, c, d, e, f) { check(a, b, c, d, e, f); },
    arc(x, y, r, a0, a1) { check(x, y, r, a0, a1); assert.ok(r >= 0); },
    ellipse(x, y, rx, ry, rot, a0, a1) { check(x, y, rx, ry, rot, a0, a1); assert.ok(rx >= 0 && ry >= 0); },
    rect(x, y, w, h) { check(x, y, w, h); }, fillRect(x, y, w, h) { check(x, y, w, h); }, strokeRect(x, y, w, h) { check(x, y, w, h); },
    translate(x, y) { check(x, y); }, rotate(a) { check(a); }, scale(x, y) { check(x, y); }, transform(a, b, c, d, e, f) { check(a, b, c, d, e, f); }, setTransform(a, b, c, d, e, f) { check(a, b, c, d, e, f); },
    createLinearGradient(a, b, c, d) { check(a, b, c, d); return grad(); }, createRadialGradient(a, b, c, d, e, f) { check(a, b, c, d, e, f); return grad(); },
    getTransform() { return { a: 1, b: 0, c: 0, d: 1, e: 640, f: 520 }; }, canvas: { width: 1280, height: 720 },
    fillText(t, x, y) { check(x, y); void t; }, strokeText(t, x, y) { check(x, y); void t; }, measureText() { return { width: 40 }; },
  };
}
function finite(K, view, label) {
  for (const j of ['hip', 'neck', 'head', 'eF', 'hF', 'eB', 'hB', 'kF', 'fF', 'kB', 'fB']) {
    const p = view.S[j];
    assert.ok(p && Number.isFinite(p[0]) && Number.isFinite(p[1]) && Math.abs(p[0]) < 6000 && Math.abs(p[1]) < 6000, `${label}: ${j} = ${p}`);
  }
  const ex = view.extra;
  assert.ok(ex && ex.kge, `${label}: aparelho`);
  for (const r of [ex.cachecol, ex.fita, ex.atadura]) if (r.ready) for (const q of r.pts) assert.ok(Number.isFinite(q[0]) && Number.isFinite(q[1]), `${label}: corda`);
  // o cachecol não estica (a régua do pano: até 1,15× o natural)
  if (ex.cachecol.ready) assert.ok(K.kgeCordaLen(ex.cachecol) <= 170 * 1.15 + 0.5, `${label}: cachecol ${K.kgeCordaLen(ex.cachecol)}`);
  for (let i = 0; i < ex.som.pts.length; i++) assert.ok(Number.isFinite(ex.som.pts[i]), `${label}: sombra`);
  for (const cl of view.cloths || []) if (cl.ready) for (let i = 0; i < cl.x.length; i++) assert.ok(Number.isFinite(cl.x[i]) && Number.isFinite(cl.y[i]) && Math.abs(cl.x[i] - cl.ax) < 700 && Math.abs(cl.y[i] - cl.ay) < 700, `${label}: pano ${cl.cfg.kge}`);
}

test('vista 4.5: perfil registrado; o Puppet (sem partida) desenha com a sombra de Breu 50 (125 u à frente)', () => {
  const K = viewCtx();
  assert.ok(K.MOTION45 && K.MOTION45.ninja, 'perfil em MOTION45');
  const ctx2d = mockCanvas2D();
  const F = { char: 'ninja', slot: 0, x: 0, y: 0, vx: 0, vy: 0, face: 1, st: 'idle', anim: 'idle', af: 0, aseq: 0, armorT: 0 };
  const v = K.makeFighterView(F, 0);
  assert.ok(v instanceof K.V45, 'vista 4.5');
  for (let i = 0; i < 700; i++) {
    v.step(F, false);
    if (i % 5 === 0) { K.drawShadow(ctx2d, v.S); K.drawFighter(ctx2d, v, v.S, { time: i / 60, frame: i, alpha: 1, M: null }); }
  }
  finite(K, v, 'Puppet');
  const so = v.extra.som;
  assert.equal(Math.round(so.S - F.x), 125, 'Puppet: Breu 50, sombra de 125 u');
  assert.equal(so.pts[so.pts.length - 2], so.S, 'a cabeça da sombra é o S');
  assert.equal(K.CHARS.ninja.look.hudLabel(null, F), null);
  // a entrada e a vitória (o corpo some e a sombra fica)
  for (const anim of ['intro', 'victory']) {
    F.anim = anim; F.af = 0; F.aseq++;
    for (let i = 0; i < 200; i++) { F.af++; v.step(F, false); if (i % 10 === 0) K.drawFighter(ctx2d, v, v.S, { time: i / 60, frame: i, alpha: 1, M: null }); }
    finite(K, v, anim);
  }
});

test('vista 4.5: partida inteira contra a IA — esqueleto, cordas, pano e sombra finitos; a cabeça da sombra no S (até 2 u); HUD e rótulos', () => {
  const K = viewCtx();
  const ctx2d = mockCanvas2D();
  const M = K.createMatch({ p1: 'ninja', p2: 'koi', seed: 9 });
  const vs = M.fighters.map((F, i) => K.makeFighterView(F, i));
  const ai = [K.createAI(0, 'aggressive', 19), K.createAI(1, 'chaotic', 23)];
  let f = 0, dentro = 0, maxS = 0;
  const rotulos = new Set();
  while (M.phase !== 'matchEnd' && f < 60 * 60 * 6) {
    K.stepMatch(M, [K.aiInput(ai[0], M), K.aiInput(ai[1], M)]);
    for (const e of M.events) {
      if (e.type === 'hit') { vs[e.target].impulse(e, e.dmg); if (!e.proj && vs[e.slot].recoil) vs[e.slot].recoil(e); }
      if (e.type === 'land' && e.slot === 0 && vs[0].extra.land) vs[0].extra.land(e.v || 600);
    }
    for (let i = 0; i < 2; i++) vs[i].step(M.fighters[i], M.hitstop > 0);
    const A = M.fighters[0], so = vs[0].extra.som;
    finite(K, vs[0], `quadro ${f} (${A.st} ${A.mv})`);
    if (M.phase === 'fight') maxS = Math.max(maxS, Math.abs(so.pts[so.pts.length - 2] - K.kgePoint(A)));
    if (A.kgeSt === 'dentro') dentro++;
    if (f % 6 === 0) {
      K.kgeSombraDraw(ctx2d, vs[0], 1);
      K.drawFighter(ctx2d, vs[0], vs[0].S, { time: f / 60, frame: f, alpha: 1, M });
      K.CHARS.ninja.look.hudDraw(ctx2d, M, A, { x: 20, y: 20, w: 300, h: 18, K: 1, side: 0 });
      K.CHARS.ninja.look.hudDraw(ctx2d, M, A, { x: 900, y: 20, w: 300, h: 18, K: 1, side: 1 });
      const r = K.CHARS.ninja.look.hudLabel(M, A);
      if (M.phase === 'fight') { assert.ok(r && r.text, 'rótulo'); rotulos.add(r.text.replace(/\d+/, 'n')); }
    }
    f++;
  }
  assert.equal(M.phase, 'matchEnd');
  assert.ok(maxS <= 2, `a cabeça da sombra se afastou ${maxS} do S`);
  assert.ok(rotulos.has('BREU n'), [...rotulos].join(', '));
  assert.equal(vs[0].extra.clothResets, 0, 'o pano disparou');
  void dentro;
});

test('vista 4.5: dentro da sombra o corpo some (vis baixo) e o desenho do lombo e do cachecol recortado roda finito', () => {
  const K = viewCtx();
  const ctx2d = mockCanvas2D();
  const M = K.createMatch({ p1: 'ninja', p2: 'koi', seed: 3, skipIntro: true });
  const [A, B] = M.fighters; A.x = -300; B.x = 300; A.kgeBreu = 100;
  const v = K.makeFighterView(A, 0);
  for (let i = 0; i < 20; i++) { K.stepMatch(M, [0, 0]); v.step(A, M.hitstop > 0); }
  K.startMove(M, A, 'SF', 0);
  let dentro = 0, sumiu = 0;
  for (let i = 0; i < 50; i++) {
    K.stepMatch(M, [0, 0]); v.step(A, M.hitstop > 0);
    if (A.kgeSt === 'dentro') { dentro++; if (v.S.P[K.PX.vis] < 0.5) sumiu++; }
    K.drawFighter(ctx2d, v, v.S, { time: i / 60, frame: i, alpha: 1, M });
    finite(K, v, `SF ${i}`);
  }
  assert.ok(dentro >= 9 && sumiu >= dentro - 3, `dentro ${dentro} quadros, o corpo sumido em ${sumiu}`);
});
