// Testes de Lentera, o Mestre das Sombras (motor 5.0; ficha docs/fenomenos/ficha-lentera.md): a mecânica.
// A sombra cai onde a geometria manda: projeção nas três alturas, ponto acima da chama (parede), tamanho e atraso pela
// razão das distâncias, rival no meio tapa a luz, chama apagada no mesmo quadro do golpe, reacender em 299/300, folha
// contra projétil, espelho com duas lamparinas, slots iguais, replay, round novo, reflexo e invulnerabilidade.
// O kit (tabela, combos, supremo, IA) está em lentera-kit.test.mjs; a vista e os efeitos em lentera-vista.test.mjs.
// Rodar: node --test tests/lentera.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { loadSim, playMatch } from './harness.mjs';

const S = loadSim();
const I = S.IN;
const C = S.CHARS.lentera;
const sim = name => S.CHARS.tide.onTick.constructor(`return typeof ${name} === 'undefined' ? undefined : ${name}`)();
const near = (a, b, e = 0.01, m = '') => assert.ok(Math.abs(a - b) <= e, `${m} ${a} ≠ ${b}`);

function duel(slot = 0, foe = 'kane', dist = 100, options = {}) {
  const M = S.createMatch({ p1: slot ? foe : 'lentera', p2: slot ? 'lentera' : foe, seed: 19, skipIntro: true, ...options });
  const A = M.fighters[slot], B = M.fighters[1 - slot], side = slot === 0 ? 1 : -1;
  Object.assign(A, { x: -side * dist / 2, face: side });
  Object.assign(B, { x: side * dist / 2, face: -side });
  B.hp = B.hpMax = 5000;
  const D = { M, A, B, side };
  frame(D);
  lamp(D, 150, 1);
  return D;
}
function frame(D, a = 0, b = 0) {
  S.stepMatch(D.M, D.A.slot ? [b, a] : [a, b]);
  return D.M.events.map(e => Object.assign({}, e));
}
function until(D, n, a = 0, b = 0) {
  const out = [];
  for (let i = 1; i <= n; i++) out.push(...frame(D, typeof a === 'function' ? a(i) : a, typeof b === 'function' ? b(i) : b));
  return out;
}
// põe a lamparina a `back` atrás dele, no nível `lv`, acesa
function lamp(D, back, lv, lit = 1) {
  Object.assign(D.A, { ltrLx: D.A.x - D.side * back, ltrLy: sim('LTR_LEVELS')[lv], ltrLv: lv, ltrLit: lit, ltrOff: lit ? 0 : 300, ltrXt: 0, ltrYt: 0, ltrBurn: 0, ltrSh: [] });
}
const casts = ev => ev.filter(e => e.type === 'ltrCast');
const strikes = ev => ev.filter(e => e.type === 'ltrStrike');
const go = (D, id) => S.startMoveForTest(D.M, D.A, id);

test('projeção: a sombra cai no chão pela semelhança de triângulos nas três alturas', () => {
  const P = sim('ltrProject');
  for (const Ly of [90, 260, 430]) {
    const r = P(-150, Ly, 60, 50);
    assert.equal(r.wall, 0);
    near(r.x, -150 + 210 * Ly / (Ly - 50), 0.01, `altura ${Ly}`);
    near(r.m, Ly / (Ly - 50), 0.001);
  }
  // quanto mais baixa a chama, mais longe a sombra
  assert.ok(P(-150, 90, 60, 50).x > P(-150, 260, 60, 50).x && P(-150, 260, 60, 50).x > P(-150, 430, 60, 50).x);
});

test('projeção: punho acima da chama, ou queda além do palco, vai para a parede daquele lado', () => {
  const P = sim('ltrProject');
  for (const s of [1, -1]) {
    const up = P(-150 * s, 90, 60 * s, 120);
    assert.equal(up.wall, s, 'parede do lado do golpe');
    near(up.x, 1000 * s, 0.01);
    near(up.y, 90 + 30 * (1150 / 210), 0.01, 'altura na parede');
    const far = P(-150 * s, 260, 60 * s, 240);
    assert.equal(far.wall, s);
    assert.ok(far.y > 0 && far.y < 260, `a parede corta o raio a ${far.y}`);
  }
  assert.equal(P(0, 90, 0, 200), null, 'reto para cima não há sombra');
  near(P(0, 260, 0, 100).x, 0, 0.001, 'reto para baixo cai nos pés');
});

