// The Ocean Dawn · Espelho, Relógio da Alvorada e Molhado: carregam sem DOM, desenham em contexto falso, respeitam
// os tetos, congelam no hitstop, voltam ao repouso e ficam fora da simulação (docs/plano-ocean-dawn.md §3.4).
import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { simFiles } from './harness.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SCENE = ['src/scene/espelho.js', 'src/scene/alvorada.js', 'src/scene/molhado.js'];
const FILES = ['src/engine/math.js', 'src/scene/biombo.js', 'src/v4/phys.js', ...SCENE];
const API = '\n;({ Espelho, Alvorada, Molhado, Biombo, DT, rng, ROUND_TIME: 99 * 60 })';
const load = () => vm.runInContext(FILES.map(f => fs.readFileSync(path.join(root, f), 'utf8')).join('\n;\n') + API, vm.createContext({ console, Math }), { filename: 'espelho-bundle.js' });
const S = load();
const { Espelho, Alvorada, Molhado, DT } = S;

// contexto 2D falso que anota cada ponto desenhado (moveTo, lineTo, ellipse, arc, fillRect, quadraticCurveTo)
function fakeCtx(points = []) {
  const grad = { addColorStop() {} };
  const note = (x, y) => points.push([x, y]);
  const rec = {
    moveTo: note, lineTo: note, quadraticCurveTo: (cx, cy, x, y) => note(x, y),
    ellipse: (x, y, rx, ry) => { note(x, y - ry); note(x, y + ry); }, arc: (x, y, r) => { note(x, y - r); note(x, y + r); },
    fillRect: (x, y, w, h) => { note(x, y); note(x + w, y + h); }, rect: (x, y, w, h) => { note(x, y); note(x + w, y + h); },
  };
  return new Proxy({}, {
    get(t, k) {
      if (k in t) return t[k];
      if (k in rec) return rec[k];
      return (...a) => (String(k).startsWith('create') ? grad : undefined);
    },
    set(t, k, v) { t[k] = v; return true; },
  });
}
const V = { x: 0, y: 0, w: 1920, h: 1080 };
const cam = (o = {}) => Object.assign({ x: 0, y: -280, s: 1.17, ox: 0, oy: 0, rot: 0 }, o);

// esqueleto de pé em x (y = 0 é o chão): o suficiente para reflexo, menisco e brilho
function skel(x, face = 1, lift = 0) {
  const j = (dx, dy) => [x + dx * face, dy - lift];
  return {
    R: { s: 1, lw: 14, tw: 18, hr: 20 }, face,
    hip: j(0, -96), neck: j(4, -152), sh: j(4, -146), head: j(6, -178), eF: j(26, -122), hF: j(44, -134), eB: j(-18, -120), hB: j(-10, -100),
    kF: j(14, -48), fF: j(20, 0), kB: j(-12, -48), fB: j(-22, 0),
  };
}
function cloth(x) {
  const cols = 4, rows = 6, n = cols * rows, X = new Float32Array(n), Y = new Float32Array(n);
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) { X[r * cols + c] = x - 20 + c * 12; Y[r * cols + c] = -140 + r * 16; }
  return { ready: true, cols, rows, x: X, y: Y, px: Float32Array.from(X), py: Float32Array.from(Y) };
}
const makeG = (o = {}) => ({
  M: { hitstop: 0, fighters: [{ x: -200, y: 0 }, { x: 200, y: 0 }] },
  views: [{ S: skel(-200), cloths: [cloth(-200)] }, { S: skel(200, -1), cloths: [] }],
  frame: 0, time: 0, ...o,
});
const finite = (v, what) => assert.ok(Number.isFinite(v), `${what}: ${v}`);

test('nenhum dos três arquivos é carregado pela simulação', () => {
  const sim = simFiles();
  for (const f of SCENE) assert.ok(!sim.includes(f), `${f} fora da simulação`);
  const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
  const at = f => html.indexOf(`src="${f}"`);
  for (const f of SCENE) {
    assert.ok(at(f) > at('src/scene/biombo.js'), `${f} depois do Biombo`);
    assert.ok(at(f) < at('src/stages/abismo-world.js'), `${f} antes dos cenários`);
  }
});

