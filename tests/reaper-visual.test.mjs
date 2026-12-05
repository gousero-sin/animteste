// Testes do Ceifador de Sangue (porte 4.5), segunda parte: a vista 4.5 e o desenho (canvas de mentira; Puppet sem
// partida) — perfil registrado, esqueleto, cordas, gotas e pano finitos numa partida inteira; o palmo de flutuação
// (ponta do pé a 6 u ou mais do piso andando, pé de apoio no chão nos quadros ativos); o desenho da lâmina contra a
// caixa (±4 u nos cortes horizontais; nos que sobem ou descem, a lâmina de sangue avança o alcance em x); as gotas somem
// antes do piso; HUD e rótulos. A mecânica está em tests/reaper.test.mjs.
// Rodar: node --test tests/reaper-visual.test.mjs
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
  const alien = new RegExp(`fighters/draw-(${PORTE_IDS.filter(x => x !== 'reaper').join('|')})(-[a-z]+)?\\.js$`);
  const views = all.filter(f => (/src\/(v2|v3|v4)\/(?!kairos|debris)|fighters\/(ragdoll|view|draw[a-z-]*)\.js/.test(f)) && !alien.test(f));
  const ctx = vm.createContext({ console: { log() {}, error: console.error, warn: (...a) => { throw new Error('aviso: ' + a.join(' ')); } }, location: { search: '' },
    Particles: { spawn() {}, burst() {} }, PT: {}, Decals: new Proxy({}, { get: () => () => {} }) });
  const code = [...porteFiles('reaper'), ...views].map(f => `// ---- ${f}\n${read(f)}`).join('\n;\n');
  const K = vm.runInContext(`${code}\n;({ buildRoster, CHARS, createMatch, stepMatch, createAI, aiInput, makeFighterView, sampleSkel, startMove, NP, PX, IN, drawFighter, drawShadow, cefLaminaGeo,
    V45: typeof FighterViewV45 !== 'undefined' ? FighterViewV45 : null, MOTION45: typeof MOTION45 !== 'undefined' ? MOTION45 : null })`, ctx, { filename: 'reaper-view.js' });
  K.buildRoster();
  return K;
}
function mockCanvas2D() {
  const check = (...nums) => { for (const v of nums) assert.ok(Number.isFinite(v), `canvas recebeu valor não finito: ${v}`); };
  const grad = () => ({ addColorStop(o) { check(o); } });
  return {
    fillStyle: '#000', strokeStyle: '#000', lineWidth: 1, globalAlpha: 1, lineCap: 'butt', lineJoin: 'miter', globalCompositeOperation: 'source-over', font: '12px sans-serif', textAlign: 'left', textBaseline: 'alphabetic',
    save() {}, restore() {}, beginPath() {}, closePath() {}, clip() {}, fill() {}, stroke() {},
    moveTo(x, y) { check(x, y); }, lineTo(x, y) { check(x, y); },
    quadraticCurveTo(a, b, c, d) { check(a, b, c, d); }, bezierCurveTo(a, b, c, d, e, f) { check(a, b, c, d, e, f); },
    arc(x, y, r, a0, a1) { check(x, y, r, a0, a1); assert.ok(r >= 0); },
    ellipse(x, y, rx, ry, rot, a0, a1) { check(x, y, rx, ry, rot, a0, a1); assert.ok(rx >= 0 && ry >= 0); },
    rect(x, y, w, h) { check(x, y, w, h); }, fillRect(x, y, w, h) { check(x, y, w, h); }, strokeRect(x, y, w, h) { check(x, y, w, h); },
    translate(x, y) { check(x, y); }, rotate(a) { check(a); }, scale(x, y) { check(x, y); }, transform() {}, setTransform() {},
    createLinearGradient(a, b, c, d) { check(a, b, c, d); return grad(); }, createRadialGradient(a, b, c, d, e, f) { check(a, b, c, d, e, f); return grad(); },
    getTransform() { return { a: 1, b: 0, c: 0, d: 1, e: 640, f: 520 }; }, canvas: { width: 1280, height: 720 },
    fillText(t, x, y) { check(x, y); }, strokeText(t, x, y) { check(x, y); }, measureText() { return { width: 40 }; },
  };
}
function finito(view, label) {
  for (const j of ['hip', 'neck', 'head', 'eF', 'hF', 'eB', 'hB', 'kF', 'fF', 'kB', 'fB']) {
    const p = view.S[j];
    assert.ok(p && Number.isFinite(p[0]) && Number.isFinite(p[1]) && Math.abs(p[0]) < 6000 && Math.abs(p[1]) < 6000, `${label}: ${j} = ${p}`);
  }
  const ex = view.extra;
  assert.ok(ex && ex.cef && Number.isFinite(ex.g) && Number.isFinite(ex.mola.x[0]) && Math.abs(ex.mola.x[0]) <= 0.61, `${label}: aparelho`);
  for (const r of [ex.capuz, ex.pedra, ...ex.atad, ...ex.espigas, ...ex.fios]) if (r.ready) for (const q of r.pts) assert.ok(Number.isFinite(q[0]) && Number.isFinite(q[1]), `${label}: corda`);
  for (const g of ex.gotas) assert.ok(g.y < -12 && Number.isFinite(g.x), `${label}: gota abaixo de 12 do piso`);
  for (const cl of view.cloths || []) if (cl.ready) for (let i = 0; i < cl.x.length; i++) assert.ok(Number.isFinite(cl.x[i]) && Number.isFinite(cl.y[i]), `${label}: pano ${cl.cfg.cef}`);
  assert.equal(ex.clothResets, 0, `${label}: o pano disparou`);
}
const K = viewCtx();
const C = K.CHARS.reaper;

