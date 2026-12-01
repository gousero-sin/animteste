// Testes da Lança da Tempestade (porte 4.5), segunda parte: a vista 4.5 e o desenho (canvas de mentira; Puppet sem
// partida) — perfil registrado, esqueleto, cordas e pano finitos numa partida inteira, a lança solta do nocaute, a pose
// exata nos quadros ativos, a guarda baixa só da vista, o passo deslizado e a corrida (a ponta raspando o piso, sem a
// volta da lança depois da freada). A mecânica está em tests/storm.test.mjs.
// Rodar: node --test tests/storm-vista.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { porteFiles, PORTE_IDS } from './final-harness.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = f => fs.readFileSync(path.join(root, f), 'utf8');

// ---------- a vista 4.5 e o desenho (canvas de mentira; Puppet sem partida) ----------
function viewCtx() {
  const html = read('index.html');
  const all = [...html.matchAll(/<script src="([^"]+)"><\/script>/g)].map(m => m[1]);
  const alien = new RegExp(`fighters/draw-(${PORTE_IDS.filter(x => x !== 'storm').join('|')})(-[a-z]+)?\\.js$`);
  const views = all.filter(f => (/src\/(v2|v3|v4)\/(?!kairos|debris)|fighters\/(ragdoll|view|draw[a-z-]*)\.js/.test(f)) && !alien.test(f));
  const ctx = vm.createContext({ console: { log() {}, error: console.error, warn: (...a) => { throw new Error('aviso: ' + a.join(' ')); } }, location: { search: '' },
    Particles: { spawn() {}, burst() {} }, PT: {}, Decals: new Proxy({}, { get: () => () => {} }) });
  const code = [...porteFiles('storm'), ...views].map(f => `// ---- ${f}\n${read(f)}`).join('\n;\n');
  const K = vm.runInContext(`${code}\n;({ buildRoster, CHARS, createMatch, stepMatch, createAI, aiInput, makeFighterView, sampleAnim, startMove, NP, PX, IN, drawFighter, drawShadow, lncSet,
    V45: typeof FighterViewV45 !== 'undefined' ? FighterViewV45 : null, MOTION45: typeof MOTION45 !== 'undefined' ? MOTION45 : null })`, ctx, { filename: 'storm-view.js' });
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
  for (const j of ['butt', 'tip']) if (view.S[j]) assert.ok(Number.isFinite(view.S[j][0]) && Number.isFinite(view.S[j][1]), `${label}: ${j}`);
  const ex = view.extra;
  assert.ok(ex && ex.lnc && Number.isFinite(ex.bend) && Math.abs(ex.bend) <= 14 && Number.isFinite(ex.q) && Number.isFinite(ex.eri), `${label}: aparelho`);
  for (const r of ex.borla.concat([ex.fita])) if (r.ready) for (const q of r.pts) assert.ok(Number.isFinite(q[0]) && Number.isFinite(q[1]), `${label}: corda`);
  if (ex.solta) for (const p of [ex.solta.butt, ex.solta.tip]) assert.ok(Number.isFinite(p[0]) && Number.isFinite(p[1]), `${label}: lança solta`);
  for (const cl of view.cloths || []) if (cl.ready) for (let i = 0; i < cl.x.length; i++) assert.ok(Number.isFinite(cl.x[i]) && Number.isFinite(cl.y[i]) && Math.abs(cl.x[i] - cl.ax) < 700 && Math.abs(cl.y[i] - cl.ay) < 700, `${label}: pano ${cl.cfg.lnc}`);
  assert.equal(ex.clothResets, 0, `${label}: o pano disparou`);
}

