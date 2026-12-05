// Testes dos Punhos de Lava (porte 4.5), segunda parte: a vista 4.5 e o desenho (canvas de mentira; Puppet sem partida)
// — perfil registrado, esqueleto, placas, cordas, lascas e pano finitos numa partida inteira; o Puppet com crosta
// [1, 1]; a crosta mostrada segue a da simulação (fecha e quebra); os fios de lava só em brasa; as pedras em órbita só
// no Assentar e no supremo; a base de sumô só da vista; a altura dos punhos lê a crosta; o joelho fora do chão; o pé
// que não salta ao parar; as cordas que recomeçam quando a âncora salta; o HUD dentro da tela; a manopla genérica desligada.
// A mecânica está em tests/lava.test.mjs.
// Rodar: node --test tests/lava-vista.test.mjs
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
  const alien = new RegExp(`fighters/draw-(${PORTE_IDS.filter(x => x !== 'lava').join('|')})(-[a-z]+)?\\.js$`);
  const views = all.filter(f => (/src\/(v2|v3|v4)\/(?!kairos|debris)|fighters\/(ragdoll|view|draw[a-z-]*)\.js/.test(f)) && !alien.test(f));
  const ctx = vm.createContext({ console: { log() {}, error: console.error, warn: (...a) => { throw new Error('aviso: ' + a.join(' ')); } }, location: { search: '' },
    Particles: { spawn() {}, burst() {} }, PT: {}, Decals: new Proxy({}, { get: () => () => {} }) });
  const code = [...porteFiles('lava'), ...views].map(f => `// ---- ${f}\n${read(f)}`).join('\n;\n');
  const K = vm.runInContext(`${code}\n;({ buildRoster, CHARS, createMatch, stepMatch, createAI, aiInput, makeFighterView, startMove, NP, PX, IN, drawFighter, drawShadow, drawGauntlet,
    V45: typeof FighterViewV45 !== 'undefined' ? FighterViewV45 : null, MOTION45: typeof MOTION45 !== 'undefined' ? MOTION45 : null })`, ctx, { filename: 'lava-view.js' });
  K.buildRoster();
  return K;
}
function mockCanvas2D(log) {
  const check = (...nums) => { for (const v of nums) assert.ok(Number.isFinite(v), `canvas recebeu valor não finito: ${v}`); };
  const grad = () => ({ addColorStop(o) { check(o); } });
  return {
    fillStyle: '#000', strokeStyle: '#000', lineWidth: 1, globalAlpha: 1, lineCap: 'butt', lineJoin: 'miter', globalCompositeOperation: 'source-over', font: '12px sans-serif', textAlign: 'left', textBaseline: 'alphabetic',
    save() {}, restore() {}, beginPath() {}, closePath() {}, clip() {}, fill() {}, stroke() {},
    moveTo(x, y) { check(x, y); }, lineTo(x, y) { check(x, y); },
    quadraticCurveTo(a, b, c, d) { check(a, b, c, d); }, bezierCurveTo(a, b, c, d, e, f) { check(a, b, c, d, e, f); },
    arc(x, y, r, a0, a1) { check(x, y, r, a0, a1); assert.ok(r >= 0); if (log) log.push(['arc', x, y, r]); },
    ellipse(x, y, rx, ry, rot, a0, a1) { check(x, y, rx, ry, rot, a0, a1); assert.ok(rx >= 0 && ry >= 0); },
    rect(x, y, w, h) { check(x, y, w, h); }, fillRect(x, y, w, h) { check(x, y, w, h); if (log) log.push(['rect', x, y, w, h]); }, strokeRect(x, y, w, h) { check(x, y, w, h); },
    translate(x, y) { check(x, y); }, rotate(a) { check(a); }, scale(x, y) { check(x, y); }, transform(a, b, c, d, e, f) { check(a, b, c, d, e, f); }, setTransform(a, b, c, d, e, f) { check(a, b, c, d, e, f); },
    createLinearGradient(a, b, c, d) { check(a, b, c, d); return grad(); }, createRadialGradient(a, b, c, d, e, f) { check(a, b, c, d, e, f); return grad(); },
    getTransform() { return { a: 1, b: 0, c: 0, d: 1, e: 640, f: 520 }; }, canvas: { width: 1280, height: 720 },
    fillText(t, x, y) { check(x, y); void t; }, strokeText(t, x, y) { check(x, y); void t; }, measureText() { return { width: 40 }; },
  };
}
function finite(view, label) {
  for (const j of ['hip', 'neck', 'head', 'eF', 'hF', 'eB', 'hB', 'kF', 'fF', 'kB', 'fB']) {
    const p = view.S[j];
    assert.ok(p && Number.isFinite(p[0]) && Number.isFinite(p[1]) && Math.abs(p[0]) < 6000 && Math.abs(p[1]) < 6000, `${label}: ${j} = ${p}`);
  }
  const ex = view.extra;
  assert.ok(ex && ex.brs, `${label}: aparelho`);
  for (let i = 0; i < ex.mola.n; i++) assert.ok(Number.isFinite(ex.mola.x[i]) && Math.abs(ex.mola.x[i]) < 400, `${label}: mola ${i}`);
  for (const s of [0, 1]) for (const r of ex.ring[s]) assert.ok(r >= 0 && r <= 1, `${label}: anel`);
  const ropes = ex.fios[0].concat(ex.fios[1], ex.fumo, ex.tsuna, ex.obs);
  for (const r of ropes) if (r.ready) for (const q of r.pts) assert.ok(Number.isFinite(q[0]) && Number.isFinite(q[1]), `${label}: corda`);
  for (const L of ex.lascas) if (L.on) assert.ok(Number.isFinite(L.x) && Number.isFinite(L.y), `${label}: lasca`);
  for (const G of ex.gotas) if (G.on) assert.ok(Number.isFinite(G.x) && Number.isFinite(G.y), `${label}: gota`);
  for (const cl of view.cloths || []) if (cl.ready) for (let i = 0; i < cl.x.length; i++) assert.ok(Number.isFinite(cl.x[i]) && Number.isFinite(cl.y[i]) && Math.abs(cl.x[i] - cl.ax) < 700 && Math.abs(cl.y[i] - cl.ay) < 700, `${label}: pano`);
  assert.equal(ex.clothResets, 0, `${label}: o pano disparou`);
}