test('Espelho: make segue a API da §3.1 e respeita o teto de células', () => {
  const a = Espelho.make({ x0: -1400, x1: 1400, cells: 96, y: 0, tension: 0.03, damp: 0.985 });
  for (const fn of ['splash', 'step', 'drawBack', 'drawFront', 'onEvent', 'reset', 'surfaceY', 'depth']) assert.equal(typeof a[fn], 'function', fn);
  assert.equal(a.n, 96);
  assert.equal(Espelho.make({ cells: 400 }).n, 96, 'nunca mais de 96 células');
  a.level = 0.4;
  assert.ok(Math.abs(a.surfaceY(0) - (0 - a.deep * 0.4)) < 1e-6, 'linha d\'água no repouso');
  a.level = 0;
  assert.equal(a.surfaceY(0), 0, 'sem água a linha é o chão');
});

test('Espelho: 3600 passos com respingos de semente fixa ficam finitos e dentro dos tetos', () => {
  const a = Espelho.make({ level: 0.6 }), G = makeG(), rr = S.rng(91);
  for (let i = 0; i < 3600; i++) {
    if (rr() < 0.08) a.splash((rr() - 0.5) * 2600, rr() * 1.4, { slot: rr() < 0.5 ? 0 : 1, dir: rr() < 0.5 ? -1 : 1 });
    if (rr() < 0.02) a.onEvent({ type: ['land', 'knockdown', 'koLand', 'dash', 'jump', 'brake'][(rr() * 6) | 0], x: (rr() - 0.5) * 1800, v: rr() * 2400, slot: 0, dir: 1, face: 1 }, G);
    G.views[0].S = skel(-200 + Math.sin(i * 0.05) * 300, 1, Math.max(0, Math.sin(i * 0.3)) * 30);
    a.step(DT, G);
    const c = a.count();
    assert.ok(c.drops <= Espelho.MAX.drops && c.foam <= Espelho.MAX.foam && c.rings <= Espelho.MAX.rings && c.crowns <= Espelho.MAX.crowns, JSON.stringify(c));
  }
  for (let i = 0; i < a.n; i++) { finite(a.h[i], 'h'); finite(a.v[i], 'v'); assert.ok(Math.abs(a.h[i]) <= 14 + 1e-6); }
  for (let i = 0; i < a.nd; i++) { finite(a.drops[i].x, 'gota x'); finite(a.drops[i].y, 'gota y'); }
  assert.ok(a.splashes > 100, `respingos: ${a.splashes}`);
});

test('Espelho: a superfície volta ao repouso e as gotas, a espuma e os anéis somem', () => {
  const a = Espelho.make({ level: 0.5 }), G = makeG({ views: [] });
  for (let i = 0; i < 12; i++) a.splash(-600 + i * 100, 1);
  a.step(DT, G);
  assert.ok(a.energy() > 1, 'mexeu');
  for (let i = 0; i < 600; i++) a.step(DT, G);
  assert.ok(Math.max(...Array.from(a.h, Math.abs)) < 0.25, 'em 10 s a onda já não aparece');
  for (let i = 0; i < 1200; i++) a.step(DT, G);
  assert.ok(a.energy() < 1e-5, `energia: ${a.energy()}`);
  assert.equal(JSON.stringify(a.count()), '{"drops":0,"foam":0,"rings":0,"crowns":0}');
});

test('Espelho: hitstop congela tudo; o passo seguinte volta a andar', () => {
  const a = Espelho.make({ level: 0.5 }), G = makeG();
  a.step(DT, G);
  a.splash(0, 1);
  a.step(DT, G);
  const snap = () => JSON.stringify([Array.from(a.h), a.count(), a.drops.slice(0, a.nd).map(p => [p.x, p.y])]);
  const before = snap();
  const frozen = makeG({ M: Object.freeze({ hitstop: 4, fighters: [] }), views: G.views });
  frozen.M = G.M; G.M.hitstop = 4;
  for (let i = 0; i < 10; i++) a.step(DT, G);
  assert.equal(snap(), before);
  G.M.hitstop = 0;
  a.step(DT, G);
  assert.notEqual(snap(), before);
});