test('vista 4.5: perfil registrado; o Puppet (sem partida) desenha com Carga 20; partida inteira com esqueleto, cordas e pano finitos', () => {
  const K = viewCtx();
  assert.ok(K.MOTION45 && K.MOTION45.storm, 'perfil em MOTION45');
  const ctx2d = mockCanvas2D();
  const puppetF = { char: 'storm', slot: 0, x: 0, y: 0, vx: 0, vy: 0, face: 1, st: 'idle', anim: 'idle', af: 0, aseq: 0, armorT: 0 };
  const pView = K.makeFighterView(puppetF, 0);
  assert.ok(pView instanceof K.V45, 'vista 4.5');
  for (let i = 0; i < 700; i++) {
    pView.step(puppetF, false);
    if (i % 5 === 0) { K.drawShadow(ctx2d, pView.S); K.drawFighter(ctx2d, pView, pView.S, { time: i / 60, frame: i, alpha: 1, M: null }); }
  }
  finite(pView, 'Puppet');
  assert.ok(Math.abs(pView.extra.q - 20) < 0.5 && pView.extra.eri < 0.05, 'Puppet: Carga 20, a borla pendendo');
  assert.equal(K.CHARS.storm.look.hudLabel(null, puppetF), null);

  const M = K.createMatch({ p1: 'storm', p2: 'koi', seed: 9 });
  const vs = M.fighters.map((F, i) => K.makeFighterView(F, i));
  const ai = [K.createAI(0, 'aggressive', 19), K.createAI(1, 'chaotic', 23)];
  let f = 0;
  const rotulos = new Set();
  while (M.phase !== 'matchEnd' && f < 60 * 60 * 6) {
    K.stepMatch(M, [K.aiInput(ai[0], M), K.aiInput(ai[1], M)]);
    for (const e of M.events) {
      if (e.type === 'hit') { vs[e.target].impulse(e, e.dmg); if (!e.proj && vs[e.slot].recoil) vs[e.slot].recoil(e); }
      if (e.type === 'block' && vs[e.slot].onBlock) vs[e.slot].onBlock(e);
      if (e.type === 'groundBounce' && vs[e.slot].onBounce) vs[e.slot].onBounce(e);
      if (e.type === 'wallBounce' && vs[e.slot].onSplat) vs[e.slot].onSplat(e);
      if (e.type === 'land' && e.slot === 0 && vs[0].extra.land) vs[0].extra.land(e.v || 600);
    }
    // metade da luta em Ponta Viva, para a crina em pé e os estalos andarem de verdade
    if (f === 500 || f === 1400) K.lncSet(M, M.fighters[0], 95, 'teste');
    for (let i = 0; i < 2; i++) vs[i].step(M.fighters[i], M.hitstop > 0);
    finite(vs[0], `quadro ${f} (${M.fighters[0].st} ${M.fighters[0].mv})`);
    if (f % 6 === 0) {
      K.drawFighter(ctx2d, vs[0], vs[0].S, { time: f / 60, frame: f, alpha: 1, M });
      K.CHARS.storm.look.hudDraw(ctx2d, M, M.fighters[0], { x: 20, y: 20, w: 300, h: 18, K: 1, side: 0 });
      K.CHARS.storm.look.hudDraw(ctx2d, M, M.fighters[0], { x: 900, y: 20, w: 300, h: 18, K: 1, side: 1 });
      const r = K.CHARS.storm.look.hudLabel(M, M.fighters[0]);
      if (M.phase === 'fight') { assert.ok(r && r.text, 'rótulo'); rotulos.add(r.text.replace(/\d+/, 'n')); }
    }
    f++;
  }
  assert.equal(M.phase, 'matchEnd');
  assert.ok(rotulos.has('PONTA VIVA') && (rotulos.has('PONTA FRIA') || rotulos.has('CARGA n')), [...rotulos].join(', '));
});

test('vista 4.5: nocaute — a lança escapa da mão e crava de pé ao lado dele (lança solta finita, no chão)', () => {
  const K = viewCtx();
  const M = K.createMatch({ p1: 'storm', p2: 'koi', seed: 3, skipIntro: true });
  const [A, B] = M.fighters; A.x = -60; B.x = 60;
  const view = K.makeFighterView(A, 0);
  for (let i = 0; i < 20; i++) { K.stepMatch(M, [0, 0]); view.step(A, M.hitstop > 0); }
  A.hp = 10;
  let solta = null;
  for (let i = 0; i < 160; i++) {
    K.stepMatch(M, [0, i === 0 ? K.IN.HEAVY : 0]);
    for (const e of M.events) if (e.type === 'hit' && e.target === 0) view.impulse(e, e.dmg);
    view.step(A, M.hitstop > 0);
    finite(view, `ko ${i}`);
    if (view.extra.solta) solta = view.extra.solta;
  }
  assert.ok(A.koed, 'nocauteado');
  assert.ok(solta && solta.why === 'ko' && solta.cravou, 'a lança cravou');
  assert.ok(solta.tip[1] > -12 && solta.butt[1] < -150, `de pé: ponta ${solta.tip[1]}, conto ${solta.butt[1]}`);
});