test('vista 4.5: perfil registrado; o Puppet (sem partida) desenha com crosta [1, 1]; partida inteira com esqueleto, placas, cordas e pano finitos', () => {
  const K = viewCtx();
  assert.ok(K.MOTION45 && K.MOTION45.lava, 'perfil em MOTION45');
  const P = K.MOTION45.lava;
  assert.equal([P.weight, P.snap, P.antic, P.over, P.follow, P.lead, P.arc, P.squash, P.hold].join(), '1.7,0.9,0.85,0.2,0.75,chest,0.55,0.3,0.6');
  assert.equal([P.air.rise, P.air.apex, P.air.fall, P.air.apexV].join(), 'brsRise,brsApex,brsFall,220');
  assert.equal(P.loco.brake, 'brsBrake'); assert.equal(P.idle.alert.pose, 'brsAlert'); assert.equal(P.idle.alert.dist, 230);
  assert.equal(P.idle.fidgets.map(f => f.anim).join(), 'fid.brsKnock,fid.brsRoll,fid.brsThumb');
  const ctx2d = mockCanvas2D();
  const puppetF = { char: 'lava', slot: 0, x: 0, y: 0, vx: 0, vy: 0, face: 1, st: 'idle', anim: 'idle', af: 0, aseq: 0, armorT: 0 };
  const pView = K.makeFighterView(puppetF, 0);
  assert.ok(pView instanceof K.V45, 'vista 4.5');
  for (let i = 0; i < 600; i++) {
    pView.step(puppetF, false);
    if (i % 5 === 0) { K.drawShadow(ctx2d, pView.S); K.drawFighter(ctx2d, pView, pView.S, { time: i / 60, frame: i, alpha: 1, M: null }); }
  }
  finite(pView, 'Puppet');
  assert.equal(pView.extra.cr.join(), '1,1');
  assert.equal(K.CHARS.lava.look.hudLabel(null, puppetF), null);

  const M = K.createMatch({ p1: 'lava', p2: 'koi', seed: 9 });
  const vs = M.fighters.map((F, i) => K.makeFighterView(F, i));
  const ai = [K.createAI(0, 'aggressive', 19, 8), K.createAI(1, 'chaotic', 23, 8)];
  let f = 0;
  const rotulos = new Set();
  const viu = { quebra: 0, fecha: 0, fios: 0, orb: 0 };
  while (M.phase !== 'matchEnd' && f < 60 * 60 * 6) {
    K.stepMatch(M, [K.aiInput(ai[0], M), K.aiInput(ai[1], M)]);
    for (const e of M.events) {
      if (e.type === 'hit') { vs[e.target].impulse(e, e.dmg); if (!e.proj && vs[e.slot].recoil) vs[e.slot].recoil(e); }
      if (e.type === 'block' && vs[e.slot].onBlock) vs[e.slot].onBlock(e);
      if (e.type === 'groundBounce' && vs[e.slot].onBounce) vs[e.slot].onBounce(e);
      if (e.type === 'wallBounce' && vs[e.slot].onSplat) vs[e.slot].onSplat(e);
      if (e.type === 'land' && e.slot === 0 && vs[0].extra.land) vs[0].extra.land(e.v || 600);
    }
    for (let i = 0; i < 2; i++) vs[i].step(M.fighters[i], M.hitstop > 0);
    finite(vs[0], `quadro ${f} (${M.fighters[0].st} ${M.fighters[0].mv})`);
    const ex = vs[0].extra;
    if (ex.lascas.some(L => L.on)) viu.quebra = 1;
    if (ex.ring[0].some(r => r > 0 && r < 1) || ex.ring[1].some(r => r > 0 && r < 1)) viu.fecha = 1;
    if (ex.fios[0].some(r => r.ready) || ex.fios[1].some(r => r.ready)) viu.fios = 1;
    if (ex.orbOn > 0.5) viu.orb = 1;
    if (f % 6 === 0) {
      K.drawFighter(ctx2d, vs[0], vs[0].S, { time: f / 60, frame: f, alpha: 1, M });
      K.CHARS.lava.look.hudDraw(ctx2d, M, M.fighters[0], { x: 34, y: 674, w: 330, h: 18, K: 1, side: 0 });
      K.CHARS.lava.look.hudDraw(ctx2d, M, M.fighters[0], { x: 916, y: 674, w: 330, h: 18, K: 1, side: 1 });
      const r = K.CHARS.lava.look.hudLabel(M, M.fighters[0]);
      if (M.phase === 'fight') { assert.ok(r && r.text, 'rótulo'); rotulos.add(r.text.replace(/\d+/g, 'n')); }
    }
    f++;
  }
  assert.equal(M.phase, 'matchEnd');
  assert.deepEqual(viu, { quebra: 1, fecha: 1, fios: 1, orb: 1 }, JSON.stringify(viu));
  assert.ok(rotulos.size >= 3, [...rotulos].join(', '));
});

