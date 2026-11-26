// Testes do Constantino: Preço de Sangue (pagar segurando, dívida, força), Cobrança (aviso, roda, escapar, quem está
// dentro paga), abater com combos, Pacto de Sangue (a dívida muda de dono e os juros voltam), Sigilos, os combos fluidos, o
// supremo com a conta da dívida e o determinismo com a dívida correndo.
// Rodar: node --test tests/constantino.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import { loadSim, playMatch } from './harness.mjs';

const S = loadSim();
const I = S.IN;

function match(p2 = 'storm', dist = 110) {
  const M = S.createMatch({ p1: 'constantino', p2, seed: 3, skipIntro: true });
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

test('toque no especial sai de graça; segurar sai pago: tira vida e gera dívida', () => {
  let M = match('storm', 500);
  let A = M.fighters[0];
  const hp0 = A.hp;
  steps(M, 1, I.SPECIAL); steps(M, 40);
  assert.equal(A.hp, hp0, 'o toque não custa vida');
  assert.equal(A.ctnDebt, 0, 'o toque não gera dívida');

  M = match('storm', 500);
  A = M.fighters[0];
  const ev = steps(M, 40, i => (i < 24 ? I.SPECIAL : 0));
  const pay = ev.find(e => e.type === 'ctnPay');
  assert.ok(pay, 'segurar deveria pagar');
  assert.equal(pay.id, 'SN');
  assert.equal(A.hp, hp0 - pay.price);
  assert.ok(A.ctnDebt > 0);
  assert.ok(M.projectiles.some(P => P.type === 'ctnEmber' && P.o.paid), 'a versão paga é o rosto de sombra');
});

test('o pagamento nunca mata', () => {
  const M = match('storm', 500);
  const A = M.fighters[0];
  A.hp = 5;
  steps(M, 40, i => (i < 24 ? I.SPECIAL : 0));
  assert.equal(A.hp, 1);
  assert.notEqual(A.st, 'ko');
});

test('o soco pago bate muito mais forte que o de graça e quebra a guarda', () => {
  const dmgOf = (hold) => {
    const M = match('storm', 200);
    const ev = steps(M, 60, i => (hold ? (i < 22 ? I.SPECIAL | I.RIGHT : 0) : (i === 0 ? I.SPECIAL | I.RIGHT : 0)));
    return hits(ev)[0].dmg;
  };
  const free = dmgOf(false), paid = dmgOf(true);
  assert.ok(paid > free * 1.5, `pago ${paid}, de graça ${free}`);
  const M = match('storm', 200);
  const ev = steps(M, 50, i => (i < 22 ? I.SPECIAL | I.RIGHT : 0), I.BLOCK);
  assert.ok(ev.some(e => e.type === 'guardBreak'), 'pago quebra a guarda');
});

test('dívida fortalece os feitiços', () => {
  const dmgAt = (debt) => {
    const M = match('storm', 200);
    M.fighters[0].ctnDebt = debt; M.fighters[0].ctnClock = 9999;
    return hits(steps(M, 40, i => (i === 0 ? I.SPECIAL | I.RIGHT : 0)))[0].dmg;
  };
  assert.ok(dmgAt(100) > dmgAt(0), 'mais dívida, mais dano');
});

test('cobrança: o relógio zera, avisa, o círculo crava, e as mãos pegam quem ficou: dano, dívida à metade', () => {
  const M = match('storm', 600);
  const A = M.fighters[0];
  A.ctnDebt = 80; A.ctnClock = 3;
  const hp = A.hp;
  const ev = steps(M, 90);
  assert.ok(ev.some(e => e.type === 'ctnDemandWarn'), 'avisa antes');
  const end = ev.find(e => e.type === 'ctnDemandEnd');
  assert.ok(end && end.hit, 'parado, as mãos pegam');
  assert.ok(A.hp < hp);
  assert.equal(A.ctnDebt, 40, 'a dívida cai pela metade');
});

test('cobrança: não se bloqueia, e quem sai da roda escapa, mas é cobrado mais cedo', () => {
  let M = match('storm', 600);
  let A = M.fighters[0];
  A.ctnDebt = 80; A.ctnClock = 3;
  let hp = A.hp;
  steps(M, 90, I.BLOCK);
  assert.ok(A.hp < hp, 'bloquear não adianta');

  M = match('storm', 600);
  A = M.fighters[0];
  A.ctnDebt = 80; A.ctnClock = 3;
  hp = A.hp;
  const ev = steps(M, 90, I.LEFT);
  const end = ev.find(e => e.type === 'ctnDemandEnd');
  assert.ok(end && !end.hit, 'andando para longe, escapa');
  assert.equal(A.hp, hp);
  assert.equal(A.ctnDebt, 80, 'quem escapa continua devendo');
  assert.ok(A.ctnClock <= 240, 'e o relógio volta curto');
});

test('cobrança: o oponente na roda também paga, e isso abate a dívida', () => {
  const M = match('storm', 60);
  const [A, B] = M.fighters;
  A.ctnDebt = 80; A.ctnClock = 3;
  const hp = B.hp;
  steps(M, 90);
  assert.ok(B.hp < hp, 'o oponente na roda apanha');
  assert.ok(A.ctnDebt < 40, 'abate além da metade');
});

test('combo fluido abate a dívida', () => {
  const M = match('storm', 100);
  const A = M.fighters[0];
  A.ctnDebt = 50; A.ctnClock = 9999;
  const ev = steps(M, 140, i => (i % 3 === 0 && i < 90 ? I.LIGHT : 0));
  assert.ok(ev.some(e => e.type === 'ctnPayDown'), 'o fim do combo paga');
  assert.ok(A.ctnDebt < 50);
});

test('pacto: agarra quem está de pé, não se bloqueia, a dívida muda de dono e os juros voltam', () => {
  const M = match('storm', 110);
  const [A, B] = M.fighters;
  A.ctnDebt = 60; A.ctnClock = 9999; A.hp = 500;
  const ev = steps(M, 40, i => (i === 0 ? I.SPECIAL | I.LEFT : 0), I.BLOCK);
  assert.ok(ev.some(e => e.type === 'ctnTransfer' && e.n === 60), 'o pacto entra mesmo com bloqueio');
  assert.equal(A.ctnDebt, 0);
  assert.equal(B.ctnOwed, 60);
  // parado, o oponente é cobrado; os juros curam
  const hpB = B.hp, hpA = A.hp;
  const ev2 = steps(M, 330);
  const end = ev2.find(e => e.type === 'ctnDemandEnd' && e.owed);
  assert.ok(end && end.hit, 'os demônios cobram dele');
  assert.ok(B.hp < hpB, 'ele apanha');
  assert.ok(A.hp > hpA, 'os juros voltam em vida');
  assert.ok(B.ctnOwed < 60);
});

test('pacto não pega quem está no ar', () => {
  const M = match('storm', 110);
  const [A, B] = M.fighters;
  A.ctnDebt = 60; A.ctnClock = 9999;
  B.y = -200; B.vy = -300;
  const ev = steps(M, 30, i => (i === 0 ? I.SPECIAL | I.LEFT : 0));
  assert.ok(!ev.some(e => e.type === 'ctnTransfer'));
  assert.equal(A.ctnDebt, 60);
});

test('sigilo: arma com tempo, pega quem pisa, não se bloqueia, no máximo dois', () => {
  const M = match('storm', 600);
  const [A, B] = M.fighters;
  steps(M, 1, I.SPECIAL | I.DOWN); steps(M, 16);
  const P = M.projectiles.find(q => q.type === 'ctnSigil');
  assert.ok(P, 'o sigilo fica no chão');
  // em cima dele antes de armar: nada
  B.x = P.x;
  const armed = P.o.arm;
  const ev0 = steps(M, Math.max(0, armed - P.t - 2), 0, I.BLOCK);
  assert.equal(hits(ev0).length, 0, 'ainda não armou');
  const ev = steps(M, 12, 0, I.BLOCK);
  assert.equal(hits(ev).length, 1, 'armado, as mãos pegam mesmo bloqueando');
  assert.ok(ev.some(e => e.type === 'ctnGrasp'));
  assert.equal(B.anim, 'ctnGrasped');
  void A;
});

test('sigilo: no máximo dois, e de pé sobre um deles o preço cai à metade', () => {
  const M = match('storm', 900);
  const A = M.fighters[0];
  for (let k = 0; k < 3; k++) { steps(M, 1, I.SPECIAL | I.DOWN); steps(M, 44); }
  assert.equal(M.projectiles.filter(q => q.type === 'ctnSigil').length, 2);
  const P = M.projectiles.find(q => q.type === 'ctnSigil');
  A.x = P.x;
  steps(M, 2);
  const ev = steps(M, 30, i => (i < 24 ? I.SPECIAL : 0));
  const pay = ev.find(e => e.type === 'ctnPay');
  assert.ok(pay && pay.onSigil, 'sobre o sigilo');
  assert.equal(pay.price, 11, 'metade do preço');
});

test('sigilo pago nasce sob o oponente', () => {
  const M = match('storm', 500);
  const B = M.fighters[1];
  steps(M, 40, i => (i < 24 ? I.SPECIAL | I.DOWN : 0));
  const P = M.projectiles.find(q => q.type === 'ctnSigil');
  assert.ok(P && P.o.paid);
  assert.ok(Math.abs(P.x - B.x) < 120, 'perto do oponente');
});

test('mão paga agarra no ar e crava no chão', () => {
  const M2 = match('storm', 240);
  const ev2 = steps(M2, 70, i => (i < 18 ? I.SPECIAL | I.UP : 0));
  assert.ok(ev2.some(e => e.type === 'ctnPay'), 'paga');
  assert.ok(ev2.some(e => e.type === 'ctnRiserSlam'), 'crava');
});

test('os dez combos fluidos fecham e o ← termina do outro lado', () => {
  const FIN = { L1: 'LC', LF: 'LCF', LD: 'LCD', LU: 'LCU', LB: 'LCB', K: 'KC', KF: 'KCF', KD: 'KCD', KU: 'KCU', KB: 'KCB' };
  for (const first in FIN) {
    const M = S.createMatch({ p1: 'constantino', p2: 'storm', seed: 3, skipIntro: true });
    const [A, B] = M.fighters;
    A.x = -50; B.x = 50; A.face = 1; B.face = -1;
    const bit = first[0] === 'L' ? I.LIGHT : I.KICK;
    const d = first.length > 1 && first !== 'L1' ? first[1] : '';
    let seen = false, n = 0, x0 = 0;
    for (let i = 0; i < 220; i++) {
      const fwd = B.x >= A.x ? I.RIGHT : I.LEFT, back = fwd === I.RIGHT ? I.LEFT : I.RIGHT;
      const dir = d === 'F' ? fwd : d === 'B' ? back : d === 'U' ? I.UP : d === 'D' ? I.DOWN : 0;
      S.stepMatch(M, [dir | (i % 3 === 0 && !seen ? bit : 0), 0]);
      if (A.mv === FIN[first]) { if (!seen) x0 = Math.sign(B.x - A.x); seen = true; }
      if (seen) n += M.events.filter(e => e.type === 'hit' && e.slot === 0 && e.mv === FIN[first]).length;
    }
    assert.ok(seen, `${first}: não chegou em ${FIN[first]}`);
    assert.ok(n >= 3, `${FIN[first]}: só ${n} acertos`);
    if (d === 'B') assert.notEqual(Math.sign(B.x - A.x), x0, `${FIN[first]} deveria terminar do outro lado`);
    const mv = S.CHARS.constantino.moves[FIN[first]];
    assert.ok(mv.multi && mv.cancel.includes('X'), `${FIN[first]}: precisa de multi e cancelar no supremo`);
    assert.ok(mv.hits[mv.hits.length - 1].pay > 0, `${FIN[first]}: o último golpe abate a dívida`);
  }
});

test('supremo: cinemática completa, 250 ou mais de dano, e toda a dívida entra na conta', () => {
  const run = (debt, owed) => {
    const M = match('storm', 240);
    const [A, B] = M.fighters;
    B.hp = B.hpMax = 3000;
    A.meter = 100; A.ctnDebt = debt; A.ctnClock = 9999; B.ctnOwed = owed; A.ctnOwedClock = 9999;
    const hp = B.hp;
    let cine = false;
    for (let i = 0; i < 500; i++) {
      S.stepMatch(M, [i === 0 ? I.SUPER : 0, 0]);
      if (M.cine) cine = true;
      if (cine && !M.cine) break;
    }
    assert.ok(cine, 'deveria abrir a cinemática');
    assert.equal(A.ctnDebt, 0, 'consome a dívida');
    assert.equal(B.ctnOwed, 0, 'e a transferida');
    return hp - B.hp;
  };
  const base = run(0, 0), heavy = run(60, 30);
  assert.ok(base >= 250, `dano ${base}`);
  assert.ok(heavy - base >= 90, 'pelo menos um de dano por ponto de dívida');
});

test('determinístico com a dívida correndo: a mesma partida duas vezes dá o mesmo resultado', () => {
  const play = () => {
    const r = playMatch(S, { p1: 'constantino', p2: 'ronin', s1: 'aggressive', s2: 'chaotic', seed: 11 });
    return JSON.stringify([r.frames, r.winner, r.M.fighters.map(F => [F.x, F.y, F.hp, F.meter, F.ctnDebt])]);
  };
  assert.equal(play(), play());
});

test('a IA usa a mecânica: paga feitiços, foge da roda ou é cobrada, faz pacto', () => {
  const seen = {};
  for (let k = 0; k < 6; k++) {
    playMatch(S, {
      p1: 'constantino', p2: ['ronin', 'storm', 'hood'][k % 3], s1: ['aggressive', 'defensive', 'chaotic'][k % 3], s2: 'aggressive', seed: 5 + k * 7,
      onFrame: (M) => { for (const e of M.events) if (/^ctn/.test(e.type)) seen[e.type] = (seen[e.type] || 0) + 1; },
    });
  }
  assert.ok(seen.ctnPay > 0, 'paga');
  assert.ok(seen.ctnDemandEnd > 0, 'é cobrada');
  assert.ok(seen.ctnSigilNew > 0, 'risca sigilo');
});

test('espelho: dois Constantinos não confundem a dívida de um com a do outro', () => {
  const M = S.createMatch({ p1: 'constantino', p2: 'constantino', seed: 3, skipIntro: true });
  const [A, B] = M.fighters;
  A.x = -55; B.x = 55; A.face = 1; B.face = -1;
  S.stepMatch(M, [0, 0]);
  A.ctnDebt = 50; A.ctnClock = 9999; B.ctnDebt = 10; B.ctnClock = 9999;
  const ev = steps(M, 40, i => (i === 0 ? I.SPECIAL | I.LEFT : 0));
  assert.ok(ev.some(e => e.type === 'ctnTransfer' && e.slot === 0));
  assert.equal(A.ctnDebt, 0);
  assert.equal(B.ctnOwed, 50);
  assert.equal(B.ctnDebt, 10, 'a dívida dele continua dele');
});

// ---------- nomes que ninguém confere em tempo de execução: som, efeito e evento que não existem somem em silêncio ----------
const read = f => fs.readFileSync(new URL('../' + f, import.meta.url), 'utf8');
const MOVE_SRC = ['constantino', 'constantino-special', 'constantino-plus', 'constantino-combos'].map(f => read(`src/moves/${f}.js`)).join('\n');
const FX_SRC = read('src/fx/constantino.js') + read('src/fx/constantino-demon.js');
const SFX_SRC = read('src/audio/sfx-constantino.js');

test('todo som, efeito de golpe, impacto e evento citado existe', () => {
  const uniq = (src, re) => [...new Set([...src.matchAll(re)].map(m => m[1]))];
  for (const n of uniq(MOVE_SRC + FX_SRC, /(?:sfx: |Sound\.sfx\()'(ctn\w+)'/g)) assert.ok(new RegExp(`\\b${n}\\(X, t, g\\)`).test(SFX_SRC), `som ${n}`);
  for (const n of uniq(MOVE_SRC, /\bfx: '(ctn\w+)'/g)) assert.ok(new RegExp(`\\b${n}: \\(x, y`).test(FX_SRC), `impacto ${n}`);
  const evLines = MOVE_SRC.split('\n').filter(l => /^\s*ev: \[/.test(l)).join('\n');
  for (const n of uniq(evLines, /\[\d+, '(ctn\w+)'\]/g).concat(uniq(MOVE_SRC, /name: '(ctn\w+)', o:/g))) {
    assert.ok(new RegExp(`\\b${n}\\(`).test(FX_SRC), `efeito de golpe ${n}`);
  }
  for (const n of uniq(MOVE_SRC, /emit\(M, '(ctn\w+)'/g)) assert.ok(new RegExp(`\\b${n}\\(e`).test(FX_SRC), `evento ${n}`);
  for (const n of uniq(MOVE_SRC.slice(MOVE_SRC.indexOf('CINE.ctnCredor')), /'(ctnX\w+)'/g)) assert.ok(new RegExp(`\\b${n}\\(`).test(FX_SRC), `cinemática ${n}`);
  for (const n of uniq(FX_SRC, /Effects\.spawn\('(ctn\w+)'/g)) assert.ok(new RegExp(`FXD\\.${n} =`).test(FX_SRC), `desenho ${n}`);
});

test('todos os sons tocam sem erro', () => {
  const param = () => ({ value: 0, setValueAtTime() {}, linearRampToValueAtTime() {}, exponentialRampToValueAtTime() {} });
  const node = () => ({ frequency: param(), detune: {}, gain: param(), Q: {}, pan: param(), connect() {}, start() {}, stop() {} });
  const ac = { currentTime: 0, createOscillator: node, createBufferSource: node, createGain: node, createBiquadFilter: node, createStereoPanner: node, createWaveShaper: () => Object.assign(node(), { curve: null }), createDelay: node, createDynamicsCompressor: node, createConvolver: node };
  const X = { ac, sfx: node(), nb: { duration: 4 }, bb: { duration: 4 }, R: () => 0.5 };
  const { SFX } = vm.runInNewContext(`${read('src/engine/math.js')}\n;${read('src/audio/synth.js')}\n;${read('src/audio/sfx.js')}\n;${SFX_SRC}\n;({ SFX })`);
  const names = Object.keys(SFX).filter(k => k.startsWith('ctn'));
  assert.ok(names.length > 25);
  for (const k of names) SFX[k](X, 0, 1);
});
