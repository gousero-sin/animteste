// Chapeuzinho Verde (versão final): a vista 4.5 e o desenho. Esqueleto, capa, cachos, trança, frascos, medalhão e a cauda
// da Amora ficam finitos numa partida inteira contra a IA (com a Herdeira, a cúpula e os ecos no meio), e o desenho roda
// inteiro na luta e no boneco da seleção (`env.M === null`, sem `F.ib`).
// Rodar: node --test tests/hood*.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { finalFiles, FINAL_IDS } from './final-harness.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

// um contexto 2D de mentira: toda chamada devolve ele mesmo (gradiente, caminho, medida de texto)
function fakeCtx() {
  const calls = { n: 0 };
  const fn = function () { calls.n++; return P; };
  const P = new Proxy(fn, {
    get: (t, k) => (k === 'calls' ? calls : k === Symbol.toPrimitive ? () => 0 : k === 'width' ? 10 : P),
    set: () => true,
    apply: () => { calls.n++; return P; },
  });
  return P;
}
function viewCtx() {
  const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
  const all = [...html.matchAll(/<script src="([^"]+)"><\/script>/g)].map(m => m[1]);
  const alien = new RegExp(`fighters/draw-(${FINAL_IDS.filter(x => x !== 'hood').join('|')})(-[a-z]+)?\\.js$`);
  const views = all.filter(f => (/src\/(v2|v3|v4)\/(?!kairos|debris)|fighters\/(ragdoll|view|draw[a-z-]*)\.js/.test(f)) && !alien.test(f));
  const ctx = vm.createContext({ console: { log() {}, error: console.error, warn: (...a) => { throw new Error(a.join(' ')); } }, location: { search: '' },
    Particles: { spawn() {}, burst() {} }, PT: {}, Decals: new Proxy({}, { get: () => () => {} }) });
  const code = [...finalFiles('hood'), ...views].map(f => `// ---- ${f}\n${fs.readFileSync(path.join(root, f), 'utf8')}`).join('\n;\n');
  const K = vm.runInContext(`${code}\n;({ buildRoster, CHARS, createMatch, stepMatch, createAI, aiInput, makeFighterView, IN,
    V45: typeof FighterViewV45 !== 'undefined' ? FighterViewV45 : null, MOTION45: typeof MOTION45 !== 'undefined' ? MOTION45 : null })`, ctx, { filename: 'hood-view.js' });
  K.buildRoster();
  return K;
}
const fin = p => p && Number.isFinite(p[0]) && Number.isFinite(p[1]) && Math.abs(p[0]) < 6000 && Math.abs(p[1]) < 6000;
function finite(view, label) {
  for (const j of ['hip', 'neck', 'head', 'eF', 'hF', 'eB', 'hB', 'kF', 'fF', 'kB', 'fB']) assert.ok(fin(view.S[j]), `${label}: ${j} = ${view.S[j]}`);
  const ex = view.extra;
  for (const r of [...ex.curls, ex.braid, ex.medal, ex.cat.tail, ...ex.vials]) if (r.ready) for (const q of r.pts) assert.ok(fin(q), `${label}: corda`);
  assert.ok(Number.isFinite(ex.cat.x), `${label}: Amora`);
  for (const cl of view.cloths || []) if (cl.ready) for (let i = 0; i < cl.x.length; i++) assert.ok(Number.isFinite(cl.x[i]) && Number.isFinite(cl.y[i]) && Math.abs(cl.x[i] - cl.ax) < 600 && Math.abs(cl.y[i] - cl.ay) < 600, `${label}: pano ${cl.cfg.chv}`);
}
// a capa em sino: cada segmento de cada coluna fica no cone do sino (sem bandeira na horizontal nem tábua para cima) e
// não estica; os cachos não passam na frente do rosto
const CAPE_BELL = 0.36, CAPE_DEV = 0.3, CAPE_DEV_SPIN = 1.15;
function shapes(view, F, label) {
  const cl = view.cloths.find(c => c.cfg.chv === 'cape'), S = view.S;
  if (cl && cl.ready) {
    const spin = F.st === 'dash' || F.st === 'backdash' || F.st === 'attack', f = Math.sign(S.face) || 1;
    for (let c = 0; c < cl.cols; c++) for (let r = 1; r < cl.rows; r++) {
      const i0 = cl.idx(c, r - 1), i1 = cl.idx(c, r), dx = cl.x[i1] - cl.x[i0], dy = cl.y[i1] - cl.y[i0];
      if (cl.y[i1] > -2.5 || cl.y[i0] > -2.5) continue; // no chão o pano deita
      const a0 = (c / (cl.cols - 1) - 0.5) * 2 * CAPE_BELL - f * 0.06, d = Math.abs(Math.atan2(dx, dy) - a0);
      assert.ok(d <= (spin ? CAPE_DEV_SPIN : CAPE_DEV) + 0.02, `${label}: capa coluna ${c} fileira ${r} fora do sino (${d.toFixed(2)})`);
      assert.ok(Math.hypot(dx, dy) <= cl.segH * (cl.k || 1) * 1.06 + 0.5, `${label}: capa esticada`);
    }
  }
  const ex = view.extra, h = S.R.hr;
  let ux = S.head[0] - S.neck[0], uy = S.head[1] - S.neck[1];
  const L = Math.hypot(ux, uy) || 1; ux /= L; uy /= L;
  const nx = -uy * (Math.sign(S.face) || 1), ny = ux * (Math.sign(S.face) || 1);
  ex.curls.forEach((r, i) => {
    if (!r.ready) return;
    for (let k = 1; k < r.n; k++) {
      const p = r.pts[k], a = ((p[0] - S.head[0]) * ux + (p[1] - S.head[1]) * uy) / h, b = ((p[0] - S.head[0]) * nx + (p[1] - S.head[1]) * ny) / h;
      if (a > -1.0) assert.ok(b <= 0.45, `${label}: cacho ${i} na frente do rosto (b ${b.toFixed(2)})`);
    }
  });
}
function draw(K, view, M) {
  const look = K.CHARS.hood.look, ctx = fakeCtx(), env = { M };
  look.drawBack(ctx, view.S, view, env); look.drawBody(ctx, view.S, view, env); look.drawFront(ctx, view.S, view, env);
  return ctx.calls.n;
}