test('a crosta mostrada segue a da simulação: anel novo fecha em 10 quadros; a quebra vira lascas; em brasa os fios de lava aparecem', () => {
  const K = viewCtx();
  const M = K.createMatch({ p1: 'lava', p2: 'koi', seed: 3, skipIntro: true });
  const [A, B] = M.fighters; A.x = -60; B.x = 60;
  const v = K.makeFighterView(A, 0);
  const run = (n, a = 0) => { for (let i = 0; i < n; i++) { K.stepMatch(M, [a, 0]); v.step(A, M.hitstop > 0); } };
  run(1);
  A.brsCr[0] = 1; A.brsCr[1] = 1; A.brsWait[0] = A.brsWait[1] = 9999;
  run(20);
  assert.equal(v.extra.ring[0].join(), '1,0,0');
  A.brsCr[0] = 3;
  run(3);
  assert.ok(v.extra.ring[0][1] > 0 && v.extra.ring[0][1] < 1, 'fechando');
  run(20);
  assert.equal(v.extra.ring[0].join(), '1,1,1');
  A.brsCr[0] = 0;
  run(1);
  assert.equal(v.extra.ring[0].join(), '0,0,0');
  assert.ok(v.extra.lascas.filter(L => L.on).length >= 10, 'lascas');
  run(30);
  assert.ok(v.extra.heat[0] > 0.9 && v.extra.fios[0].every(r => r.ready), 'em brasa: fios');
  assert.ok(v.extra.heat[1] < 0.1 && v.extra.fios[1].every(r => !r.ready), 'com crosta: sem fios');
});