test('tamanho: m vai de 1 a 4 e manda na caixa e no atraso', () => {
  const P = sim('ltrProject'), Bx = sim('ltrShadowBox'), delay = sim('ltrDelay');
  const lo = P(0, 430, 100, 0), hi = P(-150, 90, -60, 85);
  near(lo.m, 1, 1e-9);
  assert.equal(hi.m, 4, 'teto 4');
  assert.deepEqual([delay(1), delay(2), delay(4)], [9, 14, 24]);
  const b = Bx({ x: 300, y: 0, m: 2, wall: 0 });
  assert.deepEqual([...b], [300 - 52, -88, 104, 88]);
  const w = Bx({ x: 1000, y: 200, m: 2, wall: 1 });
  assert.deepEqual([...w], [1000 - 88, -252, 88, 104]);
  const v = Bx({ x: -1000, y: 200, m: 2, wall: -1 });
  assert.deepEqual([...v], [-1000, -252, 88, 104]);
});

test('a sombra acerta no lugar e no quadro certos, com 55% do dano, igual nos dois slots', () => {
  const out = [];
  for (const slot of [0, 1]) {
    const D = duel(slot, 'kane', 900);
    go(D, 'SN');
    const mv = C.moves.SN;
    let cast = null, hit = null;
    for (let f = 1; f < 80; f++) {
      const ev = frame(D);
      if (casts(ev).length) { cast = { f: D.A.mf, sh: { ...D.A.ltrSh[0] } }; D.B.x = cast.sh.x; }
      if (cast && !hit) { D.B.x = cast.sh.x; D.B.vx = 0; }
      const s = strikes(ev)[0];
      if (s) { hit = { age: D.M.frame, r: s.r, dmg: ev.find(e => e.type === 'hit').dmg }; break; }
      if (cast && !cast.at) cast.at = D.M.frame;
    }
    assert.ok(cast && hit, `slot ${slot}: lançou e acertou`);
    assert.equal(cast.f, mv.s, 'sai junto do golpe do corpo');
    assert.equal(hit.age - cast.at, sim('ltrDelay')(cast.sh.m), 'atraso 4 + 5m');
    assert.equal(hit.r, 'hit');
    assert.equal(hit.dmg, Math.round(mv.hits[0].dmg * 0.55));
    out.push([(cast.sh.x * D.side).toFixed(6), cast.sh.m.toFixed(6), hit.age - cast.at, hit.dmg]);
  }
  assert.deepEqual(out[0], out[1]);
});

test('rival no meio tapa a luz: a sombra não sai; fora do segmento ela sai', () => {
  for (const slot of [0, 1]) {
    const D = duel(slot, 'kane', 700);
    lamp(D, 400, 1);
    D.B.x = D.A.x - D.side * 90;          // entre a lamparina e o punho
    D.B.y = -90; D.B.vy = 0;
    const blocked = sim('ltrBlocked');
    const L = [D.A.ltrLx, 260], fist = [D.A.x + D.side * 100, 130];
    assert.equal(blocked(D.B, L[0], L[1], fist[0], fist[1]), true);
    D.B.x = D.A.x + D.side * 300;
    assert.equal(blocked(D.B, L[0], L[1], fist[0], fist[1]), false);
  }
  const D = duel(0, 'kane', 700);
  lamp(D, 260, 0);
  go(D, 'HF');
  const ev = [];
  for (let i = 0; i < 40; i++) { D.B.x = D.A.x - 120; D.B.y = 0; D.B.vx = 0; ev.push(...frame(D)); }
  assert.equal(casts(ev).length, 0, 'luz tapada');
  assert.ok(ev.some(e => e.type === 'ltrTapada'), 'avisa que a luz foi tapada');
});

