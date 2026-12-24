// Cordas, tirolesa e pêndulos (src/engine/cordas.js + src/palco/cordas.js + src/ai/ai-cordas.js): agarrar, balançar,
// soltar com impulso, levar golpe solta, tirolesa com chute de empurrão dobrado, pêndulo que acerta quem está no arco,
// piso de 1 de vida, ninguém em combo é tocado, igual nos dois lados, determinismo com e sem a chave, e a IA.
import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { simFiles } from './harness.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const API = `\n;({ buildRoster, createMatch, stepMatch, createAI, aiInput, IN, prpSpawnOne, CHARS,
  fixturesStep: typeof fixturesStep === 'function' ? fixturesStep : null, fixLaunch: typeof fixLaunch === 'function' ? fixLaunch : null,
  crdExtraZones: typeof crdExtraZones === 'function' ? crdExtraZones : null, crdHand: typeof crdHand === 'function' ? crdHand : null,
  crdBob: typeof crdBob === 'function' ? crdBob : null, crdGrip: typeof crdGrip === 'function' ? crdGrip : null,
  crdCable: typeof crdCable === 'function' ? crdCable : null,
  CRD_CORDA: typeof CRD_CORDA === 'object' ? CRD_CORDA : null, CRD_PENDULO: typeof CRD_PENDULO === 'object' ? CRD_PENDULO : null,
  CRD_TIROLESA: typeof CRD_TIROLESA === 'object' ? CRD_TIROLESA : null, CRD_BOOST: typeof CRD_BOOST === 'object' ? CRD_BOOST : null })`;

function sim({ without = [] } = {}) {
  const files = simFiles().filter(f => !without.includes(f));
  const code = files.map(f => fs.readFileSync(path.join(root, f), 'utf8')).join('\n;\n') + API;
  const S = vm.runInContext(code, vm.createContext({ console }), { filename: 'cordas-sim.js' });
  S.buildRoster();
  return S;
}

const S = sim();
const NEW = ['src/engine/cordas.js', 'src/palco/cordas.js', 'src/ai/ai-cordas.js'];

function fight(stage, extra = {}) {
  const M = S.createMatch({ p1: 'tide', p2: 'monk', seed: 5, stage, skipIntro: true, fixtures: true, ...extra });
  assert.equal(M.phase, 'fight');
  return M;
}
const elem = (M, type, i = 0) => M.crdS.list.filter(e => e.type === type)[i];
const types = M => M.events.map(e => e.type);
function place(F, x, y = 0, st = 'idle') { F.x = x; F.y = y; F.vx = 0; F.vy = 0; F.st = st; F.sf = 10; F.mv = null; }
// pendura F no ar com as mãos no ponto (x, y)
function hangAt(F, x, y) { place(F, x, y + S.crdHand(F), 'air'); F.anim = 'fall'; }
function run(M, n, i0 = 0, i1 = 0, each) {
  for (let k = 0; k < n; k++) {
    const a = typeof i0 === 'function' ? i0(k) : i0, b = typeof i1 === 'function' ? i1(k) : i1;
    S.stepMatch(M, [a, b]);
    if (each && each(k) === false) return k;
  }
  return n;
}
function hash(M) {
  let h = 0;
  for (const F of M.fighters) h = (Math.imul(h ^ Math.round((F.x + F.y * 3 + F.hp * 7) * 100), 16777619) >>> 0);
  return h;
}

test('as zonas estão nos cenários do mapa; sem a chave nada existe', () => {
  const want = { conves: ['corda', 'pendulo'], bambuzal: ['corda'], fundicao: ['corda', 'pendulo'], temple: ['pendulo'],
    abismo: ['corda'], mercado: ['tirolesa'], telhados: ['tirolesa'] };
  for (const [id, list] of Object.entries(want)) {
    assert.deepEqual(Array.from(S.crdExtraZones(id), z => z.type), list, id);
    for (const z of S.crdExtraZones(id)) assert.ok(Math.max(Math.abs(z.x0), Math.abs(z.x1)) <= 966 - 20, `${id}: dentro das paredes`);
    assert.ok(fight(id).crdS, id);
    assert.equal(fight(id, { fixtures: false }).crdS, null, `${id}: sem a chave`);
  }
  assert.equal(fight('abismo').crdS.list[0].brk, 1, 'a corda do Abismo rompe');
  assert.equal(fight('lava').crdS, null);
});

test('sem a chave a luta é a mesma de antes (impressão digital), e com a chave é determinística', () => {
  const play = (SS, extra) => {
    const M = SS.createMatch({ p1: 'ronin', p2: 'magnus', seed: 9, skipIntro: true, ...extra });
    const a = SS.createAI(0, 'aggressive', 3, 8), b = SS.createAI(1, 'defensive', 4, 8);
    let h = 0;
    for (let f = 0; f < 2400 && M.phase !== 'matchEnd'; f++) {
      SS.stepMatch(M, [SS.aiInput(a, M), SS.aiInput(b, M)]);
      h = (Math.imul(h ^ hash(M), 16777619) >>> 0);
    }
    return h;
  };
  const old = sim({ without: NEW });
  for (const stage of ['conves', 'mercado', 'temple', 'abismo']) {
    assert.equal(play(S, { stage }), play(old, { stage }), `${stage}: sem a chave, igual a antes`);
    assert.equal(play(S, { stage, fixtures: false }), play(old, { stage, fixtures: false }), stage);
  }
  // com a chave em cenário sem corda nada muda; com corda, a mesma semente dá a mesma luta
  for (const stage of ['lava', 'beco', 'storm']) assert.equal(play(S, { stage, fixtures: true }), play(old, { stage, fixtures: true }), stage);
  for (const stage of ['conves', 'fundicao', 'mercado', 'temple']) assert.equal(play(S, { stage, fixtures: true }), play(S, { stage, fixtures: true }), `${stage}: determinística`);
});

test('corda: no ar segurando ↑ e encostando agarra (os dois lados); sem ↑ passa direto', () => {
  for (const slot of [0, 1]) {
    const M = fight('conves');
    const e = elem(M, 'corda'), F = M.fighters[slot], O = M.fighters[1 - slot];
    place(O, e.ax + 500 * (slot ? -1 : 1));
    hangAt(F, e.ax + 10, e.ay + e.L - 60);
    const inp = k => (k < 2 ? S.IN.UP : 0);
    run(M, 1, slot ? 0 : inp(0), slot ? inp(0) : 0);
    assert.equal(F.st, 'rope', `slot ${slot}: agarrou`);
    assert.ok(types(M).includes('crdGrab'));
    assert.equal(e.holder, slot);
    const [gx, gy] = S.crdGrip(e, e.d);
    assert.ok(Math.abs(F.x - gx) < 1 && Math.abs(F.y - (gy + S.crdHand(F))) < 1, 'pendurado pela mão');
    run(M, 30);
    assert.equal(F.st, 'rope', 'continua pendurado sem apertar nada');
    assert.ok(F.y < -100);
  }
  const M = fight('conves');
  const e = elem(M, 'corda'), [A] = M.fighters;
  hangAt(A, e.ax + 10, e.ay + e.L - 60);
  run(M, 1);
  assert.notEqual(A.st, 'rope', 'sem ↑ não agarra');
});

test('corda: ←/→ balança, o pulo solta com a velocidade do balanço e um impulso; ↓ escorrega e solta', () => {
  const M = fight('fundicao');
  const e = elem(M, 'corda'), [A, B] = M.fighters;
  place(B, 700);
  hangAt(A, e.ax, e.ay + e.L - 40);
  run(M, 1, S.IN.UP);
  assert.equal(A.st, 'rope');
  // embala: segura o lado do movimento (a corda vai e volta)
  let maxTh = 0, minX = A.x, maxX = A.x;
  run(M, 150, () => (e.w >= 0 ? S.IN.RIGHT : S.IN.LEFT), 0, () => { maxTh = Math.max(maxTh, Math.abs(e.th)); minX = Math.min(minX, A.x); maxX = Math.max(maxX, A.x); });
  assert.ok(maxTh > 0.6, `amplitude ${maxTh.toFixed(2)}`);
  assert.ok(maxX - minX > 300, 'o lutador vai junto');
  assert.equal(A.st, 'rope');
  // espera o balanço passar pelo meio indo para a direita e salta
  run(M, 200, 0, 0, () => !(e.w > 1 && Math.abs(e.th) < 0.2) ? undefined : false);
  const wBefore = e.w, d = e.d;
  run(M, 2, k => (k === 0 ? S.IN.UP : 0));
  assert.equal(A.st, 'air');
  assert.ok(M.fighters[0].vx > wBefore * d * 0.7, `saiu com o embalo (vx ${Math.round(A.vx)})`);
  assert.ok(A.vy < -400, 'e um impulso para cima');
  assert.equal(e.holder, -1);
  // não reagarra na hora, mesmo segurando ↑
  run(M, 3, S.IN.UP);
  assert.notEqual(A.st, 'rope');
  // ↓ escorrega pela corda até a ponta e solta
  const M2 = fight('fundicao'), e2 = elem(M2, 'corda'), A2 = M2.fighters[0];
  place(M2.fighters[1], 700);
  hangAt(A2, e2.ax, e2.ay + 200);
  run(M2, 1, S.IN.UP);
  assert.equal(A2.st, 'rope');
  const k = run(M2, 200, S.IN.DOWN, 0, () => (A2.st === 'rope' ? undefined : false));
  assert.ok(k < 200 && A2.st === 'air', 'soltou no fim da corda');
  assert.ok(M2.events.some(ev => ev.type === 'crdRelease' && ev.how === 'drop'));
});

test('corda: golpe solta (a corda leva o tranco); golpe apertado pendurado sai como golpe aéreo', () => {
  const M = fight('conves');
  const e = elem(M, 'corda'), [A, B] = M.fighters;
  place(B, e.ax + 500);
  hangAt(A, e.ax, e.ay + e.L - 50);
  run(M, 1, S.IN.UP);
  run(M, 10);
  S.fixLaunch(A, 300, -400, 20);
  run(M, 1);
  assert.equal(A.st, 'juggle');
  assert.equal(e.holder, -1);
  assert.ok(types(M).includes('crdDrop'));
  // golpe saindo da corda: vira um golpe aéreo de verdade
  const M2 = fight('conves'), e2 = elem(M2, 'corda'), A2 = M2.fighters[0];
  place(M2.fighters[1], e2.ax + 500);
  hangAt(A2, e2.ax, e2.ay + e2.L - 50);
  run(M2, 1, S.IN.UP);
  run(M2, 10);
  run(M2, 1, S.IN.KICK);
  assert.equal(A2.st, 'attack');
  assert.ok(S.CHARS[A2.char].moves[A2.mv].air, `golpe aéreo (${A2.mv})`);
  assert.equal(e2.holder, -1);
});

test('corda: cansa e solta; a do Abismo rompe com quem estiver nela e volta depois', () => {
  const M = fight('conves');
  const e = elem(M, 'corda'), [A, B] = M.fighters;
  place(B, e.ax + 500);
  hangAt(A, e.ax, e.ay + e.L - 50);
  run(M, 1, S.IN.UP);
  const n = run(M, S.CRD_CORDA.hang + 5, 0, 0, () => (A.st === 'rope' ? undefined : false));
  assert.ok(n >= S.CRD_CORDA.hang - 2 && A.st === 'air', 'cansou');
  const M2 = fight('abismo'), r = elem(M2, 'corda'), A2 = M2.fighters[0];
  place(M2.fighters[1], 700);
  hangAt(A2, r.ax, r.ay + r.L - 50);
  run(M2, 1, S.IN.UP);
  let snapAt = -1;
  run(M2, 200, 0, 0, k => { if (M2.events.some(ev => ev.type === 'crdSnap')) { snapAt = k; return false; } });
  assert.ok(Math.abs(snapAt - r.life) <= 2, `rompeu em ${snapAt}`);
  assert.equal(A2.st, 'air');
  assert.equal(r.st, 1);
  run(M2, 30);
  hangAt(A2, r.ax, r.ay + r.L - 50);
  run(M2, 1, S.IN.UP);
  assert.notEqual(A2.st, 'rope', 'rompida não se agarra');
});

test('tirolesa: agarra no alto, desce acelerando até o fim e salta; chute no caminho empurra o dobro', () => {
  for (const stage of ['mercado', 'telhados']) {
    const M = fight(stage);
    const e = elem(M, 'tirolesa'), [A, B] = M.fighters;
    const [cx, cy] = S.crdCable(e, 0.2);
    // o rival depois do batente, a menos da distância máxima entre os dois (senão a câmera os puxa)
    place(B, cx + 800 * e.dir);
    hangAt(A, cx, cy + S.CRD_TIROLESA.grip);
    run(M, 1, S.IN.UP);
    assert.equal(A.st, 'zip', stage);
    assert.equal(A.face, e.dir);
    let x0 = A.x, speeds = [];
    const k = run(M, 240, 0, 0, () => { speeds.push(e.s); return A.st === 'zip' ? undefined : false; });
    assert.ok(k < 240, 'chegou ao fim');
    assert.ok((A.x - x0) * e.dir > 200, `${stage}: desceu pelo cabo`);
    assert.ok(speeds[speeds.length - 1] > speeds[2], 'acelerou');
    assert.equal(A.st, 'air');
    assert.ok(A.vx * e.dir > 300 && A.vy < 0, 'saiu com o embalo e um pulinho');
    assert.ok(M.events.some(ev => ev.type === 'crdZipOff' && ev.how === 'end'));
  }
  // chute: solta como golpe aéreo e o golpe que acertar empurra o dobro
  const M = fight('mercado');
  const e = elem(M, 'tirolesa'), [A, B] = M.fighters;
  const [cx, cy] = S.crdCable(e, 0.2);
  place(B, cx + 800);
  hangAt(A, cx, cy + S.CRD_TIROLESA.grip);
  run(M, 1, S.IN.UP);
  run(M, 12);
  run(M, 1, S.IN.KICK);
  assert.equal(A.st, 'attack');
  assert.ok(A.vx > 200, 'o golpe sai com a velocidade da tirolesa');
  assert.equal(M.crdS.boost[0], S.CRD_BOOST.t - 1);
  M.events.length = 0;
  M.events.push({ type: 'hit', slot: 0, target: 1, proj: false });
  B.vx = 300;
  S.fixturesStep(M);
  assert.equal(B.vx, 600, 'empurrão dobrado');
  assert.ok(types(M).includes('crdZipKick'));
  assert.equal(M.crdS.boost[0], 0, 'uma vez só');
});

test('pêndulo: golpe ou item no peso o balança; rápido, acerta quem está no arco (quem bateu também), piso de 1', () => {
  const M = fight('temple');
  const e = elem(M, 'pendulo'), [A, B] = M.fighters;
  const [bx, by] = S.crdBob(e);
  place(A, bx - 140); place(B, bx + 260);
  const pr = S.prpSpawnOne(M, bx, 0);
  Object.assign(pr, { thrownBy: 0, x: bx, y: by + 20, vx: 300, vy: 0 });
  run(M, 1);
  assert.ok(types(M).includes('crdStrike'));
  assert.ok(e.w > 0, 'vai para o lado do arremesso');
  pr.dead = true;
  B.hp = 5;
  let hit = null;
  run(M, 120, 0, 0, () => { hit = M.events.find(ev => ev.type === 'crdSwingHit'); return hit ? false : undefined; });
  assert.ok(hit && hit.slot === 1, 'acertou quem estava no arco');
  assert.equal(B.hp, Math.max(1, 5 - hit.dmg));
  assert.ok(B.hp >= 1, 'nunca nocauteia');
  assert.equal(B.st, 'juggle');
  // o outro lado: o peso solto do alto do lado de B acerta A (quem bateu, parado no arco)
  const M2 = fight('temple'), e2 = elem(M2, 'pendulo'), [C, D] = M2.fighters;
  place(C, bx - 40); place(D, bx + 500);
  e2.th = 0.9; e2.w = 0;
  let back = null;
  run(M2, 90, 0, 0, () => { back = M2.events.find(ev => ev.type === 'crdSwingHit'); return back ? false : undefined; });
  assert.ok(back && back.slot === 0 && back.dir < 0, 'acerta o lado 0 também, empurrando para o lado do balanço');
  assert.ok(C.vx < 0);
});

test('pêndulo: ninguém em combo é tocado; defendendo, só arranha', () => {
  const M = fight('fundicao');
  const e = elem(M, 'pendulo'), [A, B] = M.fighters;
  e.th = -0.9; e.w = 0;
  const [bx] = S.crdBob({ ...e, th: 0 });
  place(A, bx, 0, 'hitstun'); A.stunT = 999;
  place(B, bx + 600);
  const hp = A.hp;
  run(M, 60);
  assert.equal(A.hp, hp, 'em combo não');
  assert.ok(!M.events.some(ev => ev.type === 'crdSwingHit'));
  const M2 = fight('fundicao'), e2 = elem(M2, 'pendulo'), [C, D] = M2.fighters;
  e2.th = -0.9; e2.w = 0;
  place(C, bx, 0, 'block'); place(D, bx + 600);
  const hp2 = C.hp;
  let ev = null;
  run(M2, 60, S.IN.BLOCK, 0, () => { ev = M2.events.find(x => x.type === 'crdSwingHit'); return ev ? false : undefined; });
  assert.ok(ev && ev.block, 'bateu na guarda');
  assert.equal(C.hp, hp2 - S.CRD_PENDULO.chip);
});

test('IA (níveis 6 a 9): golpeia o peso com o rival no arco, sai do arco, pega a corda e a tirolesa', () => {
  // peso: a IA perto do peso parado, o rival do outro lado dentro do arco
  let strikes = 0;
  for (const seed of [1, 2, 3, 4]) {
    const M = fight('temple', { seed });
    const e = elem(M, 'pendulo'), [A, B] = M.fighters;
    const [bx] = S.crdBob(e);
    place(A, bx - 90); place(B, bx + 200); A.face = 1; B.face = -1;
    const ai = S.createAI(0, 'aggressive', seed, 9);
    run(M, 90, () => S.aiInput(ai, M), 0, () => { if (M.events.some(ev => ev.type === 'crdStrike' && ev.slot === 0)) { strikes++; return false; } });
  }
  assert.ok(strikes >= 3, `golpeou o peso ${strikes}/4`);
  // fuga: o peso vindo rápido pelas costas; parada ela sempre leva, o nível 9 sai do arco (pula ou recua)
  const hits = lv => {
    let n = 0;
    for (const seed of [1, 2, 3, 4, 5, 6]) {
      const M = fight('conves', { seed });
      const e = elem(M, 'pendulo'), [A, B] = M.fighters;
      e.th = 0.75; e.w = 0;
      const [bx] = S.crdBob({ ...e, th: 0 });
      place(A, bx + 40); place(B, bx - 630);
      const ai = lv ? S.createAI(0, 'aggressive', seed, lv) : null;
      run(M, 70, () => (ai ? S.aiInput(ai, M) : 0), 0, () => { if (M.events.some(ev => ev.type === 'crdSwingHit' && ev.slot === 0)) { n++; return false; } });
    }
    return n;
  };
  const h9 = hits(9), h0 = hits(0);
  assert.equal(h0, 6, 'parada, o peso acerta');
  assert.ok(h9 <= 1, `nível 9 acertado ${h9}/6`);
  // corda: perto dela com o rival chegando, a IA agarra
  let grabs = 0;
  for (const seed of [1, 2, 3, 4, 5, 6]) {
    const M = fight('conves', { seed });
    const e = elem(M, 'corda'), [A, B] = M.fighters;
    place(A, e.ax + 40); place(B, e.ax + 220);
    const ai = S.createAI(0, 'defensive', seed, 9);
    run(M, 300, () => S.aiInput(ai, M), 0, () => { if (A.st === 'rope') { grabs++; return false; } });
  }
  assert.ok(grabs >= 3, `agarrou a corda ${grabs}/6`);
  // tirolesa: no alto do varal com o rival lá embaixo
  let zips = 0;
  for (const seed of [1, 2, 3, 4, 5, 6]) {
    const M = fight('mercado', { seed });
    const e = elem(M, 'tirolesa'), [A, B] = M.fighters;
    const [cx] = S.crdCable(e, 0.2);
    place(A, cx - 60); place(B, 200);
    const ai = S.createAI(0, 'aggressive', seed, 9);
    run(M, 300, () => S.aiInput(ai, M), 0, () => { if (A.st === 'zip') { zips++; return false; } });
  }
  assert.ok(zips >= 3, `pegou a tirolesa ${zips}/6`);
});

test('IA pendurada sempre solta (qualquer nível) e, nos níveis altos, sai atacando ou fugindo', () => {
  for (const lv of [1, 5, 9]) {
    const M = fight('bambuzal', { seed: lv });
    const e = elem(M, 'corda'), [A, B] = M.fighters;
    place(B, e.ax - 150);
    hangAt(A, e.ax, e.ay + e.L - 50);
    run(M, 1, S.IN.UP);
    assert.equal(A.st, 'rope');
    const ai = S.createAI(0, 'aggressive', lv, lv);
    const k = run(M, 260, () => S.aiInput(ai, M), 0, () => (A.st === 'rope' ? undefined : false));
    assert.ok(k < 200, `nível ${lv} soltou em ${k}`);
    const ev = M.events.find(x => x.type === 'crdRelease');
    assert.ok(ev && ev.how !== 'tired', `nível ${lv} soltou por vontade (${ev && ev.how})`);
  }
});