test('Espelho: respingo só onde há água; força maior, mais gotas; o cenário recebe o aviso', () => {
  const got = [];
  const a = Espelho.make({ level: 0.5, depthAt: (x, L) => (x < 0 ? L : 0), onSplash: (x, f, kind) => got.push([x, f, kind]) });
  assert.equal(a.splash(300, 1), 0, 'chão seco');
  assert.ok(a.splash(-300, 0.1) > 0);
  const small = a.count().drops;
  a.reset();
  a.splash(-300, 1);
  assert.ok(a.count().drops > small * 2, 'corpo jogado espirra mais que passo');
  assert.ok(got.length === 2 && got[1][2] === 'splash');
  assert.equal(a.onEvent({ type: 'koLand', x: -200, v: 1600, slot: 1 }), 1, 'KO na água: força 1');
  assert.equal(a.onEvent({ type: 'hit', x: -200 }), 0, 'golpe não respinga');
});

test('Espelho: fundura por posição (como a Maré) — a linha desenhada segue d(x)', () => {
  const tide = (L, x) => Math.min(1, Math.max(0, 1.3 * L - 0.45 * (1 - Math.abs(x) / 1000)));
  const a = Espelho.make({ level: 0.3, depthAt: (x, L) => tide(L, x) });
  for (const x of [-900, -500, 0, 500, 900]) assert.ok(Math.abs(a.surfaceY(x) - (0 - a.deep * tide(0.3, x))) < 1e-6, `x ${x}`);
  assert.equal(a.depth(0), 0, 'banco de areia do centro seco aos 0,3');
  assert.ok(a.depth(900) > 0.3, 'pontas já cheias');
});

test('Espelho: pés na água fazem passo, esteira e respingo; teletransporte não', () => {
  const a = Espelho.make({ level: 0.15 }), G = makeG();
  a.step(DT, G);
  const n0 = a.splashes;
  G.views[0].S = skel(-200, 1, 20); a.step(DT, G);     // pé levantado acima da água rasa
  G.views[0].S = skel(-196, 1, 0); a.step(DT, G);      // desce: passo
  assert.ok(a.splashes > n0, 'passo respinga');
  const a2 = Espelho.make({ level: 0.9 }), G2 = makeG();
  a2.step(DT, G2);
  for (let i = 1; i < 30; i++) { G2.views[1].S = skel(200 - i * 7, -1); a2.step(DT, G2); }
  assert.ok(a2.count().drops > 0 && a2.count().foam > 0, 'esteira: borrifo e espuma');
  const a3 = Espelho.make({ level: 0.15 }), G3 = makeG();
  a3.step(DT, G3);
  G3.views[0].S = skel(-200, 1, 20); a3.step(DT, G3);
  G3.views[0].S = skel(600, 1, 0); a3.step(DT, G3);
  assert.equal(a3.splashes, 0, 'mudou de lugar de uma vez: nada');
});

test('Espelho: desenho no contexto falso; a frente nunca passa do joelho', () => {
  const a = Espelho.make({ level: 1, film: 0.5 }), G = makeG();
  a.k = 0.3; a.light = Alvorada.tint(0.3); a.sunX = 200; a.glint = 0.8;
  for (let i = 0; i < 60; i++) { if (i % 6 === 0) a.splash(-100 + i * 5, 1.2, { slot: 0 }); a.step(DT, G); }
  for (const c of [cam(), cam({ x: -900, s: 0.8 }), cam({ x: 700, s: 2.2 })]) {
    a.drawBack(fakeCtx(), c, V, 1);
    const pts = [];
    a.drawFront(fakeCtx(pts), c, V, 1);
    assert.ok(pts.length > 20, 'desenhou');
    for (const [x, y] of pts) { finite(x, 'x'); finite(y, 'y'); assert.ok(y >= -Espelho.KNEE - 1e-6, `ponto acima do joelho: ${y}`); }
  }
  a.level = 0; a.film = 0;
  const none = [];
  a.drawFront(fakeCtx(none), cam(), V, 1);
  assert.equal(none.length, 0, 'sem água e sem chão molhado: nada');
});