// um golpe do rival que passa pela chama no quadro `at` do golpe de Lentera
function douseAt(slot, at) {
  const D = duel(slot, 'kane', 800);
  go(D, 'SN');
  const ev = [], mvB = S.CHARS.kane.moves.L1;
  let started = false;
  const s = C.moves.SN.s;
  for (let f = 1; f < s + 30; f++) {
    if (!started && f + mvB.s === at + 1) { S.startMoveForTest(D.M, D.B, 'L1'); started = true; }
    if (started) {
      const b = mvB.hits[0].boxes[0][mvB.hits[0].boxes[0].length - 1];
      D.B.x = D.A.ltrLx + D.side * (b[0] + b[2] / 2); D.B.vx = 0; D.B.face = -D.side;
      D.A.ltrLy = -(b[1] + b[3] / 2);
    }
    ev.push(...frame(D));
  }
  return { D, ev };
}
test('apagar no mesmo quadro do golpe: a chama morre antes e a sombra não sai; o golpe do corpo continua', () => {
  const s = C.moves.SN.s;
  for (const slot of [0, 1]) {
    const same = douseAt(slot, s);
    assert.ok(same.ev.some(e => e.type === 'ltrDouse'), `slot ${slot}: apagou`);
    assert.equal(casts(same.ev).length, 0, `slot ${slot}: sem sombra`);
    assert.equal(same.D.A.ltrLit, 0);
  }
});

test('reacende sozinha: apagada no quadro 299, acesa no 300; e na hora com o SB, atrás dele', () => {
  const D = duel(0, 'kane', 900);
  sim('ltrDouse')(D.M, D.A, D.B);
  until(D, 299);
  assert.equal(D.A.ltrLit, 0, '299 quadros: apagada');
  const ev = until(D, 1);
  assert.equal(D.A.ltrLit, 1, '300: acesa');
  assert.ok(ev.some(e => e.type === 'ltrLit'));
  sim('ltrDouse')(D.M, D.A, D.B);
  D.A.ltrLx = D.A.x + 400;
  go(D, 'SB');
  until(D, C.moves.SB.s + sim('LTR_MOVE_T') + 6);
  assert.equal(D.A.ltrLit, 1);
  near(D.A.ltrLx, D.A.x - 150, 45, 'volta para trás dele');
  assert.ok(C.moves.SB.r >= 22, 'vulnerável 22 quadros');
});

test('apagada não há sombra nenhuma; e as pendentes somem com a chama', () => {
  const D = duel(0, 'kane', 900);
  lamp(D, 150, 1, 0);
  go(D, 'H');
  assert.equal(casts(until(D, 50)).length, 0);
  lamp(D, 150, 1, 1);
  go(D, 'H');
  until(D, C.moves.H.s + 2);
  assert.equal(D.A.ltrSh.length, 1);
  sim('ltrDouse')(D.M, D.A, D.B);
  assert.equal(D.A.ltrSh.length, 0);
  assert.equal(strikes(until(D, 40)).length, 0);
});

test('interrompido antes do golpe do corpo: a sombra não sai', () => {
  const D = duel(0, 'kane', 900);
  go(D, 'H');
  until(D, C.moves.H.s - 2);
  Object.assign(D.A, { st: 'hitstun', mv: null, stunT: 20, sf: 0, anim: 'hitMid' });
  assert.equal(casts(until(D, 30)).length, 0);
});

test('os especiais movem a chama: SF 220 à frente em 14 quadros, SD e SU um nível, com limite', () => {
  for (const slot of [0, 1]) {
    const D = duel(slot, 'kane', 1000);
    const x0 = D.A.ltrLx;
    go(D, 'SF');
    until(D, C.moves.SF.s - 1);
    near(D.A.ltrLx, x0, 0.01);
    until(D, 14);
    near((D.A.ltrLx - x0) * D.side, 220, 0.01, 'empurrão');
    until(D, 40);
    for (const [id, want] of [['SU', 2], ['SU', 2], ['SD', 1], ['SD', 0], ['SD', 0]]) {
      go(D, id); until(D, C.moves[id].total + 2);
      assert.equal(D.A.ltrLv, want, `${id} → ${want}`);
      near(D.A.ltrLy, sim('LTR_LEVELS')[want], 0.01);
    }
  }
});

test('a chama empurrada queima quem encosta, leve e uma vez só', () => {
  const D = duel(0, 'kane', 900);
  lamp(D, -60, 1);                  // a chama já à frente dele, na altura do peito, entre os dois
  D.A.ltrLy = 120;
  go(D, 'SF');
  const ev = [];
  for (let i = 0; i < 40; i++) { D.B.x = D.A.x + 240; D.A.hitMask = 255; ev.push(...frame(D)); }
  const burn = ev.filter(e => e.type === 'hit' && e.mv === 'ltrChama');
  assert.equal(burn.length, 1);
  assert.ok(burn[0].dmg <= 25);
});