for (const id of ['L1', 'H', 'HF', 'SF', 'SD', 'LC', 'KCB']) {
  test(`vista 4.5: ${id} chega à pose exata das hitboxes nos quadros ativos (o gancho do perfil não mexe em golpe)`, () => {
    const K = viewCtx();
    const M = K.createMatch({ p1: 'storm', p2: 'koi', seed: 3, skipIntro: true });
    const [F, B] = M.fighters; F.x = -450; B.x = 450;
    K.lncSet(M, F, 95, 'teste');   // em Ponta Viva (o tremor da mão não pode vazar para o golpe)
    const view = K.makeFighterView(F, 0), mv = K.CHARS.storm.moves[id], A = K.CHARS.storm.anims[mv.animId], ref = new Float32Array(K.NP);
    for (let i = 0; i < 20; i++) { K.stepMatch(M, [0, 0]); view.step(F, M.hitstop > 0); }
    K.startMove(M, F, id, 0);
    let actives = 0;
    for (let i = 0; i < mv.total + 30; i++) {
      K.stepMatch(M, [0, 0]); view.step(F, M.hitstop > 0);
      if (F.st === 'attack' && F.mv === id && F.mf >= mv.s && F.mf < mv.s + mv.a) {
        actives++;
        K.sampleAnim(A, F.af, ref);
        for (let k = 0; k < K.NP; k++) assert.equal(view.tgt[k], ref[k], `${id} f${F.mf}: canal ${k}`);
      }
      finite(view, `${id} ${i}`);
    }
    assert.ok(actives >= mv.a, `${id}: ativos não vistos (${actives})`);
  });
}

test('vista 4.5: a guarda baixa é só do desenho (quadril 6 abaixo, tronco 4° deitado) e o passo deslizado não tira a sola do chão', () => {
  const K = viewCtx();
  const M = K.createMatch({ p1: 'storm', p2: 'koi', seed: 3, skipIntro: true });
  const [F, B] = M.fighters; F.x = -400; B.x = 400;
  const view = K.makeFighterView(F, 0), seed = K.CHARS.storm.seed;
  for (let i = 0; i < 80; i++) { K.stepMatch(M, [0, 0]); view.step(F, M.hitstop > 0); }
  const dy = view.tgt[K.PX['hip.1']] - seed[K.PX['hip.1']], dl = view.tgt[K.PX.ln] - seed[K.PX.ln];
  assert.ok(dy > 3 && dy < 10, `quadril ${dy}`); assert.ok(dl > 2 && dl < 7, `tronco ${dl}`);
  assert.equal(K.CHARS.storm.hurtStand.map(v => Math.round(v * 10) / 10).join(), '-24,-178.8,53.9,178.8', 'a caixa não sente');
  let alto = 0, cruzou = 0;
  for (let i = 0; i < 90; i++) {
    K.stepMatch(M, [K.IN.RIGHT, 0]); view.step(F, M.hitstop > 0);
    if (i < 10) continue;
    alto = Math.min(alto, view.S.fF[1], view.S.fB[1]);
    if (view.S.fF[0] - view.S.fB[0] < 10) cruzou++;
    finite(view, `andar ${i}`);
  }
  assert.ok(alto > -4, `a sola subiu ${-alto}`);
  assert.equal(cruzou, 0, 'os pés se cruzaram');
});

test('vista 4.5: correndo, a ponta raspa o piso; depois da freada a lança assenta na guarda sem dar a volta por cima', () => {
  const K = viewCtx();
  const M = K.createMatch({ p1: 'storm', p2: 'koi', seed: 3, skipIntro: true });
  const [F, B] = M.fighters; F.x = -900; B.x = 900;
  const view = K.makeFighterView(F, 0);
  const passo = bits => { K.stepMatch(M, [bits, 0]); view.step(F, M.hitstop > 0); finite(view, `${F.st} ${F.af}`); };
  for (let i = 0; i < 20; i++) passo(0);
  passo(K.IN.RIGHT); passo(0); passo(0); passo(K.IN.RIGHT);
  let correu = 0, raspou = 0;
  for (let i = 0; i < 44; i++) {
    passo(K.IN.RIGHT);
    if (F.st !== 'run') continue;
    correu++;
    // atrás dele e no piso, nunca dentro dele
    if (correu > 16) { assert.ok((view.S.tip[0] - F.x) * F.face < -100, `a ponta vai atrás (${i})`); assert.ok(view.S.tip[1] > -8 && view.S.tip[1] <= 0, `a ponta raspa o piso (${view.S.tip[1]})`); raspou++; }
  }
  assert.ok(correu >= 28 && raspou >= 12, `correu ${correu}, raspou ${raspou}`);
  let alto = 0, freou = false;
  for (let i = 0; i < 50; i++) {
    passo(0);
    if (F.st === 'brake') freou = true;
    if (freou && F.st === 'idle') alto = Math.min(alto, view.S.tip[1]);
  }
  assert.ok(freou, 'freou');
  assert.ok(alto > -110, `depois da freada a ponta subiu a ${alto} (a lança deu a volta)`);
});
