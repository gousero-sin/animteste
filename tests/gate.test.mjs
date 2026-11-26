// Testes do Mestre dos Portais (versão final, motor 4.5): identidade e kit (49 golpes), cada golpe sai e acerta, as
// Portas do Avesso (as nove casas da tabela de travessia, espelhadas e nos dois slots; a previsão da gravidade igual ao
// integrate; quatro voltas e a quinta tranca; andar sobre o alçapão não derruba; PRT_REACH; a trava dos 900; arrombar e
// pisar; o grilhão; o Porteiro só atravessa nos ativos do SF/JSD ou a 900+), o Momento e a Rebatida, os projéteis nas
// portas, os dez combos fluidos, o supremo, round novo e treino, espelho, determinismo, a IA, os nomes que ninguém
// confere, os sons e a vista 4.5 com o boneco da seleção. Rodar: node --test tests/gate.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { loadFinal, finalFiles, FINAL_IDS } from './final-harness.mjs';
import { playMatch } from './harness.mjs';

const S = loadFinal('gate');
const I = S.IN;
const C = S.CHARS.gate;
const sim = name => C.onTick.constructor(`return ${name}`)();
const prtOpenDoor = sim('prtOpenDoor'), prtRotate = sim('prtRotate'), prtPredict = sim('prtPredict'), prtGravity = sim('prtGravity');
const PRT_CEIL = sim('PRT_CEIL'), PRT_LOOPS = sim('PRT_LOOPS');

function match(p2 = 'storm', dist = 200, p1 = 'gate', o = {}) {
  const M = S.createMatch(Object.assign({ p1, p2, seed: 3, skipIntro: true }, o));
  const [A, B] = M.fighters;
  A.x = -dist / 2; B.x = dist / 2; A.face = 1; B.face = -1;
  S.stepMatch(M, [0, 0]);
  return M;
}
function steps(M, n, a = 0, b = 0) {
  const ev = [];
  for (let i = 0; i < n; i++) {
    S.stepMatch(M, [typeof a === 'function' ? a(i) : a, typeof b === 'function' ? b(i) : b]);
    ev.push(...M.events.map(e => Object.assign({}, e)));
  }
  return ev;
}
const hits = (ev, slot = 0) => ev.filter(e => e.type === 'hit' && e.slot === slot);
const near = (a, b, eps = 1) => Math.abs(a - b) <= eps;
// abre uma porta já quente (sem o alcance: o teste põe onde quer)
const door = (M, F, surf, x, n) => prtOpenDoor(M, F, surf, x, n, { warm: 0, force: true });
// deixa um corpo voando (atordoado, sem entrada) em (x, y) com (vx, vy)
function fly(B, x, y, vx, vy) {
  B.st = 'juggle'; B.sf = 0; B.anim = 'airHit'; B.stunT = 400; B.mv = null; B.juggle = 0; B.grav = 1;
  B.x = x; B.y = y; B.vx = vx; B.vy = vy; B.prtCD = 0; B.prtLoops = 0; B.noPush = 0; B.boundT = 0;
}