test('Espelho: mesma sequência, mesmo estado; sem Math.random', () => {
  const play = () => {
    const a = Espelho.make({ level: 0.7 }), G = makeG();
    for (let i = 0; i < 200; i++) { if (i % 17 === 0) a.splash(i * 9 - 800, 0.8, { slot: 1 }); a.step(DT, G); }
    return JSON.stringify([Array.from(a.h), a.drops.slice(0, a.nd).map(p => [p.x, p.y])]);
  };
  const real = Math.random; let n = 0;
  Math.random = () => { n++; return real(); };
  try { assert.equal(play(), play()); assert.equal(n, 0); } finally { Math.random = real; }
});

test('Alvorada.k nos cantos: começo e fim do round 1, round decisivo, treino', () => {
  const RT = S.ROUND_TIME, M = o => ({ M: Object.assign({ round: 1, timer: RT, wins: [0, 0], winsNeeded: 2, training: false }, o) });
  assert.equal(Alvorada.k(M()), 0, 'começo do round 1: noite');
  assert.ok(Math.abs(Alvorada.k(M({ timer: 0 })) - 0.33) < 1e-9, 'fim do round 1');
  assert.ok(Math.abs(Alvorada.k(M({ round: 2 })) - 0.34) < 1e-9, 'começo do round 2');
  assert.ok(Alvorada.k(M({ round: 2, wins: [1, 1] })) >= 0.66, 'decisivo nunca abaixo de 0,66');
  assert.ok(Alvorada.k(M({ round: 3, wins: [1, 1] })) >= 0.66);
  assert.equal(Alvorada.k(M({ round: 3, wins: [1, 1], timer: 0 })), 1, 'fim do decisivo: dia');
  assert.equal(Alvorada.k(M({ round: 5, timer: 0 })), 1, 'nunca passa de 1');
  assert.equal(Alvorada.k(M({ training: true, timer: 0, round: 3 })), 0.5, 'treino');
  assert.equal(Alvorada.k(null), 0.5, 'fora da luta');
  Alvorada.fixed = 0.9;
  assert.equal(Alvorada.k(M()), 0.9, 'forçado para capturas');
  Alvorada.fixed = null;
});

test('Alvorada: smooth anda sem saltar e é o mesmo no mesmo quadro', () => {
  const RT = S.ROUND_TIME, M = { round: 1, timer: RT * 0.2, wins: [0, 0], winsNeeded: 2 }, G = { M, frame: 0 };
  const k0 = Alvorada.smooth(G);
  assert.equal(k0, Alvorada.k(G), 'partida nova: direto');
  M.round = 2; M.timer = RT;
  G.frame = 1;
  const k1 = Alvorada.smooth(G);
  assert.ok(k1 > k0 && k1 - k0 < 0.01, 'virada de round: devagar');
  assert.equal(Alvorada.smooth(G), k1, 'idempotente no quadro');
  for (let f = 2; f < 200; f++) { G.frame = f; Alvorada.smooth(G); }
  assert.equal(Alvorada.smooth(G), Alvorada.k(G), 'alcança');
});

test('Alvorada: pesos, folhas, cor, sol e desenho', () => {
  for (const k of [0, 0.2, 0.5, 0.7, 1]) { const w = Alvorada.weights(k); assert.ok(Math.abs(w[0] + w[1] + w[2] - 1) < 1e-9); }
  const W = k => JSON.stringify(Alvorada.weights(k));
  assert.equal(W(0), '[1,0,0]');
  assert.equal(W(0.5), '[0,1,0]');
  assert.equal(W(1), '[0,0,1]');
  const calls = [];
  const folhas = [0, 1, 2].map(i => a => calls.push([i, a]));
  Alvorada.blend(null, folhas, 0.25);
  assert.equal(JSON.stringify(calls), '[[0,1],[1,0.5]]', 'noite inteira e a aurora por cima pela metade');
  calls.length = 0; Alvorada.blend(null, folhas, 1);
  assert.equal(JSON.stringify(calls), '[[2,1]]', 'dia: só a folha do dia');
  const night = Alvorada.tint(0), dawn = Alvorada.tint(0.5), day = Alvorada.tint(1);
  assert.ok(night[2] > night[0], 'noite azul');
  assert.ok(dawn[0] > dawn[2] + 80, 'aurora laranja');
  assert.ok(day[0] > 240 && day[1] > 230, 'dia claro');
  assert.ok(Alvorada.sun(0) < 0 && Math.abs(Alvorada.sun(0.42)) < 1e-9 && Alvorada.sun(1) === 1, 'sol: abaixo, no horizonte, no alto');
  const ctx = fakeCtx();
  for (const k of [0, 0.5, 1]) {
    Alvorada.sky(ctx, V, k, { time: 3 });
    Alvorada.horizon(ctx, V, 600, k);
    Alvorada.drawSun(ctx, 0, -400, 60, k);
    Alvorada.drawMoon(ctx, 300, -700, 30, k);
    Alvorada.blend(ctx, { cam: cam(), V, p: 0.2, key: 'teste', box: [0, 0, 100, 100], paint: [() => {}, () => {}, () => {}] }, k);
  }
});

