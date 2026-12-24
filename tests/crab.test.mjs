// Testes do Chama-Maré, o Caranguejo de Casca Emprestada (motor 4.5): CASCA. Vestir (búzio, capacete, concha), absorver
// (50%, 50%, 20%; sem casca +10%), o búzio devolver o primeiro projétil, o capacete não recuar, a concha leve, a quebra, a
// próxima casca que a maré traz (540 depois de quebrar, 840 com casca, ±780 longe do rival, ordem fixa, aviso de 120, fica
// 480), pegar passando por cima, o rival chutar parado em cima, nada de cinemática nem de regra de palco. Cada especial, os
// dez combos fluidos, o supremo Casa Grande, determinismo, IA, os nomes de som/efeito/evento, a vista 4.5 e uma partida
// em cada regra de palco nova.
// Rodar: node --test tests/crab.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { loadOcean, oceanFiles, OCEAN_IDS, OCEAN_RULES } from './ocean-harness.mjs';
import { playMatch } from './harness.mjs';

const S = loadOcean('crab');
const I = S.IN;
const C = S.CHARS.crab;

function match(p2 = 'storm', dist = 110, p1 = 'crab', rule) {
  const M = S.createMatch({ p1, p2, seed: 3, skipIntro: true, rule });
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
const wear = (A, k) => { A.crbShell = k; A.crbShellHp = k ? [0, 90, 140, 50][k] : 0; A.crbReflected = false; A.crbHelmCd = 0; };
// o storm dá um L1 no crab e devolve quanto de vida o crab perdeu
function takeL1(kind, dist = 100) {
  const M = match('storm', dist, 'crab'), [A, B] = M.fighters;
  wear(A, kind); A.crbNext = 9999;
  const hp0 = A.hp, sh0 = A.crbShellHp;
  const ev = steps(M, 30, 0, tap(I.LIGHT));
  const hit = ev.find(e => e.type === 'hit' && e.slot === 1);
  return { lost: hp0 - A.hp, raw: hit ? hit.dmg : 0, shell: sh0 - A.crbShellHp, ev, A };
}

test('identidade: motor 4.5, kit completo, frases nos especiais, garra no rig e peças físicas', () => {
  assert.equal(C.engine, 4.5);
  assert.equal(C.R.weapon, 'sigil');
  assert.equal(C.short, 'CHAMA-MARÉ');
  assert.equal(C.glyph, '蟹');
  assert.equal(Object.keys(C.moves).length, 49);
  for (const id in C.moves) assert.ok(C.moves[id].name, `${id} sem nome`);
  for (const id of ['SN', 'SF', 'SB', 'SD', 'SU', 'JS', 'JSD', 'HD', 'HB', 'X']) assert.ok(C.moves[id].desc && C.moves[id].desc.length > 20, id);
  assert.doesNotMatch(C.desc, /motor/i);
  assert.equal(C.stats.walkF, C.stats.walkB, 'anda de lado: frente e trás na mesma velocidade');
  assert.deepEqual([C.stats.hp, C.stats.walkF, C.stats.run, C.stats.dashV, C.stats.dashF, C.stats.jumpV, C.stats.jump2V, C.stats.gravity, C.stats.weight], [1050, 240, 600, 980, 14, 1200, 940, 3450, 1]);
  const motion = fs.readFileSync(new URL('../src/fighters/draw-crab-motion.js', import.meta.url), 'utf8');
  assert.equal([...motion.matchAll(/^defineMotion\('(\w+)', \{/gm)].map(m => m[1]).join(), 'crab');
  assert.match(motion, /typeof defineMotion === 'function'/);
  const rig = fs.readFileSync(new URL('../src/fighters/draw-crab-rig.js', import.meta.url), 'utf8');
  assert.match(rig, /new PhysRope\(CRBD_STALK_N/, 'hastes dos olhos');
  assert.match(rig, /CRBD_STALK_N = 4/, 'hastes de 4 nós');
  assert.match(rig, /new OrbitSwarm\(/, 'bolhas');
  assert.match(rig, /new PhysRope\(CRBD_LINE_N/, 'linha de pesca');
  for (const p of ['crbReady', 'crbNaked', 'crbBurrow', 'crbWaveHi']) assert.ok(C.lib[p], `pose ${p}`);
  for (const a of ['fid.crbWave', 'fid.crbClean', 'intro', 'victory']) assert.ok(C.anims[a], `animação ${a}`);
});

test('corpo a corpo: L1 H HF HU K KD acertam a 60 e 110', () => {
  const miss = [];
  for (const p2 of ['storm', 'monk', 'tide', 'destiny']) for (const slot of ['L1', 'H', 'HF', 'HU', 'K', 'KD']) for (const dist of [60, 110]) {
    const M = S.createMatch({ p1: 'crab', p2, seed: 3, skipIntro: true });
    const [A, B] = M.fighters;
    A.x = -dist / 2; B.x = dist / 2; A.face = 1; B.face = -1;
    S.startMoveForTest(M, A, slot);
    let hit = false;
    for (let i = 0; i < 60 && !hit; i++) { S.stepMatch(M, [0, 0]); hit = M.events.some(e => e.type === 'hit' && e.slot === 0); }
    if (!hit) miss.push(`${p2} ${slot} ${dist}`);
  }
  assert.deepEqual(miss, []);
});

test('as aberturas acertam de pé a 90 e 110, contra storm e monk', () => {
  const miss = [];
  for (const p2 of ['storm', 'monk']) for (const dist of [90, 110]) for (const slot of ['L1', 'LF', 'LD', 'LU', 'LB', 'K', 'KF', 'KD', 'KU', 'KB']) {
    const M = S.createMatch({ p1: 'crab', p2, seed: 3, skipIntro: true });
    const [A, B] = M.fighters;
    A.x = -dist / 2; B.x = dist / 2; A.face = 1; B.face = -1;
    S.startMoveForTest(M, A, slot);
    let hit = false;
    for (let i = 0; i < 60 && !hit; i++) { S.stepMatch(M, [0, 0]); hit = M.events.some(e => e.type === 'hit' && e.slot === 0); }
    if (!hit) miss.push(`${p2} ${slot} ${dist}`);
  }
  assert.deepEqual(miss, []);
});

// ---------- a casca ----------
test('o round começa de búzio (90 de vida) e a primeira casca nova vem em 840', () => {
  const M = match('storm', 600), A = M.fighters[0];
  assert.equal(A.crbShell, 1);
  assert.equal(A.crbShellHp, 90);
  assert.ok(Math.abs(A.crbNext - 839) <= 1, `próxima em ${A.crbNext}`);
});

test('absorve: búzio 50%, capacete 50%, concha 20%; sem casca leva 10% a mais; a parte absorvida sai da casca', () => {
  for (const [kind, rate] of [[1, 0.5], [2, 0.5], [3, 0.2]]) {
    const r = takeL1(kind);
    assert.ok(r.raw > 0, `casca ${kind}: o golpe entrou`);
    const abs = Math.round(r.raw * rate);
    assert.equal(r.lost, r.raw - abs, `casca ${kind}: perdeu ${r.lost} de ${r.raw}`);
    assert.equal(r.shell, abs, `casca ${kind}: a casca perdeu ${r.shell}`);
    assert.ok(r.ev.some(e => e.type === 'crbShellHit' && e.abs === abs));
  }
  const n = takeL1(0);
  assert.equal(n.lost, n.raw + Math.round(n.raw * 0.1), `sem casca: ${n.lost} de ${n.raw}`);
  assert.ok(n.ev.some(e => e.type === 'crbNakedHit'));
});

test('a casca absorve também o dano direto de mecânica alheia (fora de golpe e projétil), e sem casca ele leva 10% a mais', () => {
  // as brasas do lava tiram 6 por queimadura direto da vida (src/moves/lava.js), sem passar por applyContact
  const burn = kind => {
    const M = S.createMatch({ p1: 'crab', p2: 'lava', seed: 3, skipIntro: true });
    const [A, B] = M.fighters; A.x = 0; B.x = 400; A.face = 1; B.face = -1;
    S.stepMatch(M, [0, 0]);
    wear(A, kind); A.crbNext = 9999;
    S.spawnProjectile(M, B, A, 'emberPatch', { x: 0, w: 150 });
    const hp0 = A.hp, sh0 = A.crbShellHp; let n = 0;
    for (let i = 0; i < 100; i++) { S.stepMatch(M, [0, 0]); n += M.events.filter(e => e.type === 'burn' && e.target === 0).length; }
    return { n, lost: hp0 - A.hp, shell: sh0 - A.crbShellHp };
  };
  const b = burn(1), c = burn(3), z = burn(0);
  assert.ok(b.n >= 3, `queimaduras ${b.n}`);
  assert.equal(b.lost, b.n * 3, `búzio: ${JSON.stringify(b)}`);
  assert.equal(b.shell, b.n * 3);
  assert.ok(Math.abs(c.lost - Math.round(c.n * 6 * 0.8)) <= 1, `concha: ${JSON.stringify(c)}`);
  assert.ok(Math.abs(z.lost - Math.round(z.n * 6 * 1.1)) <= 1, `sem casca: ${JSON.stringify(z)}`);
  // vida tirada direto entre dois quadros (como o sono pago do Senhor do Sono): metade fica no búzio
  const M = match('storm', 400), [A] = M.fighters;
  A.crbNext = 9999;
  steps(M, 2);
  const hp0 = A.hp;
  A.hp -= 40;
  const ev = steps(M, 2);
  assert.equal(hp0 - A.hp, 20);
  assert.equal(A.crbShellHp, 70);
  assert.ok(ev.some(e => e.type === 'crbShellHit' && e.loose));
  // e um ganho de vida (o treino recarrega) não mexe na casca
  A.hp += 30; steps(M, 2);
  assert.equal(A.crbShellHp, 70);
});

test('quebra: a vida da casca em zero solta crbBreak e ele fica sem casca; o golpe que mataria é segurado pela casca', () => {
  const M = match('storm', 100), [A] = M.fighters;
  A.crbShellHp = 5; A.crbNext = 9999;
  const ev = steps(M, 30, 0, tap(I.HEAVY));
  assert.ok(ev.some(e => e.type === 'crbBreak' && e.kind === 1), 'quebrou');
  assert.equal(A.crbShell, 0);
  // vida baixa: um golpe de 34 mataria, com o búzio entram 17
  const M2 = match('storm', 100), [A2] = M2.fighters;
  A2.hp = 20; A2.crbMark = 20; A2.crbNext = 9999;   // a marca do livro-caixa anda junto (a vida baixa é do teste, não dano)
  const ev2 = steps(M2, 30, 0, tap(I.LIGHT));
  const h = ev2.find(e => e.type === 'hit' && e.slot === 1);
  assert.ok(h && h.dmg > 20, `golpe de ${h && h.dmg}`);
  assert.ok(A2.hp > 0 && !A2.koed, `sobreviveu com ${A2.hp}`);
});

test('búzio: devolve o primeiro projétil que bater (uma vez por casca)', () => {
  // versão final: o especial do gelo refeito não é projétil; o jato da Iara é o tiro reto do teste
  const M = match('tide', 420), [A, B] = M.fighters;
  A.crbNext = 9999;
  const hp0 = A.hp;
  const ev = steps(M, 60, 0, tap(I.SPECIAL));
  assert.ok(ev.some(e => e.type === 'crbReflect'), 'devolveu');
  assert.equal(A.hp, hp0, 'não tirou vida');
  assert.ok(A.crbReflected);
  assert.ok(hits(ev, 0).some(e => e.target === 1), 'o jato voltou e acertou o dono');
  // a segunda passa
  steps(M, 80);
  const ev2 = steps(M, 60, 0, tap(I.SPECIAL));
  assert.ok(!ev2.some(e => e.type === 'crbReflect'), 'só uma vez');
  assert.ok(A.hp < hp0, 'a segunda entrou');
});

test('capacete: pesado ou especial não o faz recuar (uma vez a cada 120 quadros) e ele anda 10% mais devagar', () => {
  const M = match('storm', 100), [A] = M.fighters;
  wear(A, 2); A.crbNext = 9999;
  const ev = steps(M, 40, 0, tap(I.HEAVY));
  assert.ok(ev.some(e => e.type === 'armor' && e.slot === 0), 'armadura');
  assert.ok(ev.some(e => e.type === 'crbHelmet'));
  assert.notEqual(A.st, 'hitstun');
  assert.ok(A.crbHelmCd > 60, `recarga ${A.crbHelmCd}`);
  const ev2 = steps(M, 40, 0, tap(I.HEAVY));
  assert.ok(!ev2.some(e => e.type === 'armor' && e.slot === 0), 'na recarga, recua');
  // passo
  const speed = kind => { const M2 = match('storm', 600), A2 = M2.fighters[0]; wear(A2, kind); steps(M2, 40, I.RIGHT); return Math.abs(A2.vx); };
  assert.ok(Math.abs(speed(2) / speed(1) - 0.9) < 0.01, `capacete ${speed(2)} / búzio ${speed(1)}`);
});

test('concha: anda 15% mais rápido e o dash acaba 2 quadros antes', () => {
  const speed = kind => { const M = match('storm', 600), A = M.fighters[0]; wear(A, kind); steps(M, 40, I.RIGHT); return Math.abs(A.vx); };
  assert.ok(Math.abs(speed(3) / speed(1) - 1.15) < 0.01, `concha ${speed(3)}`);
  const dashLen = kind => {
    const M = match('storm', 700), A = M.fighters[0]; wear(A, kind);
    S.stepMatch(M, [I.DASH, 0]);
    let n = 0; while (A.st === 'dash' && n < 40) { S.stepMatch(M, [0, 0]); n++; }
    return n;
  };
  assert.equal(dashLen(1) - dashLen(3), 2);
});

test('sem casca: anda a 310 e corre a 720', () => {
  const M = match('storm', 900), A = M.fighters[0];
  A.x = -400; wear(A, 0); A.crbNext = 9999;
  steps(M, 40, I.RIGHT);
  assert.ok(Math.abs(Math.abs(A.vx) - 310) < 1, `andando ${A.vx}`);
  const M2 = match('storm', 900), A2 = M2.fighters[0];
  A2.x = -400; wear(A2, 0); A2.crbNext = 9999;
  steps(M2, 1, I.RIGHT); steps(M2, 2); steps(M2, 1, I.RIGHT); steps(M2, 40, I.RIGHT);
  assert.equal(A2.st, 'run');
  assert.ok(Math.abs(Math.abs(A2.vx) - 720) < 1, `correndo ${A2.vx}`);
});

test('a próxima casca: aviso 120 antes, chega 540 depois de quebrar, do lado longe do rival, fica 480 e some', () => {
  const M = match('storm', 200), [A, B] = M.fighters;
  B.x = 300; A.x = 100;
  wear(A, 0); A.crbNext = 540;
  let warnAt = -1, landAt = -1, goneAt = -1, warn = null;
  for (let f = 1; f <= 1100; f++) {
    for (const e of steps(M, 1)) {
      if (e.type === 'crbDropWarn') { warnAt = f; warn = e; }
      if (e.type === 'crbDropLand') landAt = f;
      if (e.type === 'crbDropGone') goneAt = f;
    }
    if (goneAt > 0) break;
  }
  assert.equal(warnAt, 420, `aviso em ${warnAt}`);
  assert.equal(landAt, 540, `chegou em ${landAt}`);
  assert.equal(warn.dx, -780, 'do lado longe do rival');
  assert.equal(warn.kind, 2, 'depois do búzio vem o capacete');
  assert.equal(goneAt - landAt, 480, `ficou ${goneAt - landAt}`);
  // sem casca, a próxima conta 540 da chegada desta: o aviso sai logo que ela some
  const ev = steps(M, 3);
  assert.ok(ev.some(e => e.type === 'crbDropWarn'), 'o aviso da próxima');
});

test('a ordem é fixa (capacete, concha, búzio) e com casca chega uma a cada 840', () => {
  const M = match('storm', 200);
  const kinds = [], at = [];
  for (let f = 1; f <= 840 * 4; f++) for (const e of steps(M, 1)) if (e.type === 'crbDropLand') { kinds.push(e.kind); at.push(f); }
  assert.deepEqual(kinds.slice(0, 3), [2, 3, 1]);
  assert.ok(Math.abs(at[0] - 840) <= 1, `primeira chegada em ${at[0]}`);
  assert.equal(at[1] - at[0], 840);
  assert.equal(at[2] - at[1], 840);
});

test('pegar: passar por cima no chão veste na hora (a velha sai); no ar não pega', () => {
  const M = match('storm', 600), [A] = M.fighters;
  A.crbNext = 121; steps(M, 125);
  const D = A.crbDrop;
  assert.ok(D && D.warn === 0, 'a casca chegou');
  A.y = -200; A.vy = -400; A.x = D.x; A.st = 'air'; A.anim = 'fall';
  steps(M, 3);
  assert.ok(A.crbDrop && A.y < -100, 'no ar não pegou');
  A.y = 0; A.vy = 0; A.x = D.x + (D.x > 0 ? -90 : 90); A.st = 'idle';
  steps(M, 1);
  assert.ok(A.crbDrop, 'longe não pegou');
  const ev = steps(M, 40, D.x > A.x ? I.RIGHT : I.LEFT);
  const on = ev.find(e => e.type === 'crbShellOn');
  assert.ok(on && on.why === 'pick' && on.old === 1 && on.kind === 2, JSON.stringify(on));
  assert.equal(A.crbShell, 2);
  assert.equal(A.crbShellHp, 140);
  assert.equal(A.crbDrop, null);
});

test('o rival parado em cima da casca por 45 quadros a chuta para fora e a contagem recomeça', () => {
  const M = match('storm', 600), [A, B] = M.fighters;
  wear(A, 0); A.crbNext = 121; steps(M, 125);
  const D = A.crbDrop;
  A.x = D.x - Math.sign(D.x) * 300;
  B.x = D.x;
  let kick = -1;
  for (let f = 1; f <= 60 && kick < 0; f++) if (steps(M, 1).some(e => e.type === 'crbKick')) kick = f;
  assert.ok(kick >= 44 && kick <= 46, `chutou em ${kick}`);
  assert.equal(A.crbDrop, null);
  assert.equal(A.crbNext, 540);
});

test('a casca não absorve cinemática nem regra de palco', () => {
  // supremo do storm: a casca fica intacta
  const M = match('storm', 240), [A, B] = M.fighters;
  A.crbNext = 9999; B.meter = 100; A.hp = A.hpMax = 3000;
  const ev = steps(M, 500, 0, tap(I.SUPER));
  assert.ok(ev.some(e => e.type === 'cineStart'), 'o supremo saiu');
  assert.equal(A.crbShellHp, 90);
  // Arrebentação: a onda tira 22 e a casca não segura nada
  const R = S.createMatch({ p1: 'crab', p2: 'storm', seed: 3, skipIntro: true, rule: 'pvvBreak' });
  const [a, b] = R.fighters; a.x = -200; b.x = 400; a.crbNext = 9999;
  let got = null;
  for (let i = 0; i < 900 && !got; i++) { S.stepMatch(R, [0, 0]); got = R.events.find(e => e.type === 'pvvBreakHit' && e.slot === 0); }
  assert.ok(got, 'a onda pegou');
  assert.equal(a.crbShellHp, 90);
  assert.equal(a.hpMax - a.hp, 22);
  // Balanço: o Homem ao Mar tira 60 e a casca não segura nada (a regra tira vida no tick, depois dele)
  const L = S.createMatch({ p1: 'crab', p2: 'storm', seed: 3, skipIntro: true, rule: 'pvvList' });
  const [c, d] = L.fighters; c.x = 700; d.x = 0; c.face = -1; d.face = 1;
  for (let i = 0; i < 3; i++) S.stepMatch(L, [0, 0]);
  c.crbNext = 9999; L.ruleS.rail = [0, 0];
  c.st = 'juggle'; c.sf = 0; c.stunT = 40; c.y = -120; c.vy = -200; c.vx = 1600; c.wb = true; c.wbUsed = false;
  const hp1 = c.hp;
  let ob = false;
  for (let i = 0; i < 40; i++) { S.stepMatch(L, [0, 0]); ob = ob || L.events.some(e => e.type === 'pvvOverboard' && e.slot === 0); }
  assert.ok(ob, 'foi ao mar');
  assert.equal(hp1 - c.hp, 60);
  assert.equal(c.crbShellHp, 90);
});

test('o ciclo das cascas é dele: igual com e sem regra de palco, e no slot 1', () => {
  const run = (rule, slot) => {
    const M = S.createMatch({ p1: slot ? 'storm' : 'crab', p2: slot ? 'crab' : 'storm', seed: 3, skipIntro: true, rule });
    const F = M.fighters[slot], O = M.fighters[1 - slot];
    F.x = slot ? -300 : 300; O.x = -F.x * 0.1; F.face = slot ? 1 : -1;
    const out = [];
    for (let f = 0; f < 1700; f++) { S.stepMatch(M, [0, 0]); for (const e of M.events) if (/^crbDrop/.test(e.type)) out.push(`${f}:${e.type}:${e.kind}:${e.dx}`); }
    return out.join(' ');
  };
  const base = run(undefined, 0);
  assert.ok(base.length > 0);
  assert.equal(run('pvvTide', 0), base, 'a Maré não mexe com ele');
  const strip = t => t.split(' ').map(x => x.replace(/:-?\d+$/, '')).join(' ');
  assert.equal(strip(run(undefined, 1)), strip(base));
});

test('recusa: ← + especial sem casca não sai e a recusa aparece (crbNoShell)', () => {
  const M = match('storm', 300), A = M.fighters[0];
  wear(A, 0); A.crbNext = 9999;
  const ev = steps(M, 20, tap(I.SPECIAL | I.LEFT));
  assert.notEqual(A.mv, 'SB');
  assert.ok(ev.some(e => e.type === 'crbNoShell'));
  assert.ok(!ev.some(e => e.type === 'proj'));
});

// ---------- especiais ----------
test('Bolha: sai lenta, sobe em arco e no máximo duas ficam na tela', () => {
  const M = match('storm', 700), A = M.fighters[0];
  const ev = steps(M, 3 * 45, i => (i % 45 === 0 ? I.SPECIAL : 0));
  assert.equal(ev.filter(e => e.type === 'proj' && e.ptype === 'crbBubble').length, 3);
  assert.ok(M.projectiles.filter(P => P.type === 'crbBubble').length <= 2);
  const P = M.projectiles.find(P => P.type === 'crbBubble');
  assert.ok(P && P.y < -130 && Math.abs(P.vx) < 340, `y ${P && P.y}, vx ${P && P.vx}`);
  void A;
  const M2 = match('storm', 300);
  const ev2 = steps(M2, 80, tap(I.SPECIAL));
  assert.ok(hits(ev2).some(e => e.mv === 'crbBubble' && e.dmg === 30), 'acertou 30');
});

test('Tesourada: avanço de lado, dois acertos', () => {
  const M = match('storm', 260), A = M.fighters[0];
  const x0 = A.x;
  const ev = steps(M, 60, tap(I.SPECIAL | I.RIGHT));
  assert.equal(hits(ev).filter(e => e.mv === 'SF').length, 2);
  assert.ok(A.x - x0 > 100, `andou ${A.x - x0}`);
});

test('Enterrar: não é atingido enterrado, anda até 120 e sai com a garra para cima', () => {
  const M = match('storm', 260), [A, B] = M.fighters;
  const x0 = A.x;
  const ev = steps(M, 80, i => (i === 0 ? I.SPECIAL | I.DOWN : i > 10 && i < 50 ? I.RIGHT : 0), i => (i === 20 ? I.HEAVY : 0));
  assert.ok(Math.abs(A.x - x0) <= 121 && A.x - x0 > 100, `andou ${A.x - x0}`);
  assert.ok(!hits(ev, 1).length, 'enterrado não foi atingido');
  assert.ok(hits(ev).some(e => e.mv === 'SD'), 'saiu acertando');
  void B;
  // um botão sai antes
  const M2 = match('storm', 600), A2 = M2.fighters[0];
  steps(M2, 1, I.SPECIAL | I.DOWN); steps(M2, 15);
  const ev2 = steps(M2, 3, tap(I.LIGHT));
  assert.ok(ev2.some(e => e.type === 'crbDigOut'));
  assert.ok(A2.mf >= 46 && A2.mf <= 48, `quadro ${A2.mf}`);
});

test('Garra ao Céu: invulnerável nos quadros 1 a 5 e pega quem pula', () => {
  assert.deepEqual([...C.moves.SU.inv], [1, 5]);
  const M = match('storm', 90);
  steps(M, 1, 0, I.UP); steps(M, 8);
  const ev = steps(M, 40, tap(I.SPECIAL | I.UP));
  assert.ok(hits(ev).some(e => e.mv === 'SU'));
});

test('Largar a Casa: a casca vira projétil de 40 + 0,4 × vida e ele fica sem casca', () => {
  const M = match('storm', 340), [A, B] = M.fighters;
  A.crbShellHp = 60; A.crbNext = 9999;
  const ev = steps(M, 60, tap(I.SPECIAL | I.LEFT));
  assert.ok(ev.some(e => e.type === 'crbKickShell' && e.dmg === 64));
  const h = hits(ev).find(e => e.mv === 'crbShellShot');
  assert.ok(h, 'acertou');
  assert.equal(h.dmg, 64);
  assert.equal(A.crbShell, 0);
  assert.ok(A.crbNext <= 540 && A.crbNext > 480, `sem casca: a próxima em ${A.crbNext}`);
  void B;
});

test('Bolhas em Fila: três bolhas pequenas para baixo', () => {
  const M = match('storm', 300);
  steps(M, 1, I.UP); steps(M, 10);
  const ev = steps(M, 30, tap(I.SPECIAL));
  const b = ev.filter(e => e.type === 'proj' && e.ptype === 'crbBubbleS');
  assert.equal(b.length, 3);
});

test('Queda de Casca: de capacete pesa 30% a mais; sem casca vira um pisão fraco; com casca o chão treme', () => {
  const dmg = kind => {
    const M = match('storm', 60), [A, B] = M.fighters; wear(A, kind); A.crbNext = 9999;
    steps(M, 1, I.UP); steps(M, 12); B.x = A.x + 40;
    const ev = steps(M, 60, tap(I.SPECIAL | I.DOWN));
    const h = hits(ev).find(e => e.mv === 'JSD');
    return { d: h ? h.dmg : 0, quake: ev.some(e => e.type === 'proj' && e.ptype === 'crbQuake') };
  };
  const b = dmg(1), c = dmg(2), n = dmg(0);
  assert.ok(b.d > 0 && c.d > 0 && n.d > 0, JSON.stringify([b, c, n]));
  assert.equal(c.d, Math.round(58 * 1.3));
  assert.ok(n.d < b.d * 0.5, `sem casca ${n.d}`);
  assert.ok(b.quake && c.quake && !n.quake);
});

test('Martelo de Garra derruba e solta a onda curta; Passo de Banda passa para o outro lado', () => {
  const M = match('storm', 260);
  const ev = steps(M, 50, tap(I.HEAVY | I.DOWN));
  assert.ok(ev.some(e => e.type === 'proj' && e.ptype === 'crbSandWave'));
  const M2 = match('storm', 120), [A, B] = M2.fighters;
  const side0 = Math.sign(B.x - A.x);
  const ev2 = steps(M2, 40, tap(I.HEAVY | I.LEFT));
  assert.ok(ev2.some(e => e.type === 'crbSidestep'));
  assert.ok(hits(ev2).some(e => e.mv === 'HB'));
  assert.notEqual(Math.sign(B.x - A.x), side0, 'trocou de lado');
});

test('os dez combos fluidos conectam 3+ acertos contra storm e monk, a 90 e 110; os ← terminam do outro lado', () => {
  const FIN = { L1: 'LC', LF: 'LCF', LD: 'LCD', LU: 'LCU', LB: 'LCB', K: 'KC', KF: 'KCF', KD: 'KCD', KU: 'KCU', KB: 'KCB' };
  const fails = [];
  for (const p2 of ['storm', 'monk']) for (const dist of [90, 110]) for (const first in FIN) {
    const M = S.createMatch({ p1: 'crab', p2, seed: 3, skipIntro: true });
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

function superRun(p2 = 'storm', kind = 1) {
  const M = match(p2, 240), [A, B] = M.fighters;
  wear(A, kind); A.crbNext = 9999;
  B.hp = B.hpMax = 3000; A.meter = 100;
  let cine = false;
  const ev = [];
  for (let i = 0; i < 700; i++) {
    S.stepMatch(M, [i === 0 ? I.SUPER : 0, 0]);
    ev.push(...M.events.map(e => Object.assign({}, e)));
    if (M.cine) cine = true;
    if (cine && !M.cine) break;
  }
  return { M, A, B, cine, dmg: 3000 - B.hp, ev };
}
test('supremo Casa Grande: cinemática completa, 270 no total, termina com a casca cheia (sem casca, de búzio)', () => {
  const r = superRun('storm', 3);
  assert.ok(r.cine, 'a cinemática rodou');
  assert.equal(r.dmg, 270, `dano ${r.dmg}`);   // 10 da pinça + 24 + 26 + 28 + 30 + 30 + 122
  assert.equal(r.A.crbShell, 3);
  assert.equal(r.A.crbShellHp, 50);
  for (const n of ['crbXWave', 'crbXDark', 'crbXGrab', 'crbXThrow']) assert.ok(r.ev.some(e => e.type === 'cinefx' && e.name === n) || r.ev.some(e => e.name === n), n);
  const n = superRun('monk', 0);
  assert.ok(n.cine); assert.equal(n.dmg, 270);
  assert.equal(n.A.crbShell, 1);
  assert.equal(n.A.crbShellHp, 90);
});

test('round novo zera o estado do Chama-Maré', () => {
  const M = match('storm', 300), A = M.fighters[0];
  wear(A, 0); A.crbNext = 30; steps(M, 20);
  M.round++;
  steps(M, 1);
  assert.equal(A.crbShell, 1);
  assert.equal(A.crbShellHp, 90);
  assert.equal(A.crbDrop, null);
  assert.ok(A.crbNext > 800);
});

test('espelho: Chama-Maré contra Chama-Maré termina, e cada um tem a própria casca', () => {
  const r = playMatch(S, { p1: 'crab', p2: 'crab', seed: 13 });
  assert.ok(r.frames > 0);
  const M = match('crab', 300), [A, B] = M.fighters;
  wear(A, 0);
  steps(M, 2);
  assert.equal(B.crbShell, 1);
});

// o estado inteiro dos dois a cada quadro (corpo, golpe, casca, a casca no chão, o livro-caixa), num hash
const DET_KEYS = ['x', 'y', 'vx', 'vy', 'hp', 'st', 'mv', 'mf', 'face', 'meter', 'stunT', 'comboHits', 'crbShell', 'crbShellHp', 'crbNext', 'crbOrder', 'crbHelmCd', 'crbReflected', 'crbDig', 'crbMark', 'crbCarry', 'crbNoT'];
function detRun(p1, p2, seed, rule) {
  const M = S.createMatch({ p1, p2, seed, rule });
  const ai = [S.createAI(0, 'aggressive', seed * 3 + 1), S.createAI(1, 'chaotic', seed * 5 + 2)];
  let f = 0, h = 0;
  const mix = s => { for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0; };
  while (M.phase !== 'matchEnd' && f < 60 * 60 * 8) {
    S.stepMatch(M, [S.aiInput(ai[0], M), S.aiInput(ai[1], M)]);
    for (const F of M.fighters) {
      mix(DET_KEYS.map(k => F[k]).join(','));
      const D = F.crbDrop;
      mix(D ? [D.x, D.kind, D.warn, D.t, D.kick].join(',') : '-');
    }
    mix(M.projectiles.map(P => `${P.type}:${P.x}:${P.y}:${P.owner}`).join(';'));
    f++;
  }
  return { f, h, wins: M.wins.join('-') };
}
test('determinismo: a mesma semente dá o mesmo estado inteiro, quadro a quadro, com ele no slot 0 e no slot 1', () => {
  for (const [p1, p2, rule] of [['crab', 'tide'], ['monk', 'crab'], ['crab', 'ice', 'pvvBreak'], ['lava', 'crab', 'pvvList']]) {
    const a = detRun(p1, p2, 21, rule), b = detRun(p1, p2, 21, rule);
    assert.deepEqual(a, b, `${p1} x ${p2} ${rule || ''}`);
  }
});

test('a IA usa a mecânica: casca absorvendo, bolhas, cascas novas, Largar a Casa, a armadura do capacete e o búzio que devolve', () => {
  const seen = {};
  for (let k = 0; k < 6; k++) {
    playMatch(S, {
      p1: k % 2 ? 'storm' : 'crab', p2: k % 2 ? 'crab' : ['ronin', 'monk', 'hood'][k % 3], s1: ['aggressive', 'defensive', 'chaotic'][k % 3], s2: 'aggressive', seed: 5 + k * 7,
      onFrame: (M) => { for (const e of M.events) { const n = e.type === 'proj' ? e.ptype : e.type === 'crbShellOn' ? 'pick:' + e.why : e.type; if (/^(crb|pick)/.test(n)) seen[n] = (seen[n] || 0) + 1; } },
    });
  }
  for (const n of ['crbShellHit', 'crbBreak', 'crbDropWarn', 'crbBubble', 'pick:pick']) assert.ok(seen[n] > 0, `${n}: ${JSON.stringify(seen)}`);
  // situações montadas, com a IA dele jogando sozinha: cada uma tem de sair
  // (três sementes; basta sair em uma, como numa partida de verdade)
  const aiSees = (p2, prep, want, frames = 900, s2 = 'aggressive') => [9, 10, 11].some(seed => {
    const M = S.createMatch({ p1: 'crab', p2, seed, skipIntro: true });
    const [A, B] = M.fighters;
    const ai = [S.createAI(0, 'aggressive', 31 + seed), S.createAI(1, s2, 47)];
    S.stepMatch(M, [0, 0]);   // o primeiro quadro arma o estado do round (búzio); a cena vem depois
    prep(M, A, B);
    for (let i = 0; i < frames; i++) {
      S.stepMatch(M, [S.aiInput(ai[0], M), S.aiInput(ai[1], M)]);
      if (M.events.some(e => want(e, A))) return true;
      if (M.phase !== 'fight') return false;
    }
    return false;
  });
  // Largar a Casa: a casca vai quebrar e o rival está a meia distância, parado
  const kick = aiSees('monk', (M, A, B) => { A.x = -180; B.x = 180; A.crbShellHp = 20; A.crbNext = 9999; A.hp = A.hpMax = A.crbMark = 9000; B.hp = B.hpMax = 9000; },
    (e) => e.type === 'proj' && e.ptype === 'crbShellShot' && e.slot === 0, 900, 'defensive');
  assert.ok(kick, 'Largar a Casa (crbShellShot) não saiu');
  // capacete: o pesado do rival não o faz recuar
  const helm = aiSees('monk', (M, A, B) => { A.x = -80; B.x = 80; wear(A, 2); A.crbNext = 9999; A.hp = A.hpMax = A.crbMark = 9000; B.hp = B.hpMax = 9000; },
    (e) => e.type === 'crbHelmet' && e.slot === 0, 900);
  assert.ok(helm, 'a armadura do capacete não apareceu');
  // búzio: o raio da Sanctum volta para o dono. O ofuda do Exorcista refeito tem noReflect e não serve de tiro aqui; a
  // Sanctum atira várias vezes por round, então o búzio pega um tiro antes de a casca trocar (4 de 6 sementes medidas)
  assert.ok(!S.PROJ.sncBolt.noReflect, 'o tiro do teste precisa ser rebatível');
  const refl = aiSees('sanctum', (M, A, B) => { A.x = -300; B.x = 300; A.crbNext = 9999; A.hp = A.hpMax = A.crbMark = 9000; B.hp = B.hpMax = 9000; },
    (e) => e.type === 'crbReflect' && e.slot === 0 && e.ptype === 'sncBolt', 1800, 'defensive');
  assert.ok(refl, 'o búzio não devolveu projétil');
});

test('uma partida inteira em cada regra de palco nova, sem erro e sem valor não finito', () => {
  for (const rule of OCEAN_RULES) for (const [p1, p2] of [['crab', 'tide'], ['monk', 'crab']]) {
    const M = S.createMatch({ p1, p2, seed: 17, rule });
    assert.equal(M.ruleId, rule);
    const ai = [S.createAI(0, 'aggressive', 3), S.createAI(1, 'chaotic', 5)];
    let f = 0;
    while (M.phase !== 'matchEnd' && f < 60 * 60 * 6) {
      S.stepMatch(M, [S.aiInput(ai[0], M), S.aiInput(ai[1], M)]);
      if (f % 30 === 0) for (const F of M.fighters) for (const k of ['x', 'y', 'vx', 'vy', 'hp']) assert.ok(Number.isFinite(F[k]), `${rule} ${F.char}.${k} = ${F[k]}`);
      f++;
    }
    assert.equal(M.phase, 'matchEnd', `${rule} ${p1} x ${p2}`);
  }
});

// ---------- nomes que ninguém confere em tempo de execução ----------
const read = f => fs.readFileSync(new URL('../' + f, import.meta.url), 'utf8');
const MOVE_SRC = ['crab', 'crab-special', 'crab-plus', 'crab-combos'].map(f => read(`src/moves/${f}.js`)).join('\n');
const FX_SRC = ['crab', 'crab-combo', 'crab-cine'].map(f => read(`src/fx/${f}.js`)).join('\n')
  + ['crab-rig', 'crab', 'crab-motion'].map(f => read(`src/fighters/draw-${f}.js`)).join('\n');
const SFX_SRC = read('src/audio/sfx-crab.js');

test('todo som, efeito de golpe, impacto, evento e cinemática citado existe', () => {
  const uniq = (src, re) => [...new Set([...src.matchAll(re)].map(m => m[1]))];
  for (const n of uniq(MOVE_SRC + FX_SRC, /(?:sfx: |Sound\.sfx\()'(crb\w+)'/g)) assert.ok(new RegExp(`\\b${n}\\(X, t, g\\)`).test(SFX_SRC), `som ${n}`);
  for (const [, n] of FX_SRC.matchAll(/: \['(crb\w+)', [\d.]+\]/g)) assert.ok(new RegExp(`\\b${n}\\(X, t, g\\)`).test(SFX_SRC), `som de mvfx ${n}`);
  for (const n of uniq(MOVE_SRC, /\bfx: '(crb\w+)'/g)) assert.ok(new RegExp(`\\b${n}: \\(x, y`).test(FX_SRC), `impacto ${n}`);
  const evLines = MOVE_SRC.split('\n').filter(l => /^\s*ev: \[/.test(l)).join('\n');
  for (const n of uniq(evLines, /\[[\w.+ -]+, '(crb\w+)'\]/g).concat(uniq(MOVE_SRC, /name: '(crb\w+)', o:/g))) assert.ok(new RegExp(`\\b${n}\\(F`).test(FX_SRC), `efeito de golpe ${n}`);
  for (const n of uniq(MOVE_SRC, /emit\(M, '(crb\w+)'/g)) assert.ok(new RegExp(`\\b${n}\\(e`).test(FX_SRC), `evento ${n}`);
  for (const n of uniq(MOVE_SRC.slice(MOVE_SRC.indexOf('CINE.crbHouse = {')), /'(crbX\w+)'/g)) assert.ok(new RegExp(`\\b${n}\\(`).test(FX_SRC) || new RegExp(`\\b${n}\\(X, t, g\\)`).test(SFX_SRC), `cinemática ${n}`);
  for (const n of uniq(FX_SRC, /Effects\.spawn\('(crb\w+)'/g)) assert.ok(new RegExp(`FXD\\.${n} =`).test(FX_SRC), `desenho ${n}`);
  for (const id of ['crbBubble', 'crbBubbleS', 'crbShellShot', 'crbQuake', 'crbSandWave']) assert.ok(FX_SRC.includes(`PROJ.${id}.draw`), `desenho do projétil ${id}`);
  for (const n of ['crbPinch', 'crbClaw', 'crbStep', 'crbBubble', 'crbPop', 'crbBurrow', 'crbEmerge', 'crbShellOn', 'crbShellHit', 'crbBreak', 'crbKickShell', 'crbDropWarn', 'crbReflect', 'crbXWave', 'crbXDark', 'crbXPinch', 'crbXGrab', 'crbXThrow']) {
    assert.ok(new RegExp(`\\b${n}\\(X, t, g\\)`).test(SFX_SRC), `som da ficha ${n}`);
  }
});

test('a simulação não lê apresentação nem acaso', () => {
  const src = (MOVE_SRC + read('src/fighters/crab.js')).replace(/\/\/.*$/gm, '');
  for (const bad of ['Math.random', 'Kairos', 'Date.', 'performance.', 'document.', 'Particles', 'Effects.', 'view.', 'G.views', 'Sound.']) assert.ok(!src.includes(bad), bad);
});

test('todos os sons tocam sem erro', () => {
  const param = () => ({ value: 0, setValueAtTime() {}, linearRampToValueAtTime() {}, exponentialRampToValueAtTime() {}, setTargetAtTime() {} });
  const node = () => ({ frequency: param(), detune: {}, gain: param(), Q: param(), pan: param(), playbackRate: param(), connect() {}, start() {}, stop() {} });
  const ac = { currentTime: 0, createOscillator: node, createBufferSource: node, createGain: node, createBiquadFilter: node, createStereoPanner: node, createWaveShaper: () => Object.assign(node(), { curve: null }), createDelay: node, createDynamicsCompressor: node, createConvolver: node };
  const X = { ac, sfx: node(), nb: { duration: 4 }, bb: { duration: 4 }, R: () => 0.5 };
  const { SFX } = vm.runInNewContext(`${read('src/engine/math.js')}\n;${read('src/audio/synth.js')}\n;${read('src/audio/sfx.js')}\n;${SFX_SRC}\n;({ SFX })`);
  const names = Object.keys(SFX).filter(k => k.startsWith('crb'));
  assert.ok(names.length >= 18, `${names.length} sons`);
  for (const k of names) SFX[k](X, 0, 1);
});

// ---------- a vista 4.5 ----------
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
function viewCtx() {
  const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
  const all = [...html.matchAll(/<script src="([^"]+)"><\/script>/g)].map(m => m[1]);
  const alien = new RegExp(`fighters/draw-(${OCEAN_IDS.filter(x => x !== 'crab').join('|')})(-[a-z]+)?\\.js$`);
  const views = all.filter(f => (/src\/(v2|v3|v4)\/(?!kairos|debris)|fighters\/(ragdoll|view|draw[a-z-]*)\.js/.test(f)) && !alien.test(f));
  const ctx = vm.createContext({ console: { log() {}, error: console.error, warn: (...a) => { throw new Error(a.join(' ')); } }, location: { search: '' },
    Particles: { spawn() {}, burst() {} }, PT: {}, Decals: new Proxy({}, { get: () => () => {} }) });
  const code = [...oceanFiles('crab'), ...views].map(f => `// ---- ${f}\n${fs.readFileSync(path.join(root, f), 'utf8')}`).join('\n;\n');
  const K = vm.runInContext(`${code}\n;({ buildRoster, CHARS, createMatch, stepMatch, createAI, aiInput, makeFighterView, sampleAnim, startMove, NP, IN,
    V45: typeof FighterViewV45 !== 'undefined' ? FighterViewV45 : null, MOTION45: typeof MOTION45 !== 'undefined' ? MOTION45 : null })`, ctx, { filename: 'crab-view.js' });
  K.buildRoster();
  return K;
}
function finite(view, label) {
  for (const j of ['hip', 'neck', 'head', 'eF', 'hF', 'eB', 'hB', 'kF', 'fF', 'kB', 'fB']) {
    const p = view.S[j];
    assert.ok(p && Number.isFinite(p[0]) && Number.isFinite(p[1]) && Math.abs(p[0]) < 6000 && Math.abs(p[1]) < 6000, `${label}: ${j} = ${p}`);
  }
  const ex = view.extra;
  for (const st of ex.stalks) for (const p of st.pts) assert.ok(Number.isFinite(p[0]) && Number.isFinite(p[1]), `${label}: haste`);
  for (const p of ex.line.pts) assert.ok(Number.isFinite(p[0]) && Number.isFinite(p[1]), `${label}: linha`);
  assert.ok(Number.isFinite(ex.shell.x) && Number.isFinite(ex.shell.a), `${label}: casca`);
}

test('vista 4.5: perfil registrado e esqueleto e aparelho finitos numa partida inteira', () => {
  const K = viewCtx();
  assert.ok(K.MOTION45 && K.MOTION45.crab, 'perfil em MOTION45');
  const M = K.createMatch({ p1: 'crab', p2: 'storm', seed: 9 });
  const vs = M.fighters.map((F, i) => K.makeFighterView(F, i));
  assert.ok(vs[0] instanceof K.V45, 'vista 4.5');
  const ai = [K.createAI(0, 'aggressive', 19), K.createAI(1, 'chaotic', 23)];
  let f = 0, naked = 0;
  while (M.phase !== 'matchEnd' && f < 60 * 60 * 6) {
    K.stepMatch(M, [K.aiInput(ai[0], M), K.aiInput(ai[1], M)]);
    for (const e of M.events) {
      if (e.type === 'hit') vs[e.target].impulse(e, e.dmg);
      if (e.type === 'block' && vs[e.slot].onBlock) vs[e.slot].onBlock(e);
      if (e.type === 'groundBounce' && vs[e.slot].onBounce) vs[e.slot].onBounce(e);
      if (e.type === 'wallBounce' && vs[e.slot].onSplat) vs[e.slot].onSplat(e);
    }
    for (let i = 0; i < 2; i++) vs[i].step(M.fighters[i], M.hitstop > 0);
    if (M.fighters[0].crbShell === 0) naked++;
    if (f % 2 === 0) finite(vs[0], `quadro ${f} (${M.fighters[0].st} ${M.fighters[0].mv})`);
    f++;
  }
  assert.equal(M.phase, 'matchEnd');
  assert.ok(naked > 0, 'a luta passou por sem casca');
});

for (const id of ['H', 'HF', 'SF']) {
  test(`vista 4.5: ${id} chega à pose exata nos quadros ativos`, () => {
    const K = viewCtx();
    const M = K.createMatch({ p1: 'crab', p2: 'storm', seed: 3, skipIntro: true });
    const [F, B] = M.fighters; F.x = -350; B.x = 350;
    const view = K.makeFighterView(F, 0), mv = K.CHARS.crab.moves[id], A = K.CHARS.crab.anims[mv.animId], ref = new Float32Array(K.NP);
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

test('vista 4.5: sem casca a guarda encolhe (gancho pre); na seleção (boneco sem estado) desenha de búzio', () => {
  const K = viewCtx();
  const M = K.createMatch({ p1: 'crab', p2: 'storm', seed: 3, skipIntro: true });
  const [F, B] = M.fighters; F.x = -350; B.x = 350;
  const view = K.makeFighterView(F, 0);
  for (let i = 0; i < 30; i++) { K.stepMatch(M, [0, 0]); view.step(F, false); }
  const hip0 = view.tgt[3];
  F.crbShell = 0; F.crbShellHp = 0; F.crbNext = 9999;
  for (let i = 0; i < 90; i++) { K.stepMatch(M, [0, 0]); view.step(F, false); }
  assert.ok(view.extra.nervous > 0.9);
  assert.equal(view.extra.shell.kind, 0);
  assert.ok(view.tgt[3] > hip0, `quadril ${view.tgt[3]} (era ${hip0})`);
  finite(view, 'sem casca');
  const puppet = { x: 0, y: 0, vx: 0, vy: 0, face: 1, st: 'idle', anim: 'idle', af: 10, char: 'crab', slot: 0 };
  const pv = K.makeFighterView(puppet, 0);
  for (let i = 0; i < 20; i++) pv.step(puppet, false);
  assert.equal(pv.extra.shell.kind, 1);
});