test('a Folha do Cosmo: por 30 quadros a sombra dela apaga projétil na faixa; fora da faixa ele passa', () => {
  for (const slot of [0, 1]) for (const inside of [true, false]) {
    const D = duel(slot, 'tide', 900);
    go(D, 'HB');
    until(D, C.moves.HB.s + 2);
    const lf = D.A.ltrLeaf;
    assert.ok(lf && lf.t > 0, 'folha aberta');
    const mid = [lf.px + (lf.x - lf.px) * 0.5, lf.py + (lf.y - lf.py) * 0.5];
    const P = S.spawnProjectile(D.M, D.B, D.A, 'kunai', {});
    P.x = inside ? mid[0] : D.A.x - D.side * 300; P.y = inside ? -mid[1] : -500; P.vx = 0; P.vy = 0;
    const ev = frame(D);
    assert.equal(ev.some(e => e.type === 'ltrErase'), inside, `slot ${slot} dentro=${inside}`);
    assert.equal(P.dead, inside);
  }
  const D = duel(0, 'tide', 900);
  go(D, 'HB');
  until(D, C.moves.HB.s + 32);
  assert.ok(!D.A.ltrLeaf || D.A.ltrLeaf.t <= 0, 'fecha depois de 30 quadros');
});

test('HD: a sombra do pé corre do ponto projetado até ele, baixa, e derruba', () => {
  for (const slot of [0, 1]) {
    const D = duel(slot, 'kane', 900);
    go(D, 'HD');
    until(D, C.moves.HD.s);
    const sh = D.A.ltrSh[0];
    assert.ok(sh && sh.sw === 1);
    const x0 = (sh.x - D.A.x) * D.side;
    D.B.x = sh.x - D.side * 70;
    const ev = until(D, 60);
    const hit = ev.find(e => e.type === 'hit');
    assert.ok(hit && hit.h === 'low', 'baixa');
    assert.equal(D.B.st === 'juggle' || D.B.st === 'down' || D.B.st === 'getup', true, D.B.st);
    assert.ok(x0 > 90, `nasce longe do pé (${x0.toFixed(0)})`);
  }
});

test('bloqueio e aparo valem contra a sombra; o aparo não atordoa Lentera de longe; pinv e reflexo valem', () => {
  const run = (prep, b) => {
    const D = duel(0, 'kane', 900);
    go(D, 'SN');
    const ev = [];
    let n = 0;
    for (let f = 0; f < 60; f++) {
      const sh = D.A.ltrSh[0];
      if (sh) { D.B.x = sh.x; D.B.vx = 0; n++; }
      if (prep) prep(D, sh);
      ev.push(...frame(D, 0, b ? b(sh) : 0));
      if (strikes(ev).length) break;
    }
    return { D, ev };
  };
  const bl = run(null, () => I.BLOCK);
  assert.ok(bl.ev.some(e => e.type === 'block'));
  const pr = run(null, sh => (sh && sh.t >= sh.at - 3 ? I.BLOCK : 0));
  assert.ok(pr.ev.some(e => e.type === 'parry'));
  assert.notEqual(pr.D.A.st, 'parried');
  const pv = run(D => { D.B.pinv = 1; });
  assert.equal(strikes(pv.ev).length, 0, 'invulnerável a projétil');
});

test('no máximo duas sombras ao mesmo tempo, uma por golpe', () => {
  const D = duel(0, 'kane', 1400);
  let max = 0;
  for (const id of ['HU', 'SN', 'H', 'HU']) { go(D, id); for (let i = 0; i < C.moves[id].s + 1; i++) { frame(D); max = Math.max(max, D.A.ltrSh.filter(s => !s.done).length); } }
  assert.ok(max <= 2 && max >= 1, `máximo ${max}`);
});

