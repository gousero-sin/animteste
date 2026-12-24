// Testes do Monge Feiticeiro da Névoa (cerracao, variante feiticeira do Monge da Névoa, motor 4.5): identidade e kit,
// cada golpe acerta o rival parado, o Banco de Névoa (fazer, juntar, o quarto substitui o mais ralo, desfazer com o tempo
// e com o rival, vento e fogo), o Perdido (não se vira, não defende pelas costas), o Passo Velado, o Desfazer na
// Cerração, a mão, a serpente e a garça que nascem da névoa, os dez combos fluidos, o supremo Cerração Total, round
// novo, espelho, simetria (mecânica e combos contra tide, koi e kane, nos dois slots) e determinismo, a IA, os nomes e
// efeitos referenciados, a pureza da simulação e a vista 4.5 com o Puppet. Rodar: node --test tests/cerracao.test.mjs
// Oponentes: só tide, koi ou kane (os outros três monges feiticeiros estão em obra).
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { loadMago, magoFiles, MAGO_IDS } from './final-harness.mjs';

const S = loadMago('cerracao');
const I = S.IN;
const C = S.CHARS.cerracao;
const sim = name => C.onTick.constructor(`return ${name}`)();
const addFog = (M, F, x, d = 70, w = 140) => sim('crrAddFog')(M, F, x, d, w, 'teste');