test('Molhado: seca em 6 s, pinga do pano e do corpo, congela no hitstop', () => {
  Molhado.reset();
  const G = makeG();
  Molhado.wet(0, 1); Molhado.wet(1, 1);
  Molhado.wet(0, 0.3);
  assert.equal(Molhado.level(0), 1, 'molhar menos não seca');
  const hem0 = G.views[0].cloths[0].py[23];
  for (let i = 0; i < 30; i++) Molhado.step(DT, G);
  assert.ok(Molhado.nd > 0, 'pinga');
  assert.ok(G.views[0].cloths[0].py[23] < hem0, 'sopro para baixo na barra (py menor = velocidade para baixo)');
  const before = [Molhado.level(0), Molhado.nd];
  G.M.hitstop = 5;
  for (let i = 0; i < 20; i++) Molhado.step(DT, G);
  assert.equal(JSON.stringify([Molhado.level(0), Molhado.nd]), JSON.stringify(before), 'hitstop congela');
  G.M.hitstop = 0;
  for (let i = 30; i < 359; i++) Molhado.step(DT, G);
  assert.ok(Molhado.level(0) > 0 && Molhado.level(1) > 0, 'ainda úmido antes dos 6 s');
  Molhado.step(DT, G); Molhado.step(DT, G);
  assert.equal(Molhado.level(0), 0, 'seco aos 6 s');
  assert.equal(Molhado.level(1), 0, 'o lutador sem pano também');
  for (let i = 0; i < 240; i++) Molhado.step(DT, G);
  assert.equal(Molhado.nd, 0, 'as gotas acabam');
});

test('Molhado: vista sem pano, sem esqueleto ou sem nada não quebra; desenho finito; teto de gotas', () => {
  Molhado.reset();
  const G = makeG({ views: [{ S: skel(0) }, {}] });
  Molhado.wet(0, 1); Molhado.wet(1, 1);
  const pts = [];
  for (let i = 0; i < 200; i++) { Molhado.step(DT, G); Molhado.draw(fakeCtx(pts)); assert.ok(Molhado.nd <= Molhado.MAX); }
  for (const [x, y] of pts) { finite(x, 'x'); finite(y, 'y'); }
  Molhado.step(DT, { M: { hitstop: 0 } });
  Molhado.step(DT, null);
  Molhado.wet(7, 1);
  const a = Espelho.make({ level: 0.6 });
  Molhado.surface = a;
  Molhado.reset(); Molhado.wet(0, 1);
  const G2 = makeG();
  for (let i = 0; i < 120; i++) { Molhado.step(DT, G2); a.step(DT, G2); }
  assert.ok(a.energy() > 0, 'gotas fazem ondinha no Espelho');
  Molhado.surface = null;
});

test('Espelho + Molhado: respingo forte com slot molha o lutador', () => {
  Molhado.reset();
  const a = Espelho.make({ level: 0.6 });
  a.onEvent({ type: 'knockdown', x: 0, v: 1800, slot: 1 });
  assert.ok(Molhado.level(1) > 0.5);
  assert.equal(Molhado.level(0), 0);
  a.splash(0, 0.2, { slot: 0 });
  assert.equal(Molhado.level(0), 0, 'passo não encharca');
});

// ---------- correções da revisão (17/11/2026) ----------

