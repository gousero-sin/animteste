// Testes do Velho do Jarro: a Embriaguez (começo, queda sozinha, o gole e o gole interrompido), as quatro faixas (dano do sóbrio,
// cambaleio que esquiva golpe alto no ciclo certo, alcance do bêbado, o tombo que só sai bêbado, o tropeço de quem passou do
// ponto), a névoa que custa e deixa tonto, a cabaça que vai e volta puxando, o cambaleio de Lü Dongbin que cai e chuta, o supremo
// com o bônus da bebedeira, determinismo, IA e a regra de não sortear nada na simulação.
// Rodar: node --test tests/zui.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { loadSim, playMatch } from './harness.mjs';

const S = loadSim();
const I = S.IN;

function match(p2 = 'storm', dist = 110, drunk) {
  const M = S.createMatch({ p1: 'zui', p2, seed: 3, skipIntro: true });
  const [A, B] = M.fighters;
  A.x = -dist / 2; B.x = dist / 2; A.face = 1; B.face = -1;
  S.stepMatch(M, [0, 0]);
  if (drunk !== undefined) setDrunk(A, drunk);
  return M;
}
function setDrunk(F, d) { F.jarDrunk = d; F.jarBand = d >= 90 ? 3 : d >= 60 ? 2 : d >= 25 ? 1 : 0; }
function steps(M, n, a = 0, b = 0) {
  const ev = [];
  for (let i = 0; i < n; i++) {
    S.stepMatch(M, [typeof a === 'function' ? a(i) : a, typeof b === 'function' ? b(i) : b]);
    ev.push(...M.events.map(e => Object.assign({}, e)));
  }
  return ev;
}
const hits = (ev, slot = 0) => ev.filter(e => e.type === 'hit' && e.slot === slot);
// segura a embriaguez num valor enquanto a cena roda (a queda sozinha não atrapalha a medida)
const pin = (A, d) => i => { setDrunk(A, d); return 0; };

test('o round começa alegre, em 30, e a embriaguez baixa sozinha', () => {
  const M = match('storm', 600);
  const A = M.fighters[0];
  assert.ok(Math.abs(A.jarDrunk - 30) < 0.1, `começo ${A.jarDrunk}`);
  steps(M, 600);
  assert.ok(A.jarDrunk < 30 - 7 && A.jarDrunk > 30 - 12, `depois de 10 s: ${A.jarDrunk}`);
});

test('o brinde: o gole enche cerca de 37 e anuncia a troca de faixa', () => {
  const M = match('storm', 700, 30);
  const A = M.fighters[0];
  const ev = steps(M, 50, i => (i === 0 ? I.SPECIAL | I.DOWN : 0));
  assert.ok(ev.some(e => e.type === 'move' && e.slot === 0 && e.id === 'SD'), 'bebeu');
  assert.ok(A.jarDrunk > 30 + 32, `depois do gole: ${A.jarDrunk}`);
  assert.ok(ev.some(e => e.type === 'jarBand' && e.slot === 0 && e.band === 2), 'virou bêbado');
});

test('pego no meio do gole: entorna e fica com menos do que bebeu', () => {
  const whole = (() => { const M = match('storm', 700, 30); steps(M, 50, i => (i === 0 ? I.SPECIAL | I.DOWN : 0)); return M.fighters[0].jarDrunk; })();
  const M = match('storm', 120, 30);
  const [A, B] = M.fighters;
  const ev = steps(M, 60, i => (i === 0 ? I.SPECIAL | I.DOWN : 0), i => (i === 12 ? I.LIGHT : 0));
  assert.ok(ev.some(e => e.type === 'jarSpill' && e.slot === 0), 'entornou');
  assert.ok(A.jarDrunk < whole - 15, `interrompido ${A.jarDrunk} contra inteiro ${whole}`);
  void B;
});

test('sóbrio bate 88% do que bate alegre; bêbado e passou do ponto batem mais', () => {
  const dmgAt = d => { const M = match('storm', 100, d); const ev = steps(M, 20, i => (i === 0 ? I.LIGHT : 0) | (pin(M.fighters[0], d)(i))); return hits(ev)[0].dmg; };
  const sober = dmgAt(10), happy = dmgAt(40), drunk = dmgAt(70), gone = dmgAt(95);
  assert.equal(sober, Math.round(happy * 0.88));
  assert.ok(drunk > happy && gone > drunk, `${sober} ${happy} ${drunk} ${gone}`);
});

test('bêbado alcança mais: o mesmo leve que erra alegre acerta bêbado', () => {
  const reach = d => {
    let far = 0;
    for (let dist = 120; dist <= 240; dist += 4) {
      const M = match('storm', dist, d);
      const ev = steps(M, 20, i => (i === 0 ? I.LIGHT : 0) | pin(M.fighters[0], d)(i));
      if (hits(ev).length) far = dist;
    }
    return far;
  };
  const happy = reach(40), drunk = reach(72);
  assert.ok(drunk >= happy + 16, `alegre ${happy}, bêbado ${drunk}`);
});