test('vista 4.5: perfil registrado; o Puppet (sem partida) desenha boiando; partida inteira com esqueleto, cordas, gotas e pano finitos', () => {
  assert.ok(K.MOTION45 && K.MOTION45.reaper, 'perfil em MOTION45');
  const ctx2d = mockCanvas2D();
  const puppetF = { char: 'reaper', slot: 0, x: 0, y: 0, vx: 0, vy: 0, face: 1, st: 'idle', anim: 'idle', af: 0, aseq: 0, armorT: 0 };
  const pView = K.makeFighterView(puppetF, 0);
  assert.ok(pView instanceof K.V45, 'vista 4.5');
  for (let i = 0; i < 600; i++) {
    pView.step(puppetF, false);
    if (i % 5 === 0) { K.drawShadow(ctx2d, pView.S); K.drawFighter(ctx2d, pView, pView.S, { time: i / 60, frame: i, alpha: 1, M: null }); }
  }
  finito(pView, 'Puppet');
  assert.ok(pView.cefM.boia > 8.5 && pView.cefM.boia <= 10, 'o Puppet boia um palmo');
  assert.equal(C.look.hudLabel(null, puppetF), null);

  const M = K.createMatch({ p1: 'reaper', p2: 'koi', seed: 9 });
  const vs = M.fighters.map((F, i) => K.makeFighterView(F, i));
  const ai = [K.createAI(0, 'aggressive', 19), K.createAI(1, 'chaotic', 23)];
  let f = 0;
  while (M.phase !== 'matchEnd' && f < 60 * 60 * 4) {
    K.stepMatch(M, [K.aiInput(ai[0], M), K.aiInput(ai[1], M)]);
    if (f % 240 === 0 && M.phase === 'fight') M.fighters[0].cefGume = Math.min(120, M.fighters[0].cefGume + 40);
    vs.forEach((v, i) => v.step(M.fighters[i], M.hitstop > 0));
    if (f % 4 === 0) {
      K.drawFighter(ctx2d, vs[0], vs[0].S, { time: f / 60, frame: f, alpha: 1, M });
      C.look.hudDraw(ctx2d, M, M.fighters[0], { x: 40, y: 640, w: 400, h: 16, K: 1, side: 0 });
      C.look.hudDraw(ctx2d, M, M.fighters[0], { x: 840, y: 640, w: 400, h: 16, K: 1, side: 1 });
      assert.ok(C.look.hudLabel(M, M.fighters[0]).text.length > 0);
    }
    finito(vs[0], `quadro ${f}`);
    f++;
  }
});

test('flutuação: andando, a ponta do pé fica a 6 u ou mais do piso; nos quadros ativos de golpe de chão, o pé de apoio está no chão', () => {
  const M = K.createMatch({ p1: 'reaper', p2: 'tide', seed: 2, skipIntro: true });
  const [A, B] = M.fighters; A.x = -300; B.x = 500;
  const v = K.makeFighterView(A, 0);
  for (let i = 0; i < 40; i++) { K.stepMatch(M, [0, 0]); v.step(A, false); }
  let min = 99;
  for (let i = 0; i < 120; i++) { K.stepMatch(M, [K.IN.RIGHT, 0]); v.step(A, false); if (A.st === 'walk') min = Math.min(min, -Math.max(v.S.fF[1], v.S.fB[1])); }
  assert.ok(min >= 6, `a ponta do pé andando fica a ${min.toFixed(1)} do piso`);
  for (const id of ['L1', 'H', 'HF', 'K', 'SN', 'SB', 'HD']) {
    const M2 = K.createMatch({ p1: 'reaper', p2: 'tide', seed: 2, skipIntro: true });
    const [A2, B2] = M2.fighters; A2.x = -400; B2.x = 400;
    const v2 = K.makeFighterView(A2, 0);
    for (let i = 0; i < 30; i++) { K.stepMatch(M2, [0, 0]); v2.step(A2, false); }
    K.startMove(M2, A2, id, 0);
    const mv = C.moves[id];
    for (let i = 0; i < mv.total; i++) {
      K.stepMatch(M2, [0, 0]); v2.step(A2, false);
      if (A2.st === 'attack' && A2.mf >= mv.s && A2.mf < mv.s + mv.a) {
        assert.equal(v2.cefM.boia, 0, `${id}: ele pisa para cortar`);
        assert.ok(Math.max(v2.S.fF[1], v2.S.fB[1]) > -3, `${id} q${A2.mf}: pé de apoio no chão (${Math.max(v2.S.fF[1], v2.S.fB[1]).toFixed(1)})`);
      }
    }
  }
});