test('Espelho: com a crista no teto (fundura 30 e 32, água cheia), anéis, espuma e onda de proa ficam abaixo do joelho', () => {
  let worst = 0;
  for (const deep of [30, 32]) {
    for (let seed = 1; seed <= 12; seed++) {
      const a = Espelho.make({ level: 1, deep, seed: 100 + seed }), G = makeG();
      a.step(DT, G);
      for (let i = 0; i < 160; i++) {
        if (i % 7 === 0) a.splash(-300 + ((i * 37 + seed * 53) % 600), 0.3 + ((i + seed) % 5) * 0.3, { slot: i % 2 });
        G.views[0].S = skel(-200 + i * 4.4, 1); G.views[1].S = skel(200 - i * 4.4, -1);
        a.step(DT, G);
        if (i % 4) continue;
        const pts = [];
        a.drawFront(fakeCtx(pts), cam(), V, i / 60);
        for (const [, y] of pts) worst = Math.min(worst, y);
      }
    }
  }
  assert.ok(worst >= -Espelho.KNEE - 1e-6, `ponto mais alto da frente: ${worst}`);
});

test('Espelho: andar na água funda abre onda de proa, esteira em V e borrifo visíveis', () => {
  const a = Espelho.make({ level: 0.9 }), G = makeG();
  a.step(DT, G);
  for (let i = 1; i <= 40; i++) { G.views[0].S = skel(-200 + i * 4.4, 1); a.step(DT, G); } // 264 por segundo
  assert.ok(a.trk.wake[0] > 0.5, `onda de proa: ${a.trk.wake[0]}`);
  assert.equal(a.trk.wake[1], 0, 'quem está parado não tem onda');
  const c = a.count();
  assert.ok(c.foam >= 10 && c.drops >= 6, `esteira: ${JSON.stringify(c)}`);
  assert.ok(a.foam.slice(0, a.nf).some(q => q.off > 1), 'um braço da esteira desce para a frente da tela');
  let hmax = 0;
  for (let i = 0; i < a.n; i++) hmax = Math.max(hmax, Math.abs(a.h[i]));
  assert.ok(hmax > 2, `a superfície mexe junto: ${hmax}`);
  const pts = [], x = -200 + 40 * 4.4;
  a.drawFront(fakeCtx(pts), cam(), V, 1);
  assert.ok(pts.some(([px, py]) => px > x && px < x + 60 && py < a.surfaceY(px) - 4), 'a onda sobe na frente da canela');
  for (let i = 0; i < 60; i++) a.step(DT, G);
  assert.equal(a.trk.wake[0], 0, 'parou: a onda morre');
});

test('Espelho: passo na água rasa tem coroinha, anel e gotas', () => {
  const a = Espelho.make({ level: 0.12 }), G = makeG();
  a.step(DT, G);
  G.views[0].S = skel(-200, 1, 18); a.step(DT, G);
  G.views[0].S = skel(-196, 1, 0); a.step(DT, G);
  const c = a.count();
  assert.ok(c.crowns >= 1 && c.rings >= 1 && c.drops >= 6, JSON.stringify(c));
});

test('Espelho: reflexo e espuma das canelas usam o esqueleto interpolado do render (v.skel(alpha))', () => {
  const a = Espelho.make({ level: 0.6 }), G = makeG();
  const Sprev = skel(-200), Snow = skel(-140);
  G.views[1] = { S: null }; // o reflexo reaproveita um só vetor: só este lutador, para conferir o dele
  G.views[0] = { S: Snow, Sprev, skel(t) { return t >= 1 ? Snow : { ...Snow, hip: [-200 + 60 * t, Snow.hip[1]], head: [-194 + 60 * t, Snow.head[1]], R: Snow.R }; } };
  a.step(DT, G);
  a.drawBack(fakeCtx(), cam(), V, 1, 0.5);
  assert.ok(Math.abs(a.sk[0].hip[0] - -170) < 1e-9, `meio do caminho: ${a.sk[0].hip[0]}`);
  assert.ok(Math.abs(a.mirror[ESPJ('hip')][0] - -170) < 4.5, `o reflexo do quadril acompanha: ${a.mirror[ESPJ('hip')]}`);
  a.drawBack(fakeCtx(), cam(), V, 2, 1);
  assert.equal(a.sk[0].hip[0], Snow.hip[0]);
  G.acc = 1000 / 120; // sem alpha passado: o mesmo do laço da luta (G.acc / STEP_MS)
  const b = Espelho.make({ level: 0.6 });
  b.step(DT, G);
  b.drawBack(fakeCtx(), cam(), V, 3);
  assert.equal(b.sk[0].hip[0], -200 + 60, 'sem STEP_MS no contexto (fora do jogo): alpha 1');
});
const ESPJ = j => ['hip', 'neck', 'sh', 'head', 'eF', 'hF', 'eB', 'hB', 'kF', 'fF', 'kB', 'fB', 'tip', 'butt'].indexOf(j);