test('a base de sumô é só da vista: nos ativos do golpe o alvo é a pose exata; parado, o quadril desenhado afunda', () => {
  const K = viewCtx();
  const M = K.createMatch({ p1: 'lava', p2: 'koi', seed: 3, skipIntro: true });
  const [A] = M.fighters;
  const v = K.makeFighterView(A, 0);
  for (let i = 0; i < 60; i++) { K.stepMatch(M, [0, 0]); v.step(A, false); }
  const tgt = new Float32Array(K.NP);
  v.animTarget(A, tgt);
  assert.ok(tgt[K.PX['hip.1']] > K.CHARS.lava.lib.ready.hip[1] + 2, 'parado: a base afunda na vista');
  K.startMove(M, A, 'L1', 0);
  for (let i = 0; i < 6; i++) { K.stepMatch(M, [0, 0]); v.step(A, false); }
  assert.equal(A.mf, 6);
  const t2 = new Float32Array(K.NP);
  v.animTarget(A, t2);
  assert.ok(Math.abs(t2[K.PX['hip.1']] - K.CHARS.lava.lib.brsJab.hip[1]) < 0.01, `ativo: quadril ${t2[K.PX['hip.1']]}`);
});

// parado, com a crosta travada: o ponto mais baixo de cada punho e do joelho de trás (do chão, em u)
function parado(K, cr) {
  const M = K.createMatch({ p1: 'lava', p2: 'koi', seed: 3, skipIntro: true });
  const [A, B] = M.fighters; A.x = -150; B.x = 150; A.face = 1; B.face = -1;
  const v = K.makeFighterView(A, 0);
  const o = { pF: 1e9, pB: 1e9, joelho: 1e9 };
  for (let f = 0; f < 240; f++) {
    if (A.brsCr) { A.brsCr[0] = cr[0]; A.brsCr[1] = cr[1]; A.brsWait[0] = A.brsWait[1] = 999; }
    K.stepMatch(M, [0, 0]); v.step(A, false);
    if (f < 60) continue;
    assert.equal(A.st, 'idle');
    o.pF = Math.min(o.pF, -v.S.hF[1]); o.pB = Math.min(o.pB, -v.S.hB[1]); o.joelho = Math.min(o.joelho, -v.S.kB[1]);
  }
  return o;
}

test('o rival lê a crosta pela altura dos punhos: [3, 3] fica 12 a 18 u abaixo de [1, 1] e em brasa eles sobem; o joelho de trás não encosta no chão', () => {
  const K = viewCtx();
  const [b, um, tres] = [[0, 0], [1, 1], [3, 3]].map(cr => parado(K, cr));
  for (const k of ['pF', 'pB']) {
    const d = um[k] - tres[k];
    assert.ok(d >= 12 && d <= 18, `${k}: [3, 3] ${tres[k].toFixed(1)} u, [1, 1] ${um[k].toFixed(1)} u (diferença ${d.toFixed(1)})`);
    assert.ok(b[k] > um[k] + 6, `${k}: em brasa ${b[k].toFixed(1)} u`);
  }
  for (const o of [b, um, tres]) assert.ok(o.joelho >= 20, `joelho de trás a ${o.joelho.toFixed(1)} u do chão`);
});