// ---------- identidade ----------
test('identidade: motor 4.5, 49 golpes com nome, frases dos especiais, peças físicas e perfil de movimento', () => {
  assert.equal(C.engine, 4.5);
  assert.equal(C.name, 'Mestre dos Portais');
  assert.equal(C.short, 'PORTAIS');
  assert.equal(C.glyph, '扉');
  const visible = Object.keys(C.moves).filter(id => !C.moves[id].hidden);
  assert.equal(visible.length, 49);
  assert.deepEqual(Object.keys(C.moves).filter(id => C.moves[id].hidden).sort(), ['JSD_out', 'SF_out']);
  for (const id in C.moves) assert.ok(C.moves[id].name, `${id} sem nome`);
  for (const id of ['SN', 'SF', 'SD', 'SU', 'SB', 'JS', 'JSD', 'HD', 'X']) assert.ok(C.moves[id].desc && C.moves[id].desc.length > 20, id);
  assert.doesNotMatch(C.desc, /motor/i);
  assert.equal(C.stats.hp, 960); assert.equal(C.stats.walkF, 250);
  assert.equal(C.look.accent, '#ffb347'); assert.equal(C.look.glowRGB, '255,224,138'); assert.equal(C.look.smearRGB, '255,179,71');
  assert.equal(C.R.weapon, 'spear'); assert.equal(C.rig.spearLen, 126); assert.equal(C.rig.staffMass, 0.7);
  assert.equal(C.look.cloth.map(c => c.type + ':' + c.prt).join(' '), 'waist:flap');
  const rig = fs.readFileSync(new URL('../src/fighters/draw-gate-rig.js', import.meta.url), 'utf8');
  assert.match(rig, /PRT_TAIL_N = 7, PRT_TAIL_LEN = 70\b/, 'as duas caudas do fraque: 7 nós, 70 de comprimento');
  assert.match(rig, /new PhysRope\(PRT_RING_N,/, 'molho de chaves com física');
  assert.match(rig, /PRT_RING_N = 6\b/, 'molho: 6 nós');
  assert.match(rig, /PRT_CHARMS = 7\b/, 'sete chavinhas');
  assert.match(rig, /new PhysRope\(PRT_STRAP_N,/, 'jugular do quepe');
  assert.match(fs.readFileSync(new URL('../src/fighters/draw-gate-motion.js', import.meta.url), 'utf8'), /defineMotion\('gate', \{/);
  // nada do kit antigo
  const all = ['gate', 'gate-special', 'gate-plus', 'gate-combos'].map(f => fs.readFileSync(new URL(`../src/moves/${f}.js`, import.meta.url), 'utf8')).join('\n');
  assert.doesNotMatch(all, /\bpg[A-Z]|hitPortal/);
});

// ---------- cada golpe sai e acerta o oponente parado ----------
const AIR = new Set(['JL', 'JK', 'JH', 'JLD', 'JHD', 'JKD', 'JSD', 'JS']);
const FINS = new Set(['LC', 'LCF', 'LCD', 'LCU', 'LCB', 'KC', 'KCF', 'KCD', 'KCU', 'KCB']);
test('cada golpe de base, de direção, aéreo e especial sai e acerta o oponente parado', () => {
  const fails = [];
  for (const id of Object.keys(C.moves)) {
    if (FINS.has(id) || C.moves[id].hidden) continue;
    const dist = id === 'SN' ? 420 : id === 'SF' ? 260 : id === 'HF' || id === 'X' ? 170 : id === 'SB' ? -70 : id === 'JS' ? 200 : id === 'JSD' ? 40 : 110;
    const M = match('storm', Math.abs(dist)), [A, B] = M.fighters;
    if (dist < 0) { B.x = A.x - 70; }
    if (id === 'X') A.meter = 100;
    if (AIR.has(id)) { A.st = 'air'; A.anim = 'fall'; A.y = id === 'JS' ? -240 : -150; A.vy = 0; A.jumps = 1; }
    S.startMoveForTest(M, A, id);
    const ev = steps(M, 80);
    if (!hits(ev).some(e => e.mv === id || (e.proj && id === 'SN' && e.mv === 'prtKey') || (id === 'JS' && e.mv === 'prtKey')) && !ev.some(e => e.type === 'cineHit')) fails.push(id);
  }
  assert.deepEqual(fails, []);
});

// ---------- as nove casas da tabela ----------
// cada casa: (entrada, saída, onde o corpo está e com que velocidade). O resultado esperado sai da tabela da ficha,
// calculado aqui à parte (vn = velocidade para dentro; sx = normal da saída; si = da entrada)
const CELLS = [
  { name: 'alçapão → alçapão (trampolim)', a: ['floor', -120], b: ['floor', 140], body: [-120, -20, 60, 900] },
  { name: 'alçapão → escotilha (queda sem fim)', a: ['floor', -120], b: ['ceil', 120], body: [-120, -20, 60, 900] },
  { name: 'alçapão → parede (canhão)', a: ['floor', 200], b: ['wall', 1], body: [200, -20, -80, 900], g: 520 },
  { name: 'escotilha → alçapão', a: ['ceil', -60], b: ['floor', 160], body: [-60, -110, 40, -1500] },
  { name: 'escotilha → escotilha', a: ['ceil', -60], b: ['ceil', 160], body: [-60, -110, 40, -1500] },
  { name: 'escotilha → de pé', a: ['ceil', -60], b: ['stand', 200, 1], body: [-60, -110, 40, -1500] },
  { name: 'parede → alçapão', a: ['wall', 1], b: ['floor', 300], body: [930, -40, 700, -200], g: 600 },
  { name: 'parede → escotilha', a: ['wall', 1], b: ['ceil', 300], body: [930, -40, 700, -200], g: 600 },
  { name: 'de pé → de pé (corredor)', a: ['stand', 100, -1], b: ['stand', 360, 1], body: [80, -40, 640, -120] },
];
const side = s => s === 'wall' || s === 'stand';
function expected(dIn, dOut, vx, vy) {
  const si = dIn.n, sx = dOut.n, vn = dIn.surf === 'floor' ? vy : dIn.surf === 'ceil' ? -vy : -si * vx, vo = Math.max(520, vn);
  if (side(dOut.surf)) return side(dIn.surf) ? [sx * vo, vy] : [sx * vo, -Math.abs(vx)];
  const t = side(dIn.surf) ? -si * vy : vx;
  return dOut.surf === 'floor' ? [t, -vo] : [t, vo];
}
// roda uma casa com o Porteiro no slot `slot`, espelhada ou não; devolve o que o corpo virou depois da travessia
function runCell(cell, slot, mirror) {
  const m = mirror ? -1 : 1;
  const M = S.createMatch({ p1: slot ? 'storm' : 'gate', p2: slot ? 'gate' : 'storm', seed: 3, skipIntro: true });
  const G = M.fighters[slot], B = M.fighters[1 - slot];
  S.stepMatch(M, [0, 0]);
  G.x = m * (cell.g || -420); G.face = m;
  const mk = d => door(M, G, d[0], d[0] === 'wall' ? m * d[1] : m * d[1], d[2] !== undefined ? m * d[2] : 0);
  const dA = mk(cell.a), dB = mk(cell.b);
  const [x, y, vx, vy] = cell.body;
  fly(B, m * x, y, m * vx, vy);
  const ev = steps(M, 4);
  const pass = ev.find(e => e.type === 'prtPass' && e.slot === B.slot);
  // a velocidade de entrada é a do próximo integrate (prtPredict), guardada no evento
  return { pass, B, exp: pass ? expected(dA, dB, pass.ivx, pass.ivy) : null, dB };
}
for (const cell of CELLS) {
  test(`travessia: ${cell.name}, espelhada e nos dois slots`, () => {
    const out = [];
    for (const slot of [0, 1]) for (const mirror of [false, true]) {
      const r = runCell(cell, slot, mirror);
      assert.ok(r.pass, `${cell.name} slot ${slot} espelho ${mirror}: não atravessou`);
      assert.ok(near(r.pass.vx, r.exp[0], 1) && near(r.pass.vy, r.exp[1], 1), `velocidade ${r.pass.vx},${r.pass.vy} esperada ${r.exp}`);
      out.push([r.pass.px * (mirror ? -1 : 1), r.pass.py, r.pass.vx * (mirror ? -1 : 1), r.pass.vy]);
    }
    // slot 0 = slot 1 e o espelho dá o espelhado (tolerância de 1 u)
    for (const o of out) for (let k = 0; k < 4; k++) assert.ok(near(o[k], out[0][k], 1), `${cell.name}: ${o} x ${out[0]}`);
  });
}
test('a saída fica 30 fora da boca da outra porta, com piso de 520 na normal', () => {
  const r = runCell(CELLS[0], 0, false);
  assert.ok(near(r.pass.px, 140) && near(r.pass.py, -30), `${r.pass.px},${r.pass.py}`);
  const slow = { a: ['floor', -120], b: ['floor', 140], body: [-120, -12, 0, 320] };
  const s = runCell(slow, 0, false);
  assert.ok(s.pass && s.pass.vy <= -520, `piso ${s.pass && s.pass.vy}`);
});

test('a previsão da gravidade é a do integrate (juggle, ar, dash no ar, câmera lenta)', () => {
  // o dash no ar mexe na velocidade no próprio estado (antes do integrate): ali vale a conta da gravidade (× 0,12)
  { const M = match('storm', 600), B = M.fighters[1]; B.st = 'airdash'; B.grav = 1; assert.ok(near(prtGravity(B), S.CHARS.storm.stats.gravity * 0.12, 1e-6)); }
  // câmera lenta: com tacc 0 e slowK 0,5 o corpo não anda neste quadro; com tacc 0,6 ele dá o passo inteiro
  for (const [st, vy, slow] of [['juggle', 200, 0], ['air', -300, 0], ['juggle', 1500, 0], ['air', 400, 0.0001], ['air', 400, 0.6], ['juggle', 900, 0.6]]) {
    const M = match('storm', 600), B = M.fighters[1];
    B.st = st; B.anim = st === 'air' ? 'fall' : 'airHit'; B.y = -300; B.vy = vy; B.vx = 120; B.juggle = 3; B.stunT = 400; B.airDash = 1; B.adDir = 0;
    if (slow) { B.slowT = 30; B.slowK = 0.5; B.tacc = slow; }
    const p = prtPredict(B);
    const g = prtGravity(B);
    assert.ok(Number.isFinite(g));
    S.stepMatch(M, [0, 0]);
    assert.ok(near(B.x, p[0], 0.01) && near(B.y, p[1], 0.01) && near(B.vy, p[2], 0.01), `${st} lento ${slow}: ${B.x},${B.y},${B.vy} x ${p}`);
  }
});

test('quatro voltas por voo: a quinta tranca a porta e o corpo segue a física', () => {
  const M = match('storm', 400), [A, B] = M.fighters;
  A.x = -400; door(M, A, 'floor', 100); door(M, A, 'ceil', 100);
  fly(B, 100, -60, 0, 600);
  const ev = steps(M, 160);
  const passes = ev.filter(e => e.type === 'prtPass' && e.slot === 1);
  assert.equal(passes.length, PRT_LOOPS);
  assert.ok(ev.some(e => e.type === 'prtLocked' && e.why === 'loops'), 'trancou');
  assert.ok(B.y >= 0, 'pousou');
});

test('andar e ficar de pé sobre o alçapão não derruba ninguém; 45 quadros em cima trancam', () => {
  const M = match('storm', 400), [A, B] = M.fighters;
  door(M, A, 'floor', B.x - 60); door(M, A, 'stand', A.x - 80, 1);
  const ev = steps(M, 40, 0, I.LEFT);
  assert.ok(!ev.some(e => e.type === 'prtPass'), 'andando por cima, ninguém caiu');
  const M2 = match('storm', 400), [A2, B2] = M2.fighters;
  door(M2, A2, 'floor', B2.x); door(M2, A2, 'stand', A2.x - 80, 1);
  const ev2 = steps(M2, 50);
  assert.ok(!ev2.some(e => e.type === 'prtPass'), 'parado em cima, ninguém caiu');
  assert.ok(ev2.some(e => e.type === 'prtLocked' && e.why === 'stand'), 'pisou e trancou');
  assert.ok(!A2.prtDoor.some(d => d.surf === 'floor'), 'o alçapão fechou');
});

test('a chave que crava a mais de PRT_REACH de um dos lutadores não abre porta', () => {
  const M = match('storm', 200), A = M.fighters[0];
  const near1 = prtOpenDoor(M, A, 'floor', A.x + 300, 0);
  assert.ok(near1, 'perto abre');
  const ev = [];
  const far = prtOpenDoor(M, A, 'floor', A.x + 1500, 0);
  ev.push(...M.events);
  assert.equal(far, null);
  assert.ok(ev.some(e => e.type === 'prtFizz'), 'tilintou e sumiu');
});

test('trava de câmera: saída a mais de 900 do outro lutador tranca a porta', () => {
  const M = match('storm', 200), [A, B] = M.fighters;
  A.x = 700; door(M, A, 'floor', 600); door(M, A, 'floor', -250);
  fly(B, 600, -30, 0, 900);
  const ev = steps(M, 4);
  assert.ok(!ev.some(e => e.type === 'prtPass'), 'não atravessou');
  assert.ok(ev.some(e => e.type === 'prtLocked' && e.why === 'camera'), 'trancou');
});

test('o grilhão segura: preso na corrente (boundT) ninguém atravessa', () => {
  const M = match('storm', 200), [A, B] = M.fighters;
  door(M, A, 'floor', 100); door(M, A, 'floor', -200);
  fly(B, 100, -20, 0, 900); B.boundT = 60; B.boundBy = 0; B.boundLen = 400;
  const ev = steps(M, 3);
  assert.ok(!ev.some(e => e.type === 'prtPass'));
});

test('arrombar: golpe ativo do rival na fechadura fecha a porta', () => {
  const M = match('storm', 200), [A, B] = M.fighters;
  door(M, A, 'stand', B.x - 70, 1); door(M, A, 'floor', A.x - 200);
  const mv = S.CHARS.storm.moves.L1;
  B.face = -1;
  S.startMoveForTest(M, B, 'L1');
  const ev = steps(M, mv.total);
  assert.ok(ev.some(e => e.type === 'prtPick' && e.slot === 1), 'arrombou');
  assert.ok(!A.prtDoor.some(d => d.surf === 'stand'), 'a porta de pé fechou');
});

test('o Porteiro lançado perde o par; golpe de 60 ou mais nele fecha a porta mais velha', () => {
  const M = match('storm', 120), [A, B] = M.fighters;
  door(M, A, 'floor', -500); door(M, A, 'stand', -300, 1);
  const ev = steps(M, 40, 0, i => (i === 0 ? I.HEAVY : 0));
  assert.ok(hits(ev, 1).some(e => e.dmg >= 60), 'apanhou forte');
  assert.ok(A.prtDoor.length <= 1, `portas ${A.prtDoor.length}`);
  const M2 = match('storm', 120), A2 = M2.fighters[0];
  door(M2, A2, 'floor', -500); door(M2, A2, 'stand', -300, 1);
  steps(M2, 40, 0, i => (i === 0 ? I.HEAVY | I.UP : 0));
  assert.equal(A2.prtDoor.length, 0, 'no ar, sem portas');
});

test('o Porteiro só atravessa no Mergulho na Porta (SF) e no Pisar no Alçapão (JSD), ou caindo a 900+', () => {
  // andando sobre o próprio alçapão e caindo devagar: nada
  const M = match('storm', 500), A = M.fighters[0];
  door(M, A, 'floor', A.x + 60); door(M, A, 'stand', A.x + 300, -1);
  const ev = steps(M, 30, I.RIGHT);
  assert.ok(!ev.some(e => e.type === 'prtPass' && e.slot === 0), 'andando não');
  // SF por cima do alçapão: mergulha e sai pela outra porta (saída vista de 9 quadros, depois a velocidade)
  const M2 = match('storm', 600), [A2] = M2.fighters;
  door(M2, A2, 'floor', A2.x + 90); door(M2, A2, 'stand', A2.x + 340, -1);
  const ev2 = steps(M2, 14, i => (i === 0 ? I.SPECIAL | I.RIGHT : 0));
  const out = ev2.find(e => e.type === 'prtOut' && e.slot === 0);
  assert.ok(out && A2.mv === 'SF_out', 'saiu pela outra porta');
  assert.equal(A2.cd.SF > 60, true, 'recarga 90');
  const x0 = A2.x;
  steps(M2, 4);
  assert.ok(near(A2.x, x0, 0.01) && A2.inv > 0, 'parado e invulnerável na saída vista');
  steps(M2, 8);
  assert.ok(Math.abs(A2.x - x0) > 40, 'saiu com velocidade');
  // JSD sobre o alçapão
  const M3 = match('storm', 600), A3 = M3.fighters[0];
  door(M3, A3, 'floor', A3.x); door(M3, A3, 'ceil', A3.x + 200);
  A3.st = 'air'; A3.anim = 'fall'; A3.y = -200; A3.vy = 0; A3.jumps = 1;
  const ev3 = steps(M3, 20, i => (i === 0 ? I.SPECIAL | I.DOWN : 0));
  assert.ok(ev3.some(e => e.type === 'prtOut' && e.mv === 'JSD_out'), 'JSD_out');
});

// ---------- Momento e Rebatida ----------
test('Momento: cada travessia do rival soma (|v| + 260); sem travessia cai 8 por quadro depois de 20; zera ao pousar', () => {
  const M = match('storm', 300), [A, B] = M.fighters;
  door(M, A, 'floor', 0); door(M, A, 'ceil', 300);
  fly(B, 0, -20, 0, 1000);
  const ev = steps(M, 2);
  const p = ev.find(e => e.type === 'prtPass');
  assert.ok(p, 'atravessou');
  assert.ok(near(B.prtV, Math.min(3600, p.vin + 260), 1), `Momento ${B.prtV} x ${p.vin}`);
  const v0 = B.prtV;
  B.vy = -900; B.grav = 0; B.y = -200; // flutua sem passar por porta
  A.prtDoor.length = 0;
  steps(M, 30);
  assert.ok(B.prtV < v0 && B.prtV > 0, `decaiu ${B.prtV}`);
  B.grav = 1;
  steps(M, 80);
  assert.equal(B.prtV, 0, 'zerou ao pousar');
});

test('Rebatida: golpe prtBat em rival com Momento > 700 ganha dano, quica na parede e zera o Momento', () => {
  const run = (mom) => {
    const M = match('storm', 110), [A, B] = M.fighters;
    fly(B, A.x + 100, -80, 0, 0); B.prtV = mom; B.prtIdle = 0; B.grav = 0;
    S.startMoveForTest(M, A, 'HU');
    const ev = steps(M, 14);
    return { h: hits(ev).find(e => e.mv === 'HU'), ev, B };
  };
  const base = run(0), bat = run(2000);
  assert.ok(base.h && bat.h, 'acertou');
  assert.equal(bat.h.dmg - base.h.dmg, Math.min(110, Math.round((2000 - 700) * 0.045)));
  assert.ok(bat.ev.some(e => e.type === 'prtRebatida'), 'evento');
  assert.equal(bat.B.prtV, 0);
  assert.ok(bat.B.wb, 'quica na parede');
  // golpe comum: o bônus menor
  const M = match('storm', 110), [A, B] = M.fighters;
  fly(B, A.x + 90, -60, 0, 0); B.prtV = 2000; B.grav = 0;
  S.startMoveForTest(M, A, 'L1');
  const h = hits(steps(M, 10)).find(e => e.mv === 'L1');
  assert.ok(h && h.dmg >= 32 + Math.min(70, Math.round(1300 * 0.03)) - 1, `L1 ${h && h.dmg}`);
});

// ---------- projéteis ----------
test('a chave: acerta (34 e alçapão aos pés), crava no chão, na parede e no teto; a dela atravessa as portas dele com +8', () => {
  const M = match('storm', 420), [A, B] = M.fighters;
  const ev = steps(M, 50, i => (i === 0 ? I.SPECIAL : 0));
  const h = hits(ev).find(e => e.mv === 'prtKey');
  assert.ok(h && h.dmg === 34, 'acertou 34');
  assert.ok(A.prtDoor.some(d => d.surf === 'floor' && Math.abs(d.x - B.x) < 80), 'alçapão aos pés');
  // sem ninguém na frente, crava no chão
  const M2 = match('storm', 600), A2 = M2.fighters[0];
  M2.fighters[1].x = A2.x - 300;
  A2.face = 1;
  S.startMoveForTest(M2, A2, 'SN');
  const ev2 = steps(M2, 70);
  assert.ok(ev2.some(e => e.type === 'prtKeyStick' && e.surf === 'floor'), 'cravou no chão');
  // escotilha (Escotilha ↑ especial)
  const M3 = match('storm', 600), A3 = M3.fighters[0];
  S.startMoveForTest(M3, A3, 'SU');
  steps(M3, 40);
  assert.ok(A3.prtDoor.some(d => d.surf === 'ceil' && Math.abs(d.x - A3.x) < 60), 'escotilha acima dele');
  // parede
  const M4 = match('storm', 300), [A4, B4] = M4.fighters;
  A4.x = 620; B4.x = 300; A4.face = 1;
  S.startMoveForTest(M4, A4, 'SN');
  const ev4 = steps(M4, 30);
  assert.ok(ev4.some(e => e.type === 'prtKeyStick' && e.surf === 'wall'), 'cravou na parede');
});

test('projétil alheio atravessa com a velocidade girada e o dono não muda', () => {
  const M = match('storm', 600), [A, B] = M.fighters;
  A.x = -300; B.x = 500; B.face = -1;
  door(M, A, 'stand', 200, 1); door(M, A, 'floor', -100);
  const P = S.spawnProjectile(M, B, A, 'prtKey', {});
  P.vy = 0; P.o.g = 1e-9; P.y = -110;
  const ev = steps(M, 20);
  const pp = ev.find(e => e.type === 'prtProjPass');
  assert.ok(pp, 'atravessou');
  // de pé → alçapão: (−si·vy, −vn): sai do chão subindo
  assert.equal(P.owner, 1, 'o dono não muda');
  assert.ok(P.dead || P.vy < 0, 'saiu subindo');
});

// ---------- os dez combos fluidos ----------
const FIN = { L1: 'LC', LF: 'LCF', LD: 'LCD', LU: 'LCU', LB: 'LCB', K: 'KC', KF: 'KCF', KD: 'KCD', KU: 'KCU', KB: 'KCB' };
function fluid(p2, dist, first, slot = 0) {
  const M = S.createMatch({ p1: slot ? p2 : 'gate', p2: slot ? 'gate' : p2, seed: 3, skipIntro: true });
  const A = M.fighters[slot], B = M.fighters[1 - slot];
  A.x = (slot ? 1 : -1) * dist / 2; B.x = -A.x; A.face = slot ? -1 : 1; B.face = -A.face;
  const bit = first[0] === 'L' ? I.LIGHT : I.KICK, d = first.length > 1 && first !== 'L1' ? first[1] : '';
  let seen = false, n = 0, x0 = 0, pass = 0;
  for (let i = 0; i < 220; i++) {
    const fwd = B.x >= A.x ? I.RIGHT : I.LEFT, back = fwd === I.RIGHT ? I.LEFT : I.RIGHT;
    const dir = d === 'F' ? fwd : d === 'B' ? back : d === 'U' ? I.UP : d === 'D' ? I.DOWN : 0;
    const bits = dir | (i % 3 === 0 && !seen ? bit : 0);
    S.stepMatch(M, slot ? [0, bits] : [bits, 0]);
    if (A.mv === FIN[first] && !seen) { seen = true; x0 = Math.sign(B.x - A.x); }
    if (seen) {
      n += M.events.filter(e => e.type === 'hit' && e.slot === slot && e.mv === FIN[first]).length;
      pass += M.events.filter(e => e.type === 'prtPass' && e.pocket).length;
    }
    for (const F of M.fighters) assert.ok(Number.isFinite(F.x) && Number.isFinite(F.y), `${FIN[first]} quadro ${i}`);
  }
  return { seen, n, pass, flipped: Math.sign(B.x - A.x) !== x0, M, A, B };
}
test('os dez combos fluidos conectam 3+ acertos contra storm e kane, a 90 e 110; LCB e KCB terminam do outro lado', () => {
  const fails = [];
  for (const p2 of ['storm', 'kane']) for (const dist of [90, 110]) for (const first in FIN) {
    const r = fluid(p2, dist, first);
    if (!r.seen || r.n < 3) fails.push(`${p2} ${dist} ${FIN[first]}: ${r.seen ? r.n + ' acertos' : 'não saiu'}`);
    else if ((first === 'LB' || first === 'KB') && !r.flipped) fails.push(`${p2} ${dist} ${FIN[first]}: não trocou de lado`);
    const mv = C.moves[FIN[first]];
    assert.ok(mv.multi && mv.cancel.includes('X'), FIN[first]);
    assert.ok(mv.hits[mv.hits.length - 1].big >= 2, `${FIN[first]}: o último golpe pesa`);
  }
  assert.deepEqual(fails, []);
});
test('combos fluidos com porta de bolso: o rival atravessa (LCD, LCU, LCB, KCF, KCD, KCU, KCB)', () => {
  for (const first of ['LD', 'LU', 'LB', 'KF', 'KD', 'KU', 'KB']) {
    const r = fluid('storm', 100, first);
    assert.ok(r.pass >= 1, `${FIN[first]}: ${r.pass} travessias`);
  }
});
test('combos fluidos: o mesmo resultado com ele no slot 1', () => {
  for (const first in FIN) {
    const a = fluid('storm', 100, first, 0), b = fluid('storm', 100, first, 1);
    assert.equal(a.n, b.n, `${FIN[first]}: ${a.n} x ${b.n}`);
    assert.ok(near(a.B.hp, b.A.hp === undefined ? b.B.hp : b.B.hp, 0.01), `${FIN[first]} dano`);
    assert.ok(near(Math.abs(a.B.x - a.A.x), Math.abs(b.B.x - b.A.x), 1), `${FIN[first]}: distância`);
  }
});
test('combos fluidos: dano base nas faixas (leve 110–135, chute 125–150)', () => {
  for (const first in FIN) {
    const mv = C.moves[FIN[first]], total = mv.hits.reduce((a, h) => a + h.dmg, 0);
    const [lo, hi] = first[0] === 'L' ? [110, 135] : [125, 150];
    assert.ok(total >= lo && total <= hi, `${FIN[first]}: ${total}`);
  }
});

// ---------- supremo ----------
test('supremo: barra cheia, cinemática completa, 290 de dano (mais a Rebatida do Momento) e portas fechadas depois', () => {
  const run = mom => {
    const M = match('storm', 160), [A, B] = M.fighters;
    B.hp = B.hpMax = 3000; A.meter = 100; B.prtV = mom; B.prtIdle = 0;
    door(M, A, 'floor', A.x - 200); door(M, A, 'stand', A.x - 400, 1);
    let cine = false;
    const ev = [];
    for (let i = 0; i < 600; i++) {
      S.stepMatch(M, [i === 0 ? I.SUPER : 0, 0]);
      ev.push(...M.events.map(e => Object.assign({}, e)));
      if (M.cine) { cine = true; if (M.cine.f === 0) { B.prtV = mom; B.prtIdle = 0; } }
      if (cine && !M.cine) break;
    }
    return { cine, dmg: 3000 - B.hp, ev, A, B };
  };
  const r = run(0);
  assert.ok(r.cine, 'houve cinemática');
  assert.equal(r.dmg, 290, `dano ${r.dmg}`);
  assert.ok(r.dmg >= 260);
  assert.equal(r.ev.filter(e => e.type === 'cineHit').map(e => e.dmg).join(','), '30,32,34,36,38');
  assert.equal(r.A.prtDoor.length, 0, 'portas fechadas'); assert.equal(r.B.prtV, 0);
  const b = run(2000);
  assert.equal(b.dmg, 290 + Math.min(40, Math.round((2000 - 700) * 0.03)), `com Momento ${b.dmg}`);
  assert.equal(C.moves.X.hits[0].cine, 'prtHall');
  const M2 = match('storm', 160);
  steps(M2, 40, i => (i === 0 ? I.SUPER : 0));
  assert.ok(!M2.cine, 'sem barra, nada');
});

// ---------- round, treino, espelho, determinismo ----------
test('round novo: sem portas, sem saída pendente e sem Momento nos dois corpos', () => {
  const M = S.createMatch({ p1: 'gate', p2: 'storm', seed: 4 });
  const [A, B] = M.fighters;
  const ai = [S.createAI(0, 'aggressive', 7), S.createAI(1, 'aggressive', 8)];
  let round = M.round, checked = 0, doors = 0;
  for (let f = 0; f < 60 * 60 * 6 && M.phase !== 'matchEnd' && checked < 1; f++) {
    S.stepMatch(M, [S.aiInput(ai[0], M), S.aiInput(ai[1], M)]);
    if (f === 300) { door(M, A, 'floor', A.x + 100); B.prtV = 1500; }
    doors = Math.max(doors, (A.prtDoor || []).length);
    if (M.round !== round && M.phase === 'fight') { round = M.round; assert.equal(A.prtDoor.length, 0); assert.equal(A.prtOut, null); assert.equal(B.prtV || 0, 0); checked++; }
  }
  assert.equal(checked, 1, 'não houve segundo round');
  assert.ok(doors > 0);
});

test('treino: a vida volta e as portas seguem funcionando sem valor não finito', () => {
  const M = S.createMatch({ p1: 'gate', p2: 'storm', seed: 5, training: true, skipIntro: true });
  const ai = [S.createAI(0, 'aggressive', 3), S.createAI(1, 'chaotic', 4)];
  for (let f = 0; f < 1800; f++) {
    S.stepMatch(M, [S.aiInput(ai[0], M), S.aiInput(ai[1], M)]);
    for (const F of M.fighters) assert.ok(Number.isFinite(F.x) && Number.isFinite(F.y) && Number.isFinite(F.prtV || 0) && F.hp > 0);
  }
});

test('espelho: gate contra gate, cada um com o próprio par e a própria rede; o Momento é do corpo', () => {
  const r = playMatch(S, { p1: 'gate', p2: 'gate', seed: 13 });
  assert.equal(r.M.phase, 'matchEnd');
  const M = match('gate', 300, 'gate'), [A, B] = M.fighters;
  door(M, A, 'floor', 0); door(M, A, 'ceil', 200);
  door(M, B, 'floor', -500); door(M, B, 'stand', -700, 1);
  assert.equal(M.projectiles.filter(P => P.type === 'prtNet').length, 2);
  fly(B, 0, -20, 0, 900);
  const ev = steps(M, 2);
  assert.ok(ev.some(e => e.type === 'prtPass' && e.owner === 0 && e.slot === 1), 'B passou nas portas de A');
  assert.ok(B.prtV > 0 && !(A.prtV > 0));
});

function trace(p1, p2, seed) {
  const out = [];
  const r = playMatch(S, { p1, p2, seed, onFrame: M => { for (const F of M.fighters) out.push(Math.round((F.prtV || 0) * 100), (F.prtDoor || []).length); for (const e of M.events) if (e.type === 'prtPass') out.push(Math.round(e.px), Math.round(e.py)); } });
  return { r, out };
}
test('determinismo: a mesma semente dá a mesma luta, as mesmas portas e o mesmo Momento, nos dois slots', () => {
  const a = trace('gate', 'tide', 21), b = trace('gate', 'tide', 21);
  assert.equal(a.r.frames, b.r.frames); assert.equal(JSON.stringify(a.r.wins), JSON.stringify(b.r.wins));
  assert.equal(a.out.length, b.out.length); assert.ok(a.out.every((v, i) => v === b.out[i]), "trilha a x b");
  const c = trace('koi', 'gate', 22), d = trace('koi', 'gate', 22);
  assert.equal(c.r.frames, d.r.frames); assert.equal(c.out.length, d.out.length); assert.ok(c.out.every((v, i) => v === d.out[i]), "trilha c x d");
});

test('IA níveis 4 e 8: partidas inteiras sem travar, usando portas e a Rebatida', () => {
  const seen = {};
  for (const lv of [4, 8]) for (const p2 of ['storm', 'kane', 'reaper']) {
    const r = playMatch(S, {
      p1: 'gate', p2, l1: lv, l2: lv, seed: lv * 3 + p2.length, s1: 'aggressive', s2: 'aggressive',
      onFrame: M => { for (const e of M.events) if (/^prt/.test(e.type) || (e.type === 'move' && e.slot === 0)) { const k = e.type === 'move' ? 'mv:' + e.id : e.type; seen[k] = (seen[k] || 0) + 1; } },
    });
    assert.equal(r.M.phase, 'matchEnd', `nível ${lv} contra ${p2}`);
  }
  assert.ok(seen.prtDoorOpen > 0, 'abriu portas');
  assert.ok(seen['mv:SN'] > 0 && (seen['mv:SD'] > 0 || seen['mv:SU'] > 0), 'chave e alçapão/escotilha');
  assert.ok(seen.prtPass > 0, 'alguém atravessou');
});

// ---------- nomes, sons, apresentação ----------
const read = f => fs.readFileSync(new URL('../' + f, import.meta.url), 'utf8');
const MOVE_SRC = ['gate', 'gate-special', 'gate-plus', 'gate-combos'].map(f => read(`src/moves/${f}.js`)).join('\n');
const FX_SRC = ['gate', 'gate-combo', 'gate-cine', 'gate-extra'].map(f => read(`src/fx/${f}.js`)).join('\n')
  + ['gate-rig', 'gate', 'gate-motion', 'gate-extra'].map(f => read(`src/fighters/draw-${f}.js`)).join('\n');
const SFX_SRC = read('src/audio/sfx-gate.js');

test('todo som, efeito de golpe, impacto, evento e cinemática citado existe', () => {
  const uniq = (src, re) => [...new Set([...src.matchAll(re)].map(m => m[1]))];
  for (const n of uniq(MOVE_SRC + FX_SRC, /(?:sfx: |Sound\.sfx\()'(prt\w+)'/g)) assert.ok(new RegExp(`\\b${n}\\(X, t, g[,)]`).test(SFX_SRC), `som ${n}`);
  for (const n of ['prtJingle', 'prtThrow', 'prtKeyStick', 'prtUnlock', 'prtCreak', 'prtOpen', 'prtSlam', 'prtWhoosh', 'prtBell', 'prtBat', 'prtRam', 'prtStand', 'prtLocked', 'prtPick', 'prtXLock', 'prtXHall', 'prtXSlams', 'prtXTurn']) {
    assert.ok(new RegExp(`\\b${n}\\(X, t, g[,)]`).test(SFX_SRC), `som da ficha ${n}`);
  }
  for (const n of uniq(MOVE_SRC, /\bfx: '(prt\w+)'/g)) assert.ok(new RegExp(`\\b${n}: \\(x, y`).test(FX_SRC), `impacto ${n}`);
  const evLines = MOVE_SRC.split('\n').filter(l => /^\s*ev: \[/.test(l)).join('\n');
  for (const n of uniq(evLines, /\[\d+, '(prt\w+)'\]/g).concat(uniq(MOVE_SRC, /name: '(prt\w+)', o:/g))) assert.ok(new RegExp(`\\b${n}\\(`).test(FX_SRC), `efeito de golpe ${n}`);
  for (const n of uniq(MOVE_SRC, /emit\(M, '(prt\w+)'/g)) assert.ok(new RegExp(`\\b${n}\\(e`).test(FX_SRC), `evento ${n}`);
  for (const n of uniq(MOVE_SRC.slice(MOVE_SRC.indexOf('CINE.prtHall = {')), /'(prtX\w+)'/g)) assert.ok(new RegExp(`\\b${n}\\(`).test(FX_SRC), `cinemática ${n}`);
  for (const n of uniq(FX_SRC, /Effects\.spawn\('(prt\w+)'/g)) assert.ok(new RegExp(`FXD\\.${n} =`).test(FX_SRC), `desenho ${n}`);
  for (const id of ['prtKey', 'prtNet']) assert.ok(FX_SRC.includes(`PROJ.${id}.draw`), `desenho do projétil ${id}`);
  const anims = uniq(read('src/fighters/draw-gate-motion.js'), /anim: '([\w.]+)'/g).concat(['prtRise', 'prtApex', 'prtFall', 'prtBrake', 'prtAlert', 'prtReady', 'prtBat', 'prtTurn', 'prtEmerge']);
  for (const n of anims) assert.ok(C.anims[n] || C.lib[n], `animação/pose ${n}`);
});

test('a simulação não lê apresentação nem acaso; prefixo novo em todo global', () => {
  const src = (MOVE_SRC + read('src/fighters/gate.js')).replace(/\/\/.*$/gm, '');
  for (const bad of ['Math.random', 'Kairos', 'Date.', 'performance.', 'document.', 'Particles', 'Effects.', 'G.views', 'view.', 'Sound.']) assert.ok(!src.includes(bad), bad);
  for (const m of src.matchAll(/^(?:function|const|let) ([A-Za-z_]\w*)/gm)) assert.match(m[1], /^(prt|PRT)/, `global sem prefixo: ${m[1]}`);
});

test('todos os sons tocam sem erro', () => {
  const param = () => ({ value: 0, setValueAtTime() {}, linearRampToValueAtTime() {}, exponentialRampToValueAtTime() {}, setTargetAtTime() {} });
  const node = () => ({ frequency: param(), detune: param(), gain: param(), Q: param(), pan: param(), playbackRate: param(), connect() {}, start() {}, stop() {} });
  const ac = { currentTime: 0, createOscillator: node, createBufferSource: node, createGain: node, createBiquadFilter: node, createStereoPanner: node, createWaveShaper: () => Object.assign(node(), { curve: null }), createDelay: node, createDynamicsCompressor: node, createConvolver: node };
  const X = { ac, sfx: node(), nb: { duration: 4 }, bb: { duration: 4 }, R: () => 0.5 };
  const { SFX } = vm.runInNewContext(`${read('src/engine/math.js')}\n;${read('src/audio/synth.js')}\n;${read('src/audio/sfx.js')}\n;${SFX_SRC}\n;({ SFX })`);
  const names = Object.keys(SFX).filter(k => k.startsWith('prt'));
  assert.ok(names.length >= 18, `${names.length} sons`);
  for (const k of names) { SFX[k](X, 0, 1); SFX[k](X, 0, 1, { pitch: 1.6 }); }
});

// ---------- a vista 4.5 e o boneco da seleção ----------
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
function viewCtx() {
  const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
  const all = [...html.matchAll(/<script src="([^"]+)"><\/script>/g)].map(m => m[1]);
  const alien = new RegExp(`fighters/draw-(${FINAL_IDS.filter(x => x !== 'gate').join('|')})(-[a-z]+)?\\.js$`);
  const views = all.filter(f => (/src\/(v2|v3|v4)\/(?!kairos|debris)|fighters\/(ragdoll|view|draw[a-z-]*)\.js/.test(f)) && !alien.test(f));
  const ctx = vm.createContext({ console: { log() {}, error: console.error, warn: (...a) => { throw new Error(a.join(' ')); } }, location: { search: '' },
    Particles: { spawn() {}, burst() {} }, PT: {}, Decals: new Proxy({}, { get: () => () => {} }) });
  const code = [...finalFiles('gate'), ...views].map(f => `// ---- ${f}\n${fs.readFileSync(path.join(root, f), 'utf8')}`).join('\n;\n');
  const K = vm.runInContext(`${code}\n;({ buildRoster, CHARS, createMatch, stepMatch, createAI, aiInput, makeFighterView, sampleAnim, startMove, NP, IS_WRAP, IN, drawFighter,
    V45: typeof FighterViewV45 !== 'undefined' ? FighterViewV45 : null, MOTION45: typeof MOTION45 !== 'undefined' ? MOTION45 : null })`, ctx, { filename: 'gate-view.js' });
  K.buildRoster();
  return K;
}
// contexto 2D de mentira: aceita qualquer chamada e devolve gradientes que aceitam paradas
function fakeCtx() {
  const grad = { addColorStop() {} };
  const target = { canvas: { width: 1280, height: 720 }, measureText: () => ({ width: 10 }), createLinearGradient: () => grad, createRadialGradient: () => grad, createPattern: () => null, getTransform: () => ({ a: 1, d: 1 }) };
  return new Proxy(target, { get: (o, k) => (k in o ? o[k] : typeof k === 'string' ? (() => {}) : undefined), set: (o, k, v) => { o[k] = v; return true; } });
}
function finite(view, label) {
  for (const j of ['hip', 'neck', 'head', 'eF', 'hF', 'eB', 'hB', 'kF', 'fF', 'kB', 'fB']) {
    const p = view.S[j];
    assert.ok(p && Number.isFinite(p[0]) && Number.isFinite(p[1]) && Math.abs(p[0]) < 6000 && Math.abs(p[1]) < 6000, `${label}: ${j} = ${p}`);
  }
  const ex = view.extra;
  if (ex) {
    for (const r of [ex.ring, ex.strap]) if (r && r.ready) for (const q of r.pts) assert.ok(Number.isFinite(q[0]) && Number.isFinite(q[1]), `${label}: corda`);
    for (const c of ex.charms || []) if (c.ready) for (const q of c.pts) assert.ok(Number.isFinite(q[0]) && Number.isFinite(q[1]), `${label}: chavinha`);
    assert.ok(Number.isFinite(ex.cap), `${label}: quepe`);
    // as caudas do fraque: finitas, perto do quadril, e a ponta nunca mais longe da raiz do que o comprimento
    assert.equal((ex.tails || []).length, 2, `${label}: duas caudas`);
    for (const t of ex.tails) if (t.ready) {
      for (const q of t.pts) assert.ok(Number.isFinite(q[0]) && Number.isFinite(q[1]) && Math.abs(q[0] - view.S.hip[0]) < 400 && Math.abs(q[1] - view.S.hip[1]) < 400, `${label}: cauda`);
      const a = t.pts[0], b = t.pts[t.n - 1];
      assert.ok(Math.hypot(b[0] - a[0], b[1] - a[1]) <= 70 * 1.35, `${label}: cauda esticada`);
    }
  }
  for (const cl of view.cloths || []) if (cl.ready) for (let i = 0; i < cl.x.length; i++) assert.ok(Number.isFinite(cl.x[i]) && Number.isFinite(cl.y[i]) && Math.abs(cl.x[i] - cl.ax) < 600 && Math.abs(cl.y[i] - cl.ay) < 600, `${label}: pano ${cl.cfg.prt}`);
}

test('as caudas do fraque: de pé caem para trás das pernas; no topo do pulo abrem em tesoura', () => {
  const K = viewCtx();
  const M = K.createMatch({ p1: 'gate', p2: 'storm', seed: 3 });
  const v = K.makeFighterView(M.fighters[0], 0), A = M.fighters[0];
  for (let i = 0; i < 900 && M.phase !== 'fight'; i++) { K.stepMatch(M, [0, 0]); v.step(A, false); }
  for (let i = 0; i < 60; i++) { K.stepMatch(M, [0, 0]); v.step(A, false); }
  assert.equal(A.st, 'idle');
  const ex = v.extra, f = Math.sign(v.S.face) || 1, behind = q => (q[0] - v.S.hip[0]) * f;
  // de pé: as duas pontas atrás do quadril e mais atrás que o pé de trás; a ponta desce até a panturrilha
  for (const t of ex.tails) {
    const tip = t.pts[t.n - 1];
    assert.ok(behind(tip) < -20 && behind(tip) < behind(v.S.fB) - 4, `ponta atrás das pernas ${behind(tip)} x pé ${behind(v.S.fB)}`);
    assert.ok(tip[1] > v.S.kB[1] && tip[1] < -6, `ponta abaixo do joelho e acima do chão: ${tip[1]}`);
  }
  // no topo do pulo: a de trás sobe para trás, a da frente fica embaixo (tesoura)
  K.stepMatch(M, [K.IN.UP, 0]); v.step(A, false);
  let top = null;
  for (let i = 0; i < 60; i++) { K.stepMatch(M, [0, 0]); v.step(A, false); if (A.y < -10 && Math.abs(A.vy) < 120) { top = 1; break; } }
  assert.ok(top, 'chegou ao topo');
  for (let i = 0; i < 3; i++) { K.stepMatch(M, [0, 0]); v.step(A, false); }
  const tb = ex.tails[0].pts[ex.tails[0].n - 1], tf = ex.tails[1].pts[ex.tails[1].n - 1];
  assert.ok(tb[1] < tf[1] - 20, `tesoura: a de trás (${tb[1]}) acima da da frente (${tf[1]})`);
});

test('vista 4.5: perfil registrado, esqueleto e aparelho finitos numa partida inteira contra a IA, e o desenho não falha', () => {
  const K = viewCtx();
  assert.ok(K.MOTION45 && K.MOTION45.gate, 'perfil em MOTION45');
  const M = K.createMatch({ p1: 'gate', p2: 'storm', seed: 9 });
  const vs = M.fighters.map((F, i) => K.makeFighterView(F, i));
  assert.ok(vs[0] instanceof K.V45, 'vista 4.5');
  const ai = [K.createAI(0, 'aggressive', 19), K.createAI(1, 'chaotic', 23)];
  const ctx = fakeCtx();
  let f = 0;
  while (M.phase !== 'matchEnd' && f < 60 * 60 * 6) {
    K.stepMatch(M, [K.aiInput(ai[0], M), K.aiInput(ai[1], M)]);
    for (const e of M.events) {
      if (e.type === 'hit') vs[e.target].impulse(e, e.dmg);
      if (e.type === 'prtPass' && vs[e.slot].extra && vs[e.slot].extra.prtTeleport) vs[e.slot].extra.prtTeleport();
    }
    for (let i = 0; i < 2; i++) vs[i].step(M.fighters[i], M.hitstop > 0);
    if (f % 2 === 0) finite(vs[0], `quadro ${f} (${M.fighters[0].st} ${M.fighters[0].mv})`);
    if (f % 30 === 0) K.drawFighter(ctx, vs[0], vs[0].S, { time: f / 60, frame: f, alpha: 1, M });
    f++;
  }
  assert.equal(M.phase, 'matchEnd');
});

test('o boneco da seleção (sem F.ib, env.M null) desenha o Porteiro sem erro em todas as animações de cena', () => {
  const K = viewCtx();
  const F = { char: 'gate', slot: 0, x: 0, y: 0, vx: 0, vy: 0, face: 1, st: 'idle', anim: 'idle', af: 0, aseq: 0, armorT: 0 };
  const view = K.makeFighterView(F, 0), ctx = fakeCtx();
  for (const anim of ['idle', 'intro', 'victory', 'fid.prtJingle', 'fid.prtPeek', 'fid.prtCap']) {
    F.anim = anim; F.af = 0; F.aseq++;
    for (let i = 0; i < 140; i++) { F.af++; view.step(F, false); K.drawFighter(ctx, view, view.S, { time: i / 60, frame: i, alpha: 1, M: null }); }
    finite(view, anim);
  }
  const L = K.CHARS.gate.look;
  assert.ok(L.hudDraw && L.hudLabel && L.drawBack && L.drawBody && L.drawFront && L.drawSpear && L.attach);
});

for (const id of ['H', 'HU', 'SF', 'LC']) {
  test(`vista 4.5: ${id} chega à pose exata nos quadros ativos`, () => {
    const K = viewCtx();
    const M = K.createMatch({ p1: 'gate', p2: 'storm', seed: 3, skipIntro: true });
    const [F, B] = M.fighters; F.x = -350; B.x = 350;
    const view = K.makeFighterView(F, 0), mv = K.CHARS.gate.moves[id], A = K.CHARS.gate.anims[mv.animId], ref = new Float32Array(K.NP);
    for (let i = 0; i < 20; i++) { K.stepMatch(M, [0, 0]); view.step(F, M.hitstop > 0); }
    K.startMove(M, F, id, 0);
    let actives = 0;
    for (let i = 0; i < mv.total + 30; i++) {
      K.stepMatch(M, [0, 0]); view.step(F, M.hitstop > 0);
      if (F.st === 'attack' && F.mv === id && F.mf >= mv.s && F.mf < mv.s + mv.a) {
        actives++;
        K.sampleAnim(A, F.af, ref);
        // ângulos (giro, chave) valem módulo 360: -184 e 176 são a mesma chave
        for (let k = 0; k < K.NP; k++) {
          const d = view.tgt[k] - ref[k], w = K.IS_WRAP[k] ? ((d % 360) + 540) % 360 - 180 : d;
          assert.ok(Math.abs(w) < 1e-6, `${id} f${F.mf}: canal ${k} ${view.tgt[k]} x ${ref[k]}`);
        }
      }
      finite(view, `${id} ${i}`);
    }
    assert.ok(actives >= Math.min(mv.a, 6), `${id}: ativos não vistos (${actives})`);
  });
}

// a chave refletida muda de dono: o rival (sem portas) não abre porta nem quebra a simulação
test('chave refletida: crava ou acerta no dono novo sem abrir porta e sem erro', () => {
  const M = match('storm', 300);
  const [A, B] = M.fighters;
  const P = S.spawnProjectile(M, A, B, 'prtKey', {});
  P.owner = 1; P.vx = -P.vx; P.face = -P.face;
  assert.doesNotThrow(() => steps(M, 80));
  assert.equal(A.prtDoor.length, 0);
  assert.equal(B.prtDoor, undefined);
});