test('Alvorada: o sol pinta no máximo 34 folhas de luz numa partida inteira', () => {
  const keys = new Set(), B = S.Biombo, glow = B.glow;
  B.glow = (ctx, x, y, r, rgb) => keys.add(rgb.map(v => v | 0).join(','));
  try { for (let i = 0; i <= 3000; i++) Alvorada.drawSun(fakeCtx(), 0, -300, 46, i / 3000, { rise: 300 }); } finally { B.glow = glow; }
  assert.ok(keys.size <= 34, `${keys.size} cores`);
  assert.ok(keys.size >= 12, 'mas a cor anda');
});

test('Alvorada: soltar o k forçado pula direto para o relógio da luta', () => {
  const RT = S.ROUND_TIME, M = { round: 3, timer: RT * 0.7, wins: [1, 1], winsNeeded: 2 }, G = { M, frame: 0 };
  Alvorada.fixed = 1;
  assert.equal(Alvorada.smooth(G), 1);
  Alvorada.fixed = null;
  G.frame = 2;
  assert.equal(Alvorada.smooth(G), Alvorada.k(G), 'solto: o k exato, não 0,995');
  M.round = 4; G.frame = 3;
  assert.ok(Alvorada.smooth(G) < Alvorada.k(G), 'depois volta a andar devagar');
});

test('Espelho: em cima do Espelho a água da Iara é desenhada no estilo do mar; sem ele, o desenho dela', () => {
  const pre = `
    var calls = 0;
    var FXD = { tdeSurface: { draw() { calls++; } } };
    var TDE_PX = 16;
    function tdeRuns(h) { return [[0, h.length - 1]]; }
    function tdeContour(h, a, b) { const p = []; for (let i = a; i <= b; i++) p.push([i * 40, -h[i] * 16]); return p; }
    var tdeCellX = i => i * 40;
  `;
  const ctx2 = vm.createContext({ console, Math });
  const T = vm.runInContext(pre + FILES.map(f => fs.readFileSync(path.join(root, f), 'utf8')).join('\n;\n') + '\n;({ Espelho, FXD, get calls() { return calls; } })', ctx2);
  const a = T.Espelho.make({ level: 0.5 }), G = makeG();
  a.step(DT, G);
  const F = { char: 'tide', tdeFloor: [0, 1, 2, 1, 0], tdeFlux: [0, 0.4, 0, 0, 0] };
  const env = time => ({ time, M: { fighters: [F, { x: 0, y: 0 }] } });
  a.drawBack(fakeCtx(), cam(), V, 5);
  const pts = [];
  T.FXD.tdeSurface.draw(fakeCtx(pts), { slot: 0 }, 0, env(5));
  T.FXD.tdeSurface.draw(fakeCtx(pts), { slot: 0, front: true }, 0, env(5));
  assert.equal(T.calls, 0, 'com Espelho neste quadro: o estilo do mar');
  assert.ok(pts.length > 8, 'desenhou');
  T.FXD.tdeSurface.draw(fakeCtx(), { slot: 0 }, 0, env(6));
  assert.equal(T.calls, 1, 'quadro sem Espelho: o desenho dela');
  const b = T.Espelho.make({ level: 0.5, tide: false });
  b.step(DT, G); b.drawBack(fakeCtx(), cam(), V, 7);
  T.FXD.tdeSurface.draw(fakeCtx(), { slot: 0 }, 0, env(7));
  assert.equal(T.calls, 2, 'tide: false desliga');
});
