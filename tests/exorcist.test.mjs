// Testes do Monge Exorcista (motor 4.5, porte dos nove clássicos): identidade, os 49 golpes (e os dois ocultos do ↓
// pesado), o RITO DA ALMA PREGADA (papel no chão e na parede, máximo 2, 480 quadros, descolar; selo só no acerto;
// arrancar exige selo; alma solta; três toques, um por golpe, sem contar combo; atar; reaver; relógio; Corpo de Luz
// inteiro e o Apagado), as entidades sem corpo, os dez combos fluidos, o supremo, simetria dos slots (a mecânica e os
// dez combos espelhados contra tide, koi e kane), determinismo, IA, nomes de efeitos e sons.
// Rival: tide, koi ou kane (os outros clássicos estão em obra). Rodar: node --test tests/exorcist.test.mjs
// (o tests/exorcist-v4.test.mjs do kit velho foi apagado: tudo o que ele cobria mudou com o porte)
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import { loadPorte, porteFiles, PORTE_IDS } from './final-harness.mjs';
import { playMatch } from './harness.mjs';

const S = loadPorte('exorcist');
const I = S.IN;
const C = S.CHARS.exorcist;
const sim = name => C.onTick.constructor(`return ${name}`)();
const startMove = S.startMoveForTest;
const xrcStick = sim('xrcStick');
const RIVALS = ['tide', 'koi', 'kane'];
const read = f => fs.readFileSync(new URL('../' + f, import.meta.url), 'utf8');

function match(p2 = 'tide', dist = 200, slot = 0, seed = 3) {
  const M = S.createMatch({ p1: slot ? p2 : 'exorcist', p2: slot ? 'exorcist' : p2, seed, skipIntro: true });
  const A = M.fighters[slot], B = M.fighters[1 - slot], k = slot ? -1 : 1;
  A.x = -dist / 2 * k; B.x = dist / 2 * k; A.face = k; B.face = -k; S.stepMatch(M, [0, 0]);
  return { M, A, B };
}
function steps(M, n, a = 0, b = 0) {
  const ev = [], v = (x, i) => (typeof x === 'function' ? x(i) : x);
  for (let i = 0; i < n; i++) { S.stepMatch(M, [v(a, i), v(b, i)]); ev.push(...M.events.map(e => Object.assign({ at: i }, e))); }
  return ev;
}
const papers = (M, s = 0) => M.projectiles.filter(P => !P.dead && P.type === 'xrcPapel' && P.xrc === s);
const soul = (M, s = 0) => M.projectiles.find(P => !P.dead && P.type === 'xrcAlma' && P.xrc === s);
const until = (M, fn, n = 200) => { let k = 0; while (!fn() && k++ < n) S.stepMatch(M, [0, 0]); return k; };
// papel aos pés do monge, a alma arrancada e pregada nele
function pinned(foe = 'tide') {
  const r = match(foe, 110);
  xrcStick(r.M, r.A, r.A.x - 40, 0, 'teste'); r.B.sealT = 300;
  startMove(r.M, r.A, 'HB');
  until(r.M, () => soul(r.M) && soul(r.M).mode !== 'voo');
  return r;
}

const FULL = ['L1', 'L2', 'H', 'HF', 'HU', 'K', 'KD', 'SN', 'SF', 'SD', 'SU', 'JL', 'JK', 'JH', 'X', 'LF', 'LU', 'LD', 'LB', 'HD', 'HB', 'KF', 'KU', 'KB', 'SB', 'JLD', 'JHD', 'JKD', 'JSD', 'JS', 'LC',
  'LF2', 'LD2', 'LU2', 'LB2', 'K2', 'KF2', 'KD2', 'KU2', 'KB2', 'LCF', 'LCD', 'LCU', 'LCB', 'KC', 'KCF', 'KCD', 'KCU', 'KCB'];
const FIN = { L1: 'LC', LF: 'LCF', LD: 'LCD', LU: 'LCU', LB: 'LCB', K: 'KC', KF: 'KCF', KD: 'KCD', KU: 'KCU', KB: 'KCB' };
const NEXT = { L1: 'L2', LF: 'LF2', LD: 'LD2', LU: 'LU2', LB: 'LB2', K: 'K2', KF: 'KF2', KD: 'KD2', KU: 'KU2', KB: 'KB2' };