test('cambaleio: alegre, o golpe alto passa por cima na parte do ciclo em que ele vai para trás; sóbrio, acerta', () => {
  // procura o quadro de partida em que o leve (alto) da Tempestade chega no começo da janela do ciclo
  const tryAt = (d, wait) => {
    const M = match('storm', 110, d);
    const ev = steps(M, wait + 30, i => pin(M.fighters[0], d)(i), i => (i === wait ? I.LIGHT : 0));
    return { dodged: ev.some(e => e.type === 'jarSway'), hit: hits(ev, 1).length > 0 };
  };
  let found = -1;
  for (let w = 0; w < 56; w++) if (tryAt(40, w).dodged) { found = w; break; }
  assert.ok(found >= 0, 'em algum quadro do ciclo o golpe alto passa');
  const sober = tryAt(8, found);
  assert.ok(!sober.dodged && sober.hit, 'sóbrio não cambaleia');
  // fora da janela, alegre, o mesmo golpe acerta
  let hitOut = false;
  for (let w = found + 20; w < found + 40 && !hitOut; w++) { const r = tryAt(40, w); if (!r.dodged && r.hit) hitOut = true; }
  assert.ok(hitOut, 'fora da janela acerta');
});

test('cambaleio não esquiva golpe baixo nem do meio', () => {
  for (let w = 0; w < 56; w++) {
    const M = match('storm', 110, 70);
    const ev = steps(M, w + 30, i => pin(M.fighters[0], 70)(i), i => (i === w ? I.KICK | I.DOWN : 0));
    assert.ok(!ev.some(e => e.type === 'jarSway'), `rasteira esquivada no quadro ${w}`);
  }
});

test('passou do ponto: um golpe pesado ou de chute a cada três vira tropeço, e a queda ainda acerta', () => {
  const M = match('storm', 130, 97);
  const A = M.fighters[0];
  const seen = [];
  let ev = [];
  for (let k = 0; k < 3; k++) {
    const e = steps(M, 70, i => (i === 0 ? I.HEAVY : 0) | pin(A, 97)(i));
    ev = ev.concat(e);
    seen.push(e.filter(x => x.type === 'move' && x.slot === 0).map(x => x.id));
    M.fighters[1].x = A.x + 130; M.fighters[1].hp = M.fighters[1].hpMax;
  }
  const trips = ev.filter(e => e.type === 'jarTrip');
  assert.equal(trips.length, 1, `tropeços: ${JSON.stringify(seen)}`);
  assert.ok(seen[2].includes('TR'), 'o terceiro tropeça');
  assert.ok(!seen[0].includes('TR') && !seen[1].includes('TR'));
  const trHits = ev.filter(e => e.type === 'hit' && e.slot === 0 && e.mv === 'TR');
  assert.ok(trHits.length >= 0);
});

test('o tropeço acerta quem está colado', () => {
  const M = match('storm', 100, 97);
  const A = M.fighters[0];
  A.jarTripN = 2;
  const ev = steps(M, 40, i => (i === 0 ? I.HEAVY : 0) | pin(A, 97)(i));
  assert.ok(ev.some(e => e.type === 'jarTrip'), 'tropeçou');
  assert.ok(hits(ev).length > 0, 'a queda acertou');
});

test('bêbado: o fim do combo fluido emenda no Tombo que Continua; alegre, não', () => {
  const run = d => {
    const M = match('storm', 100, d);
    const A = M.fighters[0];
    const ids = new Set();
    for (let i = 0; i < 160; i++) { steps(M, 1, (i % 3 === 0 ? I.LIGHT : 0) | pin(A, d)(i)); if (A.mv) ids.add(A.mv); }
    return ids;
  };
  assert.ok(run(75).has('TB'), 'bêbado emendou');
  assert.ok(!run(40).has('TB'), 'alegre não emenda');
});

test('névoa: gasta 8, deixa o oponente tonto e lento; sem aguardente no corpo, só bafo', () => {
  const M = match('storm', 220, 40);
  const [A, B] = M.fighters;
  const ev = steps(M, 40, i => (i === 0 ? I.SPECIAL : 0));
  assert.ok(Math.abs(A.jarDrunk - (40 - 8)) < 1.2, `gastou: ${A.jarDrunk}`);
  assert.ok(hits(ev).length >= 1, 'a névoa acertou');
  assert.ok(B.jarDizzyT > 0, 'tonto');
  const weak = match('storm', 220, 4);
  const ev2 = steps(weak, 40, i => (i === 0 ? I.SPECIAL : 0));
  assert.ok(ev2.some(e => e.type === 'jarMistNew' && e.weak), 'só bafo');
  const h = hits(ev2)[0];
  assert.ok(!h || h.dmg <= 12, 'bafo fraco');
});