test('pé e cordas: ao parar depois de recuar nenhum pé salta num quadro; a corda cuja âncora salta mais de 60 u recomeça no lugar novo', () => {
  const K = viewCtx(), I = K.IN;
  const M = K.createMatch({ p1: 'lava', p2: 'koi', seed: 3, skipIntro: true });
  const [A, B] = M.fighters; A.x = -150; B.x = 150; A.face = 1; B.face = -1;
  const v = K.makeFighterView(A, 0);
  let prev = null, px = A.x, salto = 0, onde = '';
  for (let f = 0; f < 260; f++) {
    const g = f - 40, a = f < 40 ? 0 : g < 60 ? I.RIGHT : g < 100 ? 0 : g < 160 ? I.LEFT : 0;
    K.stepMatch(M, [a, 0]); v.step(A, false);
    const cur = [v.S.fF[0], v.S.fB[0]];
    if (prev && g >= 150) for (let j = 0; j < 2; j++) { const d = Math.abs(cur[j] - prev[j] - (A.x - px)); if (d > salto) { salto = d; onde = `q${g} ${A.st} pé ${j ? 'B' : 'F'}`; } }
    prev = cur; px = A.x;
  }
  assert.ok(salto <= 12, `ao parar depois de recuar, um pé saltou ${salto.toFixed(1)} u (${onde})`);
  // o lutador é reposto 400 u adiante (como na volta do round): as cordas recomeçam penduradas, sem esticar
  const ex = v.extra, cordas = () => ex.fumo.concat(ex.tsuna, ex.obs);
  const estica = r => { let L = 0; for (let i = 1; i < r.n; i++) L += Math.hypot(r.pts[i][0] - r.pts[i - 1][0], r.pts[i][1] - r.pts[i - 1][1]); return L / (r.seg * (r.n - 1)); };
  const antes = ex.cordaResets;
  A.x += 400;
  let pior = 0;
  for (let f = 0; f < 10; f++) { K.stepMatch(M, [0, 0]); v.step(A, false); for (const r of cordas()) if (r.ready) pior = Math.max(pior, estica(r)); }
  assert.ok(ex.cordaResets - antes >= cordas().length, `recomeçou ${ex.cordaResets - antes} cordas`);
  assert.ok(pior < 1.6, `corda esticou ${pior.toFixed(2)}×`);
});

test('o HUD dos dois punhos fica dentro da tela e do tamanho do da Iara; a manopla genérica não desenha neste lutador', () => {
  const K = viewCtx();
  const log = [];
  const ctx2d = mockCanvas2D(log);
  const M = K.createMatch({ p1: 'lava', p2: 'koi', seed: 3, skipIntro: true });
  for (const side of [0, 1]) {
    const B = side ? { x: 916, y: 674, w: 330, h: 18, K: 1, side } : { x: 34, y: 674, w: 330, h: 18, K: 1, side };
    log.length = 0;
    K.CHARS.lava.look.hudDraw(ctx2d, M, M.fighters[0], B);
    for (const [kind, x, y, a, b] of log) {
      if (kind === 'arc') { assert.ok(y + a <= 720 && x - a >= 0 && x + a <= 1280, `arco fora da tela (${x}, ${y}, ${a})`); }
      if (kind === 'rect') { assert.ok(y + b <= 720.01 && x >= 0 && x + a <= 1280, `painel fora da tela (${x}, ${y}, ${a}, ${b})`); assert.ok(b <= 26 && a <= 60, 'do tamanho de uma régua'); }
    }
  }
  let desenhou = 0;
  const spy = { lineWidth: 0, save() {}, restore() {}, set strokeStyle(v) { desenhou++; }, get strokeStyle() { return '#000'; }, stroke() { desenhou++; } };
  K.drawGauntlet(spy, [0, 0], [10, 10], K.CHARS.lava.R, 1, 0, false);
  assert.equal(desenhou, 0, 'manopla genérica desligada (lvOwn)');
});