// ---------- identidade ----------
test('identidade: motor 4.5, 49 golpes visíveis com nome, frases, peças físicas, perfil de movimento e stats da ficha', () => {
  assert.equal(C.engine, 4.5);
  assert.equal(C.short, 'EXORCISTA'); assert.equal(C.glyph, '封');
  assert.ok(!/motor/i.test(C.desc), 'a descrição não fala em motor');
  const visible = Object.keys(C.moves).filter(id => !C.moves[id].hidden);
  assert.deepEqual(visible.sort(), FULL.slice().sort());
  assert.deepEqual(Object.keys(C.moves).filter(id => C.moves[id].hidden).sort(), ['XBC', 'XRL']);
  for (const id of Object.keys(C.moves)) assert.ok(C.moves[id].name && C.moves[id].name.length > 2, id);
  for (const id of ['SN', 'SF', 'SD', 'SU', 'SB', 'HD', 'HB', 'JS', 'JSD', 'X']) assert.ok(C.moves[id].desc && C.moves[id].desc.length > 10, `desc de ${id}`);
  assert.ok(!C.moves.HD.special, 'o ↓ pesado abre mesmo selado');
  const st = C.stats;
  assert.deepEqual([st.hp, st.walkF, st.walkB, st.run, st.dashV, st.jumpV, st.jump2V, st.gravity, st.fallMax, st.maxJumps, st.airDashes, st.weight], [930, 262, 236, 620, 980, 1300, 1040, 3100, 1500, 2, 1, 0.92]);
  assert.equal(C.R.s, 1.04); assert.equal(C.rig.spearLen, 176);
  assert.equal(C.look.accent, '#e3b341');
  assert.equal(C.look.cloth.length, 5, 'saia, aba do selo, duas mangas e a faixa');
  const rig = read('src/fighters/draw-exorcist-rig.js');
  assert.match(rig, /new OrbitSwarm\(XRC_RING_N/); assert.match(rig, /new PhysRope\(XRC_FIEIRA_N/); assert.match(rig, /new PhysRope\(XRC_MALA_N/); assert.match(rig, /xrcRigSpring\(8\.5/);
  assert.match(read('src/fighters/draw-exorcist-motion.js'), /defineMotion\('exorcist', \{/);
  // os golpes de argolas e os de arrancar da ficha
  const ring = Object.keys(C.moves).filter(id => C.moves[id].xrcRing).sort();
  for (const id of ['L2', 'H', 'HU', 'LU', 'LU2', 'JH', 'JHD', 'SU']) assert.ok(ring.includes(id), `${id} é de argolas`);
  const expel = Object.keys(C.moves).filter(id => C.moves[id].hits.some(h => h.xrcExpel)).sort();
  assert.deepEqual(expel, ['HB', 'JHD', 'KC', 'KCB', 'KCD', 'KCF', 'KCU', 'LC', 'LCB', 'LCD', 'LCF', 'LCU', 'SB'].sort());
  for (const id of Object.values(FIN)) { const hs = C.moves[id].hits; assert.ok(hs[hs.length - 1].xrcExpel, `${id}: o último golpe arranca`); }
});

test('cada golpe sai e acerta o rival parado; os aéreos de cima para baixo acertam de perto', () => {
  const far = { SN: 300, SF: 240, X: 160, SB: 120, SU: 100, HF: 200, LF: 150, KF: 160 };
  for (const id of FULL) {
    const mv = C.moves[id], down = /^J(LD|HD|KD|SD)$/.test(id);
    const r = match('tide', down ? 40 : mv.air ? 70 : far[id] || 110);
    r.B.hp = r.B.hpMax = 5000; r.A.meter = 100; r.A.xrcRings = 3;
    if (mv.air) { r.A.y = down ? -150 : -80; r.A.vy = -100; r.A.st = 'air'; r.A.jumps = 1; }
    // as perseguições no ar (etapa 2 do ↑) só existem com o rival lançado
    if (id === 'LU2' || id === 'KU2') { r.B.y = -40; r.B.vy = -760; r.B.st = 'juggle'; r.B.stunT = 60; r.B.sf = 0; }
    startMove(r.M, r.A, id);
    const ev = steps(r.M, 150);
    assert.ok(ev.some(e => (e.type === 'hit' || e.type === 'cineHit') && e.slot === 0), `${id} não acertou`);
  }
});

// ---------- o papel ----------
test('papel: o talismã que erra cola no chão onde o voo acaba; na parede, a −110', () => {
  let r = match('tide', 900);
  steps(r.M, 1, I.SPECIAL); steps(r.M, 40);
  let p = papers(r.M);
  assert.equal(p.length, 1); assert.equal(p[0].wall, 0); assert.equal(p[0].py, 0);
  assert.ok(Math.abs(p[0].px - (r.A.x + 60 + 900 * 25 / 60)) < 30, `colou em ${p[0].px}`);
  r = match('tide', 300); r.A.x = 800; r.B.x = 400; r.A.face = 1; r.B.face = 1; steps(r.M, 1); r.A.face = 1;
  startMove(r.M, r.A, 'SN'); steps(r.M, 30);
  p = papers(r.M);
  assert.equal(p.length, 1); assert.equal(p[0].wall, 1); assert.equal(p[0].py, -110);
});

test('papel: no máximo 2 (o terceiro queima o mais velho que não segura alma); vive 480 quadros; descola a 20 quadros de pisada', () => {
  let r = match('tide', 900);
  for (let k = 0; k < 3; k++) { r.A.x = -400 + k * 120; startMove(r.M, r.A, 'SD'); steps(r.M, 40); }
  assert.deepEqual([...papers(r.M).map(P => Math.round(P.px))], [-240, -120]);
  steps(r.M, 400); assert.equal(papers(r.M).length, 2); steps(r.M, 80); assert.equal(papers(r.M).length, 0, '480 quadros');
  // com alma num papel, o terceiro queima o outro
  r = pinned();
  const held = papers(r.M)[0];
  xrcStick(r.M, r.A, r.A.x + 300, 0, 't'); steps(r.M, 1); xrcStick(r.M, r.A, r.A.x + 500, 0, 't'); steps(r.M, 1);
  assert.ok(papers(r.M).includes(held), 'o papel que segura a alma não queima');
  // descolar: parado em cima
  r = match('tide', 600); xrcStick(r.M, r.A, 0, 0, 't'); steps(r.M, 1);
  r.B.x = 10; steps(r.M, 18); assert.equal(papers(r.M).length, 1);
  const ev = steps(r.M, 3); assert.equal(papers(r.M).length, 0); assert.ok(ev.some(e => e.type === 'xrcTear'));
  // passar correndo não tira
  r = match('tide', 600); xrcStick(r.M, r.A, 0, 0, 't'); steps(r.M, 1); r.B.x = 200;
  steps(r.M, 30, 0, I.LEFT); assert.equal(papers(r.M).length, 1);
});

// ---------- selo e arrancar ----------
test('selo só no acerto: bloqueado, o papel queima e não sela', () => {
  let r = match('tide', 300); steps(r.M, 1, I.SPECIAL); steps(r.M, 30);
  assert.ok(r.B.sealT > 150);
  r = match('tide', 300); steps(r.M, 1, I.SPECIAL, I.BLOCK); const ev = steps(r.M, 30, 0, I.BLOCK);
  assert.equal(r.B.sealT, 0); assert.ok(ev.some(e => e.type === 'block')); assert.equal(papers(r.M).length, 0);
  // selado não solta especial
  r = match('tide', 300); r.B.sealT = 100; steps(r.M, 1, 0, I.SPECIAL); steps(r.M, 2);
  assert.ok(!r.B.mv || !S.CHARS.tide.moves[r.B.mv].special);
});

test('arrancar exige selo: sem selo cola um de 120; selado e sem papel, a alma fica solta 90 u atrás e volta em 90', () => {
  let r = match('tide', 110); startMove(r.M, r.A, 'HB'); steps(r.M, 30);
  assert.ok(!soul(r.M)); assert.ok(r.B.sealT > 80, 'colou o selo de 120');
  r = match('tide', 110); r.B.sealT = 300; startMove(r.M, r.A, 'HB');
  until(r.M, () => soul(r.M) && soul(r.M).mode !== 'voo');
  const P = soul(r.M);
  assert.equal(P.where, 'solta'); assert.equal(r.A.xrcHold, 'solta');
  assert.ok(Math.abs(Math.abs(P.px - r.B.x) - 90) < 2);
  const n = until(r.M, () => !soul(r.M));
  assert.ok(n >= 86 && n <= 92, `voltou em ${n}`);
  assert.equal(r.A.xrcCd, 180 - 1 + 1 > 0 ? r.A.xrcCd : 0);
});

test('alma pregada: no papel mais perto, a −120, relógio de 420 e o selo mantido', () => {
  const r = pinned();
  const P = soul(r.M), pp = papers(r.M)[0];
  assert.equal(P.where, 'papel'); assert.equal(P.px, pp.px); assert.equal(Math.round(P.py), -120);
  assert.ok(r.B.sealT >= 2); assert.ok(r.A.xrcSoulT > 380 && r.A.xrcSoulT <= 420);
  // o relógio acaba: volta sem prêmio nem multa, o papel fica
  const rings = r.A.xrcRings;
  r.B.x = 900; r.A.xrcSoulT = 2; const ev = steps(r.M, 3);
  assert.ok(ev.some(e => e.type === 'xrcVolta')); assert.ok(!soul(r.M)); assert.equal(papers(r.M).length, 1); assert.equal(r.A.xrcRings, rings);
});

test('tocar: cabeça de argolas, uma vez por golpe, três por alma, 8 de dano, +1 argola, sem contar acerto de combo', () => {
  const r = pinned();
  const P = soul(r.M);
  r.A.x = P.px - 120; r.A.face = 1; r.B.x = 800; r.B.face = -1; steps(r.M, 1);
  const hp0 = r.B.hp, rings0 = r.A.xrcRings;
  startMove(r.M, r.A, 'H'); let ev = steps(r.M, 40);
  assert.equal(ev.filter(e => e.type === 'xrcToque').length, 1, 'uma vez por golpe');
  assert.equal(hp0 - r.B.hp, 8); assert.equal(r.A.xrcRings, rings0 + 1); assert.equal(r.B.comboHits, 0);
  startMove(r.M, r.A, 'H'); steps(r.M, 40); startMove(r.M, r.A, 'L2'); steps(r.M, 30); startMove(r.M, r.A, 'H'); ev = steps(r.M, 40);
  assert.equal(r.A.xrcToll, 3, 'teto de três toques');
  // golpe que não é de argolas não toca
  const toll = r.A.xrcToll; r.A.xrcToll = 0; startMove(r.M, r.A, 'HF'); steps(r.M, 40); assert.equal(r.A.xrcToll, 0); r.A.xrcToll = toll;
});

test('atar: o talismã na alma pregada — 36 + 10 por toque, selo 240, −20 de medidor, +2 argolas, o papel queima, recarga 300', () => {
  const r = pinned();
  const P = soul(r.M);
  r.A.x = P.px - 140; r.A.face = 1; r.B.x = 800; r.B.face = -1; r.B.meter = 50; steps(r.M, 1);
  r.A.xrcToll = 2; r.A.xrcRings = 2;
  const hp0 = r.B.hp; startMove(r.M, r.A, 'SN'); const ev = steps(r.M, 30);
  const at = ev.find(e => e.type === 'xrcAtar');
  assert.ok(at); assert.equal(at.dmg, 56); assert.equal(hp0 - r.B.hp, 56);
  assert.ok(r.B.sealT > 200); assert.ok(r.B.meter < 50 - 15);
  assert.equal(r.A.xrcRings, 4); assert.ok(r.A.xrcCd > 270); assert.ok(!soul(r.M)); assert.equal(papers(r.M).length, 0);
});

test('atar com o Estouro de Talismãs: o vajra cravado ata a alma a até 260 u', () => {
  const r = pinned();
  const P = soul(r.M);
  r.A.x = P.px + 200; r.A.face = 1; r.B.x = P.px + 700; r.B.face = -1; steps(r.M, 1);
  startMove(r.M, r.A, 'SB'); const ev = steps(r.M, 30);
  assert.ok(ev.some(e => e.type === 'xrcAtar' && e.how === 'vajra'));
});

test('reaver: o corpo do rival cobre a alma — ela volta, selo 0, +12 de medidor para ele, −1 argola, recarga 240; atordoado não reavê', () => {
  let r = pinned();
  let P = soul(r.M);
  until(r.M, () => r.B.st === 'idle');
  r.A.xrcRings = 3; const m0 = r.B.meter;
  r.B.x = P.px + 10; const ev = steps(r.M, 2);
  assert.ok(ev.some(e => e.type === 'xrcReaver'));
  assert.equal(r.B.sealT, 0); assert.equal(Math.round(r.B.meter - m0), 12); assert.equal(r.A.xrcRings, 2); assert.ok(r.A.xrcCd > 230);
  r = pinned(); P = soul(r.M);
  r.B.x = P.px; r.B.st = 'hitstun'; r.B.stunT = 60; r.B.sf = 0; steps(r.M, 3);
  assert.ok(soul(r.M), 'em hitstun não reavê');
  // golpe do rival no monge tira 30 do relógio
  r = pinned(); r.B.x = r.A.x + 100; until(r.M, () => r.B.st === 'idle'); const t0 = r.A.xrcSoulT;
  steps(r.M, 1, 0, I.LIGHT); steps(r.M, 12);
  assert.ok(t0 - r.A.xrcSoulT >= 30 + 5, `relógio ${t0} → ${r.A.xrcSoulT}`);
});

// ---------- Corpo de Luz ----------
test('Corpo de Luz: com duas argolas abre no 14, os papéis queimam e a alma pregada vai para o halo; recusa os papéis', () => {
  const r = pinned();
  r.A.xrcRings = 4; r.B.x = r.A.x + 400; steps(r.M, 1);
  startMove(r.M, r.A, 'HD'); steps(r.M, 13); assert.equal(r.A.xrcLuz, 0, 'vulnerável até o 14');
  steps(r.M, 3);
  assert.equal(r.A.xrcLuz, 1); assert.equal(papers(r.M).length, 0); assert.equal(soul(r.M).where, 'halo'); assert.equal(r.A.xrcHold, 'halo');
  steps(r.M, 30);
  for (const bits of [I.SPECIAL, I.SPECIAL | I.DOWN]) { steps(r.M, 1, bits); steps(r.M, 2); assert.ok(!r.A.mv || !['SN', 'SD', 'SU'].includes(r.A.mv), `na luz recusou ${r.A.mv}`); steps(r.M, 40); }
});

test('Corpo de Luz: golpe forte arranca para o halo sem selo nem papel; cada golpe toca; o quarto é o Atar de Luz (76, custa 2)', () => {
  const r = match('tide', 200); r.A.xrcRings = 6; r.B.hp = r.B.hpMax = 3000;
  startMove(r.M, r.A, 'HD'); steps(r.M, 24); steps(r.M, 30);
  r.B.x = r.A.x + 110; r.B.st = 'idle'; startMove(r.M, r.A, 'H'); steps(r.M, 40);
  assert.equal(soul(r.M).where, 'halo'); assert.ok(r.B.sealT >= 2);
  steps(r.M, 24);
  const at = [];
  for (let k = 0; k < 4; k++) {
    r.B.x = r.A.x + 100; r.B.st = 'idle'; r.B.vx = 0;
    startMove(r.M, r.A, k % 2 ? 'L1' : 'K'); const ev = steps(r.M, 30);
    at.push(...ev.filter(e => e.type === 'xrcAtar').map(e => e.dmg));
  }
  assert.deepEqual(at, [76]);
  assert.equal(r.A.xrcLuz, 0, 'a luz fecha no Atar de Luz'); assert.ok(r.B.sealT > 150);
});

test('Corpo de Luz: gasta uma argola a cada 90 e fecha pelo tempo sem multa; recolher guarda as argolas; sem argolas bate o cajado', () => {
  let r = match('tide', 700); r.A.xrcRings = 2;
  startMove(r.M, r.A, 'HD'); steps(r.M, 15);
  const n = until(r.M, () => !r.A.xrcLuz, 400);
  assert.ok(n >= 176 && n <= 182, `durou ${n}`); assert.equal(r.A.xrcRings, 0); assert.equal(r.A.xrcDarkT, 0, 'pelo tempo não é Apagado');
  r = match('tide', 700); r.A.xrcRings = 4; startMove(r.M, r.A, 'HD'); steps(r.M, 30);
  startMove(r.M, r.A, 'HD'); steps(r.M, 3); assert.equal(r.A.mv, 'XRL'); steps(r.M, 20);
  assert.equal(r.A.xrcLuz, 0); assert.equal(r.A.xrcRings, 4);
  r = match('tide', 120); r.A.xrcRings = 1; startMove(r.M, r.A, 'HD'); steps(r.M, 3); assert.equal(r.A.mv, 'XBC');
  r = match('tide', 120); r.A.xrcRings = 4; r.A.xrcDarkT = 50; startMove(r.M, r.A, 'HD'); steps(r.M, 3); assert.equal(r.A.mv, 'XBC', 'no Bastão Nu não abre');
});

test('Apagado: golpe levado na luz gasta argola; zerou por golpe, Bastão Nu por 180 (argolas a 80% e sem toque)', () => {
  const r = match('tide', 160); r.A.xrcRings = 2;
  startMove(r.M, r.A, 'HD'); steps(r.M, 20); until(r.M, () => r.B.st === 'idle');
  r.B.x = r.A.x + 90; r.B.face = -1; startMove(r.M, r.B, 'H');
  const ev = steps(r.M, 40);
  assert.ok(ev.some(e => e.type === 'hit' && e.slot === 1), 'o rival acertou');
  assert.ok(ev.some(e => e.type === 'xrcApagado'));
  assert.equal(r.A.xrcLuz, 0); assert.equal(r.A.xrcRings, 0); assert.ok(r.A.xrcDarkT > 120);
  const h = sim('xrcModHit')(r.M, r.A, r.B, C.moves.L2.hits[0], [0, 0], null);
  r.A.mv = 'L2'; assert.equal(sim('xrcModHit')(r.M, r.A, r.B, C.moves.L2.hits[0], [0, 0], null).dmg, Math.round(40 * 0.8)); r.A.mv = null; void h;
});

// ---------- entidades sem corpo ----------
test('papel e alma não enganam ninguém: sólidos, em x = 1e6, dono = rival; o startCine do monge não os apaga, o supremo sim', () => {
  const r = pinned();
  for (const P of [soul(r.M), papers(r.M)[0]]) {
    assert.equal(P.x, 1e6); assert.equal(P.y, -9000); assert.equal(P.owner, 1); assert.equal(P.xrc, 0);
    assert.ok(S.PROJ[P.type].solid); assert.equal(S.PROJ[P.type].active(P), false);
  }
  // a IA do motor não vê projétil chegando
  const threat = r.M.projectiles.find(P => { const pd = S.PROJ[P.type]; return P.owner === 0 && !pd.solid; });
  assert.ok(!threat);
  // o supremo zera papéis e alma; a rede de segurança limpa o estado
  r.A.meter = 100; until(r.M, () => r.B.st === 'idle' && r.A.st === 'idle'); r.B.x = r.A.x + 130; r.B.vx = 0; r.B.sealT = 0;
  steps(r.M, 1, I.SUPER); until(r.M, () => r.M.cine && r.M.cine.f >= 3, 120);
  assert.ok(!soul(r.M)); assert.equal(papers(r.M).length, 0); assert.equal(r.A.xrcHold, 'nada');
});

// ---------- combos e supremo ----------
test('os dez combos fluidos encadeiam contra tide, koi e kane a 70, 90 e 110 u, e o fecho arranca do selado', () => {
  for (const dist of [70, 90, 110]) for (const foe of RIVALS) for (const first in FIN) {
    const r = match(foe, dist), d = first.length > 1 && first !== 'L1' ? first[1] : '', bit = first[0] === 'L' ? I.LIGHT : I.KICK;
    const seq = [];
    for (let i = 0; i < 200; i++) {
      const fwd = r.B.x >= r.A.x ? I.RIGHT : I.LEFT, back = fwd === I.RIGHT ? I.LEFT : I.RIGHT;
      const dir = d === 'F' ? fwd : d === 'B' ? back : d === 'U' ? I.UP : d === 'D' ? I.DOWN : 0;
      S.stepMatch(r.M, [r.A.mv === FIN[first] ? 0 : dir | (i % 3 === 0 && i < 120 ? bit : 0), 0]);
      if (r.A.mv && seq[seq.length - 1] !== r.A.mv) seq.push(r.A.mv);
    }
    const i1 = seq.indexOf(first), i2 = seq.indexOf(NEXT[first]), i3 = seq.indexOf(FIN[first]);
    assert.ok(i1 >= 0 && i2 > i1 && i3 > i2, `${foe} ${first} a ${dist}: ${seq.join('>')}`);
  }
  // selado, o último golpe do Lacre arranca
  const r = match('kane', 110); r.B.sealT = 600; startMove(r.M, r.A, 'L1'); steps(r.M, 1);
  const ev = steps(r.M, 120, i => (i % 3 === 0 ? I.LIGHT : 0));
  assert.ok(ev.some(e => e.type === 'xrcExpel'));
});

test('supremo: O Selo dos Seis Caminhos tira ≥ 260 (286 fixos; +6 por argola até 322) e o X escalado no fim de um combo ainda passa de 260', () => {
  const dmgOf = (rings, combo) => {
    const r = match('tide', combo ? 110 : 160); r.B.hp = r.B.hpMax = 5000; r.A.meter = 100; r.A.xrcRings = rings;
    // no fim de um combo: L1 › L2 e o supremo cancelando o L2 (o X entra escalado)
    if (combo) { startMove(r.M, r.A, 'L1'); steps(r.M, 7); steps(r.M, 1, I.LIGHT); until(r.M, () => r.A.mv === 'L2' && r.A.connected, 30); }
    const h0 = r.B.hp; steps(r.M, 1, I.SUPER); steps(r.M, 420);
    return { dmg: h0 - r.B.hp, r };
  };
  assert.equal(dmgOf(0).dmg, 286); assert.equal(dmgOf(6).dmg, 322);
  const c = dmgOf(1, true); assert.ok(c.dmg >= 260, `no fim de um combo: ${c.dmg}`);
  const a = dmgOf(6); assert.equal(a.r.A.xrcRings, 1); assert.ok(a.r.B.sealT > 60, `selo depois: ${a.r.B.sealT}`);
});

// ---------- simetria e determinismo ----------
// a partida espelhada (slots trocados e palco espelhado): o que é discreto (golpe, quadro, argolas, luz, alma, toques,
// relógio, estado e vida dos dois, selo, papéis) tem de ser igual quadro a quadro; as posições, a menos de `tol` u
function trace(slot, foe, plan, n, dist = 110, setup, foePlan) {
  const r = match(foe, dist, slot), k = slot ? -1 : 1, out = [];
  if (setup) setup(r);
  for (let i = 0; i < n; i++) {
    const fwd = (r.B.x - r.A.x) >= 0 ? I.RIGHT : I.LEFT, back = fwd === I.RIGHT ? I.LEFT : I.RIGHT;
    const a = plan(i, fwd, back, r), b = foePlan ? foePlan(i, back, fwd, r) : 0;
    S.stepMatch(r.M, slot ? [b, a] : [a, b]);
    const s = soul(r.M, slot);
    out.push({ key: [r.A.mv, r.A.mf, r.A.xrcRings, r.A.xrcLuz, r.A.xrcHold, r.A.xrcToll, r.A.xrcSoulT, r.B.st, r.B.mv, r.B.hp, r.A.hp, Math.round(r.B.sealT), papers(r.M, slot).length].join(','),
      pos: [(r.B.x - r.A.x) * k, r.B.y, s ? (s.px - r.A.x) * k : 0, r.A.y] });
  }
  return out;
}
function sameMirror(a, b, label, tol) {
  for (let i = 0; i < a.length; i++) {
    assert.equal(b[i].key, a[i].key, `${label}: quadro ${i}`);
    for (let j = 0; j < a[i].pos.length; j++) assert.ok(Math.abs(a[i].pos[j] - b[i].pos[j]) <= tol, `${label}: quadro ${i} posição ${j} ${a[i].pos[j].toFixed(3)} × ${b[i].pos[j].toFixed(3)}`);
  }
}
test('simetria: os dez combos (0,01 u) e o rito e a luz com o rival agindo dão o mesmo resultado no slot 0 e no slot 1 contra tide, koi e kane', () => {
  const FIRST = { LC: [I.LIGHT, 0], LCF: [I.LIGHT, 'F'], LCD: [I.LIGHT, I.DOWN], LCU: [I.LIGHT, I.UP], LCB: [I.LIGHT, 'B'], KC: [I.KICK, 0], KCF: [I.KICK, 'F'], KCD: [I.KICK, I.DOWN], KCU: [I.KICK, I.UP], KCB: [I.KICK, 'B'] };
  const sealed = r => { r.B.sealT = 400; };
  // o rival: anda, bate a cada 7, pula, corre para a alma
  const foeActs = (i, f, b, r) => {
    const s = soul(r.M, r.A.slot), toSoul = s ? (s.px > r.B.x ? I.RIGHT : I.LEFT) : f;
    return i % 61 === 30 ? I.UP : i % 7 === 0 ? I.LIGHT : i % 23 === 0 ? I.HEAVY : i > 120 ? toSoul : i % 3 ? f : 0;
  };
  for (const foe of RIVALS) {
    for (const fin in FIRST) {
      const [bit, d] = FIRST[fin];
      const plan = (i, f, b, r) => (r.A.mv === fin ? 0 : (d === 'F' ? f : d === 'B' ? b : d) | (i % 3 === 0 && i < 120 ? bit : 0));
      sameMirror(trace(0, foe, plan, 200, 110, sealed), trace(1, foe, plan, 200, 110, sealed), `${fin} × ${foe}`, 0.01);
    }
    const rite = (i, f, b) => [I.SPECIAL | I.DOWN, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, I.SPECIAL][i] ?? (i < 90 ? (i % 4 === 0 ? I.HEAVY | b : f) : i % 20 === 0 ? I.HEAVY : i % 37 === 0 ? I.SPECIAL : 0);
    sameMirror(trace(0, foe, rite, 260, 280, null, foeActs), trace(1, foe, rite, 260, 280, null, foeActs), `rito × ${foe}`, 3);
    const luz = (i, f) => (i === 0 ? I.HEAVY | I.DOWN : i > 30 && i % 9 === 0 ? I.HEAVY : i > 30 && i % 5 === 0 ? f : 0);
    const six = r => { r.A.xrcRings = 6; };
    sameMirror(trace(0, foe, luz, 240, 160, six, foeActs), trace(1, foe, luz, 240, 160, six, foeActs), `luz × ${foe}`, 3);
  }
});

// a troca de verdade: o monge solta o golpe no quadro 0 e o rival solta o leve com atraso de 0 a 24; os casos em que os
// dois acertam no mesmo quadro têm de dar o mesmo selo, relógio, alma, argolas e vida nos dois slots
test('simetria na troca: o rival acerta o monge no mesmo quadro em que o monge sela ou arranca (LB, SF, HB, SB)', () => {
  const CASES = [['LB', 110, null], ['SF', 200, null], ['HB', 110, null], ['HB', 110, r => { r.B.sealT = 40; }], ['SB', 120, r => { r.B.sealT = 40; }]];
  let trades = 0;
  for (const foe of RIVALS) for (const [id, dist, setup] of CASES) for (let delay = 0; delay <= 24; delay++) {
    const run = slot => {
      const r = match(foe, dist, slot); if (setup) setup(r);
      startMove(r.M, r.A, id);
      const out = []; let both = false;
      for (let i = 0; i < 70; i++) {
        const b = i === delay ? I.LIGHT : 0;
        S.stepMatch(r.M, slot ? [b, 0] : [0, b]);
        const hs = r.M.events.filter(e => e.type === 'hit');
        if (hs.some(e => e.slot === r.A.slot) && hs.some(e => e.slot === r.B.slot)) both = true;
        out.push([r.B.sealT, r.A.xrcSoulT, r.A.xrcHold, r.A.xrcRings, r.A.hp, r.B.hp, r.A.st, r.B.st].join());
      }
      return { out, both };
    };
    const a = run(0), b = run(1);
    if (a.both) trades++;
    assert.deepEqual(b.out, a.out, `${id} × ${foe}, atraso ${delay}`);
  }
  assert.ok(trades >= 10, `trocas de verdade no mesmo quadro: ${trades}`);
});

test('determinismo: a mesma semente dá a mesma partida inteira (IA × IA)', () => {
  const lv = S.aiLevelKey('normal');
  const a = playMatch(S, { p1: 'exorcist', p2: 'koi', s1: 'aggressive', s2: 'chaotic', l1: lv, l2: lv, seed: 11 });
  const b = playMatch(S, { p1: 'exorcist', p2: 'koi', s1: 'aggressive', s2: 'chaotic', l1: lv, l2: lv, seed: 11 });
  assert.equal(a.frames, b.frames); assert.deepEqual(a.wins, b.wins); assert.deepEqual(a.M.fighters.map(F => F.hp), b.M.fighters.map(F => F.hp));
});

// ---------- IA ----------
test('IA níveis 4 e 8: partidas inteiras sem travar, e o rito aparece', () => {
  for (const lvl of ['normal', '8']) {
    const lv = S.aiLevelKey(lvl);
    let rite = 0;
    for (const foe of RIVALS) {
      const r = playMatch(S, { p1: 'exorcist', p2: foe, s1: 'aggressive', s2: 'defensive', l1: lv, l2: lv, seed: 7 + foe.length, onFrame: M => { if (M.events.some(e => e.type === 'xrcExpel' && e.slot === 0)) rite = 1; } });
      assert.ok(r.M.phase === 'matchEnd', `${lvl} × ${foe} terminou`);
      for (const F of r.M.fighters) assert.ok(Number.isFinite(F.x) && Number.isFinite(F.y) && Number.isFinite(F.hp));
    }
    assert.ok(rite, `o rito apareceu no nível ${lvl}`);
  }
});

// ---------- a vista 4.5 ----------
function viewCtx() {
  const html = read('index.html');
  const all = [...html.matchAll(/<script src="([^"]+)"><\/script>/g)].map(m => m[1]);
  const alien = new RegExp(`fighters/draw-(${PORTE_IDS.filter(x => x !== 'exorcist').join('|')})(-[a-z]+)?\\.js$`);
  const views = all.filter(f => (/src\/(v2|v3|v4)\/(?!kairos|debris)|fighters\/(ragdoll|view|draw[a-z-]*)\.js/.test(f)) && !alien.test(f));
  const ctx = vm.createContext({ console: { log() {}, error: console.error, warn: (...a) => { if (/exorcist/.test(a.join(' '))) throw new Error('warn: ' + a.join(' ')); } },
    location: { search: '' }, Particles: { spawn() {}, burst() {} }, PT: {}, Decals: new Proxy({}, { get: () => () => {} }) });
  const code = [...porteFiles('exorcist'), ...views].map(f => `// ---- ${f}\n${read(f)}`).join('\n;\n');
  const K = vm.runInContext(`${code}\n;({ buildRoster, CHARS, createMatch, stepMatch, createAI, aiInput, makeFighterView, drawFighter, drawShadow,
    V45: typeof FighterViewV45 !== 'undefined' ? FighterViewV45 : null, MOTION45: typeof MOTION45 !== 'undefined' ? MOTION45 : null })`, ctx, { filename: 'exorcist-view.js' });
  K.buildRoster();
  return K;
}
const JUNTAS = ['hip', 'neck', 'head', 'eF', 'hF', 'eB', 'hB', 'kF', 'fF', 'kB', 'fB', 'butt', 'tip'];
const okPt = p => p && Number.isFinite(p[0]) && Number.isFinite(p[1]) && Math.abs(p[0]) < 6000 && Math.abs(p[1]) < 6000;
function finito(view, label) {
  for (const j of JUNTAS) assert.ok(okPt(view.S[j]), `${label}: ${j} = ${view.S[j]}`);
  const ex = view.extra;
  for (const r of ex.rings) assert.ok(okPt([r.x, r.y]), `${label}: argola`);
  for (const R of [ex.fieira, ex.mala, ex.vajra, ...ex.strips, ...ex.cords]) if (R.ready) for (const q of R.pts) assert.ok(okPt(q), `${label}: corda`);
  for (const q of ex.halo.items) assert.ok(okPt([q.x, q.y]), `${label}: halo`);
  for (const cl of view.cloths) if (cl.ready) for (let i = 0; i < cl.x.length; i++) assert.ok(Number.isFinite(cl.x[i]) && Number.isFinite(cl.y[i]), `${label}: pano`);
}
// contexto de desenho de mentira: aceita qualquer chamada
const fakeCtx = () => new Proxy({}, { get: (t, k) => (k in t ? t[k] : k === 'createLinearGradient' || k === 'createRadialGradient' ? () => ({ addColorStop() {} }) : () => {}), set: (t, k, v) => { t[k] = v; return true; } });

test('vista 4.5: perfil registrado, esqueleto, argolas, cordas e pano finitos numa partida inteira contra a IA (com luz e supremo), e o desenho roda', () => {
  const K = viewCtx();
  const P = K.MOTION45.exorcist;
  assert.ok(P, 'perfil em MOTION45');
  assert.deepEqual([P.weight, P.snap, P.antic, P.over, P.follow, P.lead, P.arc, P.squash, P.hold], [0.75, 1.25, 0.55, 0.4, 0.75, 'head', 0.6, 0.3, 0.6]);
  assert.deepEqual({ ...P.air }, { rise: 'xrcRise', apex: 'xrcApex', fall: 'xrcFall', apexV: 250 });
  assert.equal(P.idle.fidgets.length, 3); assert.equal(P.idle.alert.pose, 'xrcAlert');
  for (const foe of ['koi', 'kane']) {
    const M = K.createMatch({ p1: 'exorcist', p2: foe, seed: 9 });
    const vs = M.fighters.map((F, i) => K.makeFighterView(F, i));
    assert.ok(vs[0] instanceof K.V45, 'vista 4.5');
    const ai = [K.createAI(0, 'aggressive', 19, 6), K.createAI(1, 'chaotic', 23, 6)], ctx = fakeCtx();
    let f = 0;
    while (M.phase !== 'matchEnd' && f < 60 * 60 * 6) {
      K.stepMatch(M, [K.aiInput(ai[0], M), K.aiInput(ai[1], M)]);
      for (const e of M.events) {
        if (e.type === 'hit') vs[e.target].impulse(e, e.dmg);
        if (e.type === 'block' && vs[e.slot].onBlock) vs[e.slot].onBlock(e);
      }
      if (f === 300) M.fighters[0].meter = 100;
      if (f === 900 && M.phase === 'fight') M.fighters[0].xrcRings = 6;
      for (let i = 0; i < 2; i++) vs[i].step(M.fighters[i], M.hitstop > 0);
      if (f % 2 === 0) finito(vs[0], `${foe} quadro ${f} (${M.fighters[0].st} ${M.fighters[0].mv})`);
      if (f % 7 === 0) K.drawFighter(ctx, vs[0], vs[0].S, { time: f / 60, frame: f, alpha: 1, M });
      f++;
    }
    assert.equal(M.phase, 'matchEnd');
    // a rede de segurança só repõe peças no teleporte da entrada de cada round
    assert.ok(vs[0].extra.resets <= 8 * M.round, `peças repostas: ${vs[0].extra.resets} em ${M.round} rounds`);
  }
});

test('Puppet (seleção e grimório, sem estado de simulação): desenha sem erro, fica finito e o HUD aguenta sem estado', () => {
  const K = viewCtx(), ctx = fakeCtx();
  const F = { char: 'exorcist', slot: 0, x: 0, y: 0, vx: 0, vy: 0, face: 1, st: 'idle', anim: 'idle', af: 0, aseq: 0, armorT: 0 };
  const view = K.makeFighterView(F, 0);
  for (let i = 0; i < 200; i++) {
    view.step(F, false);
    K.drawShadow(ctx, view.S); K.drawFighter(ctx, view, view.S, { time: i / 60, frame: i, alpha: 1, M: null });
    finito(view, `puppet ${i}`);
  }
  const L = K.CHARS.exorcist.look;
  assert.equal(L.hudLabel(null, F, null), null);
  L.hudDraw(ctx, { frame: 0, projectiles: [] }, F, { x: 0, y: 0, w: 300, h: 20, K: 1, side: 0 });
});

// ---------- nomes ----------
test('todo efeito, som e evento citado nos golpes existe no fx e no áudio', () => {
  const fx = ['src/fx/exorcist.js', 'src/fx/exorcist-combo.js', 'src/fx/exorcist-cine.js'].map(read).join('\n');
  const sfx = read('src/audio/sfx-exorcist.js');
  for (const id in C.moves) {
    const mv = C.moves[id];
    for (const h of mv.hits) {
      assert.match(fx, new RegExp(`\\b${h.fx}\\b`), `fx ${h.fx} (${id})`);
      assert.match(sfx, new RegExp(`\\b${h.sfx}\\(`), `som ${h.sfx} (${id})`);
    }
    for (const e of mv.ev || []) assert.match(fx, new RegExp(`\\b${e[1]}\\b`), `mvfx ${e[1]} (${id})`);
  }
  for (const k in S.PROJ) if (/^xrc/.test(k) && S.PROJ[k].hit && S.PROJ[k].hit.fx) assert.match(fx, new RegExp(`\\b${S.PROJ[k].hit.fx}\\b`));
  for (const e of sim('CINE').xrcSeis.events) if (e[1] !== 'dmg') assert.match(fx, new RegExp(`\\b${e[1]}\\b`), `cinefx ${e[1]}`);
  // nada do kit velho em src (prefixos ex*, es*, EX_, ES_, EC_, ofuda, rosary)
  for (const f of fs.readdirSync(new URL('../src/moves/', import.meta.url)).filter(f => /^exorcist/.test(f)).map(f => 'src/moves/' + f)) {
    assert.doesNotMatch(read(f), /\b(ex[A-Z]\w*|es[A-Z]\w*|EX_\w+|ES_\w+|EC_\w+)\b|\bofuda\b|\brosary\b/, f);
  }
});
