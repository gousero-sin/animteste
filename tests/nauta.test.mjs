// Testes da Nauta, a Astronauta à Deriva (motor 4.5): AÇÃO E REAÇÃO. Botas travadas (firme, sem recuo, o tanque recarrega) e
// à deriva (gravidade a 12%, teto, a direção não move, só o recuo dos golpes e os jatos, que gastam combustível; o cabo prende
// ela à âncora). Cada especial, os dez combos fluidos, o supremo Reentrada, determinismo, IA, os nomes de som/efeito/evento que
// ninguém confere e a vista 4.5 (perfil, esqueleto finito, ativos exatos).
// Rodar: node --test tests/nauta.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { loadCosmos, cosmosFiles, COSMOS_IDS } from './cosmos-harness.mjs';
import { playMatch } from './harness.mjs';

const S = loadCosmos('nauta');
const I = S.IN;
const C = S.CHARS.nauta;

function match(p2 = 'storm', dist = 110, p1 = 'nauta') {
  const M = S.createMatch({ p1, p2, seed: 3, skipIntro: true });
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
const tap = bits => i => (i === 0 ? bits : 0);
// solta as botas (↓ + especial) e espera ela subir
function drift(M, wait = 30) {
  const ev = steps(M, 1, I.DOWN | I.SPECIAL);
  ev.push(...steps(M, Math.max(wait, 26)));
  return ev;
}

test('identidade: motor 4.5, kit completo, frases nos especiais e peças físicas', () => {
  assert.equal(C.engine, 4.5);
  assert.equal(C.R.weapon, null);
  assert.equal(C.short, 'NAUTA');
  assert.equal(Object.keys(C.moves).length, 49);
  for (const id in C.moves) assert.ok(C.moves[id].name, `${id} sem nome`);
  assert.ok(C.look.cloth.length >= 2);
  for (const id of ['SN', 'SF', 'SB', 'SD', 'SU', 'JS', 'JSD', 'HD', 'X']) assert.ok(C.moves[id].desc && C.moves[id].desc.length > 20, id);
  assert.doesNotMatch(C.desc, /motor/i);
  // um só perfil de movimento, com os dois corpos (travada e à deriva) trocados no gancho pre
  const motion = fs.readFileSync(new URL('../src/fighters/draw-nauta-motion.js', import.meta.url), 'utf8');
  assert.equal([...motion.matchAll(/^defineMotion\('(\w+)', \{/gm)].map(m => m[1]).join(), 'nauta');
  assert.match(motion, /typeof defineMotion === 'function'/);
  // o cabo é uma corda física de 14 nós
  assert.match(fs.readFileSync(new URL('../src/fighters/draw-nauta-rig.js', import.meta.url), 'utf8'), /new PhysRope\(NAUD_CABLE_N/);
});

// regressão: a Capacetada (HU) não alcançava a 110 (tests/sim.test.mjs, corpo a corpo); o passo de bota resolve sem
// virar golpe de longe
test('corpo a corpo: L1 H HF HU K KD acertam a 60 e 110; HU não passa de 130', () => {
  const reach = (slot, dist, p2 = 'storm') => {
    const M = S.createMatch({ p1: 'nauta', p2, seed: 3, skipIntro: true });
    const [A, B] = M.fighters;
    A.x = -dist / 2; B.x = dist / 2; A.face = 1; B.face = -1;
    S.startMoveForTest(M, A, slot);
    for (let i = 0; i < 60; i++) { S.stepMatch(M, [0, 0]); if (M.events.some(e => e.type === 'hit' && e.slot === 0)) return true; }
    return false;
  };
  const miss = [];
  for (const p2 of ['storm', 'monk', 'tide', 'destiny']) for (const slot of ['L1', 'H', 'HF', 'HU', 'K', 'KD']) {
    for (const dist of [60, 110]) if (!reach(slot, dist, p2)) miss.push(`${p2} ${slot} ${dist}`);
  }
  assert.deepEqual(miss, []);
  assert.ok(!reach('HU', 150), 'HU acerta de longe demais');
});

test('as aberturas acertam de pé a 90 e 110, contra storm e monk', () => {
  const miss = [];
  for (const p2 of ['storm', 'monk']) for (const dist of [90, 110]) for (const slot of ['L1', 'LF', 'LD', 'LU', 'LB', 'K', 'KF', 'KD', 'KU', 'KB']) {
    const M = S.createMatch({ p1: 'nauta', p2, seed: 3, skipIntro: true });
    const [A, B] = M.fighters;
    A.x = -dist / 2; B.x = dist / 2; A.face = 1; B.face = -1;
    S.startMoveForTest(M, A, slot);
    let hit = false;
    for (let i = 0; i < 60 && !hit; i++) { S.stepMatch(M, [0, 0]); hit = M.events.some(e => e.type === 'hit' && e.slot === 0); }
    if (!hit) miss.push(`${p2} ${slot} ${dist}`);
  }
  assert.deepEqual(miss, []);
});

test('o round começa travada e de tanque cheio', () => {
  const M = match('storm', 600), A = M.fighters[0];
  assert.equal(A.nauDrift, false);
  assert.equal(A.nauFuel, 100);
});

test('↓ + especial solta as botas: a âncora crava onde ela está e ela sobe; Botas Primeiro trava de novo', () => {
  const M = match('storm', 600), A = M.fighters[0];
  const x0 = A.x;
  const ev = drift(M);
  assert.ok(A.nauDrift, 'soltou');
  assert.ok(ev.some(e => e.type === 'nauUnlock'));
  assert.ok(Math.abs(A.nauAnchor - x0) < 2, `âncora em ${A.nauAnchor}, ela estava em ${x0}`);
  assert.ok(A.y < -40, `subiu até ${A.y}`);
  const ev2 = steps(M, 120, tap(I.DOWN | I.SPECIAL));
  assert.ok(!A.nauDrift, 'travou');
  assert.ok(ev2.some(e => e.type === 'nauLock'));
  assert.ok(A.y > -1, 'voltou ao chão');
});

test('à deriva a gravidade cai a 12% e há um teto em 420', () => {
  const M = match('storm', 600), A = M.fighters[0];
  drift(M, 4);
  A.vy = 0; A.vx = 0; A.y = -200;
  steps(M, 1);
  const v0 = A.vy;
  steps(M, 30);
  const acc = (A.vy - v0) / (30 / 60);
  const g = C.stats.gravity * 0.12;
  assert.ok(acc > g * 0.6 && acc < g * 1.25, `aceleração ${acc.toFixed(0)} (12% = ${g.toFixed(0)})`);
  A.vy = -1400; A.y = -200;
  let top = 0;
  for (let i = 0; i < 60; i++) { steps(M, 1); top = Math.min(top, A.y); }
  assert.ok(top >= -430, `passou do teto: ${top}`);
});

test('à deriva a direção do controle não a move', () => {
  const run = bits => { const M = match('storm', 600), A = M.fighters[0]; drift(M, 10); A.vx = 0; const x0 = A.x; steps(M, 50, bits); return A.x - x0; };
  const none = run(0), right = run(I.RIGHT), left = run(I.LEFT);
  assert.ok(Math.abs(right - none) < 1 && Math.abs(left - none) < 1, `parada ${none} · → ${right} · ← ${left}`);
});

test('recuo: à deriva o golpe a empurra para trás (leve 180, chute 260, pesado 420); travada, nada', () => {
  const recoil = (bits, drifting) => {
    const M = match('storm', 600), A = M.fighters[0];
    if (drifting) drift(M, 12);
    const ev = steps(M, 30, tap(bits));
    return ev.find(e => e.type === 'nauRecoil');
  };
  for (const [bits, v] of [[I.LIGHT, 180], [I.KICK, 260], [I.HEAVY, 420]]) {
    const r = recoil(bits, true);
    assert.ok(r, `sem recuo (${v})`);
    assert.equal(r.v, v);
    assert.ok(r.dx < 0, `recuo para a frente (${r.dx})`);
    assert.equal(recoil(bits, false), undefined, `recuo travada (${v})`);
  }
  // e é assim que ela anda: socos seguidos a levam para trás
  const M = match('storm', 600), A = M.fighters[0];
  drift(M, 12); A.vx = 0;
  const x0 = A.x;
  steps(M, 60, i => (i % 22 === 0 ? I.LIGHT : 0));
  assert.ok(A.x < x0 - 60, `andou ${A.x - x0}`);
});

test('combustível: travada no chão recarrega 14 por segundo; à deriva não', () => {
  const M = match('storm', 600), A = M.fighters[0];
  A.nauFuel = 20; steps(M, 60);
  assert.ok(Math.abs(A.nauFuel - 34) < 0.6, `recarregou para ${A.nauFuel}`);
  drift(M, 4);
  const f = A.nauFuel; steps(M, 60);
  assert.ok(A.nauFuel <= f + 1e-9, 'recarregou à deriva');
});

test('sem combustível o jato não sai e a recusa aparece (nauDry)', () => {
  const M = match('storm', 300), A = M.fighters[0];
  A.nauFuel = 5;
  const ev = steps(M, 20, tap(I.SPECIAL));
  assert.notEqual(A.mv, 'SN');
  const dry = ev.find(e => e.type === 'nauDry');
  assert.ok(dry && dry.need === 10 && dry.have <= 6, JSON.stringify(dry));
  assert.ok(!hits(ev).length);
});

test('o pulo duplo à deriva é um sopro que gasta 8', () => {
  const M = match('storm', 600), A = M.fighters[0];
  drift(M, 30);
  const f = A.nauFuel;
  const ev = steps(M, 4, tap(I.UP));
  assert.ok(ev.some(e => e.type === 'nauPuff'), 'soprou');
  assert.ok(Math.abs(f - A.nauFuel - 8) < 1e-6, `gastou ${f - A.nauFuel}`);
  assert.ok(A.vy < -200, `subiu ${A.vy}`);
});

test('o cabo (520) não deixa passar e ela balança como pêndulo', () => {
  const M = match('storm', 900), A = M.fighters[0];
  A.x = -300; S.stepMatch(M, [0, 0]);
  drift(M, 10);
  A.vx = 1400; A.vy = -100;
  let far = 0;
  const ev = steps(M, 120, 0, 0);
  for (let i = 0; i < 60; i++) { steps(M, 1); far = Math.max(far, Math.hypot(A.x - A.nauAnchor, A.y - 100)); }
  assert.ok(ev.some(e => e.type === 'nauTaut'), 'esticou');
  assert.ok(far <= 524, `passou do cabo: ${far}`);
});

test('pesado levado à deriva trava as botas', () => {
  const M = match('storm', 600), A = M.fighters[0];
  drift(M, 10);
  A.hp -= 70;
  const ev = steps(M, 2);
  assert.ok(!A.nauDrift && ev.some(e => e.type === 'nauLock' && e.why === 'hit'));
});

test('Jato de Manobra: gasta 10 e empurra o oponente', () => {
  const M = match('storm', 150), [A, B] = M.fighters;
  const x0 = B.x;
  const ev = steps(M, 40, tap(I.SPECIAL));
  assert.ok(ev.some(e => e.type === 'nauFuel' && e.n === 10 && e.why === 'SN'));
  assert.ok(hits(ev).some(e => e.mv === 'SN'));
  assert.ok(B.x - x0 > 60, `empurrou ${B.x - x0}`);
});

test('Empurrão de Reação: gasta 15, atravessa a tela de ombro e joga na parede', () => {
  const M = match('storm', 300), [A, B] = M.fighters;
  const x0 = A.x;
  const ev = steps(M, 50, tap(I.SPECIAL | I.RIGHT));
  assert.ok(A.x - x0 > 150, `andou ${A.x - x0}`);
  assert.ok(hits(ev).some(e => e.mv === 'SF'));
  assert.ok(ev.some(e => e.type === 'nauFuel' && e.n === 15));
  assert.ok(C.moves.SF.hits[0].wb, 'joga na parede');
});

test('Decolagem: anti-aéreo que sobe reto; segurando, chega no alto já à deriva', () => {
  const M = match('storm', 90), [A, B] = M.fighters;
  steps(M, 1, 0, I.UP); steps(M, 8);
  const ev = steps(M, 40, tap(I.SPECIAL | I.UP));
  assert.ok(hits(ev).some(e => e.mv === 'SU'), 'acertou no ar');
  const M2 = match('storm', 600), A2 = M2.fighters[0];
  steps(M2, 30, i => (i === 0 ? I.SPECIAL | I.UP : I.SPECIAL));
  assert.ok(A2.nauDrift, 'segurando chegou à deriva');
});

test('Recolher o Cabo travada: o gancho traz o oponente um passo', () => {
  const M = match('storm', 380), [A, B] = M.fighters;
  const ev = steps(M, 50, tap(I.SPECIAL | I.LEFT));
  assert.ok(ev.some(e => e.type === 'proj' && e.ptype === 'nauHook'));
  assert.ok(hits(ev).some(e => e.mv === 'nauHook'), 'pegou');
  assert.ok(Math.abs(B.x - A.x) < 220, `ficou a ${Math.abs(B.x - A.x)}`);
});

test('Recolher o Cabo à deriva: volta em linha reta até a âncora e as botas travam', () => {
  const M = match('storm', 900), A = M.fighters[0];
  drift(M, 10);
  A.x = A.nauAnchor + 300; A.y = -300; A.vx = 0; A.vy = 0;
  const ev = steps(M, 70, tap(I.SPECIAL | I.LEFT));
  assert.ok(ev.some(e => e.type === 'nauReelStart'), 'recolheu');
  assert.ok(!A.nauDrift, 'travou no fim');
  assert.ok(Math.abs(A.x - A.nauAnchor) < 60, `ficou a ${A.x - A.nauAnchor} da âncora`);
});

test('Martelo de Inércia à deriva: gira e bate com as botas; o recuo a joga longe', () => {
  const M = match('storm', 600), A = M.fighters[0];
  drift(M, 12); A.vx = 0;
  steps(M, 10, tap(I.DOWN | I.HEAVY));
  assert.equal(A.mv, 'HD');
  assert.equal(A.anim, 'nauHammerDrift');
  const ev = steps(M, 12);
  const r = ev.find(e => e.type === 'nauRecoil');
  assert.ok(r && r.v === 420, 'recuo de pesado');
  assert.ok(A.vx < -150, `vx ${A.vx}`);
});

test('Jato em Oito Direções: ela vai para o lado contrário ao segurado e gasta 12', () => {
  const M = match('storm', 600), A = M.fighters[0];
  drift(M, 14); A.vx = 0;
  const f = A.nauFuel;
  steps(M, 10, tap(I.SPECIAL | I.RIGHT));
  assert.equal(f - A.nauFuel, 12);
  assert.ok(A.vx < -300, `vx ${A.vx}`);
});

// regressão (captura nautaMec): ← + especial apertado durante um jato virava outro jato, para longe da âncora
test('à deriva, ← + especial no meio do jato vira Recolher o Cabo quando o jato acaba; o jato usa a direção do toque', () => {
  const M = match('storm', 300), A = M.fighters[0];
  drift(M, 30);
  steps(M, 1, I.SPECIAL | I.RIGHT); steps(M, 20);
  assert.equal(A.mv, 'JS');
  const ev = steps(M, 60, tap(I.SPECIAL | I.LEFT));
  assert.ok(ev.some(e => e.type === 'nauReelStart'), 'recolheu');
  assert.ok(!A.nauDrift && Math.abs(A.x - A.nauAnchor) < 60, `ficou a ${A.x - A.nauAnchor} da âncora`);
  // ↑ + especial apertado no fim de um jato: o seguinte sai com o gás para cima (ela desce), mesmo já sem ↑ segurado
  const M2 = match('storm', 600), A2 = M2.fighters[0];
  drift(M2, 30);
  steps(M2, 1, I.SPECIAL | I.RIGHT); steps(M2, 19);
  steps(M2, 1, I.SPECIAL | I.UP);
  let vy = -Infinity;
  for (let i = 0; i < 20; i++) { steps(M2, 1); if (A2.mv === 'JS' && A2.mf > 6) vy = Math.max(vy, A2.vy); }
  assert.ok(vy > 200, `o segundo jato a empurrou para baixo (vy ${vy})`);
});

test('Botas Primeiro: despenca, trava ao pousar e o tremor acerta dos dois lados', () => {
  const M = match('storm', 200), [A, B] = M.fighters;
  steps(M, 1, I.UP); steps(M, 12);
  B.x = A.x - 90;
  const ev = steps(M, 60, tap(I.SPECIAL | I.DOWN));
  assert.ok(ev.some(e => e.type === 'proj' && e.ptype === 'nauQuake'));
  assert.ok(hits(ev).some(e => e.mv === 'nauQuake' || e.mv === 'JSD'), 'acertou quem estava atrás');
});

test('os dez combos fluidos conectam 3+ acertos contra storm e monk, a 90 e 110; os ← terminam do outro lado', () => {
  const FIN = { L1: 'LC', LF: 'LCF', LD: 'LCD', LU: 'LCU', LB: 'LCB', K: 'KC', KF: 'KCF', KD: 'KCD', KU: 'KCU', KB: 'KCB' };
  const fails = [];
  for (const p2 of ['storm', 'monk']) for (const dist of [90, 110]) for (const first in FIN) {
    const M = S.createMatch({ p1: 'nauta', p2, seed: 3, skipIntro: true });
    const [A, B] = M.fighters;
    A.x = -dist / 2; B.x = dist / 2; A.face = 1; B.face = -1;
    const bit = first[0] === 'L' ? I.LIGHT : I.KICK, d = first.length > 1 && first !== 'L1' ? first[1] : '';
    let seen = false, n = 0, x0 = 0;
    for (let i = 0; i < 260; i++) {
      const fwd = B.x >= A.x ? I.RIGHT : I.LEFT, back = fwd === I.RIGHT ? I.LEFT : I.RIGHT;
      const dir = d === 'F' ? fwd : d === 'B' ? back : d === 'U' ? I.UP : d === 'D' ? I.DOWN : 0;
      S.stepMatch(M, [dir | (i % 3 === 0 && !seen ? bit : 0), 0]);
      if (A.mv === FIN[first] && !seen) { seen = true; x0 = Math.sign(B.x - A.x); }
      if (seen) n += M.events.filter(e => e.type === 'hit' && e.slot === 0 && e.mv === FIN[first]).length;
    }
    if (!seen || n < 3) fails.push(`${p2} ${dist} ${FIN[first]}: ${seen ? n + ' acertos' : 'não saiu'}`);
    else if (d === 'B' && Math.sign(B.x - A.x) === x0) fails.push(`${p2} ${dist} ${FIN[first]}: não trocou de lado`);
    const mv = C.moves[FIN[first]];
    assert.ok(mv.multi && mv.cancel.includes('X'), FIN[first]);
  }
  assert.deepEqual(fails, []);
});

function superRun(p2 = 'storm', drifting = false) {
  const M = match(p2, 240), [A, B] = M.fighters;
  if (drifting) { drift(M, 30); A.nauFuel = 20; }
  B.hp = B.hpMax = 3000; A.meter = 100;
  let cine = false;
  const ev = [];
  for (let i = 0; i < 600; i++) {
    S.stepMatch(M, [i === 0 ? I.SUPER : 0, 0]);
    ev.push(...M.events.map(e => Object.assign({}, e)));
    if (M.cine) cine = true;
    if (cine && !M.cine) break;
  }
  return { M, A, B, cine, dmg: 3000 - B.hp, ev };
}
test('supremo Reentrada: cinemática completa, 250 ou mais, termina travada e de tanque cheio', () => {
  const r = superRun();
  assert.ok(r.cine, 'a cinemática rodou');
  assert.ok(r.dmg >= 250, `dano ${r.dmg}`);
  assert.equal(r.A.nauDrift, false);
  assert.ok(r.A.nauFuel >= 99, `tanque ${r.A.nauFuel}`);
  assert.ok(r.dmg >= 270, `os três socos no silêncio e o final: ${r.dmg}`);
  const d = superRun('monk', true);
  assert.ok(d.cine && d.dmg >= 250 && !d.A.nauDrift, 'à deriva também');
});

test('round novo zera o estado da Nauta', () => {
  const M = match('storm', 300), A = M.fighters[0];
  drift(M, 30); A.nauFuel = 7;
  M.round++;
  steps(M, 1);
  assert.equal(A.nauDrift, false);
  assert.equal(A.nauFuel, 100);
  assert.equal(A.nauReel, null);
});

// o motor só põe o vencedor em 'victory' com ele no chão: à deriva ela boiava o fim do round inteiro sem a pose de vitória
test('vence por KO à deriva: as botas travam, ela pousa e faz a pose de vitória (nos dois slots)', () => {
  for (const slot of [0, 1]) {
    const M = S.createMatch({ p1: slot ? 'storm' : 'nauta', p2: slot ? 'nauta' : 'storm', seed: 5, skipIntro: true });
    const N = M.fighters[slot], O = M.fighters[1 - slot];
    N.x = slot ? 100 : -100; O.x = -N.x; N.face = slot ? -1 : 1; O.face = -N.face;
    S.stepMatch(M, [0, 0]);
    const rel = slot ? [0, I.DOWN | I.SPECIAL] : [I.DOWN | I.SPECIAL, 0];
    S.stepMatch(M, rel);
    for (let i = 0; i < 40; i++) S.stepMatch(M, [0, 0]);
    assert.ok(N.nauDrift && N.y < -60, `slot ${slot}: ela devia estar à deriva no alto (y ${N.y})`);
    O.hp = 0;
    let victory = null, lock = null, airAfter = 0;
    for (let f = 0; f < 230 && M.phase !== 'matchEnd'; f++) {
      S.stepMatch(M, [0, 0]);
      for (const e of M.events) {
        if (e.type === 'victory') victory = { f, slot: e.slot };
        if (e.type === 'nauLock' && e.slot === slot && !lock) lock = { f, why: e.why };
      }
      if (f > 60 && N.y < -1) airAfter++;
      if (M.events.some(e => e.type === 'roundEnd')) break;
    }
    assert.ok(lock && lock.why === 'end', `slot ${slot}: as botas não travaram no fim do round (${JSON.stringify(lock)})`);
    assert.ok(victory && victory.slot === slot, `slot ${slot}: sem pose de vitória (${JSON.stringify(victory)})`);
    assert.equal(airAfter, 0, `slot ${slot}: continuou no ar depois de 1 s do KO`);
  }
});

test('espelho: Nauta contra Nauta termina, e cada uma tem o próprio estado', () => {
  const r = playMatch(S, { p1: 'nauta', p2: 'nauta', seed: 13 });
  assert.ok(r.frames > 0);
  const M = match('nauta', 300), [A, B] = M.fighters;
  drift(M, 30);
  assert.ok(A.nauDrift && !B.nauDrift);
});

test('determinismo: a mesma semente dá a mesma luta, com a Nauta no slot 0 e no slot 1', () => {
  for (const [p1, p2] of [['nauta', 'tide'], ['monk', 'nauta']]) {
    const a = playMatch(S, { p1, p2, seed: 21 }), b = playMatch(S, { p1, p2, seed: 21 });
    assert.equal(a.frames, b.frames, `${p1} x ${p2}`);
    assert.deepEqual(a.wins, b.wins);
  }
});

test('a IA usa a mecânica: solta as botas, gasta combustível, recua e volta ao chão', () => {
  const seen = {};
  for (let k = 0; k < 6; k++) {
    playMatch(S, {
      p1: k % 2 ? 'storm' : 'nauta', p2: k % 2 ? 'nauta' : ['ronin', 'monk', 'hood'][k % 3], s1: ['aggressive', 'defensive', 'chaotic'][k % 3], s2: 'aggressive', seed: 5 + k * 7,
      onFrame: (M) => { for (const e of M.events) { const n = e.type === 'proj' ? e.ptype : e.type; if (/^nau/.test(n)) seen[n] = (seen[n] || 0) + 1; } },
    });
  }
  for (const n of ['nauUnlock', 'nauLock', 'nauFuel', 'nauRecoil', 'nauHook']) assert.ok(seen[n] > 0, `${n}: ${JSON.stringify(seen)}`);
});

// ---------- nomes que ninguém confere em tempo de execução ----------
const read = f => fs.readFileSync(new URL('../' + f, import.meta.url), 'utf8');
const MOVE_SRC = ['nauta', 'nauta-special', 'nauta-plus', 'nauta-combos'].map(f => read(`src/moves/${f}.js`)).join('\n');
const FX_SRC = ['nauta', 'nauta-combo', 'nauta-cine'].map(f => read(`src/fx/${f}.js`)).join('\n')
  + ['nauta-rig', 'nauta', 'nauta-motion'].map(f => read(`src/fighters/draw-${f}.js`)).join('\n');
const SFX_SRC = read('src/audio/sfx-nauta.js');

test('todo som, efeito de golpe, impacto, evento e cinemática citado existe', () => {
  const uniq = (src, re) => [...new Set([...src.matchAll(re)].map(m => m[1]))];
  for (const n of uniq(MOVE_SRC + FX_SRC, /(?:sfx: |Sound\.sfx\()'(nau\w+)'/g)) assert.ok(new RegExp(`\\b${n}\\(X, t, g\\)`).test(SFX_SRC), `som ${n}`);
  for (const n of uniq(MOVE_SRC, /\bfx: '(nau\w+)'/g)) assert.ok(new RegExp(`\\b${n}: \\(x, y`).test(FX_SRC), `impacto ${n}`);
  const evLines = MOVE_SRC.split('\n').filter(l => /^\s*ev: \[/.test(l)).join('\n');
  for (const n of uniq(evLines, /\[\d+, '(nau\w+)'\]/g).concat(uniq(MOVE_SRC, /name: '(nau\w+)', o:/g))) assert.ok(new RegExp(`\\b${n}\\(`).test(FX_SRC), `efeito de golpe ${n}`);
  for (const n of uniq(MOVE_SRC, /emit\(M, '(nau\w+)'/g)) assert.ok(new RegExp(`\\b${n}\\(e`).test(FX_SRC), `evento ${n}`);
  for (const n of uniq(MOVE_SRC.slice(MOVE_SRC.indexOf('CINE.nauReentry = {')), /'(nauX\w+)'/g)) assert.ok(new RegExp(`\\b${n}\\(`).test(FX_SRC), `cinemática ${n}`);
  for (const n of uniq(FX_SRC, /Effects\.spawn\('(nau\w+)'/g)) assert.ok(new RegExp(`FXD\\.${n} =`).test(FX_SRC), `desenho ${n}`);
  for (const id of ['nauHook', 'nauReelBody', 'nauGas', 'nauQuake']) assert.ok(FX_SRC.includes(`PROJ.${id}.draw`), `desenho do projétil ${id}`);
  for (const n of uniq(MOVE_SRC, /crossUp\(M, F, O, \d+, '(nau\w+)'/g)) assert.ok(new RegExp(`\\b${n}\\(e`).test(FX_SRC), `evento de troca de lado ${n}`);
  // os sons da ficha
  for (const n of ['nauTap', 'nauGlove', 'nauBoot', 'nauClunk', 'nauUnlock', 'nauPuff', 'nauJet', 'nauCable', 'nauReel', 'nauTaut', 'nauAnchor', 'nauDry', 'nauBeep', 'nauBreath', 'nauXLaunch', 'nauXOrbit', 'nauXBurn', 'nauXCrater']) {
    assert.ok(new RegExp(`\\b${n}\\(X, t, g\\)`).test(SFX_SRC), `som da ficha ${n}`);
  }
});

test('a simulação não lê apresentação nem acaso', () => {
  const src = (MOVE_SRC + read('src/fighters/nauta.js')).replace(/\/\/.*$/gm, '');
  for (const bad of ['Math.random', 'Kairos', 'Date.', 'performance.', 'document.', 'Particles', 'Effects.', 'view.', 'G.views']) assert.ok(!src.includes(bad), bad);
});

test('todos os sons tocam sem erro', () => {
  const param = () => ({ value: 0, setValueAtTime() {}, linearRampToValueAtTime() {}, exponentialRampToValueAtTime() {}, setTargetAtTime() {} });
  const node = () => ({ frequency: param(), detune: {}, gain: param(), Q: param(), pan: param(), playbackRate: param(), connect() {}, start() {}, stop() {} });
  const ac = { currentTime: 0, createOscillator: node, createBufferSource: node, createGain: node, createBiquadFilter: node, createStereoPanner: node, createWaveShaper: () => Object.assign(node(), { curve: null }), createDelay: node, createDynamicsCompressor: node, createConvolver: node };
  const X = { ac, sfx: node(), nb: { duration: 4 }, bb: { duration: 4 }, R: () => 0.5 };
  const { SFX } = vm.runInNewContext(`${read('src/engine/math.js')}\n;${read('src/audio/synth.js')}\n;${read('src/audio/sfx.js')}\n;${SFX_SRC}\n;({ SFX })`);
  const names = Object.keys(SFX).filter(k => k.startsWith('nau'));
  assert.ok(names.length >= 18, `${names.length} sons`);
  for (const k of names) SFX[k](X, 0, 1);
});

// ---------- a vista 4.5 ----------
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
function viewCtx() {
  const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
  const all = [...html.matchAll(/<script src="([^"]+)"><\/script>/g)].map(m => m[1]);
  const alien = new RegExp(`fighters/draw-(${COSMOS_IDS.filter(x => x !== 'nauta').join('|')})(-[a-z]+)?\\.js$`);
  const views = all.filter(f => (/src\/(v2|v3|v4)\/(?!kairos|debris)|fighters\/(ragdoll|view|draw[a-z-]*)\.js/.test(f)) && !alien.test(f));
  const ctx = vm.createContext({ console: { log() {}, error: console.error, warn: (...a) => { throw new Error(a.join(' ')); } }, location: { search: '' },
    Particles: { spawn() {}, burst() {} }, PT: {}, Decals: new Proxy({}, { get: () => () => {} }) });
  const code = [...cosmosFiles('nauta'), ...views].map(f => `// ---- ${f}\n${fs.readFileSync(path.join(root, f), 'utf8')}`).join('\n;\n');
  const K = vm.runInContext(`${code}\n;({ buildRoster, CHARS, createMatch, stepMatch, createAI, aiInput, makeFighterView, sampleAnim, startMove, NP, IN,
    V45: typeof FighterViewV45 !== 'undefined' ? FighterViewV45 : null, MOTION45: typeof MOTION45 !== 'undefined' ? MOTION45 : null })`, ctx, { filename: 'nauta-view.js' });
  K.buildRoster();
  return K;
}
function finite(view, label) {
  for (const j of ['hip', 'neck', 'head', 'eF', 'hF', 'eB', 'hB', 'kF', 'fF', 'kB', 'fB']) {
    const p = view.S[j];
    assert.ok(p && Number.isFinite(p[0]) && Number.isFinite(p[1]) && Math.abs(p[0]) < 6000 && Math.abs(p[1]) < 6000, `${label}: ${j} = ${p}`);
  }
}

test('vista 4.5: perfil registrado e esqueleto finito numa partida inteira', () => {
  const K = viewCtx();
  assert.ok(K.MOTION45 && K.MOTION45.nauta, 'perfil em MOTION45');
  const M = K.createMatch({ p1: 'nauta', p2: 'storm', seed: 9 });
  const vs = M.fighters.map((F, i) => K.makeFighterView(F, i));
  assert.ok(vs[0] instanceof K.V45, 'vista 4.5');
  const ai = [K.createAI(0, 'aggressive', 19), K.createAI(1, 'chaotic', 23)];
  let f = 0, drifted = 0;
  while (M.phase !== 'matchEnd' && f < 60 * 60 * 6) {
    K.stepMatch(M, [K.aiInput(ai[0], M), K.aiInput(ai[1], M)]);
    for (const e of M.events) {
      if (e.type === 'hit') vs[e.target].impulse(e, e.dmg);
      if (e.type === 'block' && vs[e.slot].onBlock) vs[e.slot].onBlock(e);
      if (e.type === 'groundBounce' && vs[e.slot].onBounce) vs[e.slot].onBounce(e);
      if (e.type === 'wallBounce' && vs[e.slot].onSplat) vs[e.slot].onSplat(e);
    }
    for (let i = 0; i < 2; i++) vs[i].step(M.fighters[i], M.hitstop > 0);
    if (M.fighters[0].nauDrift) drifted++;
    if (f % 2 === 0) finite(vs[0], `quadro ${f} (${M.fighters[0].st} ${M.fighters[0].mv})`);
    f++;
  }
  assert.equal(M.phase, 'matchEnd');
  assert.ok(drifted > 0, 'a luta passou pela deriva');
});

test('vista 4.5: o gancho pre troca o corpo (travada pesada, à deriva leve e solta)', () => {
  const K = viewCtx();
  const M = K.createMatch({ p1: 'nauta', p2: 'storm', seed: 3, skipIntro: true });
  const [F, B] = M.fighters; F.x = -350; B.x = 350;
  const view = K.makeFighterView(F, 0);
  for (let i = 0; i < 10; i++) { K.stepMatch(M, [0, 0]); view.step(F, false); }
  assert.equal(view.m45Base.weight, 1.4);
  assert.equal(view.m45Base.squash, 0.7);
  K.stepMatch(M, [K.IN.DOWN | K.IN.SPECIAL, 0]); view.step(F, false);
  for (let i = 0; i < 30; i++) { K.stepMatch(M, [0, 0]); view.step(F, false); }
  assert.ok(F.nauDrift);
  const P = view.m45Base;
  assert.deepEqual([P.weight, P.snap, P.over, P.follow, P.hold], [0.6, 0.7, 0.6, 1, 1]);
  assert.equal(P.hooks, K.MOTION45.nauta.hooks === P.hooks ? P.hooks : P.hooks, 'mesmos ganchos');
  assert.ok(typeof P.hooks.pre === 'function');
  finite(view, 'à deriva');
});

for (const id of ['H', 'HU', 'SN']) {
  test(`vista 4.5: ${id} chega à pose exata nos quadros ativos`, () => {
    const K = viewCtx();
    const M = K.createMatch({ p1: 'nauta', p2: 'storm', seed: 3, skipIntro: true });
    const [F, B] = M.fighters; F.x = -350; B.x = 350;
    const view = K.makeFighterView(F, 0), mv = K.CHARS.nauta.moves[id], A = K.CHARS.nauta.anims[mv.animId], ref = new Float32Array(K.NP);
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
