// Testes da Chapeuzinho Verde (versão final, motor 4.5): identidade, cada golpe acerta o rival parado, O Amor que o Tempo
// Não Apaga (eco que nasce de proteger, firma, é despedaçado e racha; fragmentos, Floração, Oferenda, lua negra, Herdeira,
// medalhão instável, marcas, medalhão), a Custódia, as Raízes, os dez combos fluidos, o supremo, round novo, espelho,
// simetria de slot, determinismo e a IA. A vista 4.5 e o Puppet ficam em tests/hood-view.test.mjs.
// Rodar: node --test tests/hood*.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { loadFinal } from './final-harness.mjs';
import { playMatch } from './harness.mjs';

const S = loadFinal('hood');
const I = S.IN;
const C = S.CHARS.hood;
const read = f => fs.readFileSync(new URL('../' + f, import.meta.url), 'utf8');

function match(p2 = 'storm', dist = 200, o = {}) {
  const M = S.createMatch(Object.assign({ p1: 'hood', p2, seed: 3, skipIntro: true }, o));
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
const hitsOf = (ev, slot = 0) => ev.filter(e => e.type === 'hit' && e.slot === slot);
const echoes = (M, slot = 0) => M.projectiles.filter(P => !P.dead && P.owner === slot && P.type === 'chvEcho');
// funções da simulação (o Function do pacote enxerga o escopo global dele)
const sim = name => C.onTick.constructor(`return ${name}`)();
const chvTryEcho = sim('chvTryEcho');
// põe a lutadora no estado de luta com N fragmentos
const frags = (F, n) => { F.chvFrag = n; };
// o rival bate: um pesado parado (dano 40+) contra ela
const FOE_H = i => (i === 0 ? I.HEAVY : 0);

test('identidade: motor 4.5, 49 golpes com nome, frases, peças físicas e perfil de movimento', () => {
  assert.equal(C.engine, 4.5);
  assert.equal(C.name, 'Chapeuzinho Verde');
  assert.equal(C.short, 'CHAPEUZINHO');
  assert.equal(C.glyph, '月');
  assert.equal(Object.keys(C.moves).length, 49);
  for (const id in C.moves) assert.ok(C.moves[id].name, `${id} sem nome`);
  for (const id of ['SN', 'SF', 'SD', 'SU', 'SB', 'JS', 'JSD', 'HD', 'X']) assert.ok(C.moves[id].desc && C.moves[id].desc.length > 30, id);
  assert.doesNotMatch(C.desc, /motor/i);
  const s = C.stats;
  assert.deepEqual([s.hp, s.walkF, s.walkB, s.run, s.jumpV, s.jump2V, s.jumpX, s.gravity, s.fallMax, s.weight, s.maxJumps, s.airDashes], [770, 276, 240, 660, 1380, 1140, 360, 3150, 1500, 0.9, 2, 1]);
  assert.equal(C.look.accent, '#3fe07a'); assert.equal(C.look.glowRGB, '120,240,160'); assert.equal(C.look.smearRGB, '214,186,104');
  assert.equal(C.R.weapon, 'sigil');
  assert.equal(C.look.cloth.map(c => c.type + ':' + c.chv).join(' '), 'cape:cape waist:hem');
  assert.equal(C.look.cloth[0].cols, 6); assert.equal(C.look.cloth[0].rows, 12);
  const rig = read('src/fighters/draw-hood-rig.js');
  assert.match(rig, /new PhysRope\(/, 'cachos, trança, frascos, medalhão e cauda com física');
  assert.match(rig, /CHV_CURL_N = 6\b/, 'seis cachos');
  assert.match(read('src/fighters/draw-hood-motion.js'), /defineMotion\('hood', \{/);
  // a Amora não é invocação: nenhum projétil da simulação é a gata (ela só aparece nos efeitos e no aparelho)
  const simSrc = ['hood', 'hood-special', 'hood-plus', 'hood-combos'].map(f => read(`src/moves/${f}.js`)).join('\n');
  assert.doesNotMatch(simSrc, /PROJ\.chv(Amora|Cat)/i);
  assert.ok(!Object.keys(S.PROJ).some(k => /^chv.*(amora|cat)/i.test(k)));
});

test('cada golpe sai e acerta o rival parado (chão, ar e combos)', () => {
  const AIR = { JL: I.LIGHT, JK: I.KICK, JH: I.HEAVY, JLD: I.LIGHT | I.DOWN, JHD: I.HEAVY | I.DOWN, JKD: I.KICK | I.DOWN, JS: I.SPECIAL, JSD: I.SPECIAL | I.DOWN };
  const miss = [];
  for (const id in C.moves) {
    if (id === 'X' || id === 'SF' || id === 'SB') continue;
    let ok = false;
    for (const dist of [90, 140, 200, 300]) {
      if (ok) break;
      for (const w of AIR[id] ? [8, 24, 34, 42] : [0]) {
        const M = match('storm', dist), [A, B] = M.fighters;
        B.hp = B.hpMax = 3000;
        if (AIR[id]) { steps(M, 1, I.UP); steps(M, w); steps(M, 1, AIR[id]); } else S.startMoveForTest(M, A, id);
        if (hitsOf(steps(M, 90)).length) { ok = true; break; }
      }
    }
    if (!ok) miss.push(id);
  }
  assert.deepEqual(miss, []);
});

// ---------- o eco ----------
test('eco: bloquear um golpe de 12 ou mais faz nascer um eco 34 atrás dela, na altura do joelho', () => {
  const M = match('storm', 110), A = M.fighters[0];
  const ev = steps(M, 30, I.BLOCK, FOE_H);
  const e = ev.find(x => x.type === 'chvEcho');
  assert.ok(e, 'nasceu');
  assert.equal(e.why, 'block');
  const [E] = echoes(M);
  assert.ok(Math.abs(E.x - (A.x - A.face * 34)) < 30, `atrás dela: ${E.x} ${A.x}`);
  assert.equal(E.y, -55);
});

test('eco encurralado: nasce entre a parede e o calcanhar, nunca na frente dela (as duas paredes, slot 0 e slot 1)', () => {
  const AR = sim('ARENA'), lim = AR.half - AR.wallPad;
  for (const slot of [0, 1]) for (const wall of [-1, 1]) {
    const M = S.createMatch({ p1: slot ? 'storm' : 'hood', p2: slot ? 'hood' : 'storm', seed: 3, skipIntro: true });
    S.stepMatch(M, [0, 0]);
    const A = M.fighters[slot], B = M.fighters[1 - slot];
    // de costas para a parede, olhando o rival
    A.x = wall * lim; A.face = -wall; B.x = wall * (lim - 160); B.face = wall;
    A.chvEchoT = 0;
    const E = chvTryEcho(M, A, 'block');
    assert.ok(E, `nasceu (slot ${slot}, parede ${wall})`);
    assert.ok((A.x - E.x) * A.face >= 34 - 1e-6, `atrás dela: eco ${E.x}, ela ${A.x} (slot ${slot}, parede ${wall})`);
    assert.ok(Math.abs(E.x) <= AR.half, 'dentro da arena');
    // longe da parede, continua exatamente 34 atrás
    A.x = 0; A.chvEchoT = 0; for (const P of echoes(M, slot)) P.dead = true;
    const E2 = chvTryEcho(M, A, 'block');
    assert.equal(E2.x, A.x - A.face * 34);
  }
});

test('eco: aparar e a espera de 30 quadros; no máximo dois vivos; nenhum com o medalhão instável', () => {
  const M = match('storm', 300), A = M.fighters[0];
  M.phase = 'fight';
  assert.ok(chvTryEcho(M, A, 'parry'));
  assert.equal(chvTryEcho(M, A, 'block'), null, 'espera de 30');
  A.chvEchoT = 0; assert.ok(chvTryEcho(M, A, 'block'));
  A.chvEchoT = 0; assert.equal(chvTryEcho(M, A, 'block'), null, 'no máximo dois');
  const M2 = match('storm', 300), A2 = M2.fighters[0];
  A2.chvUnstable = 100;
  assert.equal(chvTryEcho(M2, A2, 'block'), null, 'instável');
});

test('eco: firma em 150 quadros (60 se nasceu de aparo) e vira fragmento', () => {
  const M = match('storm', 600), A = M.fighters[0];
  chvTryEcho(M, A, 'block');
  steps(M, 148);
  assert.equal(A.chvFrag, 0);
  const ev = steps(M, 4);
  assert.ok(ev.some(e => e.type === 'chvEchoKeep'));
  assert.equal(A.chvFrag, 1);
  const M2 = match('storm', 600), A2 = M2.fighters[0];
  chvTryEcho(M2, A2, 'parry');
  steps(M2, 62);
  assert.equal(A2.chvFrag, 1, 'aparo firma em 60');
});

test('eco: golpe do rival que cobre o eco o despedaça (+8 de barra para ele); andar por cima não quebra', () => {
  const M = match('storm', 600), [A, B] = M.fighters;
  const E = chvTryEcho(M, A, 'block');
  A.x = E.x - 220;
  // o rival anda até em cima do eco: nada
  B.x = E.x + 30; B.face = -1;
  steps(M, 20, 0, I.LEFT);
  assert.equal(echoes(M).length, 1, 'andar por cima não quebra');
  B.x = E.x + 70; B.face = -1; B.meter = 0;
  const ev = steps(M, 30, 0, i => (i === 0 ? I.KICK | I.DOWN : 0));
  assert.ok(ev.some(e => e.type === 'chvEchoBreak' && e.why === 'hit'), 'golpe quebrou');
  assert.equal(echoes(M).length, 0);
  assert.ok(B.meter >= 8, `barra ${B.meter}`);
  assert.equal(A.chvBroken, 1);
});

test('eco: projétil do rival que cobre o eco o despedaça', () => {
  const M = match('storm', 600), [A, B] = M.fighters;
  const E = chvTryEcho(M, A, 'block');
  A.x = E.x - 220;
  const P = S.spawnProjectile(M, B, A, 'chvPetal', { i: 0, n: 1 });
  P.x = E.x + 120; P.y = -70; P.vx = -700; P.vy = 0;
  const ev = steps(M, 20);
  assert.ok(ev.some(e => e.type === 'chvEchoBreak' && e.why === 'proj'));
});

test('eco: um golpe limpo nela com o eco a até 140 o racha ("falhou em proteger")', () => {
  const M = match('storm', 110), [A, B] = M.fighters;
  chvTryEcho(M, A, 'block');
  const ev = steps(M, 30, 0, i => (i === 0 ? I.LIGHT : 0));
  assert.ok(hitsOf(ev, 1).length, 'apanhou');
  assert.ok(ev.some(e => e.type === 'chvEchoBreak'), 'o eco perto dela quebrou');
  // a regra em si: o golpe limpo que não cobre o eco também o racha, se ele estiver a até 140
  const M2 = match('storm', 600), [A2, B2] = M2.fighters;
  const E2 = chvTryEcho(M2, A2, 'block');
  M2.events.length = 0;
  C.onDefend(M2, A2, B2, 'hit', { dmg: 30 });
  assert.ok(M2.events.some(e => e.type === 'chvEchoBreak' && e.why === 'fail'), 'falhou em proteger');
  assert.ok(E2.dead);
  const M3 = match('storm', 600), [A3, B3] = M3.fighters;
  const E3 = chvTryEcho(M3, A3, 'block'); A3.x = E3.x + 200;
  C.onDefend(M3, A3, B3, 'hit', { dmg: 30 });
  assert.ok(!E3.dead, 'longe (200) não racha');
});

test('eco sob a Custódia não quebra: o golpe é cobrado da cúpula', () => {
  const M = match('storm', 600), [A, B] = M.fighters;
  const E = chvTryEcho(M, A, 'block');
  A.chvDome = { x: E.x, hp: 80, max: 80, t: 180, follow: false, paid1: true };
  A.x = E.x - 220; B.x = E.x + 80; B.face = -1;
  const ev = steps(M, 30, 0, i => (i === 0 ? I.KICK | I.DOWN : 0));
  assert.ok(!ev.some(e => e.type === 'chvEchoBreak'), 'não quebrou');
  assert.ok(A.chvDome && A.chvDome.hp < 80, 'a cúpula pagou');
});

// ---------- Custódia, Raízes, Florescer ----------
test('Custódia: absorve golpe e projétil com ela dentro, rende um eco por conjuração, racha e acaba', () => {
  const M = match('storm', 130), [A, B] = M.fighters;
  S.startMoveForTest(M, A, 'SB');
  steps(M, 32);
  assert.ok(A.chvDome, 'cúpula de pé');
  assert.equal(A.chvDome.hp, 80);
  const hp0 = A.hp;
  const ev = steps(M, 40, 0, FOE_H);
  assert.equal(A.hp, hp0, 'não apanhou');
  assert.ok(ev.some(e => e.type === 'chvDomeHit'));
  assert.ok(ev.some(e => e.type === 'chvEcho' && e.why === 'dome'), 'eco da Custódia');
  assert.ok(!A.chvDome || A.chvDome.hp < 80);
  // agarrão não é absorvido
  assert.equal(C.absorbHit(M, A, B, { dmg: 10, grab: true }, [0, 0], null), false);
  // o tempo acaba
  const M2 = match('storm', 600), A2 = M2.fighters[0];
  S.startMoveForTest(M2, A2, 'SB'); steps(M2, 200);
  assert.equal(A2.chvDome, null, 'acabou em 180');
});

test('Raízes: acertam baixo e prendem os pés (lentidão 0,15); pular arranca; cada eco vivo, mais um arco', () => {
  const M = match('storm', 220), [A, B] = M.fighters;
  S.startMoveForTest(M, A, 'SD');
  const ev = steps(M, 40);
  const h = hitsOf(ev);
  assert.equal(h.length, 2, `acertos ${h.length}`);
  assert.ok(B.moveK <= 0.15 + 1e-9, `preso ${B.moveK}`);
  steps(M, 20); steps(M, 1, 0, I.UP); const fr = steps(M, 10);
  assert.ok(fr.some(e => e.type === 'chvRootFree'), 'pulou e arrancou');
  const M2 = match('storm', 220), A2 = M2.fighters[0];
  chvTryEcho(M2, A2, 'block'); A2.chvEchoT = 0; chvTryEcho(M2, A2, 'block');
  S.startMoveForTest(M2, A2, 'SD');
  assert.equal(hitsOf(steps(M2, 70)).length, 4, 'dois ecos: dois arcos a mais');
});

test('Raízes: prender o rival que vinha andando na direção dela é proteção (eco)', () => {
  const M = match('storm', 300), [A, B] = M.fighters;
  S.startMoveForTest(M, A, 'SD');
  const ev = steps(M, 40, 0, I.LEFT);
  assert.ok(ev.some(e => e.type === 'chvEcho' && e.why === 'root'), 'eco das raízes');
});

test('Florescer: cura 30 (45 com pouca vida), limpa lentidão e selo, o anel acerta baixo, teto de 120 por round', () => {
  const M = match('storm', 140), [A, B] = M.fighters;
  A.hp = 600; A.moveK = 0.3; A.moveT = 200; A.sealT = 200;
  S.startMoveForTest(M, A, 'HD');
  const ev = steps(M, 90);
  assert.equal(A.hp, 630, `cura ${A.hp}`);
  assert.equal(A.moveK, 1); assert.equal(A.sealT, 0);
  assert.equal(hitsOf(ev).length, 2, 'anel de lírios');
  assert.ok(ev.some(e => e.type === 'chvEcho' && e.why === 'bloom'), 'eco da cura');
  const M2 = match('storm', 600), A2 = M2.fighters[0];
  A2.hp = 200;
  S.startMoveForTest(M2, A2, 'HD'); steps(M2, 90);
  assert.equal(A2.hp, 245, 'com pouca vida, 45');
  A2.chvHealed = 110; A2.cd.HD = 0; S.startMoveForTest(M2, A2, 'HD'); steps(M2, 90);
  assert.equal(A2.hp, 255, 'teto de 120');
});

// ---------- fragmentos, Floração, Oferenda, Herdeira ----------
test('Floração: com 5 fragmentos o próximo especial sai com o efeito especial e zera os fragmentos', () => {
  const M = match('storm', 300), [A, B] = M.fighters;
  frags(A, 5); A.chvMarks = 2; A.chvMarkT = 200; B.hp = B.hpMax = 3000;
  S.startMoveForTest(M, A, 'SN');
  assert.equal(A.chvVar, 'b', 'Floração');
  const ev = steps(M, 60);
  assert.equal(A.chvFrag, 0);
  const dmg = hitsOf(ev).map(e => e.dmg);
  assert.ok(dmg.length >= 2 && dmg[1] >= 30 + 20, `a explosão consome as marcas: ${dmg}`);
  // Maré com Floração cura 40
  const M2 = match('storm', 110), A2 = M2.fighters[0];
  frags(A2, 5); A2.hp = 500;
  S.startMoveForTest(M2, A2, 'SU'); steps(M2, 40);
  assert.equal(A2.hp, 540);
});

test('Oferenda: com 5 fragmentos, ↓ pesado leva os cinco, crava uma lua negra e abre a Herdeira por 480', () => {
  const M = match('storm', 600), A = M.fighters[0];
  frags(A, 5);
  S.startMoveForTest(M, A, 'HD');
  const ev = steps(M, 44);
  assert.ok(ev.some(e => e.type === 'chvOffer'));
  assert.equal(A.chvFrag, 0); assert.equal(A.chvLost, 1);
  assert.ok(A.chvHeir > 470, `Herdeira ${A.chvHeir}`);
  // a lua negra alonga as recargas em 15%
  steps(M, 30);
  A.cd.SN = 0; S.startMoveForTest(M, A, 'SN');
  assert.equal(A.cd.SN, Math.round(72 * 1.15));
  // com duas luas negras, não sai mais
  const M2 = match('storm', 600), A2 = M2.fighters[0];
  frags(A2, 5); A2.chvLost = 2;
  S.startMoveForTest(M2, A2, 'HD');
  assert.ok(!steps(M2, 60).some(e => e.type === 'chvOffer'), 'duas luas: sem Oferenda');
});

test('Herdeira: +15% nos feitiços, rival lento por perto, regenera, e no fim a explosão consome as marcas; depois, instável', () => {
  const base = (heir) => { const M = match('storm', 300), [A, B] = M.fighters; B.hp = B.hpMax = 3000; A.chvHeir = heir; S.startMoveForTest(M, A, 'SN'); return hitsOf(steps(M, 50))[0].dmg; };
  assert.equal(base(0), 32);
  assert.equal(base(400), Math.round(26 * 1.15), 'versão Eclipse com +15%');
  const M = match('storm', 180), [A, B] = M.fighters;
  A.chvHeir = 60; A.chvMarks = 2; A.chvMarkT = 300; A.hp = 500; B.hp = B.hpMax = 3000;
  steps(M, 2);
  assert.ok(B.moveK <= 0.8, 'lentidão leve');
  const ev = steps(M, 90);
  assert.ok(A.hp > 500, 'regenerou');
  assert.ok(ev.some(e => e.type === 'chvHeirEnd' && e.marks === 2));
  const burst = hitsOf(ev).find(e => e.mv === 'chvBurst');
  assert.ok(burst && burst.dmg === 18 * 2 + 10, `explosão ${burst && burst.dmg}`);
  assert.ok(A.chvUnstable > 200, 'instável');
  assert.equal(chvTryEcho(M, A, 'block'), null, 'sem ecos instável');
});

test('marcas: a Lâmina marca; o pesado segurado consome (+10 por marca)', () => {
  const M = match('storm', 300), [A, B] = M.fighters;
  B.hp = B.hpMax = 3000;
  S.startMoveForTest(M, A, 'SN'); steps(M, 40);
  assert.equal(A.chvMarks, 1);
  A.chvMarks = 3;
  const M2 = match('storm', 120), A2 = M2.fighters[0]; M2.fighters[1].hp = 3000;
  A2.chvMarks = 3; A2.chvMarkT = 300;
  const ev = steps(M2, 60, i => (i < 14 ? I.HEAVY : 0));
  const d = hitsOf(ev).map(e => e.dmg);
  assert.ok(d[0] >= Math.round(18 * 1.2) + 30, `pesado segurado ${d}`);
  assert.equal(A2.chvMarks, 0);
});

test('marcas da Herdeira valem dobrado em todo consumo: pesado segurado, explosão final e supremo', () => {
  const chvAddMarks = sim('chvAddMarks'), chvMarkVal = sim('chvMarkVal');
  // pesado segurado: 2 marcas postas na Herdeira valem 4
  const held = (heir) => {
    const M = match('storm', 120), [A, B] = M.fighters; B.hp = B.hpMax = 3000;
    if (heir) A.chvHeir = 400;
    chvAddMarks(M, A, 2);
    A.chvHeir = 0;
    return hitsOf(steps(M, 60, i => (i < 14 ? I.HEAVY : 0)))[0].dmg;
  };
  assert.equal(held(true) - held(false), 10 * 2, 'o pesado segurado conta cada marca da Herdeira em dobro');
  // a explosão final: 1 marca de fora + 1 da Herdeira = 3 de valor
  const M = match('storm', 180), [A, B] = M.fighters; B.hp = B.hpMax = 3000;
  chvAddMarks(M, A, 1); A.chvHeir = 60; chvAddMarks(M, A, 1);
  assert.equal(A.chvMarks, 2); assert.equal(chvMarkVal(A), 3);
  const burst = hitsOf(steps(M, 90)).find(e => e.mv === 'chvBurst');
  assert.ok(burst && burst.dmg === 18 * 3 + 10, `explosão ${burst && burst.dmg}`);
  assert.equal(A.chvMarksH, 0);
  // o supremo usa o mesmo valor (+14 por valor de marca)
  const sup = (heir) => {
    const M3 = match('storm', 240), [A3, B3] = M3.fighters; B3.hp = B3.hpMax = 3000; A3.meter = 100;
    if (heir) A3.chvHeir = 400;
    chvAddMarks(M3, A3, 2); A3.chvHeir = 0;
    const ev = steps(M3, 420, i => (i === 0 ? I.SUPER : 0));
    const b = ev.find(e => e.type === 'chvXBonus');
    return b ? b.dmg : 0;
  };
  assert.equal(sup(true) - sup(false), 14 * 2);
});

test('Lâmina do Luar Verde: alcance 520 da ficha (a crescente viaja 520 antes de acabar)', () => {
  assert.equal(sim('CHV_BLADE_RANGE'), 520);
  const M = match('storm', 1400), A = M.fighters[0], x0 = A.x;
  S.startMoveForTest(M, A, 'SN');
  let far = 0;
  for (let i = 0; i < 90; i++) { S.stepMatch(M, [0, 0]); for (const P of M.projectiles) if (P.type === 'chvBlade' && !P.dead) far = Math.max(far, (P.x - x0) * A.face); }
  assert.ok(far > 470 && far < 620, `alcance ${far}`);
});

test('medalhão: recusa o golpe fatal uma vez por round (40 invulnerável, fragmentos zerados, instável); não em cinemática', () => {
  const M = match('storm', 110), [A, B] = M.fighters;
  A.hp = 5; frags(A, 3); A.chvHeir = 100;
  const ev = steps(M, 30, 0, FOE_H);
  assert.ok(ev.some(e => e.type === 'chvMedal'));
  assert.ok(A.hp >= 1 && !A.koed, 'viva');
  assert.equal(A.chvFrag, 0); assert.equal(A.chvHeir, 0); assert.ok(A.chvUnstable > 0);
  A.hp = 5; const ev2 = steps(M, 60, 0, i => (i === 20 ? I.HEAVY : 0));
  assert.ok(!ev2.some(e => e.type === 'chvMedal'), 'só uma vez');
  assert.equal(C.onLethal(M, A, B, { cine: true }), undefined);
});

// ---------- combos e supremo ----------
const FIN = { L1: 'LC', LF: 'LCF', LD: 'LCD', LU: 'LCU', LB: 'LCB', K: 'KC', KF: 'KCF', KD: 'KCD', KU: 'KCU', KB: 'KCB' };
function fluid(p2, dist, first) {
  const bit = first[0] === 'L' ? I.LIGHT : I.KICK, d = first.length > 1 && first !== 'L1' ? first[1] : '';
  const M = match(p2, dist), [A, B] = M.fighters;
  let n = 0, seen = false;
  for (let i = 0; i < 200; i++) {
    const fwd = B.x >= A.x ? I.RIGHT : I.LEFT, back = fwd === I.RIGHT ? I.LEFT : I.RIGHT;
    const dir = d === 'F' ? fwd : d === 'B' ? back : d === 'D' ? I.DOWN : d === 'U' ? I.UP : 0;
    S.stepMatch(M, [dir | (i % 3 === 0 && i < 120 ? bit : 0), 0]);
    if (A.mv === FIN[first]) seen = true;
    for (const e of M.events) if (e.type === 'hit' && e.slot === 0 && seen) n++;
  }
  return { seen, n };
}
test('os dez combos fluidos encadeiam (3+ acertos) contra storm, tide, koi, kane e reaper, a 90 e 110', () => {
  const fails = [];
  for (const p2 of ['storm', 'tide', 'koi', 'kane', 'reaper']) for (const dist of [90, 110]) for (const first in FIN) {
    const r = fluid(p2, dist, first);
    if (!r.seen || r.n < 3) fails.push(`${p2} ${dist} ${FIN[first]}: ${r.seen ? r.n : 'não saiu'}`);
  }
  assert.deepEqual(fails, []);
  for (const id of Object.values(FIN)) {
    const mv = C.moves[id];
    assert.ok(mv.multi && mv.cancel.includes('X'), id);
    assert.ok(mv.hits[mv.hits.length - 1].big >= 2, `${id}: o último golpe pesa`);
  }
});

test('combos fluidos: totais da ficha; LCU põe 3 marcas; KCB deixa o rival de costas; LCB não troca de lado', () => {
  const total = id => C.moves[id].hits.reduce((a, h) => a + h.dmg, 0);
  assert.deepEqual(Object.values(FIN).map(total), [92, 110, 96, 104, 100, 118, 112, 98, 116, 104]);
  const M = match('storm', 100), [A, B] = M.fighters;
  S.startMoveForTest(M, A, 'LCU'); steps(M, 50);
  assert.equal(A.chvMarks, 3);
  const M2 = match('storm', 100), [A2, B2] = M2.fighters;
  S.startMoveForTest(M2, A2, 'KCB');
  let back = false;
  for (let i = 0; i < 60; i++) { steps(M2, 1); if (B2.face === Math.sign(B2.x - A2.x) && B2.noTurnT > 0) back = true; }
  assert.ok(back, 'de costas');
  const M3 = match('storm', 100), [A3, B3] = M3.fighters;
  S.startMoveForTest(M3, A3, 'LCB'); steps(M3, 60);
  assert.ok(B3.x > A3.x, 'ninguém trocou de lado');
});

test('combos não geram ecos', () => {
  for (const id of Object.values(FIN)) {
    const M = match('storm', 100), A = M.fighters[0];
    S.startMoveForTest(M, A, id);
    assert.ok(!steps(M, 60).some(e => e.type === 'chvEcho'), id);
  }
});

test('supremo: cinemática completa, 260 ou mais, +12 por fragmento e +14 por marca; depois a Herdeira e uma lua negra', () => {
  const run = (setup) => {
    const M = match('storm', 220), [A, B] = M.fighters;
    B.hp = B.hpMax = 3000; A.meter = 100;
    if (setup) setup(A);
    let cine = false; const ev = [];
    for (let i = 0; i < 700; i++) { S.stepMatch(M, [i === 0 ? I.SUPER : 0, 0]); ev.push(...M.events); if (M.cine) cine = true; if (cine && !M.cine) break; }
    return { cine, dmg: 3000 - B.hp, A, ev };
  };
  const r = run();
  assert.ok(r.cine, 'houve cinemática');
  assert.equal(r.dmg, 274);
  assert.ok(r.A.chvHeir > 400, 'Herdeira'); assert.equal(r.A.chvLost, 1, 'lua negra');
  const r2 = run(A => { A.chvFrag = 3; A.chvMarks = 2; A.chvMarkT = 400; });
  assert.equal(r2.dmg, 274 + 36 + 28);
  assert.equal(r2.A.chvFrag, 0); assert.equal(r2.A.chvMarks, 0);
  for (const n of ['chvXRaise', 'chvXGlass', 'chvXMoons', 'chvXBloom', 'chvXSpirits', 'chvXIris', 'chvXEyes', 'chvXRing', 'chvXBurst']) assert.ok(r.ev.some(e => e.type === 'cinefx' && e.name === n), n);
});

// ---------- round, espelho, simetria, determinismo ----------
test('round novo: fragmentos, luas negras, teto de cura, medalhão e Herdeira zeram', () => {
  const M = S.createMatch({ p1: 'hood', p2: 'storm', seed: 4 });
  const A = M.fighters[0], ai = [S.createAI(0, 'defensive', 7), S.createAI(1, 'aggressive', 8)];
  let round = M.round, checked = 0, born = 0;
  for (let f = 0; f < 60 * 60 * 6 && M.phase !== 'matchEnd' && !checked; f++) {
    S.stepMatch(M, [S.aiInput(ai[0], M), S.aiInput(ai[1], M)]);
    born = A.chvBorn;
    if (M.round !== round && M.phase === 'fight') {
      round = M.round; checked++;
      assert.deepEqual([A.chvFrag, A.chvLost, A.chvHealed, A.chvMedal, A.chvHeir, A.chvMarks], [0, 0, 0, 0, 0, 0]);
      assert.equal(echoes(M).length, 0);
    }
  }
  assert.equal(checked, 1);
  assert.ok(born > 0, 'nasceram ecos no primeiro round');
});

test('espelho: hood contra hood, cada uma com os próprios ecos (e despedaça os da outra)', () => {
  const M = match('hood', 110), [A, B] = M.fighters;
  const ev = steps(M, 30, I.BLOCK, i => (i === 0 ? I.LIGHT : 0));
  assert.ok(ev.some(e => e.type === 'chvEcho' && e.slot === 0));
  assert.equal(echoes(M, 0).length, 1); assert.equal(echoes(M, 1).length, 0);
  assert.equal(B.chvFrag, 0);
});

test('simetria: o mesmo roteiro com ela no slot 0 ou no slot 1 dá os mesmos ecos, fragmentos e vida', () => {
  const runIt = slot => {
    const M = S.createMatch({ p1: slot === 0 ? 'hood' : 'storm', p2: slot === 0 ? 'storm' : 'hood', seed: 5, skipIntro: true });
    const H = M.fighters[slot], O = M.fighters[1 - slot];
    H.x = slot === 0 ? -60 : 60; O.x = slot === 0 ? 60 : -60; H.face = slot === 0 ? 1 : -1; O.face = -H.face;
    S.stepMatch(M, [0, 0]);
    const out = [];
    for (let i = 0; i < 400; i++) {
      const h = i < 30 ? I.BLOCK : (i === 200 ? I.SPECIAL : 0), o = i === 0 || i === 260 ? I.HEAVY : 0;
      S.stepMatch(M, slot === 0 ? [h, o] : [o, h]);
      out.push([H.chvFrag, H.hp, O.hp, M.projectiles.filter(P => P.type === 'chvEcho').length].join(','));
    }
    return out.join('|');
  };
  assert.equal(runIt(0), runIt(1));
});

test('determinismo: a mesma semente dá a mesma luta (ela no slot 0 e no slot 1)', () => {
  for (const [p1, p2] of [['hood', 'storm'], ['koi', 'hood']]) {
    const a = playMatch(S, { p1, p2, seed: 11 }), b = playMatch(S, { p1, p2, seed: 11 });
    assert.equal(a.frames, b.frames); assert.deepEqual(a.wins, b.wins);
    assert.deepEqual(a.M.fighters.map(F => F.hp), b.M.fighters.map(F => F.hp));
  }
});

test('IA: nível 4 e 8 jogam partidas inteiras sem travar e usam a mecânica (ecos, especiais)', () => {
  let born = 0, spells = 0;
  for (const [lv, seed, p2] of [[4, 3, 'storm'], [8, 5, 'tide'], [8, 7, 'kane']]) {
    const r = playMatch(S, { p1: 'hood', p2, l1: lv, l2: lv, seed, s1: 'defensive', s2: 'aggressive' });
    assert.equal(r.M.phase, 'matchEnd', `nível ${lv} terminou`);
    born += r.M.fighters[0].chvBorn;
    spells += Object.keys(r.counts.moves).filter(k => /^hood\.(SN|SD|SB|SF|SU|HD)$/.test(k)).reduce((a, k) => a + r.counts.moves[k], 0);
    for (const F of r.M.fighters) assert.ok(Number.isFinite(F.x) && Number.isFinite(F.hp), 'finito');
  }
  assert.ok(born > 0, 'a IA faz nascer ecos');
  assert.ok(spells > 3, `a IA conjura (${spells})`);
});

test('a simulação não lê apresentação nem acaso; prefixo chv em tudo', () => {
  const src = ['src/fighters/hood.js', 'src/moves/hood.js', 'src/moves/hood-special.js', 'src/moves/hood-plus.js', 'src/moves/hood-combos.js'].map(read).join('\n').replace(/\/\/.*$/gm, '');
  for (const bad of ['Math.random', 'Kairos', 'Date.', 'performance.', 'document.', 'Particles', 'Effects.', 'G.views', 'view.', 'Sound.']) assert.ok(!src.includes(bad), bad);
  assert.doesNotMatch(src, /\bcv[A-Z]|CV_|'cv/, 'sobra do kit antigo');
  for (const m of src.matchAll(/^(?:const|function|let) ([A-Za-z_$][\w$]*)/gm)) assert.match(m[1], /^(chv|CHV|HOOD_)/, m[1]);
});
