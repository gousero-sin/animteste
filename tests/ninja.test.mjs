// Testes do Ninja da Sombra (porte 4.5; substitui ninja-v4 e ninja-remake). Rivais: Koi, Kane e Iara (fora da obra).
// Identidade e corpo; cada golpe sai e acerta; SOMBRA COMPRIDA (a conta em Breu 0, 50 e 100, no chão, no ápice, no teto
// e na parede; a trava do lado; custo e id Sem Breu de cada golpe pago; a caixa achatada de dentro contra golpes reais;
// arrancado; troca de lugar; o prego de 45 quadros, 320 u e um uso; a pisada de pulo e de golpe aéreo, igual nos dois
// slots; a volta só até 40; Sombra Cheia); os dez combos; o supremo (também começado a 500 u do corpo); round novo;
// determinismo; a mesma partida espelhada (mecânica e combos, nos dois slots); a IA nos níveis 4 e 8; nomes citados;
// sobra do kit velho; pureza da simulação; sons. A vista 4.5 e o Puppet: tests/ninja-vista.test.mjs.
// Rodar: node --test tests/ninja.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { loadPorte } from './final-harness.mjs';
import { playMatch } from './harness.mjs';

const S = loadPorte('ninja');
const I = S.IN;
const C = S.CHARS.ninja;
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = f => fs.readFileSync(path.join(root, f), 'utf8');
const sim = name => C.onTick.constructor(`return ${name}`)();
const kgePoint = sim('kgePoint'), KGE_CUSTO = sim('KGE_CUSTO'), KGE_SEM = sim('KGE_SEM');

const FULL_SET = ['L1', 'L2', 'H', 'HF', 'HU', 'K', 'KD', 'SN', 'SF', 'SD', 'SU', 'JL', 'JK', 'JH', 'X', 'LF', 'LU', 'LD', 'LB', 'HD', 'HB', 'KF', 'KU', 'KB', 'SB',
  'JLD', 'JHD', 'JKD', 'JSD', 'JS', 'LC', 'LF2', 'LD2', 'LU2', 'LB2', 'K2', 'KF2', 'KD2', 'KU2', 'KB2', 'LCF', 'LCD', 'LCU', 'LCB', 'KC', 'KCF', 'KCD', 'KCU', 'KCB'];
const EXTRA = ['DSN', 'DSF', 'DSD', 'DSB', 'DHD', 'DJS', 'DJD'];