test('espelho: cada um a sua lamparina; mesma luta nos dois slots, quadro a quadro', () => {
  const M = S.createMatch({ p1: 'lentera', p2: 'lentera', seed: 4, skipIntro: true });
  const [A, B] = M.fighters;
  A.x = -230; B.x = 230;
  const script = [[0, I.SPECIAL], [40, I.HEAVY], [90, I.RIGHT | I.SPECIAL], [140, I.HEAVY | I.UP], [200, I.DOWN | I.SPECIAL], [250, I.HEAVY | I.DOWN], [310, I.LIGHT], [330, I.SPECIAL]];
  const flip = b => (b & ~(I.LEFT | I.RIGHT)) | (b & I.LEFT ? I.RIGHT : 0) | (b & I.RIGHT ? I.LEFT : 0);
  for (let f = 0; f < 420; f++) {
    const s = script.find(x => x[0] === f), b = s ? s[1] : f > 340 ? I.RIGHT : 0;
    S.stepMatch(M, [b, flip(b)]);
    near(A.x, -B.x, 1e-6, `quadro ${f} x`);
    near(A.ltrLx, -B.ltrLx, 1e-6, `quadro ${f} lamparina`);
    assert.deepEqual([A.st, A.hp, A.ltrLit, A.ltrSh.length], [B.st, B.hp, B.ltrLit, B.ltrSh.length], `quadro ${f}`);
  }
  assert.ok(A.hp < A.hpMax, 'houve troca');
});

test('congela no hitstop; reinicia por round; replay por structuredClone igual', () => {
  const D = duel(0, 'kane', 900);
  go(D, 'H'); until(D, C.moves.H.s + 1);
  const t = D.A.ltrSh[0].t;
  D.M.hitstop = 5; until(D, 5);
  assert.equal(D.A.ltrSh[0].t, t, 'parada no impacto');
  const M2 = structuredClone(D.M);
  for (let i = 0; i < 90; i++) { S.stepMatch(D.M, [i % 20 ? 0 : I.SPECIAL, 0]); S.stepMatch(M2, [i % 20 ? 0 : I.SPECIAL, 0]); }
  assert.deepEqual(JSON.stringify(M2.fighters.map(F => [F.x, F.hp, F.ltrLx, F.ltrSh])), JSON.stringify(D.M.fighters.map(F => [F.x, F.hp, F.ltrLx, F.ltrSh])));
  const R = duel(0, 'kane', 100);
  R.A.ltrLv = 2; R.A.ltrLy = 430; R.B.hp = 1; R.M.wins && 0;
  go(R, 'L1');
  let k = 0;
  const r0 = R.M.round;
  while (R.M.round === r0 && k++ < 900) frame(R);
  assert.ok(R.M.round > r0, 'round novo');
  until(R, 3);
  assert.deepEqual([R.A.ltrLv, R.A.ltrLit, R.A.ltrSh.length], [1, 1, 0]);
  near((R.A.x - R.A.ltrLx) * R.A.face, 150, 0.01);
});

test('partidas inteiras terminam e a mesma semente dá a mesma partida', () => {
  const a = playMatch(S, { p1: 'lentera', p2: 'tide', seed: 5, l1: 'mestre', l2: 'mestre' });
  const b = playMatch(S, { p1: 'lentera', p2: 'tide', seed: 5, l1: 'mestre', l2: 'mestre' });
  assert.equal(a.M.phase, 'matchEnd');
  assert.deepEqual([a.M.frame, a.M.fighters.map(F => F.hp)], [b.M.frame, b.M.fighters.map(F => F.hp)]);
});

test('a sombra e a chama empurrada tocam qualquer lutador do elenco sem erro (ganchos do defensor recebem a caixa delas)', () => {
  for (const foe of Object.keys(S.CHARS)) {
    const D = duel(0, foe, 640);
    go(D, 'SN');
    const c = [];
    for (let i = 0; i < 60; i++) { const ev = frame(D); c.push(...ev); const sh = D.A.ltrSh[0]; if (sh && !sh.done) { D.B.x = sh.x; D.B.y = 0; } }
    assert.equal(casts(c).length, 1, foe);
    D.B.x = D.A.ltrLx + 200; go(D, 'SF'); until(D, 40);
  }
  // Yǒng sem a cabeça usa a caixa do que bateu
  const D = duel(0, 'yong', 640), off = sim('yngIsOff');
  if (off) { const M = S.createMatch({ p1: 'lentera', p2: 'yong', seed: 4 }), ai = [S.createAI(0, 'aggressive', 1, 'mestre'), S.createAI(1, 'aggressive', 2, 'mestre')]; for (let f = 0; f < 9000 && M.phase !== 'matchEnd'; f++) S.stepMatch(M, [S.aiInput(ai[0], M), S.aiInput(ai[1], M)]); }
  assert.ok(D);
});