test('vista 4.5: perfil registrado e esqueleto finito numa partida inteira contra a IA (ecos, cúpula, Herdeira); capa no sino e cachos fora do rosto', () => {
  const K = viewCtx();
  assert.ok(K.MOTION45 && K.MOTION45.hood, 'perfil em MOTION45');
  const M = K.createMatch({ p1: 'hood', p2: 'storm', seed: 9 });
  const vs = M.fighters.map((F, i) => K.makeFighterView(F, i));
  assert.ok(vs[0] instanceof K.V45, 'vista 4.5');
  const ai = [K.createAI(0, 'defensive', 19), K.createAI(1, 'aggressive', 23)];
  let f = 0, drew = 0;
  while (M.phase !== 'matchEnd' && f < 60 * 60 * 6) {
    K.stepMatch(M, [K.aiInput(ai[0], M), K.aiInput(ai[1], M)]);
    for (const e of M.events) {
      if (e.type === 'hit') vs[e.target].impulse(e, e.dmg);
      if (e.type === 'block' && vs[e.slot].onBlock) vs[e.slot].onBlock(e);
    }
    // um trecho da luta na Herdeira, com a capa subindo e o halo
    if (f === 900) M.fighters[0].chvHeir = 300;
    for (let i = 0; i < 2; i++) vs[i].step(M.fighters[i], M.hitstop > 0);
    if (f % 2 === 0) finite(vs[0], `quadro ${f} (${M.fighters[0].st} ${M.fighters[0].mv})`);
    if (f % 2 === 0 && M.hitstop === 0) shapes(vs[0], M.fighters[0], `quadro ${f} (${M.fighters[0].st} ${M.fighters[0].mv})`);
    if (f % 30 === 0) drew += draw(K, vs[0], M);
    f++;
  }
  assert.equal(M.phase, 'matchEnd');
  assert.equal(vs[0].extra.clothResets, 0, 'a rede de segurança do pano não precisou agir');
  assert.ok(drew > 1000, 'o desenho rodou');
});

test('desenho: o boneco da seleção (sem luta, sem F.ib) e o HUD desenham sem erro', () => {
  const K = viewCtx();
  const M = K.createMatch({ p1: 'hood', p2: 'storm', seed: 2 });
  const F = M.fighters[0], v = K.makeFighterView(F, 0);
  delete F.ib;
  for (let i = 0; i < 40; i++) v.step(F, false);
  assert.ok(draw(K, v, null) > 100);
  const look = K.CHARS.hood.look;
  F.chvFrag = 3; F.chvLost = 1; F.chvHeir = 0;
  look.hudDraw(fakeCtx(), M, F, { K: 1, side: 0, x: 0, y: 0, w: 300, h: 20 });
  assert.match(look.hudLabel(M, F).text, /LEMBRANÇAS 3\/5/);
  F.chvHeir = 10; assert.equal(look.hudLabel(M, F).text, 'HERDEIRA DO ECLIPSE');
  // nenhuma leitura de entrada no desenho sem o F.ib na mesma linha
  for (const file of fs.readdirSync(path.join(root, 'src/fighters')).filter(f => /^draw-hood/.test(f))) {
    fs.readFileSync(path.join(root, 'src/fighters', file), 'utf8').split('\n').forEach((line, i) => {
      assert.ok(!/\b(held|pressed|inAt|relDir|relDirAt|pressCount)\(/.test(line) || /\bF\.ib\b/.test(line), `${file}:${i + 1}`);
    });
  }
});