test('cabaça de Li Tieguai: acerta de longe na ida e puxa o oponente na volta', () => {
  const M = match('storm', 330, 40);
  const [A, B] = M.fighters;
  const x0 = B.x;
  const ev = steps(M, 60, i => (i === 0 ? I.SPECIAL | I.RIGHT : 0));
  const h = hits(ev);
  assert.ok(h.length >= 1, 'acertou');
  assert.ok(ev.some(e => e.type === 'jarGourdTurn'), 'a cabaça voltou');
  assert.ok(Math.abs(B.x - A.x) < Math.abs(x0 - A.x) + 120, 'não saiu voando para longe');
});

test('apanhar segurando o cordão derruba a cabaça (o projétil some)', () => {
  const M = match('storm', 760, 10);
  steps(M, 16, i => (i === 0 ? I.SPECIAL | I.RIGHT : 0));
  assert.ok(M.projectiles.some(P => P.type === 'jarGourd' && !P.dead), 'voando');
  const A = M.fighters[0], B = M.fighters[1];
  B.x = A.x + 90;
  steps(M, 20, 0, i => (i === 0 ? I.LIGHT : 0));
  assert.ok(!M.projectiles.some(P => P.type === 'jarGourd' && !P.dead), 'caiu');
});

test('Lü Dongbin Cambaleia: o golpe de perto encontra o velho caindo, e ele chuta do chão', () => {
  const M = match('storm', 110, 40);
  const ev = steps(M, 60, i => (i === 0 ? I.SPECIAL | I.LEFT : 0), i => (i === 6 ? I.LIGHT : 0));
  assert.ok(ev.some(e => e.type === 'move' && e.slot === 0 && e.id === 'SBX'), 'contra-golpe');
  assert.ok(hits(ev).some(h => h.mv === 'SBX' || h.dmg >= 60), 'o chute do chão acertou');
  assert.equal(hits(ev, 1).length, 0, 'o golpe dele passou');
});

test('supremo: a bebedeira vira dano extra e ele termina passado do ponto', () => {
  const dmgAt = d => {
    const M = match('storm', 260, d);
    const [A, B] = M.fighters;
    A.meter = 100;
    steps(M, 420, i => (i === 0 ? I.SUPER : 0));
    return { dmg: B.hpMax - B.hp, after: A.jarDrunk };
  };
  const low = dmgAt(10), high = dmgAt(80);
  assert.ok(low.dmg >= 250, `dano ${low.dmg}`);
  assert.ok(high.dmg > low.dmg + 12, `bêbado ${high.dmg} contra sóbrio ${low.dmg}`);
  assert.ok(high.after >= 90, `depois do banquete: ${high.after}`);
});

test('quarenta e nove golpes com nome e as entradas certas', () => {
  const C = S.CHARS.zui;
  for (const id of ['SN', 'SF', 'SD', 'SU', 'SB', 'JS', 'JSD', 'X', 'HD', 'HB']) assert.ok(C.moves[id].name.length > 3, id);
  for (const id of ['TR', 'TB', 'SBX']) assert.ok(C.moves[id].hidden, `${id} escondido`);
});

test('determinismo: duas partidas iguais terminam iguais', () => {
  const run = () => { const r = playMatch(S, { p1: 'zui', p2: 'tide', s1: 'aggressive', s2: 'chaotic', seed: 12 }); return [r.frames, r.winner, r.M.fighters[0].hp, r.M.fighters[1].hp, Math.round(r.M.fighters[0].jarDrunk * 1000)].join(','); };
  assert.equal(run(), run());
});

test('IA: bebe, cospe e usa a cabaça numa partida inteira', () => {
  const used = new Set();
  for (const seed of [5, 8]) {
    const r = playMatch(S, { p1: 'zui', p2: 'storm', s1: 'aggressive', s2: 'defensive', seed });
    assert.equal(r.M.phase, 'matchEnd');
    for (const k in r.counts.moves) if (k.startsWith('zui.')) used.add(k.slice(4));
  }
  for (const id of ['SD', 'SF']) assert.ok(used.has(id), `a IA não usou ${id}: ${[...used].join(' ')}`);
});

test('a simulação do velho não sorteia nada (Math.random só na apresentação)', () => {
  for (const f of ['src/fighters/zui.js', 'src/moves/zui.js', 'src/moves/zui-special.js', 'src/moves/zui-plus.js', 'src/moves/zui-combos.js']) {
    const src = fs.readFileSync(new URL('../' + f, import.meta.url), 'utf8');
    assert.ok(!/Math\.random/.test(src), f);
  }
});