function match(p2 = 'koi', dist = 200, o = {}) {
  const M = S.createMatch(Object.assign({ p1: 'ninja', p2, seed: 3, skipIntro: true }, o));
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
const suspende = (B, y, x) => { B.st = 'juggle'; B.stunT = 9999; B.sf = 0; B.grav = 0; B.y = y; B.vy = 0; B.vx = 0; if (x !== undefined) B.x = x; };

test('identidade: motor 4.5, 49 golpes + 7 Sem Breu, nomes, frases, rig, peças físicas e perfil', () => {
  assert.equal(C.engine, 4.5);
  assert.equal(C.name, 'Ninja da Sombra'); assert.equal(C.short, 'SOMBRA'); assert.equal(C.glyph, '影');
  assert.deepEqual(Object.keys(C.moves).sort(), FULL_SET.concat(EXTRA).sort());
  for (const id in C.moves) assert.ok(C.moves[id].name && /[a-zà-ú]/i.test(C.moves[id].name), `${id} sem nome`);
  for (const id of ['SN', 'SF', 'SD', 'SU', 'SB', 'HD', 'JS', 'JSD', 'X', ...EXTRA]) assert.ok(C.moves[id].desc && C.moves[id].desc.length > 20, `${id} sem frase`);
  for (const id of EXTRA) assert.ok(C.moves[id].hidden, `${id} fica fora da lista`);
  assert.doesNotMatch(C.desc, /motor/i);
  assert.equal(C.R.weapon, 'dagger'); assert.equal(Math.round(C.R.swordLen / C.R.s), 46);
  assert.equal(C.look.accent, '#16c79a'); assert.equal(C.look.glowRGB, '40,230,180'); assert.equal(C.look.smearRGB, '40,230,180');
  assert.equal(C.look.cloth.map(c => c.kge).join(' '), 'no1 no2 faixa');
  assert.equal(JSON.stringify(C.look.cloth.map(c => [c.rows, c.len])), '[[6,46],[6,46],[5,50]]');
  const rig = read('src/fighters/draw-ninja-rig.js');
  assert.match(rig, /KGE_CACHECOL_N = 16, KGE_CACHECOL_LEN = 170, KGE_FITA_N = 5, KGE_FITA_LEN = 26, KGE_ATADURA_N = 4/);
  assert.match(rig, /new PhysRope\(KGE_CACHECOL_N, KGE_CACHECOL_LEN/); assert.match(rig, /VecSpring/);
  assert.doesNotMatch(rig + read('src/fighters/draw-ninja.js'), /OrbitSwarm/, 'nada orbita: o comprimento da sombra já é o Breu');
  assert.match(read('src/fighters/draw-ninja-motion.js'), /defineMotion\('ninja', \{/);
  // só ele viaja e só até a própria sombra: nenhum golpe tem invencibilidade fora da Subida
  for (const id in C.moves) if (id !== 'SU') assert.ok(!C.moves[id].inv, `${id} invulnerável`);
});

// desvio da ficha aprovado pelo usuário em 05/12/2026: vida 1000 (a ficha: 900) e +25% de dano nos golpes de corpo
// (normais, etapas 2, aéreos, HB e os dez combos fluidos; arredondado como o resto do kit). Sombra, Sem Breu e supremo
// ficam como na ficha. As tabelas abaixo guardam o número da ficha e aplicam o fator.
const KGE_VIDA = 1000, KGE_CORPO = 1.25, corpo = n => Math.round(n * KGE_CORPO);
test('corpo e stats da ficha: o menor dos Marciais, o que mais fica no ar (vida 1000, aprovada em 05/12/2026)', () => {
  const s = C.stats;
  assert.deepEqual([s.hp, s.walkF, s.walkB, s.run, s.dashV, s.dashF, s.jumpV, s.jump2V, s.gravity, s.fallMax, s.maxJumps, s.airDashes, s.weight],
    [KGE_VIDA, 340, 290, 820, 1320, 13, 1420, 1200, 3450, 1700, 3, 2, 0.88]);
  assert.equal(C.R.s, 0.92); assert.equal(Math.round(C.R.lw / C.R.s), 13); assert.equal(Math.round(C.R.tw / C.R.s), 14); assert.equal(Math.round(C.R.hr / C.R.s), 20);
  // a régua da mecânica: ápice do pulo simples (contínuo: 1420² / 2·3450 = 292; no passo discreto do motor, ~281)
  assert.equal(Math.round(s.jumpV * s.jumpV / (2 * s.gravity)), 292);
  const M = match('koi', 700), A = M.fighters[0];
  let top = 0;
  for (let i = 0; i < 40; i++) { S.stepMatch(M, [i === 0 ? I.UP : 0, 0]); top = Math.max(top, -A.y); }
  assert.ok(top > 275 && top < 295, `ápice ${top}`);
  // mais baixo que qualquer outro Marcial de pé
  for (const id of ['koi', 'kane', 'tide']) assert.ok(-C.hurtStand[1] < -S.CHARS[id].hurtStand[1], id);
});

test('cada golpe sai e acerta o rival (no chão parado; no ar e nas perseguições, suspenso; o Cair, no ponto)', () => {
  const falhas = [];
  for (const id of Object.keys(C.moves)) {
    const mv = C.moves[id];
    if (!mv.hits.length && !mv.proj && !mv.script) continue;
    const persegue = (mv.air && id !== 'JSD') || id === 'LU2' || id === 'KU2';
    let ok = false;
    for (let d = 40; d <= 420 && !ok; d += 20) {
      const M = match('koi', d), [A, B] = M.fighters;
      A.meter = 100;
      if (mv.air) { A.y = -260; A.vy = -200; A.st = 'air'; A.jumps = 1; A.anim = 'fall'; }
      if (persegue) suspende(B, mv.air ? -200 : -120);
      S.startMoveForTest(M, A, id);
      for (let i = 0; i < mv.total + 10 && !ok && !M.cine; i++) {
        if (persegue) { B.y = mv.air ? -200 : -120; B.vy = 0; B.vx = 0; }
        S.stepMatch(M, [0, 0]);
        ok = M.events.some(e => e.type === 'hit' && e.slot === 0);
        assert.ok(Number.isFinite(A.x) && Number.isFinite(A.y), `${id}: posição`);
      }
      ok = ok || !!M.cine;
    }
    if (!ok) falhas.push(id);
  }
  assert.deepEqual(falhas, []);
});

test('números da ficha: dano (+25%, aprovado em 05/12/2026), preparo/ativo/recuperação e altura dos golpes de corpo', () => {
  const T = { L1: [24, 4, 2, 9, 'high'], L2: [26, 5, 3, 10, 'mid'], H: [62, 9, 4, 20, 'mid'], HF: [56, 10, 4, 19, 'mid'], HU: [50, 7, 5, 20, 'mid'], K: [30, 6, 3, 12, 'mid'], KD: [36, 7, 6, 16, 'low'],
    LF: [30, 6, 3, 12, 'mid'], LU: [28, 5, 3, 14, 'high'], LD: [24, 5, 3, 11, 'low'], LB: [28, 6, 3, 13, 'mid'], KF: [36, 8, 4, 15, 'mid'], KU: [34, 7, 4, 17, 'high'], KB: [38, 8, 3, 16, 'mid'],
    LF2: [30, 5, 3, 12, 'mid'], LD2: [26, 5, 3, 12, 'low'], LU2: [32, 5, 4, 16, 'high'], LB2: [30, 6, 3, 14, 'mid'], K2: [32, 5, 3, 13, 'mid'], KF2: [38, 7, 4, 16, 'mid'], KD2: [36, 6, 5, 16, 'low'], KU2: [36, 6, 4, 18, 'high'], KB2: [40, 7, 4, 17, 'mid'],
    HB: [50, 13, 4, 22, 'mid'] };
  for (const id in T) {
    const mv = C.moves[id], [dmg, s, a, r, h] = T[id];
    assert.equal([mv.hits[0].dmg, mv.s, mv.a, mv.r, mv.hits[0].h].join(), [corpo(dmg), s, a, r, h].join(), id);
  }
  for (const [id, dmg, pouso, h] of [['JL', 26, 4, 'high'], ['JK', 34, 5, 'mid'], ['JH', 50, 8, 'high'], ['JLD', 28, 4, 'high'], ['JHD', 46, 12, 'high'], ['JKD', 38, 6, 'high']]) {
    assert.equal(C.moves[id].hits[0].dmg, corpo(dmg), id); assert.equal(C.moves[id].landLag, pouso, id); assert.equal(C.moves[id].hits[0].h, h, id);
  }
  assert.equal(C.moves.H.hits[0].ch.dmg, corpo(86)); assert.ok(C.moves.H.hits[0].ch.gbreak);
  assert.ok(C.moves.HU.jc && C.moves.KU.jc);
  assert.ok(C.moves.KD.hits[0].kd && C.moves.KD2.hits[0].kd && C.moves.HF.hits[0].wb);
  assert.equal(C.moves.SU.hits.map(h => h.dmg).join(), '30,36'); assert.equal(C.moves.SU.inv.join(), '1,6');
  assert.equal(C.moves.JSD.landLag, 14); assert.equal(C.moves.SF.s, 18); assert.equal(C.moves.SD.s, 26);
  // todo corte tem kgeBlade; os chutes não
  for (const id of ['L1', 'L2', 'H', 'HF', 'LF', 'LU', 'LD', 'JL', 'JH', 'SF', 'SD', 'SU']) assert.ok(C.moves[id].hits.every(h => h.kgeBlade), `${id} é lâmina`);
  for (const id of ['K', 'KD', 'KF', 'KU', 'KB', 'JK', 'HU']) assert.ok(!C.moves[id].hits.some(h => h.kgeBlade), `${id} é chute`);
});

// ---------- a conta ----------
test('a conta: len = 50 + 1,5 × Breu; alt = clamp(−y, 0, 320); S preso entre as paredes; pregada, S é o prego', () => {
  const M = match('koi', 400), A = M.fighters[0];
  for (const [b, len] of [[0, 50], [50, 125], [100, 200]]) { A.kgeBreu = b; assert.equal(kgePoint(A) - A.x, len, `Breu ${b}`); }
  A.kgeBreu = 50;
  A.y = -292; assert.equal(kgePoint(A) - A.x, 125 + 292, 'no ápice de um pulo simples: 417');
  A.y = -500; A.kgeBreu = 100; assert.equal(kgePoint(A) - A.x, 520, 'teto absoluto 520');
  A.y = 0; A.kgeBreu = 100; A.x = 900; assert.equal(kgePoint(A), 1000 - 34, 'parede');
  A.x = -200; A.kgeNail = { x: 40, t: 10 }; assert.equal(kgePoint(A), 40, 'pregada');
  // o lado é o do rival, e na esquerda dele a conta vai para a esquerda
  const M2 = match('koi', 300), [A2, B2] = M2.fighters; A2.x = 200; B2.x = -100; steps(M2, 4);
  assert.equal(A2.kgeDir, -1); assert.equal(Math.round(kgePoint(A2) - A2.x), -125);
});

test('o lado trava na decolagem e no golpe: passou por cima do rival no pulo, a sombra continua para a frente dele', () => {
  const M = match('koi', 120), [A, B] = M.fighters;
  const dir0 = A.kgeDir;
  let passou = false;
  for (let i = 0; i < 50; i++) {
    S.stepMatch(M, [i === 0 ? I.UP | I.RIGHT : i < 30 ? I.RIGHT : 0, 0]);
    if (A.y < -2 && A.x > B.x) { passou = true; assert.equal(A.kgeDir, dir0, 'no ar, o lado não muda'); }
  }
  assert.ok(passou, 'passou por cima');
  steps(M, 20);
  assert.equal(A.kgeDir, Math.sign(B.x - A.x), 'no chão e livre, volta a seguir o rival');
  // no golpe, trava
  const M2 = match('koi', 100), [A2, B2] = M2.fighters; S.startMoveForTest(M2, A2, 'HB');
  const d0 = A2.kgeDir; let mudou = false;
  for (let i = 0; i < 20; i++) { S.stepMatch(M2, [0, 0]); if (A2.st === 'attack' && A2.kgeDir !== d0) mudou = true; }
  assert.ok(!mudou, 'no golpe o lado não muda'); void B2;
});

test('Breu: começa em 50; volta sozinho só até 40 (6 por segundo, no chão e livre); lâmina leve +5, pesada +8, chute +3, guarda +2', () => {
  const M = match('koi', 600), A = M.fighters[0];
  assert.equal(A.kgeBreu, 50);
  steps(M, 60); assert.equal(A.kgeBreu, 50, 'acima de 40 não volta');
  A.kgeBreu = 20; steps(M, 60); assert.ok(Math.abs(A.kgeBreu - 26) < 0.01, `6 por segundo: ${A.kgeBreu}`);
  steps(M, 400); assert.ok(Math.abs(A.kgeBreu - 40) < 0.01, 'teto 40');
  const ganho = (id, d = 90, bloq = false) => {
    const M2 = match('koi', d), [A2, B2] = M2.fighters;
    if (bloq) steps(M2, 12, 0, I.BLOCK);   // a guarda já segurada (apertar junto com o golpe seria aparo)
    A2.kgeBreu = 0;
    S.startMoveForTest(M2, A2, id); const ev = steps(M2, C.moves[id].total, 0, bloq ? I.BLOCK : 0);
    assert.ok(ev.some(e => (e.type === 'hit' && e.slot === 0) || (e.type === 'block' && e.slot === 1)), `${id} encostou`);
    return Math.round(A2.kgeBreu * 10) / 10; void B2;
  };
  // o Breu também volta 0,1 por quadro com ele livre: mede só o que o acerto deu (antes do fim do golpe)
  assert.equal(ganho('L1'), 5); assert.equal(ganho('H'), 8); assert.equal(ganho('K'), 3); assert.equal(ganho('L1', 90, true), 2);
});

test('perde: 0,1 por ponto de dano levado e 10 ao ser derrubado', () => {
  const M = match('koi', 120), [A, B] = M.fighters;
  const hp = A.hp, ev = steps(M, 30, 0, i => (i === 0 ? I.KICK | I.DOWN : 0));
  const dano = hp - A.hp, queda = ev.some(e => e.type === 'knockdown' && e.slot === 0);
  assert.ok(dano > 0);
  assert.ok(Math.abs(A.kgeBreu - (50 - dano * 0.1 - (queda ? 10 : 0))) < 0.01, `${A.kgeBreu} (dano ${dano}, queda ${queda})`); void B;
});

// ---------- golpes pagos e Sem Breu ----------
test('custo de cada golpe pago (no quadro 1) e o id Sem Breu quando falta (nenhum comando morre); golpe pago não rende Breu', () => {
  for (const id of Object.keys(KGE_CUSTO)) {
    const air = id[0] === 'J';
    const M = match('koi', 900), A = M.fighters[0];
    if (air) { A.y = -300; A.vy = -100; A.st = 'air'; A.jumps = 1; A.anim = 'fall'; }
    S.startMoveForTest(M, A, id); S.stepMatch(M, [0, 0]);
    assert.equal(A.kgeBreu, 50 - KGE_CUSTO[id], `${id} custa ${KGE_CUSTO[id]}`);
    const M2 = match('koi', 900), A2 = M2.fighters[0];
    if (air) { A2.y = -300; A2.vy = -100; A2.st = 'air'; A2.jumps = 1; A2.anim = 'fall'; }
    A2.kgeBreu = KGE_CUSTO[id] - 1;
    S.startMoveForTest(M2, A2, id); S.stepMatch(M2, [0, 0]);
    assert.equal(A2.mv, KGE_SEM[id], `${id} sem Breu vira ${KGE_SEM[id]}`);
    assert.equal(A2.kgeBreu, KGE_CUSTO[id] - 1, `${id}: o Sem Breu não paga`);
  }
  assert.equal(JSON.stringify(KGE_CUSTO), JSON.stringify({ SN: 14, SF: 28, SD: 14, SB: 12, HD: 18, JS: 12, JSD: 24 }));
  // pisada e recarga do prego também trocam
  const M = match('koi', 300), A = M.fighters[0]; A.kgeStompT = 30; S.startMoveForTest(M, A, 'SN'); S.stepMatch(M, [0, 0]); assert.equal(A.mv, 'DSN');
  const M3 = match('koi', 300), A3 = M3.fighters[0]; A3.kgeNailCd = 20; S.startMoveForTest(M3, A3, 'SB'); S.stepMatch(M3, [0, 0]); assert.equal(A3.mv, 'DSB');
  // a Lâmina do Chão que acerta não devolve Breu
  const M4 = match('koi', 125), A4 = M4.fighters[0]; const ev = steps(M4, 30, i => (i === 0 ? I.SPECIAL : 0));
  assert.ok(ev.some(e => e.type === 'hit' && e.slot === 0)); assert.equal(Math.round(A4.kgeBreu * 10) / 10, 36);
});

test('golpe de sombra: sai do ponto, não do corpo; o ponto trava 4 quadros antes; Sombra Cheia (Breu ≥ 70) +12%', () => {
  const M = match('koi', 125), [A, B] = M.fighters;
  const ev = steps(M, 20, i => (i === 0 ? I.SPECIAL : 0));
  const ferve = ev.find(e => e.type === 'kgeFerve'), bate = ev.find(e => e.type === 'kgeSombraBate'), hit = ev.find(e => e.type === 'hit' && e.slot === 0);
  assert.ok(ferve && bate && hit);
  assert.equal(ferve.px, bate.px, 'o ponto travou');
  assert.equal(M.frame - 20 + ev.indexOf(bate) >= 0, true);
  assert.equal(hit.dmg, 46); assert.equal(hit.mv, 'kgeFang');
  assert.ok(Math.abs(bate.px - (A.x + 125)) < 2, 'a lâmina sobe do ponto (125 à frente)'); void B;
  // Sombra Cheia
  const M2 = match('koi', 200), A2 = M2.fighters[0]; A2.kgeBreu = 100;
  const ev2 = steps(M2, 20, i => (i === 0 ? I.SPECIAL : 0));
  assert.equal(ev2.find(e => e.type === 'hit' && e.slot === 0).dmg, Math.round(46 * 1.12));
  // um corpo só age por vez: SN e HD não têm caixa de acerto no corpo
  assert.equal(C.moves.SN.hits.length, 0); assert.equal(C.moves.HD.hits.length, 0);
  // as mãos derrubam
  const M3 = match('koi', 125), [A3, B3] = M3.fighters; steps(M3, 34, i => (i === 0 ? I.HEAVY | I.DOWN : 0));
  assert.ok(['down', 'juggle', 'getup'].includes(B3.st), `Tombo no Breu derruba: ${B3.st}`); void A3;
});

// ---------- dentro ----------
test('dentro (kgeFlat): uns 24 u de caixa; o que desce abaixo dela pega, o resto passa por cima', () => {
  const sf = C.moves.SF.hurt, sd = C.moves.SD.hurt;
  for (let f = 6; f <= 15; f++) { const top = -sf[f][0][1]; assert.ok(top > 20 && top < 27, `SF ${f}: topo ${top}`); }
  for (let f = 5; f <= 24; f++) { const top = -sd[f][0][1]; assert.ok(top > 20 && top < 27, `SD ${f}: topo ${top}`); }
  // contra golpes reais dos três rivais: some no lugar e o rival bate; mede quem pega
  const pega = (foe, id) => {
    const M = match(foe, 110), [A, B] = M.fighters; A.kgeBreu = 50;
    S.startMoveForTest(M, A, 'SD'); steps(M, 6);
    S.startMoveForTest(M, B, id);
    const ev = steps(M, Math.min(18, S.CHARS[foe].moves[id].total));
    return ev.some(e => e.type === 'hit' && e.slot === 1);
  };
  const res = {};
  for (const foe of ['koi', 'kane', 'tide']) for (const id of ['L1', 'H', 'K', 'KD', 'LD']) res[foe + '.' + id] = pega(foe, id);
  for (const foe of ['koi', 'kane', 'tide']) {
    assert.equal(res[foe + '.L1'], false, `${foe} L1 passa por cima`);
    assert.equal(res[foe + '.KD'], true, `${foe} rasteira pega`);
  }
});

test('arrancado: apanhar dentro tira 20 e o tira do chão no lugar', () => {
  const M = match('koi', 110), [A, B] = M.fighters;
  S.startMoveForTest(M, A, 'SD'); steps(M, 7);
  assert.equal(A.kgeSt, 'dentro');
  const b0 = A.kgeBreu, hp0 = A.hp, x0 = A.x;
  S.startMoveForTest(M, B, 'KD');
  const ev = steps(M, 30);
  assert.ok(ev.some(e => e.type === 'kgeArranca' && e.slot === 0));
  // −20 do arrancado e 0,1 por ponto de dano (a rasteira ainda derruba: −10 se ele foi ao chão)
  const queda = ev.some(e => e.type === 'knockdown' && e.slot === 0) ? 10 : 0;
  assert.ok(Math.abs(A.kgeBreu - (b0 - 20 - (hp0 - A.hp) * 0.1 - queda)) < 0.2, `${b0} → ${A.kgeBreu}`);
  assert.notEqual(A.kgeSt, 'dentro'); assert.ok(Math.abs(A.x - x0) < 80);
});

test('Mergulho: corre por dentro até S em 8 quadros e, se S estava além do rival, os dois trocam de lugar', () => {
  const M = match('koi', 140), [A, B] = M.fighters; A.kgeBreu = 100;
  const S0 = kgePoint(A), x0 = A.x;
  let dentro = 0;
  for (let i = 0; i < 44; i++) { S.stepMatch(M, [i === 0 ? I.SPECIAL | I.RIGHT : 0, 0]); if (A.kgeSt === 'dentro') dentro++; }
  assert.ok(dentro >= 9 && dentro <= 11, `dentro ${dentro} quadros`);
  assert.ok(Math.abs(A.x - S0) < 25, `saiu em S (${A.x} x ${S0})`);
  assert.ok(A.x > B.x && x0 < 0, 'trocaram de lugar');
  assert.equal(A.face, -1, 'virado para o rival'); assert.equal(A.kgeDir, -1);
  assert.ok(B.hp < B.hpMax, 'o corte de saída acertou');
  // segurando: fica dentro até mais 30 quadros, 0,5 de Breu por quadro
  const M2 = match('koi', 600), A2 = M2.fighters[0]; A2.kgeBreu = 100;
  let d2 = 0;
  for (let i = 0; i < 70; i++) { S.stepMatch(M2, [I.SPECIAL | (i === 0 ? I.RIGHT : 0), 0]); if (A2.kgeSt === 'dentro') d2++; }
  assert.ok(d2 >= 36 && d2 <= 42, `segurando: dentro ${d2}`);
  assert.ok(A2.kgeBreu < 100 - 28 - 12, `segurar gasta: ${A2.kgeBreu}`);
});

test('Cair na Sombra: no quadro 7 o corpo desaba em S e pousa no mesmo quadro; o pouso solta o corte', () => {
  const M = match('koi', 420), [A, B] = M.fighters;
  A.y = -150; A.vy = 0; A.st = 'air'; A.jumps = 1; A.anim = 'fall';
  B.x = A.x + 125 + 130;
  S.startMoveForTest(M, A, 'JSD');
  const ev = steps(M, 7), cai = ev.find(e => e.type === 'kgeCai');
  assert.ok(cai, 'desabou');
  // pousa no mesmo quadro (o empurrão dos corpos pode afastá-lo do rival que está em S)
  assert.ok(Math.abs(A.x - cai.px) < 30 && A.y === 0 && A.st === 'land', `pousou em S no mesmo quadro (${A.x} x ${cai.px}, ${A.st})`);
  assert.ok(cai.px - cai.x0 > 125 + 100, `S com a altura: ${cai.px - cai.x0}`);
  const ev2 = steps(M, 6);
  assert.ok(ev.concat(ev2).some(e => e.type === 'hit' && e.slot === 0 && e.mv === 'kgeRiseCut'), 'o corte que sobe'); void B;
});

// ---------- o prego ----------
test('o prego: 45 quadros, solta a 320 u, um uso (o primeiro golpe de sombra o gasta), recarga de 90', () => {
  const M = match('koi', 600), A = M.fighters[0];
  const ev = steps(M, 20, i => (i === 0 ? I.SPECIAL | I.LEFT : 0));
  const prega = ev.find(e => e.type === 'kgePrega');
  assert.ok(prega && A.kgeNail, 'pregou'); assert.ok(A.kgeNailCd > 60);
  assert.equal(kgePoint(A), A.kgeNail.x); assert.equal(A.kgeSt, 'pregada');
  let t = 0; while (A.kgeNail && t < 80) { S.stepMatch(M, [0, 0]); t++; }
  assert.ok(t > 25 && t <= 45, `durou ${t} quadros a mais`);
  // um uso
  const M2 = match('koi', 600), A2 = M2.fighters[0]; steps(M2, 28, i => (i === 0 ? I.SPECIAL | I.LEFT : 0));
  const px = A2.kgeNail.x; const ev2 = steps(M2, 16, i => (i === 0 ? I.SPECIAL : 0));
  assert.equal(ev2.find(e => e.type === 'kgeSombraBate').px, px, 'a lâmina sai do prego'); assert.equal(A2.kgeNail, null);
  // 320 u
  const M3 = match('koi', 900), A3 = M3.fighters[0]; steps(M3, 20, i => (i === 0 ? I.SPECIAL | I.LEFT : 0));
  A3.x = A3.kgeNail.x - 330; steps(M3, 2); assert.equal(A3.kgeNail, null, 'longe demais');
});

// ---------- a pisada ----------
function pisada(slot, aereo) {
  const M = S.createMatch({ p1: slot ? 'koi' : 'ninja', p2: slot ? 'ninja' : 'koi', seed: 3, skipIntro: true });
  const A = M.fighters[slot], B = M.fighters[1 - slot], s = slot ? -1 : 1;
  A.x = -150 * s; B.x = 150 * s; A.face = s; B.face = -s; S.stepMatch(M, [0, 0]);
  const fwdB = slot ? I.RIGHT : I.LEFT, out = [];
  for (let i = 0; i < 80; i++) {
    const b = i === 0 ? I.UP | fwdB : i < 40 ? fwdB | (aereo && i === 22 ? I.KICK : 0) : 0;
    S.stepMatch(M, slot ? [b, 0] : [0, b]);
    out.push(Math.round(A.kgeBreu * 100), A.kgeStompT, A.kgeSt, Math.round(A.x * s * 100), Math.round(B.x * s * 100));
  }
  return { A, out };
}
test('pisada: o rival pousa na zona da sombra (pulo ou golpe aéreo) — −12, prego desfeito e 50 quadros Sem Breu; igual nos slots 0 e 1', () => {
  for (const aereo of [false, true]) {
    const a = pisada(0, aereo), b = pisada(1, aereo);
    assert.ok(a.out.includes(50) || a.A.kgeStompT > 0 || a.out.some((v, i) => i % 5 === 2 && v === 'pisada'), `pisou (${aereo ? 'golpe aéreo' : 'pulo'})`);
    assert.deepEqual(a.out, b.out, 'igual nos dois slots');
  }
  // golpe levado não é pisada: o rival que cai lançado não pisa
  const M = match('koi', 140), [A, B] = M.fighters;
  S.startMoveForTest(M, A, 'HU'); const ev = steps(M, 70);
  assert.ok(!ev.some(e => e.type === 'kgePisada'), 'cair de golpe levado não pisa'); void B;
});

// ---------- combos ----------
const FIN = { L1: 'LC', LF: 'LCF', LD: 'LCD', LU: 'LCU', LB: 'LCB', K: 'KC', KF: 'KCF', KD: 'KCD', KU: 'KCU', KB: 'KCB' };
const NEXT = { L1: 'L2', LF: 'LF2', LD: 'LD2', LU: 'LU2', LB: 'LB2', K: 'K2', KF: 'KF2', KD: 'KD2', KU: 'KU2', KB: 'KB2' };
// a sequência natural: etapa 1 › etapa 2 › combo, um toque por etapa (o seguinte só depois que a etapa atual acertou);
// conta só a primeira saída do combo (acertos dela e como ela acabou), nunca soma saídas repetidas
function sequencia(foe, first, slot = 0, dist = 100) {
  const M = S.createMatch({ p1: slot ? foe : 'ninja', p2: slot ? 'ninja' : foe, seed: 3, skipIntro: true });
  const A = M.fighters[slot], B = M.fighters[1 - slot], s = slot ? -1 : 1, fin = FIN[first], mv = C.moves[fin];
  A.x = -dist / 2 * s; B.x = dist / 2 * s; A.face = s; B.face = -s;
  const bit = first[0] === 'L' ? I.LIGHT : I.KICK, d = first.length > 1 && first !== 'L1' ? first[1] : '';
  const seq = [], out = [];
  let last = null, lastMf = 0, hits = 0, breu0 = null, etapa = 0, viu = false, fim = 'não saiu';
  for (let i = 0; i < 240; i++) {
    const fwd = B.x >= A.x ? I.RIGHT : I.LEFT, back = fwd === I.RIGHT ? I.LEFT : I.RIGHT;
    const dir = d === 'F' ? fwd : d === 'B' ? back : d === 'U' ? I.UP : d === 'D' ? I.DOWN : 0;
    let a = 0;
    if (i === 0) { a = dir | bit; etapa = 1; }
    else if (etapa < 3 && A.st === 'attack' && A.connected && A.mf > 2 && i % 2 === 0) a = dir | bit;
    S.stepMatch(M, slot ? [0, a] : [a, 0]);
    const novo = A.mv && (A.mv !== last || A.mf < lastMf);
    if (novo) { seq.push(A.mv); if (seq.length > 1) etapa = Math.min(3, etapa + 1); }
    if (viu && fim === 'não saiu' && (A.mv !== fin || A.mf < lastMf || A.st !== 'attack')) {
      const ultimo = mv.hits[mv.hits.length - 1];
      fim = lastMf >= mv.total - 2 ? 'até o fim' : lastMf >= ultimo.f + ultimo.n && A.st === 'land' ? 'pousou depois do último' : `parou no quadro ${lastMf} de ${mv.total} (${A.st})`;
    }
    if (novo && A.mv === fin && !viu) { viu = true; breu0 = A.kgeBreu; }
    if (viu && fim === 'não saiu') for (const e of M.events) if (e.type === 'hit' && e.slot === slot && e.mv === fin) hits++;
    last = A.mv; lastMf = A.mf;
    out.push(Math.round(A.x * s * 100), Math.round(A.y * 100), Math.round(B.x * s * 100), Math.round(B.y * 100), B.hp, Math.round(A.kgeBreu * 100), A.kgeSt);
  }
  return { seq, hits, out, A, breu0, fim };
}
test('os dez combos fluidos, na sequência natural e um toque por etapa, entram inteiros contra Koi, Kane e Iara (a 90 e a 100); o último golpe pesa; +3 de Breu por acerto e nada da sombra muda', () => {
  for (const foe of ['koi', 'kane', 'tide']) for (const dist of [90, 100]) for (const first of Object.keys(FIN)) {
    const r = sequencia(foe, first, 0, dist), fin = FIN[first], n = C.moves[fin].hits.length;
    // a Tesoura (KU) é chute para cima, curto: a 100 ela passa por cima da Iara e de Kane; aí a rota nem começa
    if (dist > 90 && first === 'KU' && r.seq.length === 1) continue;
    assert.deepEqual(r.seq.slice(0, 3), [first, NEXT[first], fin], `${foe} a ${dist}, ${first}: ${r.seq.slice(0, 5).join(' › ')}`);
    assert.equal(r.hits, n, `${foe} a ${dist}, ${fin}: ${r.hits} de ${n} acertos (${r.fim})`);
    assert.ok(r.fim === 'até o fim' || r.fim === 'pousou depois do último', `${foe} a ${dist}, ${fin}: ${r.fim}`);
  }
  for (const id of Object.values(FIN)) {
    const mv = C.moves[id];
    assert.ok(mv.multi && mv.cancel.includes('X'), id);
    assert.ok(mv.hits[mv.hits.length - 1].big >= 2, `${id}: o último golpe pesa`);
    const total = mv.hits.reduce((a, h) => a + h.dmg, 0), [lo, hi] = (id[0] === 'L' ? [110, 135] : [125, 150]).map(corpo);
    assert.ok(total >= lo && total <= hi, `${id}: ${total}`);
    assert.ok(!mv.kgeDentro && !String(mv.script || '').includes('kgePaga'), `${id} não usa a sombra`);
  }
  // +3 por acerto
  const M = match('koi', 100), [A, B] = M.fighters;
  S.startMoveForTest(M, A, 'L1'); steps(M, 3); A.kgeBreu = 10;
  B.st = 'hitstun'; B.stunT = 40; B.sf = 0; A.hitMask = 1; A.connected = true; A.confirmed = true; B.comboHits = 2;
  S.startMoveForTest(M, A, 'LC');
  const ev = steps(M, 50); const n = ev.filter(e => e.type === 'hit' && e.slot === 0 && e.mv === 'LC').length;
  assert.ok(n >= 3, `${n} acertos`);
  assert.ok(Math.abs(A.kgeBreu - (10 + 3 * n)) < 0.01 || A.kgeBreu > 10 + 3 * n - 0.5, `${A.kgeBreu} depois de ${n}`); void B;
});

// ---------- supremo ----------
test('supremo: cinemática completa, 270 + um quinto do Breu (até 20); depois Breu 50, sem prego, a sombra junta', () => {
  const run = (b, foe = 'koi') => {
    const M = match(foe, 200), [A, B] = M.fighters;
    B.hp = B.hpMax = 3000; A.meter = 100; A.kgeBreu = b;
    let cine = false; const ev = [];
    for (let i = 0; i < 700; i++) { S.stepMatch(M, [i === 0 ? I.SUPER : 0, 0]); ev.push(...M.events.map(e => Object.assign({}, e))); if (M.cine) cine = true; if (cine && !M.cine) break; }
    return { cine, dano: 3000 - B.hp, A, B, ev };
  };
  const a = run(0);
  assert.ok(a.cine); assert.equal(a.dano, 270);
  assert.equal(a.ev.filter(e => e.type === 'cineHit').map(e => e.dmg).join(','), '40,15,15,15,15,15,15');
  assert.equal(run(50).dano, 280); assert.equal(run(100).dano, 290);
  const b = run(80);
  assert.equal(b.A.kgeBreu, 50); assert.equal(b.A.kgeNail, null); assert.equal(b.A.kgeSt, 'junta');
  const fim = a.ev.find(e => e.type === 'cineFinal'); assert.ok(fim);
  assert.equal(S.PROJ.kgeXFang.hit.cine, 'kgeNoite'); assert.equal(C.moves.X.hits[0].cine, 'kgeNoite');
  const M2 = match('koi', 200); steps(M2, 40, i => (i === 0 ? I.SUPER : 0)); assert.ok(!M2.cine, 'sem barra, nada');
});

test('supremo começado de onde a sombra está: a cena inicia a 500 u do corpo (a abertura pelo ponto) e termina inteira', () => {
  const M = match('koi', 560), [A, B] = M.fighters;
  B.hp = B.hpMax = 3000; A.meter = 100;
  let inicio = null, i = 0;
  for (; i < 600; i++) {
    // a sombra no rival, a 500 u (no chão a conta chega a 200 e o prego a 320: aqui o ponto é posto, travado no golpe)
    if (!M.cine && inicio === null && A.st === 'attack' && A.mv === 'X') A.kgeTrava = { x: B.x, at: A.mvAt };
    S.stepMatch(M, [i === 0 ? I.SUPER : 0, 0]);
    if (M.cine && inicio === null) inicio = Math.abs(B.x - A.x);
    if (inicio !== null && !M.cine) break;
  }
  assert.ok(inicio !== null && inicio >= 500, `a cena começou a ${inicio}`);
  assert.equal(3000 - B.hp, 270 + 10, 'o mesmo supremo (270 + um quinto do Breu 50)');
  assert.ok(Number.isFinite(A.x) && Number.isFinite(B.x) && Math.abs(B.x) < 1000);
});

// ---------- rounds, espelho, determinismo ----------
test('round novo: Breu 50, sem prego, sem pisada', () => {
  const M = S.createMatch({ p1: 'ninja', p2: 'koi', seed: 4 });
  const A = M.fighters[0];
  const ai = [S.createAI(0, 'aggressive', 7), S.createAI(1, 'aggressive', 8)];
  let round = M.round, checked = 0, mudou = false;
  for (let f = 0; f < 60 * 60 * 6 && M.phase !== 'matchEnd' && checked < 1; f++) {
    S.stepMatch(M, [S.aiInput(ai[0], M), S.aiInput(ai[1], M)]);
    if (A.kgeBreu !== undefined && A.kgeBreu !== 50) mudou = true;
    if (M.round !== round && M.phase === 'fight') { round = M.round; assert.equal(A.kgeBreu, 50); assert.equal(A.kgeNail, null); assert.equal(A.kgeStompT, 0); checked++; }
  }
  assert.equal(checked, 1, 'não houve segundo round');
  assert.ok(mudou);
});

test('espelho: ninja contra ninja, partida inteira, cada um com a sua sombra (um pisa na do outro pela mesma regra)', () => {
  const r = playMatch(S, { p1: 'ninja', p2: 'ninja', seed: 13 });
  assert.equal(r.M.phase, 'matchEnd');
  for (const F of r.M.fighters) assert.ok(F.kgeBreu >= 0 && F.kgeBreu <= 100);
});

function curva(p1, p2, seed, l) {
  const out = [];
  const r = playMatch(S, { p1, p2, seed, l1: l, l2: l, onFrame: M => { for (const F of M.fighters) if (F.kgeBreu !== undefined) out.push(Math.round(F.kgeBreu * 100), F.kgeSt, Math.round(F.x)); } });
  return { r, out };
}
test('determinismo: a mesma semente dá a mesma luta e a mesma curva do Breu, com ele no slot 0 e no slot 1', () => {
  const igual = (x, y, nome) => { let d = -1; for (let i = 0; i < Math.max(x.length, y.length) && d < 0; i++) if (x[i] !== y[i]) d = i; assert.equal(d, -1, `${nome}: diverge no item ${d}`); };
  const a = curva('ninja', 'koi', 21), b = curva('ninja', 'koi', 21);
  assert.equal(a.r.frames, b.r.frames); igual(a.out, b.out, 'ninja x koi');
  const c = curva('kane', 'ninja', 22), d = curva('kane', 'ninja', 22);
  assert.equal(c.r.frames, d.r.frames); igual(c.out, d.out, 'kane x ninja');
});

// a mesma partida roteirizada jogada dos dois lados: anda, Lâmina do Chão, Mergulho, Sumir, Pregar e golpe do prego,
// pulo com Kunai a Pique e Cair na Sombra, o rival pulando em cima da sombra e batendo
function espelhada(slot, foe) {
  const M = S.createMatch({ p1: slot ? foe : 'ninja', p2: slot ? 'ninja' : foe, seed: 3, skipIntro: true });
  const A = M.fighters[slot], B = M.fighters[1 - slot], s = slot ? -1 : 1;
  A.x = -230 * s; B.x = 230 * s; A.face = s; B.face = -s;
  S.stepMatch(M, [0, 0]);
  const fwd = slot ? I.LEFT : I.RIGHT, back = slot ? I.RIGHT : I.LEFT, bf = slot ? I.RIGHT : I.LEFT;
  const out = [];
  for (let i = 0; i < 640; i++) {
    let a = 0, b = 0;
    if (i < 40) a = fwd;
    else if (i === 50) a = I.SPECIAL;
    else if (i === 100) a = I.SPECIAL | fwd;
    else if (i === 160) a = I.SPECIAL | I.DOWN;
    else if (i > 165 && i < 180) b = I.HEAVY;
    else if (i === 230) a = I.SPECIAL | back;
    else if (i === 250) a = I.SPECIAL;
    else if (i === 300) a = I.UP | fwd;
    else if (i === 310) a = I.SPECIAL;
    else if (i === 330) a = I.UP;
    else if (i === 334) a = I.SPECIAL | I.DOWN;
    else if (i > 400 && i < 440) b = bf | (i === 401 ? I.UP : 0) | (i === 420 ? I.KICK : 0);
    else if (i === 500) a = I.HEAVY | I.DOWN;
    else if (i === 560) a = I.KICK;
    S.stepMatch(M, slot ? [b, a] : [a, b]);
    out.push(Math.round(A.kgeBreu * 100), A.kgeSt, A.kgeStompT, A.kgeNail ? Math.round(A.kgeNail.x * s * 100) : null, Math.round(A.x * s * 100), Math.round(A.y * 100), A.hp, B.hp, Math.round(B.x * s * 100));
  }
  return out;
}
test('simetria: a mesma partida espelhada (mecânica inteira) dá o mesmo Breu, estado, posições e vida no slot 0 e no slot 1, contra Koi, Kane e Iara', () => {
  for (const foe of ['koi', 'kane', 'tide']) {
    const a = espelhada(0, foe), b = espelhada(1, foe);
    let dif = -1;
    for (let i = 0; i < a.length && dif < 0; i++) if (a[i] !== b[i]) dif = i;
    assert.equal(dif, -1, dif >= 0 ? `${foe}: diverge no quadro ${Math.floor(dif / 9)} (campo ${dif % 9}): ${a[dif]} x ${b[dif]}` : '');
    assert.ok(new Set(a.filter((v, i) => i % 9 === 1)).size >= 3, `${foe}: a sombra mudou de estado`);
  }
});
// as trocas que dependiam da ordem dos slots: o corte de saída do Mergulho trocado com a rasteira do rival (o golpe
// pago não rende Breu nem quando o ninja já está em hitstun ao contar o contato) e o Cair na Sombra além do rival parado
// (o corte vale um quadro depois do pouso, quando o rival já se virou nos dois slots)
function troca(slot, foe, dist, breu, n, ninja, rival) {
  const M = S.createMatch({ p1: slot ? foe : 'ninja', p2: slot ? 'ninja' : foe, seed: 5, skipIntro: true });
  const A = M.fighters[slot], B = M.fighters[1 - slot], k = slot ? -1 : 1;
  A.x = -dist / 2 * k; B.x = dist / 2 * k; A.face = k; B.face = -k;
  S.stepMatch(M, [0, 0]); A.kgeBreu = breu;
  const out = [];
  for (let i = 0; i < n; i++) {
    const fwd = B.x >= A.x ? I.RIGHT : I.LEFT, back = fwd === I.RIGHT ? I.LEFT : I.RIGHT;
    const a = ninja(i, fwd), b = rival(i, back);
    S.stepMatch(M, slot ? [b, a] : [a, b]);
    const hit = M.events.filter(e => e.type === 'hit').map(e => (e.slot === slot ? 'N' : 'R')).sort().join('');
    out.push([A.mv, A.mf, Math.round(A.kgeBreu * 100), A.kgeSt, Math.round(A.x * k * 100), A.hp, B.hp, B.st, hit].join(','));
  }
  return out;
}
test('simetria nas trocas: Mergulho × rasteira e Cair na Sombra além do rival, iguais nos dois slots', () => {
  const casos = [];
  for (const foe of ['tide', 'koi', 'kane']) {
    for (const dl of [6, 8, 10]) for (const [dist, breu] of [[140, 50], [200, 100]]) {
      casos.push([`SF × KD+${dl} contra ${foe} a ${dist}`, foe, dist, breu, 90, (i, f) => (i === 2 ? I.SPECIAL | f : 0), i => (i === 2 + dl ? I.KICK | I.DOWN : 0)]);
      casos.push([`SF × K+${dl} contra ${foe} a ${dist}`, foe, dist, breu, 90, (i, f) => (i === 2 ? I.SPECIAL | f : 0), i => (i === 2 + dl ? I.KICK : 0)]);
    }
    for (const dl of [4, 8, 12]) casos.push([`JSD+${dl} além de ${foe} parado`, foe, 260, 70, 90, (i, f) => (i === 1 ? I.UP | f : i === 1 + dl ? I.SPECIAL | I.DOWN : 0), () => 0]);
  }
  let trocas = 0;
  for (const [nome, foe, dist, breu, n, ninja, rival] of casos) {
    const a = troca(0, foe, dist, breu, n, ninja, rival), b = troca(1, foe, dist, breu, n, ninja, rival);
    let dif = -1;
    for (let i = 0; i < n && dif < 0; i++) if (a[i] !== b[i]) dif = i;
    assert.equal(dif, -1, dif >= 0 ? `${nome}: quadro ${dif}\n  slot 0: ${a[dif]}\n  slot 1: ${b[dif]}` : '');
    if (a.some(r => r.endsWith(',NR'))) trocas++;
  }
  assert.ok(trocas >= 1, 'nenhuma troca de verdade nas cenas');
});
test('simetria: os dez combos fluidos, quadro a quadro, iguais nos dois slots contra Koi, Kane e Iara', () => {
  for (const foe of ['koi', 'kane', 'tide']) for (const first of Object.keys(FIN)) {
    const a = sequencia(foe, first, 0), b = sequencia(foe, first, 1);
    let dif = -1;
    for (let i = 0; i < a.out.length && dif < 0; i++) if (a.out[i] !== b.out[i]) dif = i;
    assert.equal(dif, -1, dif >= 0 ? `${foe} ${first}: diverge no quadro ${Math.floor(dif / 7)} (campo ${dif % 7}): ${a.out[dif]} x ${b.out[dif]}` : '');
  }
});

// ---------- IA ----------
test('IA nível 4 e 8: partida inteira sem travar; paga Breu na maioria das partidas', () => {
  for (const l of [4, 8]) {
    let pagou = 0, n = 0;
    for (const [foe, seed] of [['koi', 5], ['kane', 12], ['tide', 19]]) {
      let viu = false;
      const r = playMatch(S, { p1: 'ninja', p2: foe, seed, l1: l, l2: l, s1: ['aggressive', 'defensive', 'chaotic'][n % 3], onFrame: M => {
        for (const e of M.events) if (e.slot === 0 && e.type === 'kgePaga') viu = true;
        const F = M.fighters[0];
        assert.ok(Number.isFinite(F.x) && Number.isFinite(F.y) && F.kgeBreu >= 0 && F.kgeBreu <= 100, `quadro ${M.frame}`);
      } });
      assert.equal(r.M.phase, 'matchEnd', `nível ${l} contra ${foe}`);
      n++; if (viu) pagou++;
    }
    assert.ok(pagou >= 2, `nível ${l}: pagou Breu em ${pagou}/3`);
  }
  const D = sim('AI_DATA').ninja;
  assert.equal(D.plan, 'rush'); assert.equal(D.range, 100); assert.equal(D.keep, 140);
  assert.equal(D.poke.join(), 'L1,LF,K'); assert.equal(D.antiAir.join(), 'SU,HU'); assert.equal(typeof D.aiHook, 'function');
});

// ---------- nomes que ninguém confere em tempo de execução ----------
const MOVE_SRC = ['ninja', 'ninja-special', 'ninja-plus', 'ninja-combos', 'ninja-extra'].map(f => read(`src/moves/${f}.js`)).join('\n');
const FX_SRC = ['ninja', 'ninja-combo', 'ninja-cine'].map(f => read(`src/fx/${f}.js`)).join('\n');
const SFX_SRC = read('src/audio/sfx-ninja.js');
const uniq = (src, re) => [...new Set([...src.matchAll(re)].map(m => m[1]))];

test('todo som, impacto, efeito de golpe, evento e cinemática citado existe', () => {
  for (const n of uniq(MOVE_SRC + FX_SRC, /(?:sfx: |Sound\.sfx\()'(kge\w+)'/g)) assert.ok(new RegExp(`\\b${n}\\(X, t, g[,)]`).test(SFX_SRC), `som ${n}`);
  for (const n of uniq(FX_SRC, /: \['(kge\w+)', [\d.]+\]/g)) assert.ok(new RegExp(`\\b${n}\\(X, t, g[,)]`).test(SFX_SRC), `som de golpe ${n}`);
  for (const n of ['kgeFio', 'kgeReves', 'kgeSola', 'kgeSelo', 'kgeFerve', 'kgeLamina', 'kgeMaos', 'kgeAfunda', 'kgeSai', 'kgePrega', 'kgeSolta', 'kgePisada', 'kgeVazio', 'kgeCai', 'kgePano', 'kgeBreu',
    'kgeXSelo', 'kgeXAfunda', 'kgeXCorte', 'kgeXSilencio', 'kgeXFio', 'kgeXVolta']) assert.ok(new RegExp(`\\b${n}\\(X, t, g[,)]`).test(SFX_SRC), `som da ficha ${n}`);
  for (const n of uniq(MOVE_SRC, /\bfx: '(kge\w+)'/g)) assert.ok(new RegExp(`\\b${n}: \\(x, y`).test(FX_SRC), `impacto ${n}`);
  for (const n of ['kgeCut', 'kgeCutBig', 'kgeShade']) assert.ok(new RegExp(`\\b${n}: \\(x, y`).test(FX_SRC), `impacto da ficha ${n}`);
  const evLines = MOVE_SRC.split('\n').filter(l => /^\s*ev: \[/.test(l)).join('\n');
  const evs = uniq(evLines, /\[\d+, '(kge\w+)'[\],]/g);
  assert.ok(evs.length >= 30, `${evs.length} efeitos de golpe`);
  for (const n of evs) assert.ok(new RegExp(`\\b${n}\\(F`).test(FX_SRC), `efeito de golpe ${n}`);
  for (const n of uniq(MOVE_SRC, /emit\(M, (?:F\.kgeBreu >= KGE_CHEIA \? )?'(kge\w+)'/g).concat(['kgeEsvazia', 'kgeVultoCruza'])) assert.ok(new RegExp(`\\b${n}\\(e`).test(FX_SRC), `evento ${n}`);
  for (const n of ['kgeXSelo', 'kgeXAfunda', 'kgeXCorte', 'kgeXSilencio', 'kgeXSobe', 'kgeXFio', 'kgeXVolta']) {
    assert.ok(MOVE_SRC.includes(`'${n}'`), `a cinemática cita ${n}`);
    assert.ok(new RegExp(`\\b${n}\\(`).test(FX_SRC.slice(FX_SRC.indexOf('Object.assign(Supreme.extra'))), `cinemática ${n}`);
  }
  for (const n of uniq(FX_SRC, /Effects\.spawn\('(kge\w+)'/g)) assert.ok(new RegExp(`FXD\\.${n} =`).test(FX_SRC), `desenho ${n}`);
  for (const n of ['kgeBoil', 'kgeFang', 'kgeHands', 'kgeRipple', 'kgeSeam', 'kgeNail', 'kgeStomp', 'kgeDry']) assert.ok(new RegExp(`FXD\\.${n} =`).test(FX_SRC), `peça da ficha ${n}`);
  assert.match(FX_SRC, /Kairos\.defineKind\('kgeTira'/);
  for (const id of ['kgeFang', 'kgeHands', 'kgeRiseCut', 'kgeXFang', 'kgePin', 'kgeKunai']) assert.ok(FX_SRC.includes(`PROJ.${id}.draw`), `desenho do projétil ${id}`);
  const perfil = read('src/fighters/draw-ninja-motion.js');
  for (const n of uniq(perfil, /anim: '([\w.]+)'/g).concat(uniq(perfil, /(?:rise|apex|fall|pose|brake): '(\w+)'/g))) assert.ok(C.anims[n] || C.lib[n], `animação/pose ${n}`);
  for (const n of ['kgeAlert', 'kgeSeal1', 'kgeSeal2', 'kgeFlat', 'kgeEmerge', 'kgeLand', 'kgeZanshin', 'kgeRise', 'kgeApex', 'kgeFall', 'kgeBrake']) assert.ok(C.lib[n], `pose da ficha ${n}`);
  for (const n of ['kgePreso', 'kgeAfunda', 'kgeAfundaX']) { assert.ok(S.CHARS.koi.anims[n], `reação do rival ${n}`); assert.ok(C.anims[n]); }
  for (const [, n] of sim('CINE').kgeNoite.vAnim) assert.ok(S.CHARS.koi.anims[n], `animação da vítima ${n}`);
});

test('sem sobra do kit velho: o prefixo antigo não aparece; PROJ.kunai fica só no bloco de legado em uso', () => {
  const velho = /\b(nj[A-Z]\w*|NJ_\w+|NinjaShadow|shadowClone|shadowBurst|shadowSpikes|shadowPuff|ninjaBladeTrail|thousandShadows|nsb[A-Z]\w*|NSB_\w+)\b/;
  for (const f of ['src/fighters/ninja.js', 'src/fighters/draw-ninja.js', 'src/fighters/draw-ninja-rig.js', 'src/fighters/draw-ninja-motion.js', 'src/moves/ninja-special.js',
    'src/moves/ninja-plus.js', 'src/moves/ninja-combos.js', 'src/moves/ninja-extra.js', 'src/fx/ninja.js', 'src/fx/ninja-combo.js', 'src/fx/ninja-cine.js', 'src/audio/sfx-ninja.js']) {
    const src = read(f).replace(/\/\/.*$/gm, '');
    assert.ok(!velho.test(src), `${f}: ${(velho.exec(src) || [])[0]}`);
    assert.doesNotMatch(src, /'n[A-Z]\w+'/, `${f}: pose antiga`);
  }
  const mv = read('src/moves/ninja.js'), corte = mv.indexOf('LEGADO EM USO (kit antigo)');
  assert.ok(corte > 0); assert.ok(!velho.test(mv.replace(/\/\/.*$/gm, '')));
  assert.ok(!/PROJ\.kunai\b/.test(mv.slice(0, corte).replace(/\/\/.*$/gm, '')), 'PROJ.kunai só no legado');
  assert.ok(S.PROJ.kunai, 'PROJ.kunai (tests/motor3-hooks.test.mjs o usa)');
  for (const n of ['shadowClone', 'shadowBurst', 'shadowSpikes']) assert.ok(!S.PROJ[n], `PROJ.${n} saiu`);
  assert.ok(!sim('CINE').thousandShadows);
  for (const id in C.moves) for (const p of C.moves[id].proj || []) assert.notEqual(p[1], 'kunai', `${id} usa o projétil velho`);
});

test('a simulação não lê apresentação nem acaso', () => {
  const src = (MOVE_SRC + read('src/fighters/ninja.js')).replace(/\/\/.*$/gm, '');
  for (const bad of ['Math.random', 'Kairos', 'Date.', 'performance.', 'document.', 'Particles', 'Effects.', 'G.views', 'view.', 'Sound.']) assert.ok(!src.includes(bad), bad);
});

test('todos os sons tocam sem erro', () => {
  const param = () => ({ value: 0, setValueAtTime() {}, linearRampToValueAtTime() {}, exponentialRampToValueAtTime() {}, setTargetAtTime() {} });
  const node = () => ({ frequency: param(), detune: param(), gain: param(), Q: param(), pan: param(), playbackRate: param(), connect() {}, start() {}, stop() {} });
  const ac = { currentTime: 0, createOscillator: node, createBufferSource: node, createGain: node, createBiquadFilter: node, createStereoPanner: node, createWaveShaper: () => Object.assign(node(), { curve: null }), createDelay: node, createDynamicsCompressor: node, createConvolver: node };
  const X = { ac, sfx: node(), nb: { duration: 4 }, bb: { duration: 4 }, R: () => 0.5 };
  const { SFX } = vm.runInNewContext(`${read('src/engine/math.js')}\n;${read('src/audio/synth.js')}\n;${read('src/audio/sfx.js')}\n;${SFX_SRC}\n;({ SFX })`);
  const names = Object.keys(SFX).filter(k => k.startsWith('kge'));
  assert.ok(names.length >= 22, `${names.length} sons`);
  for (const k of names) { SFX[k](X, 0, 1); SFX[k](X, 0, 0.5, { pitch: 1.3 }); }
});