test('desenho contra caixa: nos cortes horizontais a ponta desenhada termina onde a caixa termina (±4 u, seco e molhado); nos que sobem ou descem, o sangue avança o alcance em x', () => {
  // todo corte de lâmina que termina na junta da lâmina e, no quadro ativo, aponta até 35° da frente (inclusive combos)
  const horizontais = new Set();
  for (const id in C.moves) {
    const mv = C.moves[id], A = C.anims['mv.' + id];
    for (const h of mv.hits) {
      if (!h.cefLam || !h.seg || h.seg[h.seg.length - 1] !== 'blade') continue;
      for (let k = 0; k < h.n; k++) {
        const S = K.sampleSkel(C, A, h.f + k);
        if (!S.tip) continue;
        // a direção da lâmina (perpendicular ao cabo, com a torção), a mesma do motor e do desenho
        const G = K.cefLaminaGeo(S, 0, 0, true), L = Math.hypot(S.tip[0] - S.butt[0], S.tip[1] - S.butt[1]) || 1;
        const nx = -(S.tip[1] - S.butt[1]) / L * G.f * G.tw, ny = (S.tip[0] - S.butt[0]) / L * G.f * G.tw;
        if (nx * G.f > 0 && Math.abs(Math.atan2(ny, nx * G.f)) <= 35 * Math.PI / 180 && Math.abs(G.tw) > 0.15) horizontais.add(id + ':' + h.idx + ':' + k);
      }
    }
  }
  for (const id of ['L1', 'LF', 'HF', 'SN', 'SB']) assert.ok([...horizontais].some(x => x.startsWith(id + ':')), `${id} conta como corte horizontal`);
  for (const chave of horizontais) {
    const [id, hi, kk] = chave.split(':'), mv = C.moves[id], A = C.anims['mv.' + id], h = mv.hits[Number(hi)], k = Number(kk);
    {
      const S = K.sampleSkel(C, A, h.f + k);
      for (const g of [0, 40, 120]) {
        const ext = Math.round(0.5 * g), G = K.cefLaminaGeo(S, ext, 0, true);
        let x = -1e9;
        for (const p of G.lombo.concat(G.fio, G.sangue ? G.sangue.todos : [])) x = Math.max(x, p[0]);
        const caixa = Math.max(...h.boxes[k].map(b => b[0] + b[2])) + ext;
        assert.ok(Math.abs(x - caixa) <= 4, `${id} q${h.f + k} Gume ${g}: desenho ${x.toFixed(1)} × caixa ${caixa.toFixed(1)}`);
      }
    }
  }
  for (const id of ['HU', 'HD', 'JH', 'SU']) {
    const mv = C.moves[id], A = C.anims['mv.' + id];
    for (const h of mv.hits) for (let k = 0; k < h.n; k++) {
      const S = K.sampleSkel(C, A, h.f + k);
      for (const g of [40, 120]) {
        const ext = Math.round(0.5 * g), G = K.cefLaminaGeo(S, ext, 0, true);
        if (!G.sangue) continue;
        assert.ok(Math.abs((G.sangue.ponta[0] - G.ponta[0]) * G.f - ext) <= 4, `${id} q${h.f + k}: o sangue avança ${ext} em x`);
      }
    }
  }
});

test('a lâmina de sangue: comprimento em x igual ao alcance (0 a 60); nada com o gume seco; a lâmina fica de fio na torção', () => {
  const S = K.sampleSkel(C, C.anims['mv.L1'], C.moves.L1.s);
  assert.equal(K.cefLaminaGeo(S, 0, 0, true).sangue, null);
  for (const ext of [10, 20, 40, 60]) { const G = K.cefLaminaGeo(S, ext, 0, true); assert.ok(Math.abs(G.sangue.ponta[0] - G.ponta[0] - ext) < 0.01); }
  const P = Float32Array.from(S.P); P[K.PX.aux] = 0.5;
  assert.equal(K.cefLaminaGeo(Object.assign({}, S, { P }), 60, 0, true).sangue, null, 'de fio: sem sangue desenhado');
});

test('a atadura da frente só fica rubra quando ele paga (recusada, o Punho Cerrado não abre a veia)', () => {
  for (const [hp, rubra] of [[900, true], [150, false]]) {
    const M = K.createMatch({ p1: 'reaper', p2: 'tide', seed: 2, skipIntro: true });
    const [A, B] = M.fighters; A.x = -300; B.x = 300; A.hp = hp;
    const v = K.makeFighterView(A, 0);
    for (let i = 0; i < 10; i++) { K.stepMatch(M, [0, 0]); v.step(A, false); }
    K.startMove(M, A, 'SD', 0);
    for (let i = 0; i < 12; i++) { K.stepMatch(M, [0, 0]); v.step(A, false); }
    assert.equal(v.extra.veia > 0.5, rubra, `vida ${hp}`);
  }
});