function match(p2 = 'kane', dist = 200, o = {}, slot = 0) {
  const M = S.createMatch(Object.assign({ p1: slot ? p2 : 'cerracao', p2: slot ? 'cerracao' : p2, seed: 3, skipIntro: true }, o));
  const A = M.fighters[slot], B = M.fighters[1 - slot], k = slot ? -1 : 1;
  A.x = -dist / 2 * k; B.x = dist / 2 * k; A.face = k; B.face = -k;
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
const FULL_SET = ['L1', 'L2', 'H', 'HF', 'HU', 'K', 'KD', 'SN', 'SF', 'SD', 'SU', 'JL', 'JK', 'JH', 'X', 'LF', 'LU', 'LD', 'LB', 'HD', 'HB', 'KF', 'KU', 'KB', 'SB',
  'JLD', 'JHD', 'JKD', 'JSD', 'JS', 'LC', 'LF2', 'LD2', 'LU2', 'LB2', 'K2', 'KF2', 'KD2', 'KU2', 'KB2', 'LCF', 'LCD', 'LCU', 'LCB', 'KC', 'KCF', 'KCD', 'KCU', 'KCB'];
const FLUIDS = ['LC', 'LCF', 'LCD', 'LCU', 'LCB', 'KC', 'KCF', 'KCD', 'KCU', 'KCB'];
const FOES = ['tide', 'koi', 'kane'];
const read = f => fs.readFileSync(new URL('../' + f, import.meta.url), 'utf8');

test('identidade: motor 4.5, 49 golpes, nomes, descrições, stats, rig do turíbulo e peças físicas', () => {
  assert.equal(C.engine, 4.5);
  assert.equal(C.name, 'Monge Feiticeiro da Névoa'); assert.equal(C.short, 'CERRAÇÃO'); assert.equal(C.glyph, '霧');
  assert.deepEqual(Object.keys(C.moves).sort(), FULL_SET.slice().sort());
  assert.equal(FULL_SET.length, 49);
  for (const id in C.moves) assert.ok(C.moves[id].name && /[a-zà-ú]/i.test(C.moves[id].name), `${id} sem nome`);
  for (const id of ['SN', 'SF', 'SD', 'SU', 'SB', 'HD', 'HB', 'JS', 'JSD', 'X']) assert.ok(C.moves[id].desc && C.moves[id].desc.length > 20, `${id} sem desc`);
  assert.doesNotMatch(C.desc, /motor/i);
  assert.equal(C.R.weapon, 'sigil');
  assert.equal(C.look.cloth.map(c => c.crr).join(' '), 'sleeveB veil sleeveF');
  const rig = read('src/fighters/draw-cerracao-rig.js');
  assert.match(rig, /CRR_HAIR_N = 7, CRR_HAIR_NODES = 10, CRR_HAIR_LEN = 96, CRR_MALA_N = 18/);
  assert.match(rig, /new PhysRope\(CRR_MALA_N/); assert.match(rig, /new CrrChain\(CRR_CHAIN_N/); assert.match(rig, /CRR_TALI_N = 3/);
  assert.match(read('src/fighters/draw-cerracao-motion.js'), /defineMotion\('cerracao', \{/);
  // o mesmo monge do Monge da Névoa: corpo, cabeça e tamanho iguais
  assert.deepEqual([C.R.s, C.R.lw, C.R.tw, C.R.hr], [S.CHARS.nevoa.R.s, S.CHARS.nevoa.R.lw, S.CHARS.nevoa.R.tw, S.CHARS.nevoa.R.hr]);
  // nunca chama o original: nenhum nvo* nos arquivos dele
  const all = ['src/fighters/cerracao.js', 'src/fighters/draw-cerracao.js', 'src/fighters/draw-cerracao-rig.js', 'src/fighters/draw-cerracao-extra.js', 'src/fighters/draw-cerracao-motion.js',
    'src/moves/cerracao.js', 'src/moves/cerracao-special.js', 'src/moves/cerracao-plus.js', 'src/moves/cerracao-combos.js', 'src/moves/cerracao-extra.js',
    'src/fx/cerracao.js', 'src/fx/cerracao-combo.js', 'src/fx/cerracao-cine.js', 'src/fx/cerracao-extra.js', 'src/audio/sfx-cerracao.js'].map(read).join('\n');
  assert.doesNotMatch(all.replace(/\/\/.*$/gm, ''), /\b(nvo|NVO)[A-Z_]\w*/);
});

// ---------- cada golpe sai e acerta o rival parado ----------
const AIR = new Set(['JL', 'JK', 'JH', 'JLD', 'JHD', 'JKD', 'JS', 'JSD']);
const LAUNCH = { LU2: 'LU', KU2: 'KU' };
for (const id of FULL_SET.filter(x => x !== 'X')) {
  test(`golpe ${id} sai e acerta o rival parado`, () => {
    let total = 0;
    for (const d of [70, 100, 160]) {
      const M = match('kane', d), [A, B] = M.fighters;
      // o Desfazer acerta ao reaparecer (dentro da névoa); a Mão que Puxa e a Mão da Cerração com e sem névoa
      if (id === 'SB') { addFog(M, A, A.x, 70, 120); addFog(M, A, B.x, 70, 120); steps(M, 1); }
      if (AIR.has(id)) { A.y = -120; A.vy = 0; A.st = 'air'; }
      if (LAUNCH[id]) {
        S.startMoveForTest(M, A, LAUNCH[id]);
        for (let i = 0; i < 40 && !(B.st === 'juggle'); i++) steps(M, 1);
        steps(M, 2);
      }
      S.startMoveForTest(M, A, id);
      const ev = steps(M, 90);
      total += hits(ev).filter(e => !LAUNCH[id] || e.mv === id || e.proj).length;
    }
    assert.ok(total >= 1, `${id} não acertou`);
  });
}

// ---------- o Banco de Névoa ----------
test('bancos: Exalar põe 65 a 210 à frente; junta com o que encosta; até 3, o quarto substitui o mais ralo; Incensar e Cair em Névoa', () => {
  const M = match('kane', 600), A = M.fighters[0];
  assert.equal(A.crrBanks.length, 0);
  steps(M, 40, i => (i === 0 ? I.SPECIAL | I.DOWN : 0));
  assert.equal(A.crrBanks.length, 1);
  const b = A.crrBanks[0];
  assert.ok(Math.abs(b.x - (A.x + 210)) < 8 && b.w === 120 && Math.abs(b.d - 65) < 2, JSON.stringify(b));
  // juntar: o mesmo ponto engrossa (sem banco novo)
  addFog(M, A, b.x + 40, 30, 80);
  assert.equal(A.crrBanks.length, 1); assert.ok(A.crrBanks[0].d > 90);
  // três e o quarto
  addFog(M, A, -700, 20, 80); addFog(M, A, 700, 50, 80);
  assert.equal(A.crrBanks.length, 3);
  addFog(M, A, -350, 60, 80);
  assert.equal(A.crrBanks.length, 3);
  assert.ok(!A.crrBanks.some(q => Math.abs(q.x + 700) < 1), 'o mais ralo (20) saiu');
  // Incensar: em volta dele
  const M2 = match('kane', 700), A2 = M2.fighters[0];
  steps(M2, 30, i => (i === 0 ? I.HEAVY | I.DOWN : 0));
  assert.equal(A2.crrBanks.length, 1); assert.ok(Math.abs(A2.crrBanks[0].x - A2.x) < 2 && A2.crrBanks[0].w === 150);
  // Cair em Névoa: onde ele pousa
  const M3 = match('kane', 700), A3 = M3.fighters[0];
  steps(M3, 1, I.UP); steps(M3, 10);
  steps(M3, 60, i => (i === 0 ? I.SPECIAL | I.DOWN : 0));
  assert.equal(A3.y, 0); assert.equal(A3.crrBanks.length, 1); assert.ok(Math.abs(A3.crrBanks[0].x - A3.x) < 40);
});

test('bancos se desfazem: −1 a cada 24 quadros (não com ele dentro); contato do rival −10, vento e fogo ×2,5', () => {
  const M = match('kane', 800), [A, B] = M.fighters;
  addFog(M, A, 0, 50, 100);
  steps(M, 48);
  assert.ok(Math.abs(A.crrBanks[0].d - 48) < 0.01, `tempo: ${A.crrBanks[0].d}`);
  // com ele dentro, não desfaz
  addFog(M, A, A.x, 40, 100);
  const own = () => A.crrBanks.find(q => Math.abs(q.x - A.x) < 50);
  const d0 = own().d; steps(M, 72);
  assert.ok(Math.abs(own().d - d0) < 0.01, 'o turíbulo alimenta');
  // contato: o rival bate nele dentro do banco
  const M2 = match('kane', 110), [A2, B2] = M2.fighters;
  addFog(M2, A2, A2.x, 80, 160);
  const ev = steps(M2, 30, 0, i => (i === 0 ? I.LIGHT : 0));
  assert.ok(hits(ev, 1).length >= 1);
  assert.ok(A2.crrBanks[0].d <= 80 - 10 + 0.01, `contato: ${A2.crrBanks[0].d}`);
  // vento e fogo: o mesmo contato tira 2,5 vezes mais
  const onDefend = C.onDefend, M3 = match('kane', 600), A3 = M3.fighters[0];
  addFog(M3, A3, 0, 90, 200);
  onDefend(M3, A3, { char: 'kane' }, 'hit', {}, [0, -100]);
  assert.equal(A3.crrBanks[0].d, 80);
  onDefend(M3, A3, { char: 'lava' }, 'hit', {}, [0, -100]);
  assert.equal(A3.crrBanks[0].d, 55);
  void B; void B2;
});

test('o rival dispersa: projétil dentro do banco e golpe que corta a névoa', () => {
  const M = match('tide', 360), [A, B] = M.fighters;
  addFog(M, A, 0, 90, 140);
  steps(M, 60, 0, i => (i === 0 ? I.SPECIAL : 0));
  assert.ok(A.crrBanks.length === 0 || A.crrBanks[0].d < 90 - 2, `projétil: ${A.crrBanks.length && A.crrBanks[0].d}`);
  const M2 = match('kane', 360), [A2, B2] = M2.fighters;
  addFog(M2, A2, B2.x + 60, 90, 120);
  const d0 = A2.crrBanks[0].d;
  steps(M2, 30, 0, i => (i === 0 ? I.HEAVY : 0));
  assert.ok(A2.crrBanks[0].d < d0 - 1, `golpe no vazio: ${A2.crrBanks[0].d}`);
  void B;
});

test('Perdido: rival num banco denso não se vira sozinho e fica perdido 12 quadros depois de sair; banco ralo não perde', () => {
  const M = match('kane', 300), [A, B] = M.fighters;
  addFog(M, A, B.x, 20, 120);
  steps(M, 4);
  assert.equal(A.crrFoeLost, 0, 'ralo (20) não perde');
  addFog(M, A, B.x, 40, 120);
  steps(M, 2);
  assert.ok(A.crrFoeLost > 0 && B.noTurnT > 0, 'perdido');
  // o monge passa para o outro lado: o rival não se vira
  A.x = B.x + 120; steps(M, 20);
  assert.equal(B.face, -1, 'continua olhando para o lado errado');
  // sai da névoa: continua perdido 12 quadros, depois se vira
  A.crrBanks.length = 0;
  steps(M, 10); assert.equal(B.face, -1);
  steps(M, 8); assert.equal(B.face, 1, 'achou o caminho');
});

test('pelas costas, na névoa: o rival perdido não defende o que vem de trás; pela frente, defende', () => {
  for (const back of [true, false]) {
    const M = match('kane', 200), [A, B] = M.fighters;
    addFog(M, A, B.x, 90, 160);
    steps(M, 3, 0, I.BLOCK);
    if (back) { A.x = B.x + 80; A.face = -1; } else A.x = B.x - 80;
    const ev = steps(M, 30, i => (i === 0 ? I.LIGHT : 0), I.BLOCK);
    if (back) { assert.equal(hits(ev).length, 1, 'acertou pelas costas'); assert.ok(ev.some(e => e.type === 'crrBackHit')); }
    else assert.ok(ev.some(e => e.type === 'block' && e.slot === 1), 'defendeu pela frente');
  }
});

test('Perdido tem saída: pelas costas acorda (90 q imune), 60 q no banco acordam (120 q imune), segurar a direção do monge 24 q acha o rumo (recomeça no Desfazer)', () => {
  // 1. o golpe pelas costas acorda o rival
  {
    const M = match('kane', 200), [A, B] = M.fighters;
    addFog(M, A, B.x, 90, 200);
    steps(M, 3);
    assert.ok(A.crrFoeLost > 0, 'perdido');
    A.x = B.x + 80; A.face = -1;
    const ev = steps(M, 12, i => (i === 0 ? I.LIGHT : 0));
    const off = ev.find(e => e.type === 'crrLostOff');
    assert.ok(ev.some(e => e.type === 'crrBackHit') && off && off.why === 'costas', 'acordou pelas costas');
    assert.equal(A.crrFoeLost, 0); assert.equal(B.noTurnT, 0);
    const ev2 = steps(M, 60);
    assert.ok(!ev2.some(e => e.type === 'crrLostOn') && A.crrFoeLost === 0, 'imune depois do golpe');
  }
  // 2. o teto: parado no banco denso, acorda no quadro 60 e fica imune 120
  {
    const M = match('kane', 300), [A, B] = M.fighters;
    addFog(M, A, B.x, 100, 200);
    let on = -1, off = -1, why = '';
    for (let f = 0; f < 80; f++) {
      for (const e of steps(M, 1)) { if (e.type === 'crrLostOn' && on < 0) on = f; if (e.type === 'crrLostOff' && off < 0) { off = f; why = e.why; } }
    }
    assert.ok(on >= 0 && off - on >= 58 && off - on <= 62 && why === 'tempo', `teto: ${on} → ${off} (${why})`);
    assert.ok(A.crrLostImm > 90, `imune ${A.crrLostImm}`);
    assert.ok(!steps(M, 90).some(e => e.type === 'crrLostOn'), 'não se perde de novo logo');
    void B;
  }
  // 3. achar o rumo: com o monge atrás, o rival segura a direção dele 24 quadros
  for (const slot of [0, 1]) {
    const M = match('kane', 300, {}, slot), A = M.fighters[slot], B = M.fighters[1 - slot], k = slot ? -1 : 1;
    addFog(M, A, B.x, 100, 260);
    steps(M, 3);
    A.x = B.x + 100 * k; A.face = -k;
    const toward = k > 0 ? I.RIGHT : I.LEFT;
    let off = -1, why = '';
    for (let f = 0; f < 32 && off < 0; f++) {
      for (const e of steps(M, 1, slot ? toward : 0, slot ? 0 : toward)) if (e.type === 'crrLostOff') { off = f; why = e.why; }
    }
    assert.ok(off >= 22 && off <= 25 && why === 'rumo', `slot ${slot}: achou no quadro ${off} (${why})`);
    assert.ok(A.crrLostImm > 80 && B.noTurnT === 0);
  }
  // 4. a jogada assinatura ainda morde quem segura defesa e a direção: o rumo recomeça quando ele some e quando reaparece
  for (const slot of [0, 1]) {
    const M = match('kane', 300, {}, slot), A = M.fighters[slot], B = M.fighters[1 - slot], k = slot ? -1 : 1;
    addFog(M, A, A.x, 70, 120); addFog(M, A, B.x, 90, 140);
    steps(M, 2);
    assert.ok(A.crrFoeLost > 0, 'perdido');
    const sb = I.SPECIAL | (k > 0 ? I.LEFT : I.RIGHT), ev = [];
    for (let f = 0; f < 40; f++) {
      const rival = I.BLOCK | (A.x > B.x ? I.RIGHT : I.LEFT), monk = f === 0 ? sb : A.st === 'attack' && A.mv === 'SB' && A.mf === 14 ? I.HEAVY : 0;
      ev.push(...steps(M, 1, slot ? rival : monk, slot ? monk : rival));
    }
    assert.ok(ev.some(e => e.type === 'crrBackHit'), `slot ${slot}: Desfazer + pesado pelas costas`);
    assert.ok(ev.some(e => e.type === 'crrLostOff' && e.why === 'costas') && !ev.some(e => e.why === 'rumo'));
  }
});

test('Desfazer contra o rival na parede: reaparece do outro lado dele, virado para ele, igual nos dois lados e nos dois slots', () => {
  const lim = sim('crrLim')(), out = [];
  for (const slot of [0, 1]) for (const side of [1, -1]) {
    const M = match('kane', 300, {}, slot), A = M.fighters[slot], B = M.fighters[1 - slot];
    B.x = side * lim; A.x = side * (lim - 200); A.face = side; B.face = -side;
    addFog(M, A, A.x, 70, 120); addFog(M, A, B.x, 70, 120);
    steps(M, 2);
    const sb = I.SPECIAL | (side > 0 ? I.LEFT : I.RIGHT);
    steps(M, 1, slot ? 0 : sb, slot ? sb : 0);
    steps(M, 15);
    assert.ok(Math.abs(Math.abs(A.x - B.x) - 72) < 2 && (B.x - A.x) * side > 0, `slot ${slot} lado ${side}: monge ${A.x} rival ${B.x}`);
    assert.equal(A.face, side, 'virado para o rival');
    out.push(Math.round(A.x * side));
  }
  assert.ok(out.every(v => v === out[0]), `simétrico: ${out}`);
});

test('Passo Velado: dentro do próprio banco, o dash e o recuo são intangíveis do começo ao fim', () => {
  const M = match('kane', 600), A = M.fighters[0];
  addFog(M, A, A.x, 60, 200);
  steps(M, 2);
  let frames = 0, inv = 0;
  steps(M, 1, I.RIGHT); steps(M, 1); steps(M, 1, I.RIGHT);
  for (let i = 0; i < 20; i++) { steps(M, 1, I.RIGHT); if (A.st === 'dash') { frames++; if (A.inv > 0) inv++; } }
  assert.ok(frames >= 10 && inv === frames, `${inv}/${frames}`);
});

test('Desfazer na Cerração: no banco, some (intangível) e reaparece nas costas do rival na névoa no quadro 14; rasga 25; fora, passo de bruma', () => {
  const M = match('kane', 360), [A, B] = M.fighters;
  addFog(M, A, A.x, 70, 120); addFog(M, A, B.x, 70, 120);
  steps(M, 2);
  const own = A.crrBanks.find(q => Math.abs(q.x - A.x) < 10), d0 = own.d, bx = B.x, bf = B.face;
  steps(M, 1, I.SPECIAL | I.LEFT);
  let invAll = true;
  for (let i = 0; i < 12; i++) { steps(M, 1); if (!(A.inv > 0)) invAll = false; }
  assert.ok(invAll, 'intangível desfeito');
  steps(M, 2);
  assert.ok(Math.abs(A.x - (bx - bf * 72)) < 2, `nas costas: ${A.x} rival ${bx}`);
  assert.equal(A.face, sgnOf(B.x - A.x));
  assert.ok(Math.abs(own.d - (d0 - 25)) < 1, `rasgou: ${own.d}`);
  // fora da névoa: recua e deixa um banco ralo onde estava
  const M2 = match('kane', 300), A2 = M2.fighters[0], x0 = A2.x;
  steps(M2, 30, i => (i === 0 ? I.SPECIAL | I.LEFT : 0));
  assert.ok(A2.x < x0 - 60, 'recuou');
  assert.equal(A2.crrBanks.length, 1); assert.ok(Math.abs(A2.crrBanks[0].x - x0) < 2 && A2.crrBanks[0].d === 30);
});
const sgnOf = v => (v >= 0 ? 1 : -1);

test('a Mão da Cerração nasce da névoa (nas costas do rival no banco, 40) ou do turíbulo (30); A Mão que Puxa usa a mão na névoa e a corrente fora', () => {
  const M = match('kane', 360), [A, B] = M.fighters;
  addFog(M, A, B.x, 80, 120); steps(M, 2);
  let ev = steps(M, 60, i => (i === 0 ? I.SPECIAL : 0));
  const h = hits(ev).find(e => e.proj);
  assert.ok(h && h.dmg === 40, `da névoa: ${h && h.dmg}`);
  const M2 = match('kane', 150), A2 = M2.fighters[0];
  ev = steps(M2, 60, i => (i === 0 ? I.SPECIAL : 0));
  const h2 = hits(ev).find(e => e.proj);
  assert.ok(h2 && h2.dmg === 30, `do turíbulo: ${h2 && h2.dmg}`);
  // a Mão que Puxa: na névoa, a mão (36) puxa o rival; fora, a corrente (34)
  const M3 = match('kane', 240), [A3, B3] = M3.fighters;
  addFog(M3, A3, B3.x, 80, 120); steps(M3, 2);
  ev = steps(M3, 40, i => (i === 0 ? I.HEAVY | I.LEFT : 0));
  assert.deepEqual(hits(ev).map(e => e.dmg), [36]);
  assert.ok(Math.abs(B3.x - A3.x) < 150, 'puxou');
  const M4 = match('kane', 200);
  ev = steps(M4, 40, i => (i === 0 ? I.HEAVY | I.LEFT : 0));
  assert.deepEqual(hits(ev).map(e => e.dmg), [34]);
  void A2;
});

test('a Serpente de Névoa nada mais rápido na névoa e chega mais forte; o Voo da Garça solta outra garça do banco sob o rival', () => {
  // o rival dentro do banco: a serpente nasce a 130 dele, dentro da névoa, e nada até ele
  const M = match('kane', 500), [A, B0] = M.fighters;
  addFog(M, A, B0.x, 70, 200); steps(M, 2);
  const ev = steps(M, 80, i => (i === 0 ? I.SPECIAL | I.RIGHT : 0));
  assert.ok(ev.some(e => e.type === 'crrSnakeFed'));
  const h = hits(ev).find(e => e.proj);
  assert.ok(h && h.dmg === 50, `serpente: ${h && h.dmg}`);
  const M2 = match('kane', 150), [A2, B2] = M2.fighters;
  addFog(M2, A2, B2.x, 60, 100); steps(M2, 2);
  steps(M2, 12, i => (i === 0 ? I.SPECIAL | I.UP : 0));
  assert.ok(M2.projectiles.some(P => P.type === 'crrHeron' && P.mode === 'up'));
});

// ---------- combos ----------
const DIRS = { '': 0, F: I.RIGHT, D: I.DOWN, U: I.UP, B: I.LEFT };
const FIN = { L: { '': 'LC', F: 'LCF', D: 'LCD', U: 'LCU', B: 'LCB' }, K: { '': 'KC', F: 'KCF', D: 'KCD', U: 'KCU', B: 'KCB' } };
test('os dez combos fluidos encadeiam a 90 e 110 contra tide, koi e kane; ← termina do outro lado', () => {
  for (const foe of FOES) for (const b of ['L', 'K']) for (const d of ['', 'F', 'D', 'U', 'B']) for (const dist of [90, 110]) {
    const M = match(foe, dist), [A, B] = M.fighters, bits = (b === 'L' ? I.LIGHT : I.KICK) | DIRS[d], side0 = Math.sign(B.x - A.x);
    const seen = [];
    steps(M, 150, i => { if (A.st === 'attack' && !seen.includes(A.mv)) seen.push(A.mv); return i % 9 === 0 && i < 40 ? bits : (i < 40 ? DIRS[d] : 0); });
    assert.ok(seen.includes(FIN[b][d]), `${foe} ${b}${d}@${dist}: ${seen.join('>')}`);
    if (d === 'B') assert.notEqual(Math.sign(B.x - A.x), side0, `${FIN[b][d]} troca de lado`);
  }
});

test('combos fluidos: todos os acertos conectam, dano nas faixas (leve 110–135, chute 125–150) e o fim deixa névoa no rival', () => {
  for (const id of FLUIDS) {
    const mv = C.moves[id], sum = mv.hits.reduce((s, h) => s + h.dmg, 0), kick = id.startsWith('K');
    assert.ok(sum >= (kick ? 125 : 110) && sum <= (kick ? 150 : 135), `${id} ${sum}`);
    assert.ok(mv.multi && mv.cancel.includes('X'));
    assert.equal(mv.hits.filter(h => h.crrFin).length, 1, `${id} crrFin`);
    for (const foe of FOES) {
      const M = match(foe, 90), [A] = M.fighters;
      S.startMoveForTest(M, A, id);
      const ev = steps(M, 80), n = hits(ev).length;
      assert.equal(n, mv.hits.length, `${id} x ${foe}: ${n}/${mv.hits.length}`);
      assert.ok(ev.some(e => e.type === 'crrFog' && e.why === 'combo'), `${id} x ${foe}: névoa`);
    }
  }
});

// ---------- supremo ----------
test('Cerração Total: barra cheia, cinemática, >= 270 de dano (+ névoa/15 até 20); depois um banco em volta do rival', () => {
  for (const [fog, bonus] of [[0, 0], [300, 20]]) {
    const M = match('kane', 160), [A, B] = M.fighters;
    B.hp = B.hpMax = 3000; A.meter = 100;
    if (fog) { addFog(M, A, -800, 100, 100); addFog(M, A, 0 - 400, 100, 100); addFog(M, A, 800, 100, 100); }
    const hp0 = B.hp;
    let cine = false;
    steps(M, 420, i => { if (M.cine) cine = true; return i === 0 ? I.SUPER : 0; });
    assert.ok(cine);
    const dmg = hp0 - B.hp;
    assert.ok(dmg >= 270 + bonus - 1 && dmg <= 270 + bonus + 6, `dano ${dmg} (névoa ${fog})`);
    assert.ok(A.crrBanks.some(q => Math.abs(q.x - B.x) < 200), 'banco no rival');
  }
});

// ---------- round, espelho, simetria, determinismo ----------
test('round novo: sem bancos, ninguém perdido, um gerente só', () => {
  const M = match('kane', 300), [A, B] = M.fighters;
  addFog(M, A, B.x, 90, 120); steps(M, 4);
  B.hp = 0; B.st = 'ko';
  const r = M.round;
  for (let i = 0; i < 900 && M.round === r; i++) steps(M, 1);
  assert.notEqual(M.round, r);
  steps(M, 3);
  assert.equal(A.crrBanks.length, 0); assert.equal(A.crrFoeLost, 0);
  assert.equal(M.projectiles.filter(P => P.type === 'crrMgr').length, 1);
});

test('o gerente é uma entidade sem corpo: sólido, longe de tudo, com o rival como dono; a IA rival não o vê como tiro', () => {
  const M = match('kane', 300), P = M.projectiles.find(q => q.type === 'crrMgr');
  assert.ok(P && S.PROJ.crrMgr.solid && P.x === 1e6 && P.owner === 1 && P.crr === 0);
  // a mesma partida da IA rival com e sem o gerente escondido: a IA dele faz o mesmo
  const runAI = hide => {
    const M2 = S.createMatch({ p1: 'cerracao', p2: 'koi', seed: 21, skipIntro: true });
    const ai = S.createAI(1, 'aggressive', 77, S.aiLevelKey ? S.aiLevelKey(8) : 'hard'), out = [];
    for (let i = 0; i < 400; i++) {
      const saved = hide ? M2.projectiles.filter(q => q.type === 'crrMgr') : [];
      if (hide) M2.projectiles = M2.projectiles.filter(q => q.type !== 'crrMgr');
      const b = S.aiInput(ai, M2);
      if (hide) M2.projectiles.push(...saved);
      S.stepMatch(M2, [0, b]); out.push(b);
    }
    return out.join(',');
  };
  assert.equal(runAI(true), runAI(false));
});

test('espelho: cerração contra cerração, cada um com os seus bancos; o banco de um perde o outro', () => {
  const M = S.createMatch({ p1: 'cerracao', p2: 'cerracao', seed: 5, skipIntro: true });
  const [A, B] = M.fighters; A.x = -150; B.x = 150; A.face = 1; B.face = -1;
  S.stepMatch(M, [0, 0]);
  addFog(M, A, B.x, 80, 100);
  steps(M, 3);
  assert.equal(A.crrBanks.length, 1); assert.equal(B.crrBanks.length, 0);
  assert.ok(A.crrFoeLost > 0 && !(B.crrFoeLost > 0));
  assert.equal(M.projectiles.filter(P => P.type === 'crrMgr').length, 2);
});

// a mesma luta espelhada (ele no slot 0 ou no 1): mecânica e combos quadro a quadro
const mirror = b => (b & ~(I.LEFT | I.RIGHT)) | (b & I.LEFT ? I.RIGHT : 0) | (b & I.RIGHT ? I.LEFT : 0);
function trace(slot, foe, seq, n, setup) {
  const M = match(foe, 200, { seed: 7 }, slot), me = M.fighters[slot], O = M.fighters[1 - slot], k = slot ? -1 : 1, out = [];
  if (setup) setup(M, me, O, k);
  for (let i = 0; i < n; i++) {
    const b = typeof seq === 'function' ? seq(i, me, O) : seq[i] || 0;
    S.stepMatch(M, slot ? [0, mirror(b)] : [b, 0]);
    out.push([me.st, me.mv || '', me.mf, Math.round((me.x) * k * 100), Math.round(me.y * 100), O.st, Math.round(O.hp * 100), Math.round(O.x * k * 100), Math.round(O.y * 100),
      me.crrBanks.map(q => [Math.round(q.x * k * 100), Math.round(q.w), Math.round(q.d * 100)].join(':')).join('|'), me.crrFoeLost, O.face * k].join(','));
  }
  return out;
}
test('simetria e determinismo: a mecânica (bancos, Perdido, Desfazer, mão, serpente, garça, sopro) e os dez combos, slot 0 = slot 1, contra tide, koi e kane', () => {
  const fogAt = (M, me, O, k) => { addFog(M, me, O.x, 80, 120); addFog(M, me, me.x, 70, 120); };
  const cases = [
    ['mecânica', i => [I.SPECIAL | I.DOWN, 0, 0, I.HEAVY | I.DOWN, 0, 0, I.SPECIAL, 0, I.SPECIAL | I.LEFT, 0, I.HEAVY, 0, I.SPECIAL | I.RIGHT, 0, I.SPECIAL | I.UP, 0][Math.floor(i / 25) % 16] * (i % 25 === 0 ? 1 : 0), null],
    ['névoa', i => [I.SPECIAL | I.LEFT, I.HEAVY, I.SPECIAL, I.HEAVY | I.LEFT, I.SPECIAL | I.UP, 0][Math.floor(i / 30) % 6] * (i % 30 === 0 ? 1 : 0), fogAt],
  ];
  for (const foe of FOES) {
    for (const [label, seq, setup] of cases) {
      const a = trace(0, foe, seq, 420, setup), b = trace(0, foe, seq, 420, setup), c = trace(1, foe, seq, 420, setup);
      assert.deepEqual(a, b, `${label} x ${foe}: determinismo`);
      const i = a.findIndex((r, k) => r !== c[k]);
      assert.equal(i, -1, `${label} x ${foe}: slot 0 ≠ slot 1 no quadro ${i}: ${a[i]} | ${c[i]}`);
    }
    for (const b of ['L', 'K']) for (const d of ['', 'F', 'D', 'U', 'B']) {
      const fin = FIN[b][d], bits = (b === 'L' ? I.LIGHT : I.KICK);
      const seq = (i, me, O) => { const fwd = O.x >= me.x ? I.RIGHT : I.LEFT, back = fwd === I.RIGHT ? I.LEFT : I.RIGHT, dir = d === 'F' ? fwd : d === 'B' ? back : DIRS[d]; return (i % 9 === 0 && i < 40 ? bits : 0) | (i < 40 ? dir : 0); };
      const seqM = (i, me, O) => { const v = seq(i, me, O); return me.slot ? mirror(v) : v; };
      const a = trace(0, foe, seqM, 160, (M, me, O) => { O.x = me.x + 100; }), c = trace(1, foe, seqM, 160, (M, me, O) => { O.x = me.x - 100; });
      const i = a.findIndex((r, k) => r !== c[k]);
      assert.equal(i, -1, `${fin} x ${foe}: slot 0 ≠ slot 1 no quadro ${i}: ${a[i]} | ${c[i]}`);
    }
  }
});

// ---------- IA ----------
test('IA nível 4 e 8: partida inteira sem travar; põe névoa, usa os feitiços da névoa e se desfaz nela', () => {
  for (const lv of [4, 8]) for (const foe of FOES) {
    const M = S.createMatch({ p1: 'cerracao', p2: foe, seed: 9 });
    const key = S.aiLevelKey ? S.aiLevelKey(lv) : lv;
    const ai = [S.createAI(0, 'aggressive', 11, key), S.createAI(1, 'defensive', 13, key)];
    const seen = new Set();
    let f = 0;
    while (M.phase !== 'matchEnd' && f < 60 * 60 * 8) {
      S.stepMatch(M, [S.aiInput(ai[0], M), S.aiInput(ai[1], M)]);
      for (const e of M.events) if (e.slot === 0 && /^crr/.test(e.type)) seen.add(e.type + (e.type === 'crrFog' ? ':' + e.why : ''));
      f++;
    }
    assert.equal(M.phase, 'matchEnd', `nível ${lv} x ${foe}`);
    assert.ok(['crrFog:SD', 'crrFog:HD', 'crrFog:JSD'].some(k => seen.has(k)), `nível ${lv} x ${foe}: pôs névoa (${[...seen].join(' ')})`);
  }
});

// ---------- nomes, efeitos e sons referenciados; pureza ----------
const MOVE_SRC = ['cerracao', 'cerracao-special', 'cerracao-plus', 'cerracao-combos', 'cerracao-extra'].map(f => read(`src/moves/${f}.js`)).join('\n');
const FX_SRC = ['cerracao', 'cerracao-combo', 'cerracao-cine', 'cerracao-extra'].map(f => read(`src/fx/${f}.js`)).join('\n') + ['rig', '', 'motion', 'extra'].map(f => read(`src/fighters/draw-cerracao${f ? '-' + f : ''}.js`)).join('\n');
const SFX_SRC = read('src/audio/sfx-cerracao.js');
test('todos os sons, impactos, mvfx, eventos, projéteis e animações referenciados existem', () => {
  const uniq = (src, re) => [...new Set([...src.matchAll(re)].map(m => m[1]))];
  for (const n of uniq(MOVE_SRC + FX_SRC, /(?:sfx: |Sound\.sfx\()'(crr\w+)'/g).concat(uniq(FX_SRC, /\['(crr\w+)', [\d.]+\]/g))) assert.ok(new RegExp(`\\b${n}\\(X, t, g`).test(SFX_SRC), `som ausente: ${n}`);
  for (const n of uniq(MOVE_SRC, /\bfx: '(crr\w+)'/g)) assert.ok(new RegExp(`\\b${n}: \\(`).test(FX_SRC), `impacto ausente: ${n}`);
  const evLines = MOVE_SRC.split('\n').filter(l => /^\s*ev: \[/.test(l)).join('\n');
  for (const n of uniq(evLines, /\[\d+, '(crr\w+)'\]/g).concat(uniq(MOVE_SRC, /name: '(crr\w+)', o:/g))) assert.ok(new RegExp(`\\b${n}\\(F`).test(FX_SRC), `mvfx ausente: ${n}`);
  for (const n of uniq(MOVE_SRC, /emit\(M, '(crr\w+)'/g).concat(['crrCross'])) assert.ok(new RegExp(`\\b${n}\\(e`).test(FX_SRC) || new RegExp(`\\b${n}\\(\\)`).test(FX_SRC), `evento ausente: ${n}`);
  for (const n of ['crrXFlood', 'crrXGrade', 'crrXHand', 'crrXSnake', 'crrXHerons', 'crrXVanish', 'crrXDragon', 'crrXCrash', 'crrXClear']) assert.ok(new RegExp(`\\b${n}\\((e|\\))`).test(FX_SRC), `cena do supremo ausente: ${n}`);
  for (const id of ['crrMgr', 'crrHand', 'crrSerpent', 'crrHeron', 'crrPuff']) assert.ok(FX_SRC.includes(`PROJ.${id}.draw`), `draw de projétil: ${id}`);
  for (const n of ['fid.crrSwing', 'fid.crrBeads', 'fid.crrTalisman', 'crrRise', 'crrApex', 'crrFall', 'crrBrake', 'crrAlert', 'crrReformAnim', 'cine.crrShroud']) assert.ok(C.anims[n] || C.lib[n], `animação/pose: ${n}`);
  for (const n of ['crrSeized', 'crrCoiled', 'crrAnkles']) assert.ok(S.CHARS.kane.anims[n], `reação do rival: ${n}`);
});

test('pureza da simulação: sem Math.random, DOM nem apresentação; prefixo crr em todo global novo', () => {
  const src = (MOVE_SRC + read('src/fighters/cerracao.js')).replace(/\/\/.*$/gm, '');
  for (const bad of ['Math.random', 'Kairos', 'Date.', 'performance.', 'document.', 'Particles', 'Effects.', 'G.views', 'view.', 'Sound.']) assert.ok(!src.includes(bad), `proibido: ${bad}`);
  for (const m of src.matchAll(/^(?:function|const|let|class) ([A-Za-z_$][\w$]*)/gm)) assert.match(m[1], /^(crr|CRR)/, `global sem prefixo: ${m[1]}`);
  const pres = FX_SRC.replace(/\/\/.*$/gm, '');
  for (const m of pres.matchAll(/^(?:function|const|let|class) ([A-Za-z_$][\w$]*)/gm)) assert.match(m[1], /^(crr|CRR|Crr)/, `global de apresentação sem prefixo: ${m[1]}`);
});

test('todos os sons SFX.crr* sintetizam sem erro', () => {
  const param = () => ({ value: 0, setValueAtTime() {}, linearRampToValueAtTime() {}, exponentialRampToValueAtTime() {}, setTargetAtTime() {} });
  const node = () => ({ frequency: param(), detune: param(), gain: param(), Q: param(), pan: param(), playbackRate: param(), connect() {}, start() {}, stop() {} });
  const ac = { currentTime: 0, createOscillator: node, createBufferSource: node, createGain: node, createBiquadFilter: node, createStereoPanner: node, createWaveShaper: () => Object.assign(node(), { curve: null }), createDelay: node, createDynamicsCompressor: node, createConvolver: node };
  const X = { ac, sfx: node(), nb: { duration: 4 }, bb: { duration: 4 }, R: () => 0.5 };
  const { SFX } = vm.runInNewContext(`${read('src/engine/math.js')}\n;${read('src/audio/synth.js')}\n;${read('src/audio/sfx.js')}\n;${SFX_SRC}\n;({ SFX })`);
  const names = Object.keys(SFX).filter(k => k.startsWith('crr'));
  assert.ok(names.length >= 22, `${names.length} sons`);
  for (const k of names) SFX[k](X, 0, 1);
});

// ---------- vista 4.5 e desenho (Puppet sem env.M) ----------
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
function viewCtx() {
  const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
  const all = [...html.matchAll(/<script src="([^"]+)"><\/script>/g)].map(m => m[1]);
  const others = MAGO_IDS.filter(x => x !== 'cerracao');
  const alien = new RegExp(`fighters/draw-(${others.join('|')})(-[a-z]+)?\\.js$`);
  const views = all.filter(f => (/src\/(v2|v3|v4)\/(?!kairos|debris)|fighters\/(ragdoll|view|draw[a-z-]*)\.js/.test(f)) && !alien.test(f));
  const ctx = vm.createContext({
    console: { log() {}, error: console.error, warn: (...a) => { if (/cerracao/.test(a.join(' '))) throw new Error('warn: ' + a.join(' ')); } },
    location: { search: '' }, Particles: { spawn() {}, burst() {} }, PT: {}, Decals: new Proxy({}, { get: () => () => {} }),
  });
  const code = [...magoFiles('cerracao'), ...views].map(f => `// ---- ${f}\n${fs.readFileSync(path.join(root, f), 'utf8')}`).join('\n;\n');
  const K = vm.runInContext(`${code}\n;({ buildRoster, CHARS, createMatch, stepMatch, createAI, aiInput, makeFighterView, sampleAnim, startMove, NP, IN, drawFighter, drawShadow,
    V45: typeof FighterViewV45 !== 'undefined' ? FighterViewV45 : null, MOTION45: typeof MOTION45 !== 'undefined' ? MOTION45 : null, crrAddFog, crrBanksBack, crrBanksFront, crrLostMark })`, ctx, { filename: 'cerracao-view.js' });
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
function checkView(view, label) {
  for (const j of ['hip', 'neck', 'head', 'eF', 'hF', 'eB', 'hB', 'kF', 'fF', 'kB', 'fB']) {
    const p = view.S[j];
    assert.ok(p && Number.isFinite(p[0]) && Number.isFinite(p[1]) && Math.abs(p[0]) < 6000 && Math.abs(p[1]) < 6000, `${label}: ${j}`);
  }
  const ex = view.extra;
  for (const r of [...ex.hair, ex.mala, ex.bandF, ex.bandB, ...ex.tali]) if (r.ready) for (const q of r.pts) assert.ok(Number.isFinite(q[0]) && Number.isFinite(q[1]), `${label}: corda`);
  for (const q of ex.chain.p) assert.ok(Number.isFinite(q[0]) && Number.isFinite(q[1]), `${label}: corrente`);
  for (const cl of view.cloths || []) if (cl.ready) for (let i = 0; i < cl.x.length; i++) assert.ok(Number.isFinite(cl.x[i]) && Number.isFinite(cl.y[i]), `${label}: pano`);
}

test('vista 4.5 + Puppet (env.M null, sem F.ib) + partida inteira contra a IA: esqueleto finito, bancos, HUD e rótulos', () => {
  const K = viewCtx();
  assert.ok(K.MOTION45 && K.MOTION45.cerracao, 'MOTION45.cerracao');
  const ctx2d = mockCanvas2D();
  const puppetF = { char: 'cerracao', slot: 0, x: 0, y: 0, vx: 0, vy: 0, face: 1, st: 'idle', anim: 'idle', af: 0, aseq: 0, armorT: 0 };
  const pView = K.makeFighterView(puppetF, 0);
  assert.ok(pView instanceof K.V45);
  for (let i = 0; i < 60; i++) {
    pView.step(puppetF, false);
    K.drawShadow(ctx2d, pView.S);
    K.drawFighter(ctx2d, pView, pView.S, { time: i / 60, frame: i, alpha: 1, M: null });
  }
  checkView(pView, 'Puppet');
  for (const foe of FOES) {
    const M = K.createMatch({ p1: 'cerracao', p2: foe, seed: 11 });
    const vs = M.fighters.map((F, i) => K.makeFighterView(F, i));
    const ai = [K.createAI(0, 'aggressive', 5, 7), K.createAI(1, 'chaotic', 6, 7)];
    let f = 0, drawnBanks = 0;
    while (M.phase !== 'matchEnd' && f < 60 * 60 * 8) {
      K.stepMatch(M, [K.aiInput(ai[0], M), K.aiInput(ai[1], M)]);
      for (const e of M.events) {
        if (e.type === 'hit') vs[e.target].impulse(e, e.dmg);
        if (e.type === 'block' && vs[e.slot].onBlock) vs[e.slot].onBlock(e);
      }
      for (let i = 0; i < 2; i++) vs[i].step(M.fighters[i], M.hitstop > 0);
      const A = M.fighters[0];
      if (f % 10 === 0) {
        checkView(vs[0], `${foe} f${f}`);
        K.drawFighter(ctx2d, vs[0], vs[0].S, { time: f / 60, frame: f, alpha: 1, M });
        K.crrBanksBack(ctx2d, A, f); K.crrBanksFront(ctx2d, A, f); K.crrLostMark(ctx2d, vs[1].S, 1, f);
        K.CHARS.cerracao.look.hudDraw(ctx2d, M, A, { x: 20, y: 20, w: 300, h: 18, K: 1, side: 0 });
        assert.ok(K.CHARS.cerracao.look.hudLabel(M, A));
        if (A.crrBanks.length) drawnBanks++;
      }
      f++;
    }
    assert.equal(M.phase, 'matchEnd', foe);
    assert.ok(drawnBanks > 0, `${foe}: bancos desenhados`);
  }
});

for (const id of ['L1', 'H', 'HF', 'SN', 'LCF', 'KC']) {
  test(`vista 4.5: ${id} mantém a pose exata das hitboxes nos quadros ativos`, () => {
    const K = viewCtx();
    const M = K.createMatch({ p1: 'cerracao', p2: 'kane', seed: 3, skipIntro: true });
    const [F, B] = M.fighters; F.x = -350; B.x = 350;
    const view = K.makeFighterView(F, 0), mv = K.CHARS.cerracao.moves[id], A = K.CHARS.cerracao.anims[mv.animId], ref = new Float32Array(K.NP);
    for (let i = 0; i < 20; i++) { K.stepMatch(M, [0, 0]); view.step(F, M.hitstop > 0); }
    K.startMove(M, F, id, 0);
    let actives = 0;
    for (let i = 0; i < mv.total + 10; i++) {
      K.stepMatch(M, [0, 0]); view.step(F, M.hitstop > 0);
      if (F.st === 'attack' && F.mv === id && F.mf >= mv.s && F.mf < mv.s + mv.a) {
        actives++;
        K.sampleAnim(A, F.af, ref);
        for (let k = 0; k < K.NP; k++) {
          const d = view.tgt[k] - ref[k];
          if ([0, 18, 24, 34, 36, 39].includes(k)) assert.ok(Math.abs(((d % 360) + 540) % 360 - 180) < 1e-3, `${id} f${F.mf} canal ${k}`);
          else assert.equal(view.tgt[k], ref[k], `${id} f${F.mf} canal ${k}`);
        }
      }
      checkView(view, `${id} ${i}`);
    }
    assert.ok(actives >= 1);
  });
}
